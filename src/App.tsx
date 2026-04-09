import { useState, useMemo } from 'react';
import { DEFAULT_INPUTS } from './data/defaults';
import { GIRARD_CABLE_ROUTES } from './data/cableRoutes';
import type { TravelCosts } from './data/materialPricing';
import { DEFAULT_EQUIPMENT_RENTAL, DEFAULT_EXCAVATION, getEquipmentRentalTotal, getExcavationTotal } from './data/equipmentRental';
import { calculateCommodityMaterial } from './calculations/commodity';
import { calculateLabor } from './calculations/labor';
import Header from './components/Header';
import TabNav from './components/TabNav';
import SummaryDashboard from './components/SummaryDashboard';
import ProjectReference from './components/ProjectReference';
import ProposalView from './components/ProposalView';
import LaborView from './components/LaborView';
import EstimateSettings, { DEFAULT_ESTIMATE_SETTINGS, type EstimateSettingsData } from './components/EstimateSettings';
import ClarificationsView from './components/ClarificationsView';
import ExportButton from './components/ExportButton';
import { FileText } from 'lucide-react';

// ── Computed estimate totals that flow to all views ──
export interface EstimateTotals {
  materialSubtotal: number;
  materialTax: number;
  laborCost: number;
  equipmentRental: number;
  excavation: number;
  travelCost: number;
  subtotal: number;
  overhead: number;
  markup: number;
  grandTotal: number;
  totalMH: number;
  effectiveRate: number;
}

function App() {
  const [activeTab, setActiveTab] = useState('summary');
  const [settings, setSettings] = useState<EstimateSettingsData>(DEFAULT_ESTIMATE_SETTINGS);
  const inputs = DEFAULT_INPUTS;

  // ── Derived quantities ─────────────────────────────────────
  const moduleCount = Math.ceil((inputs.project.targetDcKw * 1000) / inputs.module.wattage);
  const stringCount = Math.ceil(moduleCount / inputs.module.modulesPerString);
  const inverterCount = Math.ceil(inputs.project.targetAcKw / inputs.inverter.acRatingKw);
  const stringsPerCombiner = inputs.combiner.stringsPerInput * inputs.combiner.inputsPerCombiner;
  const combinerCount = Math.ceil(stringCount / stringsPerCombiner);
  const primaryArrays = Math.floor(moduleCount / inputs.racking.primaryArraySize);
  const remainderModules = moduleCount - primaryArrays * inputs.racking.primaryArraySize;
  const secondaryArrays = inputs.racking.secondaryArraySize > 0 && remainderModules > 0
    ? Math.ceil(remainderModules / inputs.racking.secondaryArraySize) : 0;
  const rowCount = primaryArrays + secondaryArrays;
  const dcKw = (moduleCount * inputs.module.wattage) / 1000;
  const acKw = inverterCount * inputs.inverter.acRatingKw;

  // ── Build TravelCosts from settings (reactive) ────────────
  const travelCosts: TravelCosts = useMemo(() => ({
    baseLaborRate: settings.laborRate,
    travelKicker: settings.travelKicker,
    effectiveLaborRate: settings.laborRate + settings.travelKicker,
    perDiemDaily: settings.perDiemDaily,
    lodgingNightly: settings.lodgingNightly,
    travelDaysPerWeek: 5,
    mobilizationMiles: 530,
    mobilizationCostPerMile: 0.67,
    crewSize: settings.crewSize,
    projectDurationWeeks: 10,
  }), [settings]);

  // ── Commodity material calculation ─────────────────────────
  const commodityItems = useMemo(
    () => calculateCommodityMaterial(GIRARD_CABLE_ROUTES, moduleCount, inverterCount, combinerCount),
    [moduleCount, inverterCount, combinerCount],
  );

  // ── Labor calculation (recalculates when settings change) ──
  const laborResult = useMemo(
    () =>
      calculateLabor(
        GIRARD_CABLE_ROUTES,
        moduleCount,
        stringCount,
        inverterCount,
        combinerCount,
        rowCount,
        inputs.harnesses.map((h) => ({ stringsPerHarness: h.stringsPerHarness, quantity: h.quantity })),
        travelCosts,
      ),
    [moduleCount, stringCount, inverterCount, combinerCount, rowCount, inputs.harnesses, travelCosts],
  );

  // ═══════════════════════════════════════════════════════════
  // MASTER FORMULA CHAIN
  // ═══════════════════════════════════════════════════════════
  const totals: EstimateTotals = useMemo(() => {
    const materialSubtotal = commodityItems.filter(i => !i.isSection).reduce((s, i) => s + i.totalPrice, 0);
    const materialTax = materialSubtotal * (settings.materialTaxRate / 100);
    const laborCost = laborResult.summary.laborCost;
    const equipmentRental = getEquipmentRentalTotal(DEFAULT_EQUIPMENT_RENTAL);
    const excavation = getExcavationTotal(DEFAULT_EXCAVATION);
    const travelCost = laborResult.summary.travelTotal;

    const subtotal = materialSubtotal + materialTax + laborCost + equipmentRental + excavation + travelCost;
    const overhead = subtotal * (settings.overheadRate / 100);
    const markup = (subtotal + overhead) * (settings.markupRate / 100);
    const grandTotal = subtotal + overhead + markup;

    return {
      materialSubtotal,
      materialTax,
      laborCost,
      equipmentRental,
      excavation,
      travelCost,
      subtotal,
      overhead,
      markup,
      grandTotal,
      totalMH: laborResult.summary.totalMH,
      effectiveRate: settings.laborRate + settings.travelKicker,
    };
  }, [commodityItems, laborResult, settings]);

  // ── Division breakdowns for dashboard ──────────────────────
  const divisionBreakdowns = useMemo(() => {
    const matBySource = (routeIds: string[]) =>
      commodityItems.filter((i) => !i.isSection && routeIds.includes(i.source)).reduce((s, i) => s + i.totalPrice, 0);
    const labBySection = (section: string) =>
      laborResult.items.filter((i) => !i.isSection && i.section === section).reduce((s, i) => s + i.laborCost, 0);

    const dcMat = matBySource(['DC-STRING-HOME', 'DC-CMB-INV']);
    const dcLabor = labBySection('Module Electrical') +
      laborResult.items.filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source.startsWith('PULL-PV') || i.source === 'PULL-500AL')).reduce((s, i) => s + i.laborCost, 0) +
      laborResult.items.filter((i) => !i.isSection && (i.source.startsWith('EQ-CMB'))).reduce((s, i) => s + i.laborCost, 0);

    const acRouteIds = ['AC-INV-SWB', 'AC-SWB-MVXFMR', 'MV-XFMR-RISER'];
    const acMat = matBySource(acRouteIds);
    const acLabor =
      laborResult.items.filter((i) => !i.isSection && (i.source.startsWith('EQ-INV') || i.source.startsWith('EQ-SWB') || i.source.startsWith('EQ-MVXFMR'))).reduce((s, i) => s + i.laborCost, 0) +
      laborResult.items.filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source === 'PULL-500AL-AC' || i.source === 'PULL-700AL' || i.source === 'PULL-1/0AL')).reduce((s, i) => s + i.laborCost, 0);

    const bosMat = totals.materialSubtotal - dcMat - acMat;
    const bosLabor = labBySection('Grounding') +
      laborResult.items.filter((i) => !i.isSection && (i.source.startsWith('EQ-AUX') || i.source.startsWith('EQ-PNL') || i.source.startsWith('EQ-SMALL') || i.source === 'EQ-BKR')).reduce((s, i) => s + i.laborCost, 0) +
      laborResult.items.filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source === 'PULL-8CU' || i.source === 'PULL-10CU' || i.source === 'PULL-4CU' || i.source === 'PULL-12CU' || i.source === 'PULL-COMM')).reduce((s, i) => s + i.laborCost, 0);

    const undergroundCivil = totals.excavation + labBySection('Trenching');
    const testingTotal = labBySection('Testing & Commissioning');
    const genConditions = totals.equipmentRental + labBySection('Supervision') + labBySection('Labels & Markups') + totals.travelCost + laborResult.summary.mobilizationCost;

    return [
      { name: 'DC Collection', total: dcMat + dcLabor, color: 'bg-blue-500' },
      { name: 'AC Collection', total: acMat + acLabor, color: 'bg-green-500' },
      { name: 'BOS Electrical', total: bosMat + bosLabor, color: 'bg-purple-500' },
      { name: 'Underground / Civil', total: undergroundCivil, color: 'bg-amber-500' },
      { name: 'Testing & Commissioning', total: testingTotal, color: 'bg-teal-500' },
      { name: 'General Conditions', total: genConditions, color: 'bg-red-500' },
    ];
  }, [commodityItems, laborResult, totals]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="max-w-[1600px] mx-auto px-4 py-6">
        {/* Settings Panel — visible on screen, hidden on print */}
        <div className="estimate-settings-panel">
          <EstimateSettings settings={settings} onChange={setSettings} />
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              {activeTab === 'summary' && 'Project Summary Dashboard'}
              {activeTab === 'reference' && 'Project Reference'}
              {activeTab === 'proposal' && 'Proposal Estimate'}
              {activeTab === 'labor' && 'Labor & Man-Hours'}
              {activeTab === 'clarifications' && 'Clarifications, Inclusions & Exclusions'}
            </h2>
            <p className="text-sm text-gray-500">
              {inputs.project.name} — {inputs.project.location}
            </p>
          </div>
          <div className="no-print flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-medium shadow-sm transition-colors"
            >
              <FileText className="w-4 h-4" />
              Save as PDF
            </button>
            <ExportButton
              inputs={inputs}
              totals={totals}
              settings={settings}
              divisions={divisionBreakdowns}
              dcKw={dcKw}
              acKw={acKw}
            />
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'summary' && (
          <SummaryDashboard
            grandTotal={totals.grandTotal}
            materialCost={totals.materialSubtotal + totals.equipmentRental}
            laborCost={totals.laborCost}
            equipmentRental={totals.equipmentRental}
            undergroundCivil={totals.excavation}
            travelPerDiem={totals.travelCost}
            divisions={divisionBreakdowns}
            dcKw={dcKw}
            acKw={acKw}
            materialTax={totals.materialTax}
            overhead={totals.overhead}
            markup={totals.markup}
            subtotal={totals.subtotal}
          />
        )}

        {activeTab === 'reference' && (
          <ProjectReference inputs={inputs} cableRoutes={GIRARD_CABLE_ROUTES} />
        )}

        {activeTab === 'proposal' && (
          <ProposalView
            commodityItems={commodityItems}
            laborItems={laborResult.items}
            laborSummary={laborResult.summary}
            rentalItems={DEFAULT_EQUIPMENT_RENTAL}
            excavationItems={DEFAULT_EXCAVATION}
            travelCosts={travelCosts}
            totals={totals}
            settings={settings}
          />
        )}

        {activeTab === 'labor' && (
          <LaborView
            items={laborResult.items}
            summary={laborResult.summary}
            travelCosts={travelCosts}
          />
        )}

        {activeTab === 'clarifications' && (
          <ClarificationsView settings={settings} totals={totals} />
        )}

        {/* Screen footer */}
        <footer className="no-print text-center text-xs text-gray-400 py-4 mt-8">
          Solar Electrical Takeoff & Estimator — Davis Electrical
        </footer>

        {/* Print-only footer */}
        <div className="hidden print-footer" style={{ display: 'none' }}>
          <p>Davis Electrical — Solar Electrical Takeoff & Estimator</p>
          <p>{inputs.project.name} — {inputs.project.location} — Generated {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p>CONFIDENTIAL — For internal use only. Client proposal pricing may differ.</p>
        </div>
      </main>
    </div>
  );
}

export default App;

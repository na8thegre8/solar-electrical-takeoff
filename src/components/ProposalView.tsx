import { useState } from 'react';
import type { CommodityLineItem } from '../calculations/commodity';
import type { LaborLineItem, LaborSummary } from '../calculations/labor';
import type { RentalItem, ExcavationItem } from '../data/equipmentRental';
import type { TravelCosts } from '../data/materialPricing';
import { ChevronDown, ChevronRight } from 'lucide-react';

// ─── Formatting helpers ────────────────────────────────────────

const fmtCurrency = (n: number) => {
  if (n === 0) return '--';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fmtQty = (n: number, decimals = 0) => {
  if (n === 0) return '--';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

// ─── Types ─────────────────────────────────────────────────────

interface ProposalLine {
  description: string;
  unit: string;
  qty: number;
  materialCost: number;
  laborCost: number;
  totalCost: number;
}

interface Division {
  id: string;
  name: string;
  lines: ProposalLine[];
  subtotal: number;
}

interface ProposalViewProps {
  commodityItems: CommodityLineItem[];
  laborItems: LaborLineItem[];
  laborSummary: LaborSummary;
  rentalItems: RentalItem[];
  excavationItems: ExcavationItem[];
  travelCosts: TravelCosts;
  totals?: import('../App').EstimateTotals;
  settings?: import('../components/EstimateSettings').EstimateSettingsData;
}

// ─── Helper to sum labor items by section ──────────────────────

function sumLaborBySection(items: LaborLineItem[], section: string): number {
  return items
    .filter((i) => !i.isSection && i.section === section)
    .reduce((s, i) => s + i.laborCost, 0);
}

function sumLaborByIds(items: LaborLineItem[], idPrefixes: string[]): number {
  return items
    .filter((i) => !i.isSection && idPrefixes.some((p) => i.source.startsWith(p)))
    .reduce((s, i) => s + i.laborCost, 0);
}

function sumCommodityBySection(items: CommodityLineItem[], section: string): number {
  return items
    .filter((i) => !i.isSection && i.section === section)
    .reduce((s, i) => s + i.totalPrice, 0);
}

function sumCommodityBySourceIds(items: CommodityLineItem[], routeIds: string[]): number {
  return items
    .filter((i) => !i.isSection && routeIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);
}

// ─── Build divisions from calculated data ──────────────────────

function buildDivisions(
  commodity: CommodityLineItem[],
  labor: LaborLineItem[],
  laborSummary: LaborSummary,
  rental: RentalItem[],
  excavation: ExcavationItem[],
  travel: TravelCosts,
): Division[] {
  const divisions: Division[] = [];

  // ════════════════════════════════════════════════════
  // DIVISION 1: DC COLLECTION
  // ════════════════════════════════════════════════════
  const dcRouteIds = ['DC-STRING-HOME', 'DC-CMB-INV'];
  const dcWireMat = sumCommodityBySourceIds(commodity, dcRouteIds);
  const dcConduitMat = commodity
    .filter((i) => !i.isSection && i.section === 'Conduit' && dcRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);
  const dcTermMat = commodity
    .filter((i) => !i.isSection && i.section === 'Terminations' && dcRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);

  const modElecLabor = sumLaborBySection(labor, 'Module Electrical');
  const dcPullLabor = labor
    .filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source.startsWith('PULL-PV') || i.source === 'PULL-500AL'))
    .reduce((s, i) => s + i.laborCost, 0);
  const combinerLabor = sumLaborByIds(labor, ['EQ-CMB']);
  const dcTermLabor = labor
    .filter((i) => !i.isSection && i.section === 'Terminations' && (i.source === 'TERM-500' || i.task.includes('500 MCM')))
    .reduce((s, i) => s + i.laborCost, 0);
  const dcConduitLabor = labor
    .filter((i) => !i.isSection && i.section === 'Conduit Install' && (i.task.includes('DC') || i.task.includes('PVC-40 4"')))
    .reduce((s, i) => s + i.laborCost, 0);

  const div1Lines: ProposalLine[] = [
    { description: 'String Wiring (MC4 Terminations & Lead Dressing)', unit: 'LS', qty: 1, materialCost: 0, laborCost: modElecLabor, totalCost: modElecLabor },
    { description: 'DC Home Run Wire (10 AWG PV Wire)', unit: 'LS', qty: 1, materialCost: dcWireMat * 0.6, laborCost: dcPullLabor * 0.4, totalCost: dcWireMat * 0.6 + dcPullLabor * 0.4 },
    { description: 'DC Combiner Install & Wiring', unit: 'LS', qty: 1, materialCost: 0, laborCost: combinerLabor, totalCost: combinerLabor },
    { description: 'DC Feeder Cable (500 MCM AL)', unit: 'LS', qty: 1, materialCost: dcWireMat * 0.4, laborCost: dcPullLabor * 0.6, totalCost: dcWireMat * 0.4 + dcPullLabor * 0.6 },
    { description: 'DC Conduit & Fittings', unit: 'LS', qty: 1, materialCost: dcConduitMat, laborCost: dcConduitLabor, totalCost: dcConduitMat + dcConduitLabor },
    { description: 'DC Terminations & Connectors', unit: 'LS', qty: 1, materialCost: dcTermMat, laborCost: dcTermLabor, totalCost: dcTermMat + dcTermLabor },
  ];
  const div1Total = div1Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div1', name: 'Division 1: DC Collection', lines: div1Lines, subtotal: div1Total });

  // ════════════════════════════════════════════════════
  // DIVISION 2: AC COLLECTION
  // ════════════════════════════════════════════════════
  const acRouteIds = ['AC-INV-SWB', 'AC-SWB-MVXFMR', 'MV-XFMR-RISER'];
  const acWireMat = sumCommodityBySourceIds(commodity, acRouteIds);
  const acConduitMat = commodity
    .filter((i) => !i.isSection && i.section === 'Conduit' && acRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);
  const acTermMat = commodity
    .filter((i) => !i.isSection && i.section === 'Terminations' && acRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);

  const invLabor = sumLaborByIds(labor, ['EQ-INV']);
  const swbLabor = sumLaborByIds(labor, ['EQ-SWB']);
  const mvXfmrLabor = sumLaborByIds(labor, ['EQ-MVXFMR']);
  const acPullLabor = labor
    .filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source.startsWith('PULL-500AL-AC') || i.source === 'PULL-700AL' || i.source === 'PULL-1/0AL'))
    .reduce((s, i) => s + i.laborCost, 0);
  const acConduitLabor = labor
    .filter((i) => !i.isSection && i.section === 'Conduit Install' && (i.task.includes('RGS') || i.task.includes('3"')))
    .reduce((s, i) => s + i.laborCost, 0);
  const acTermLabor = labor
    .filter((i) => !i.isSection && i.section === 'Terminations' && (i.source === 'TERM-700' || i.source === 'TERM-MV' || i.task.includes('700') || i.task.includes('MV')))
    .reduce((s, i) => s + i.laborCost, 0);

  const div2Lines: ProposalLine[] = [
    { description: 'Inverter Install (Set, DC Wiring, AC Wiring)', unit: 'LS', qty: 1, materialCost: 0, laborCost: invLabor, totalCost: invLabor },
    { description: 'AC Feeder Cable (500 MCM AL to Switchboard)', unit: 'LS', qty: 1, materialCost: acWireMat * 0.3, laborCost: acPullLabor * 0.3, totalCost: acWireMat * 0.3 + acPullLabor * 0.3 },
    { description: 'AC Switchboard Install & Wiring', unit: 'LS', qty: 1, materialCost: 0, laborCost: swbLabor, totalCost: swbLabor },
    { description: 'MV Transformer Install & Wiring', unit: 'LS', qty: 1, materialCost: 0, laborCost: mvXfmrLabor, totalCost: mvXfmrLabor },
    { description: 'MV Circuit (1/0 AL MV-105 to Riser Pole)', unit: 'LS', qty: 1, materialCost: acWireMat * 0.7, laborCost: acPullLabor * 0.7, totalCost: acWireMat * 0.7 + acPullLabor * 0.7 },
    { description: 'AC/MV Conduit & Fittings', unit: 'LS', qty: 1, materialCost: acConduitMat, laborCost: acConduitLabor, totalCost: acConduitMat + acConduitLabor },
    { description: 'AC/MV Terminations & Kits', unit: 'LS', qty: 1, materialCost: acTermMat, laborCost: acTermLabor, totalCost: acTermMat + acTermLabor },
  ];
  const div2Total = div2Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div2', name: 'Division 2: AC Collection', lines: div2Lines, subtotal: div2Total });

  // ════════════════════════════════════════════════════
  // DIVISION 3: BOS ELECTRICAL
  // ════════════════════════════════════════════════════
  const auxRouteIds = ['AC-SWB-AUX1', 'AC-SWB-TM1', 'AC-SWB-TM2', 'AC-AUX1-PNL1', 'AC-AUX1-DAS', 'AC-AUX1-SITE', 'AC-AUX1-MC', 'AC-AUX1-OUT', 'CTRL-DAS'];
  const auxWireMat = sumCommodityBySourceIds(commodity, auxRouteIds);
  const auxConduitMat = commodity
    .filter((i) => !i.isSection && i.section === 'Conduit' && auxRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);
  const auxTermMat = commodity
    .filter((i) => !i.isSection && i.section === 'Terminations' && auxRouteIds.includes(i.source))
    .reduce((s, i) => s + i.totalPrice, 0);

  const auxPullLabor = labor
    .filter((i) => !i.isSection && i.section === 'Wire Pull' && (i.source === 'PULL-8CU' || i.source === 'PULL-10CU' || i.source === 'PULL-4CU' || i.source === 'PULL-12CU' || i.source === 'PULL-COMM'))
    .reduce((s, i) => s + i.laborCost, 0);
  const auxConduitLabor = labor
    .filter((i) => !i.isSection && i.section === 'Conduit Install' && (i.task.includes('EMT') || i.task.includes('1"')))
    .reduce((s, i) => s + i.laborCost, 0);
  const auxEqLabor = sumLaborByIds(labor, ['EQ-AUX', 'EQ-PNL', 'EQ-SMALL', 'EQ-BKR']);

  const gndMatTotal = sumCommodityBySection(commodity, 'Grounding');
  const gndLabor = sumLaborBySection(labor, 'Grounding');

  const dasCommMat = auxWireMat * 0.4; // DAS/SCADA portion
  const auxPowerMat = auxWireMat * 0.6;

  const div3Lines: ProposalLine[] = [
    { description: 'Aux Power Circuits (Aux Xfmr, Panels, Motors)', unit: 'LS', qty: 1, materialCost: auxPowerMat + auxConduitMat * 0.6, laborCost: auxEqLabor + auxPullLabor * 0.6 + auxConduitLabor * 0.6, totalCost: auxPowerMat + auxConduitMat * 0.6 + auxEqLabor + auxPullLabor * 0.6 + auxConduitLabor * 0.6 },
    { description: 'DAS / SCADA / Communications', unit: 'LS', qty: 1, materialCost: dasCommMat + auxConduitMat * 0.4, laborCost: auxPullLabor * 0.4 + auxConduitLabor * 0.4, totalCost: dasCommMat + auxConduitMat * 0.4 + auxPullLabor * 0.4 + auxConduitLabor * 0.4 },
    { description: 'Grounding System', unit: 'LS', qty: 1, materialCost: gndMatTotal, laborCost: gndLabor, totalCost: gndMatTotal + gndLabor },
    { description: 'BOS Terminations', unit: 'LS', qty: 1, materialCost: auxTermMat, laborCost: 0, totalCost: auxTermMat },
  ];
  const div3Total = div3Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div3', name: 'Division 3: BOS Electrical', lines: div3Lines, subtotal: div3Total });

  // ════════════════════════════════════════════════════
  // DIVISION 4: UNDERGROUND / CIVIL
  // ════════════════════════════════════════════════════
  const trenchExcItems = excavation.filter((e) => e.category.includes('Underground'));
  const trenchCost = trenchExcItems.reduce((s, i) => s + i.totalCost, 0);
  const pullPits = excavation.find((e) => e.id === 'EXC-PULLPIT');
  const eqPads = excavation.find((e) => e.id === 'EXC-EQPAD');
  const bollards = excavation.find((e) => e.id === 'EXC-BOLLARD');

  const trenchMatTotal = sumCommodityBySection(commodity, 'Trenching Materials');
  const trenchLabor = sumLaborBySection(labor, 'Trenching');

  const div4Lines: ProposalLine[] = [
    { description: 'Trenching (DC, AC, MV, Comm)', unit: 'LS', qty: 1, materialCost: trenchMatTotal, laborCost: trenchCost + trenchLabor, totalCost: trenchMatTotal + trenchCost + trenchLabor },
    { description: 'Pull Pits / Handholes (24x36 precast)', unit: 'EA', qty: pullPits?.quantity ?? 25, materialCost: pullPits?.totalCost ?? 16250, laborCost: 0, totalCost: pullPits?.totalCost ?? 16250 },
    { description: 'Equipment Pads (Concrete)', unit: 'EA', qty: eqPads?.quantity ?? 3, materialCost: eqPads?.totalCost ?? 13500, laborCost: 0, totalCost: eqPads?.totalCost ?? 13500 },
    { description: 'Bollards (Equipment Protection)', unit: 'EA', qty: bollards?.quantity ?? 12, materialCost: bollards?.totalCost ?? 4200, laborCost: 0, totalCost: bollards?.totalCost ?? 4200 },
  ];
  const div4Total = div4Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div4', name: 'Division 4: Underground / Civil', lines: div4Lines, subtotal: div4Total });

  // ════════════════════════════════════════════════════
  // DIVISION 5: TESTING & COMMISSIONING
  // ════════════════════════════════════════════════════
  const testItems = labor.filter((i) => !i.isSection && i.section === 'Testing & Commissioning');
  const stringTestLabor = testItems.find((i) => i.source === 'TEST-STRING')?.laborCost ?? 0;
  const invCommLabor = testItems.find((i) => i.source === 'TEST-INV')?.laborCost ?? 0;
  const meggerLabor = testItems.find((i) => i.source === 'TEST-MEGGER')?.laborCost ?? 0;
  const gndTestLabor = testItems.find((i) => i.source === 'TEST-GROUND')?.laborCost ?? 0;
  const relayLabor = testItems.find((i) => i.source === 'TEST-RELAY')?.laborCost ?? 0;
  const cmbTestLabor = testItems.find((i) => i.source === 'TEST-CMB')?.laborCost ?? 0;

  const div5Lines: ProposalLine[] = [
    { description: 'String Testing (Voc, Isc, Polarity)', unit: 'LS', qty: 1, materialCost: 0, laborCost: stringTestLabor + cmbTestLabor, totalCost: stringTestLabor + cmbTestLabor },
    { description: 'Inverter Commissioning Assist', unit: 'LS', qty: 1, materialCost: 0, laborCost: invCommLabor, totalCost: invCommLabor },
    { description: 'Megger / Insulation Resistance Testing', unit: 'LS', qty: 1, materialCost: 0, laborCost: meggerLabor, totalCost: meggerLabor },
    { description: 'Ground Resistance Test (Fall of Potential)', unit: 'LS', qty: 1, materialCost: 0, laborCost: gndTestLabor, totalCost: gndTestLabor },
    { description: 'Relay / Switchboard Functional Test', unit: 'LS', qty: 1, materialCost: 0, laborCost: relayLabor, totalCost: relayLabor },
  ];
  const div5Total = div5Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div5', name: 'Division 5: Testing & Commissioning', lines: div5Lines, subtotal: div5Total });

  // ════════════════════════════════════════════════════
  // DIVISION 6: GENERAL CONDITIONS
  // ════════════════════════════════════════════════════
  const rentalTotal = rental.reduce((s, i) => s + i.totalCost, 0);
  const supportMatTotal = sumCommodityBySection(commodity, 'Supports');
  const consumablesMatTotal = sumCommodityBySection(commodity, 'Miscellaneous Consumables');
  const labelLabor = sumLaborBySection(labor, 'Labels & Markups');
  const supervisionLabor = sumLaborBySection(labor, 'Supervision');
  const mobCost = laborSummary.mobilizationCost;

  const totalMH = laborSummary.totalMH;
  const kickerCostPerMH = travel.travelKicker;
  const kickerTotal = totalMH * kickerCostPerMH;

  const div6Lines: ProposalLine[] = [
    { description: 'Mobilization / Demobilization', unit: 'LS', qty: 1, materialCost: 0, laborCost: mobCost, totalCost: mobCost },
    { description: 'Supervision (Foreman + General Foreman)', unit: 'LS', qty: 1, materialCost: 0, laborCost: supervisionLabor, totalCost: supervisionLabor },
    { description: 'Equipment Rental', unit: 'LS', qty: 1, materialCost: rentalTotal, laborCost: 0, totalCost: rentalTotal },
    { description: 'Small Tools, Consumables & Supports', unit: 'LS', qty: 1, materialCost: supportMatTotal + consumablesMatTotal, laborCost: labelLabor, totalCost: supportMatTotal + consumablesMatTotal + labelLabor },
    { description: `Travel: Per Diem ($${travel.perDiemDaily}/day)`, unit: 'LS', qty: 1, materialCost: 0, laborCost: laborSummary.perDiemCost, totalCost: laborSummary.perDiemCost },
    { description: `Travel: Lodging ($${travel.lodgingNightly}/night)`, unit: 'LS', qty: 1, materialCost: 0, laborCost: laborSummary.lodgingCost, totalCost: laborSummary.lodgingCost },
    { description: `Travel: Kicker ($${kickerCostPerMH}/MH x ${fmtQty(totalMH, 0)} MH)`, unit: 'LS', qty: 1, materialCost: 0, laborCost: kickerTotal, totalCost: kickerTotal },
  ];
  const div6Total = div6Lines.reduce((s, l) => s + l.totalCost, 0);
  divisions.push({ id: 'div6', name: 'Division 6: General Conditions', lines: div6Lines, subtotal: div6Total });

  return divisions;
}

// ─── Component ─────────────────────────────────────────────────

export default function ProposalView({
  commodityItems,
  laborItems,
  laborSummary,
  rentalItems,
  excavationItems,
  travelCosts,
  totals,
  settings,
}: ProposalViewProps) {
  const divisions = buildDivisions(
    commodityItems,
    laborItems,
    laborSummary,
    rentalItems,
    excavationItems,
    travelCosts,
  );

  const grandTotal = divisions.reduce((s, d) => s + d.subtotal, 0);

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleDivision = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-1">
      {/* Table header */}
      <div className="bg-gray-800 text-white rounded-t-lg">
        <div className="grid grid-cols-12 gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide">
          <div className="col-span-5">Description</div>
          <div className="col-span-1 text-center">Unit</div>
          <div className="col-span-1 text-right">Qty</div>
          <div className="col-span-1 text-right">Material $</div>
          <div className="col-span-1 text-right">Labor $</div>
          <div className="col-span-1 text-right">Total $</div>
          <div className="col-span-2" />
        </div>
      </div>

      {/* Divisions */}
      {divisions.map((div) => {
        const isCollapsed = collapsed[div.id] ?? false;
        return (
          <div key={div.id} className="border border-gray-200 rounded-lg overflow-hidden">
            {/* Division Header */}
            <button
              onClick={() => toggleDivision(div.id)}
              className="w-full bg-primary-700 text-white hover:bg-primary-800 transition-colors"
            >
              <div className="grid grid-cols-12 gap-2 px-4 py-3 items-center">
                <div className="col-span-5 flex items-center gap-2 text-left font-bold text-sm">
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 flex-shrink-0" />
                  )}
                  {div.name}
                </div>
                <div className="col-span-1" />
                <div className="col-span-1" />
                <div className="col-span-1" />
                <div className="col-span-1" />
                <div className="col-span-1 text-right font-bold text-sm">{fmtCurrency(div.subtotal)}</div>
                <div className="col-span-2" />
              </div>
            </button>

            {/* Line Items */}
            {!isCollapsed && (
              <div>
                {div.lines.map((line, idx) => (
                  <div
                    key={idx}
                    className={`grid grid-cols-12 gap-2 px-4 py-2 text-sm ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    } border-t border-gray-100`}
                  >
                    <div className="col-span-5 text-gray-700">{line.description}</div>
                    <div className="col-span-1 text-center text-gray-500">{line.unit}</div>
                    <div className="col-span-1 text-right text-gray-600">{line.qty > 1 ? fmtQty(line.qty) : '--'}</div>
                    <div className="col-span-1 text-right text-gray-600">{fmtCurrency(line.materialCost)}</div>
                    <div className="col-span-1 text-right text-gray-600">{fmtCurrency(line.laborCost)}</div>
                    <div className="col-span-1 text-right font-medium text-gray-800">{fmtCurrency(line.totalCost)}</div>
                    <div className="col-span-2" />
                  </div>
                ))}
                {/* Division Subtotal */}
                <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-gray-100 border-t border-gray-200 text-sm font-semibold">
                  <div className="col-span-5 text-gray-700">Subtotal</div>
                  <div className="col-span-1" />
                  <div className="col-span-1" />
                  <div className="col-span-1 text-right text-gray-600">
                    {fmtCurrency(div.lines.reduce((s, l) => s + l.materialCost, 0))}
                  </div>
                  <div className="col-span-1 text-right text-gray-600">
                    {fmtCurrency(div.lines.reduce((s, l) => s + l.laborCost, 0))}
                  </div>
                  <div className="col-span-1 text-right text-gray-800">{fmtCurrency(div.subtotal)}</div>
                  <div className="col-span-2" />
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* ═══ Subtotal + Tax + Overhead + Markup ═══ */}
      <div className="border border-gray-300 rounded-lg overflow-hidden mt-2">
        {/* Subtotal (before tax/OH/markup) */}
        <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-gray-200 text-sm font-bold border-b border-gray-300">
          <div className="col-span-9 text-gray-700">SUBTOTAL (Before Tax / Overhead / Markup)</div>
          <div className="col-span-1 text-right text-gray-900">{fmtCurrency(grandTotal)}</div>
          <div className="col-span-2" />
        </div>

        {/* Material Tax */}
        {totals && settings && settings.materialTaxRate > 0 && (
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-white text-sm border-b border-gray-100">
            <div className="col-span-7 text-gray-700">Material Tax ({settings.materialTaxRate}%)</div>
            <div className="col-span-2 text-right text-gray-500 text-xs">
              {fmtCurrency(totals.materialSubtotal)} material × {settings.materialTaxRate}%
            </div>
            <div className="col-span-1 text-right font-medium text-gray-800">{fmtCurrency(totals.materialTax)}</div>
            <div className="col-span-2" />
          </div>
        )}

        {/* Overhead */}
        {totals && settings && settings.overheadRate > 0 && (
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 text-sm border-b border-gray-100">
            <div className="col-span-7 text-gray-700">Overhead ({settings.overheadRate}%)</div>
            <div className="col-span-2 text-right text-gray-500 text-xs">
              {fmtCurrency(totals.subtotal)} subtotal × {settings.overheadRate}%
            </div>
            <div className="col-span-1 text-right font-medium text-gray-800">{fmtCurrency(totals.overhead)}</div>
            <div className="col-span-2" />
          </div>
        )}

        {/* Markup / Profit */}
        {totals && settings && settings.markupRate > 0 && (
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-white text-sm border-b border-gray-100">
            <div className="col-span-7 text-gray-700">Markup / Profit ({settings.markupRate}%)</div>
            <div className="col-span-2 text-right text-gray-500 text-xs">
              {fmtCurrency(totals.subtotal + totals.overhead)} × {settings.markupRate}%
            </div>
            <div className="col-span-1 text-right font-medium text-gray-800">{fmtCurrency(totals.markup)}</div>
            <div className="col-span-2" />
          </div>
        )}

        {/* Grand Total */}
        <div className="bg-gray-900 text-white">
          <div className="grid grid-cols-12 gap-2 px-4 py-4 font-bold">
            <div className="col-span-9 text-lg">GRAND TOTAL</div>
            <div className="col-span-1 text-right text-lg text-solar-400">
              {fmtCurrency(totals ? totals.grandTotal : grandTotal)}
            </div>
            <div className="col-span-2" />
          </div>
        </div>
      </div>
    </div>
  );
}

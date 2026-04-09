import * as XLSX from 'xlsx';
import type { SolarProjectInputs } from '../types/solar';
import type { EstimateTotals } from '../App';
import type { EstimateSettingsData } from './EstimateSettings';
import { Download } from 'lucide-react';

interface DivisionTotal {
  name: string;
  total: number;
  color: string;
}

interface Props {
  inputs: SolarProjectInputs;
  totals: EstimateTotals;
  settings: EstimateSettingsData;
  divisions: DivisionTotal[];
  dcKw: number;
  acKw: number;
}

export default function ExportButton({ inputs, totals, settings, divisions, dcKw, acKw }: Props) {

  const handleExport = () => {
    const wb = XLSX.utils.book_new();
    const p = inputs.project;
    const effectiveRate = settings.laborRate + settings.travelKicker;

    // ── Helper: distribute overhead/markup/tax proportionally across divisions ──
    const divSubtotal = divisions.reduce((s, d) => s + d.total, 0);
    const taxOhMarkup = totals.materialTax + totals.overhead + totals.markup;

    const divisionsWithMarkup = divisions.map(d => {
      const share = divSubtotal > 0 ? d.total / divSubtotal : 0;
      return {
        name: d.name,
        baseTotal: d.total,
        allocated: Math.round((d.total + share * taxOhMarkup) * 100) / 100,
      };
    });
    const allocatedTotal = divisionsWithMarkup.reduce((s, d) => s + d.allocated, 0);

    // ═══════════════════════════════════════════════════════════
    // SHEET 1: CLIENT PROPOSAL (clean, one price per division)
    // ═══════════════════════════════════════════════════════════
    const proposalData: (string | number | null)[][] = [];

    // Header block
    proposalData.push(['DAVIS ELECTRICAL', null, null, null, null]);
    proposalData.push(['SOLAR ELECTRICAL PROPOSAL', null, null, null, null]);
    proposalData.push([]);
    proposalData.push(['Project:', p.name]);
    proposalData.push(['Location:', p.location]);
    proposalData.push(['Owner:', p.owner]);
    proposalData.push(['Developer:', p.developer]);
    proposalData.push(['Engineer:', p.engineer]);
    proposalData.push(['Date:', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })]);
    proposalData.push([]);

    // System info
    proposalData.push(['SYSTEM INFORMATION']);
    proposalData.push(['DC System Size:', `${dcKw.toLocaleString()} kW`]);
    proposalData.push(['AC System Size:', `${acKw.toLocaleString()} kW`]);
    proposalData.push(['DC/AC Ratio:', (dcKw / acKw).toFixed(2)]);
    proposalData.push(['Modules:', `${inputs.module.manufacturer} ${inputs.module.model} (${inputs.module.wattage}W)`]);
    proposalData.push(['Inverters:', `${inputs.inverter.manufacturer} ${inputs.inverter.model} (${inputs.inverter.acRatingKw}kW)`]);
    proposalData.push(['Racking:', `${inputs.racking.manufacturer} ${inputs.racking.model}`]);
    proposalData.push([]);

    // Scope / Proposal pricing
    proposalData.push(['ELECTRICAL SCOPE OF WORK — LUMP SUM PRICING']);
    proposalData.push([]);
    proposalData.push(['Division', 'Description', 'Total Price']);

    for (let i = 0; i < divisionsWithMarkup.length; i++) {
      const d = divisionsWithMarkup[i];
      const descriptions: Record<string, string> = {
        'DC Collection': 'String wiring, DC home runs, combiner installation & wiring, DC feeder cable, DC conduit & fittings',
        'AC Collection': 'Inverter installation & wiring, AC feeders, switchboard installation, MV transformer installation, MV circuit to POI',
        'BOS Electrical': 'Auxiliary power circuits, DAS/SCADA/communications, grounding system, site monitoring',
        'Underground / Civil': 'Trenching & backfill, conduit installation, pull pits & handholes, equipment pads, bollards',
        'Testing & Commissioning': 'String testing, insulation resistance testing, inverter commissioning assist, ground resistance test, relay testing',
        'General Conditions': 'Mobilization/demobilization, supervision, equipment rental, small tools & consumables, travel & per diem',
      };
      proposalData.push([
        `Division ${i + 1}: ${d.name}`,
        descriptions[d.name] || '',
        d.allocated,
      ]);
    }

    proposalData.push([]);
    proposalData.push(['', 'TOTAL CONTRACT PRICE', allocatedTotal]);
    proposalData.push([]);
    proposalData.push(['', '$/Watt DC', Math.round((allocatedTotal / (dcKw * 1000)) * 1000) / 1000]);
    proposalData.push(['', '$/Watt AC', Math.round((allocatedTotal / (acKw * 1000)) * 1000) / 1000]);

    // Scope notes
    proposalData.push([]);
    proposalData.push(['SCOPE INCLUSIONS']);
    proposalData.push(['', 'All commodity electrical material (wire, conduit, fittings, terminations, grounding)']);
    proposalData.push(['', 'All electrical labor for installation per contract drawings']);
    proposalData.push(['', 'Underground trenching, conduit, backfill per electrical scope']);
    proposalData.push(['', 'Equipment pads and pull pits per electrical scope']);
    proposalData.push(['', 'Equipment rental (cranes, trenchers, forklifts, etc.)']);
    proposalData.push(['', 'String testing, insulation testing, commissioning assist']);
    proposalData.push(['', 'Supervision (working foreman and general foreman)']);
    proposalData.push(['', 'Travel, per diem, and lodging for crew']);
    proposalData.push([]);
    proposalData.push(['SCOPE EXCLUSIONS']);
    proposalData.push(['', 'All major equipment (modules, inverters, combiners, transformers, switchboard, panels, DAS) — Owner provided']);
    proposalData.push(['', 'Mechanical racking installation (covered under mechanical contract)']);
    proposalData.push(['', 'Civil site work beyond electrical trenching scope']);
    proposalData.push(['', 'Utility interconnection beyond customer riser pole']);
    proposalData.push(['', 'Permit fees and engineering']);
    proposalData.push(['', 'Bonds (if required, to be quoted separately)']);

    const ws1 = XLSX.utils.aoa_to_sheet(proposalData);
    ws1['!cols'] = [{ wch: 35 }, { wch: 75 }, { wch: 18 }];
    // Merge title cells
    ws1['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Proposal');

    // ═══════════════════════════════════════════════════════════
    // SHEET 2: INTERNAL COST BREAKDOWN (for Nate's eyes only)
    // ═══════════════════════════════════════════════════════════
    const internalData: (string | number | null)[][] = [
      ['INTERNAL COST BREAKDOWN — DO NOT SHARE WITH CLIENT'],
      [],
      ['COST CATEGORY', 'AMOUNT'],
      ['Commodity Material', totals.materialSubtotal],
      [`Material Tax (${settings.materialTaxRate}%)`, totals.materialTax],
      ['Labor (' + totals.totalMH.toLocaleString() + ' MH @ $' + effectiveRate + '/hr)', totals.laborCost],
      ['Equipment Rental', totals.equipmentRental],
      ['Underground / Excavation', totals.excavation],
      ['Travel / Per Diem / Lodging', totals.travelCost],
      [],
      ['SUBTOTAL', totals.subtotal],
      [`Overhead (${settings.overheadRate}%)`, totals.overhead],
      [`Markup / Profit (${settings.markupRate}%)`, totals.markup],
      [],
      ['GRAND TOTAL', totals.grandTotal],
      [],
      ['LABOR DETAIL'],
      ['Total Man-Hours', totals.totalMH],
      ['Base Labor Rate', settings.laborRate],
      ['Travel Kicker', settings.travelKicker],
      ['Effective Rate', effectiveRate],
      ['Crew Size', settings.crewSize],
      ['Man-Days (10hr)', Math.round(totals.totalMH / 10)],
      ['Calendar Days', Math.round(totals.totalMH / 10 / settings.crewSize)],
      ['Weeks on Site', Math.round(totals.totalMH / 10 / settings.crewSize / 5)],
      [],
      ['METRICS'],
      ['$/Watt DC', Math.round((totals.grandTotal / (dcKw * 1000)) * 1000) / 1000],
      ['$/Watt AC', Math.round((totals.grandTotal / (acKw * 1000)) * 1000) / 1000],
      ['Material % of Total', Math.round((totals.materialSubtotal / totals.grandTotal) * 1000) / 10 + '%'],
      ['Labor % of Total', Math.round((totals.laborCost / totals.grandTotal) * 1000) / 10 + '%'],
    ];

    const ws2 = XLSX.utils.aoa_to_sheet(internalData);
    ws2['!cols'] = [{ wch: 45 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Internal Breakdown');

    // ═══════════════════════════════════════════════════════════
    // SHEET 3: DIVISION DETAIL (division-by-division breakdown)
    // ═══════════════════════════════════════════════════════════
    const divData: (string | number | null)[][] = [
      ['DIVISION COST ALLOCATION'],
      [],
      ['Division', 'Base Cost', 'Allocated Tax/OH/Markup', 'Client Price', '% of Total'],
    ];
    for (const d of divisionsWithMarkup) {
      const addOn = d.allocated - d.baseTotal;
      divData.push([
        d.name,
        Math.round(d.baseTotal * 100) / 100,
        Math.round(addOn * 100) / 100,
        d.allocated,
        Math.round((d.allocated / allocatedTotal) * 1000) / 10 + '%',
      ]);
    }
    divData.push([]);
    divData.push(['TOTAL', null, null, allocatedTotal, '100%']);

    const ws3 = XLSX.utils.aoa_to_sheet(divData);
    ws3['!cols'] = [{ wch: 30 }, { wch: 16 }, { wch: 24 }, { wch: 16 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws3, 'Division Detail');

    // ═══════════════════════════════════════════════════════════
    // SHEET 4: CLARIFICATIONS, INCLUSIONS & EXCLUSIONS
    // ═══════════════════════════════════════════════════════════
    const manDays = Math.round(totals.totalMH / 10);
    const calDays = Math.round(manDays / settings.crewSize);
    const wks = Math.round(calDays / 5);

    const clarData: (string | null)[][] = [
      ['CLARIFICATIONS, INCLUSIONS & EXCLUSIONS'],
      ['Girard Solar — 2,566.8 kW DC / 2,000 kW AC Solar PV System'],
      ['Enterprise Dr, Girard, KS 66743 (Crawford County)'],
      [],
      ['Basis of Estimate: Castillo Engineering Services LLC — 90% Sealed Electrical Drawings, Rev 0, dated March 20, 2026.'],
      ['Drawing set E-001 through E-302. Project ID 259-359. EOR: Ermocrates Castillo, PE (KS License #27429).'],
      [],
      ['═══════════════════════════════════════════════════════════════'],
      ['SCOPE INCLUSIONS'],
      ['═══════════════════════════════════════════════════════════════'],
      [],
      ['1. COMMODITY ELECTRICAL MATERIAL (All Material Provided by Contractor)'],
      [null, 'PV Wire USE-2, 10 AWG CU, 2000V — string home runs from tracker rows to DC combiners per sheet E-300'],
      [null, 'DC feeder cable: XHHW-2, 500 MCM AL from DC combiners to inverters per sheet E-301'],
      [null, 'AC feeder cable: XHHW-2, 500 MCM AL from inverters to AC switchboard per E-301'],
      [null, 'AC feeder cable: XHHW-2, 700 MCM AL (9 parallel sets) from AC switchboard to MV transformer per E-301'],
      [null, 'MV cable: MV-105, 1/0 AL, 15kV, 133% insulation from MV transformer to customer riser pole per E-302'],
      [null, 'All branch circuit wiring: THWN-2, 4 AWG through 12 AWG CU for auxiliary loads per E-302'],
      [null, 'CAT6 shielded outdoor communication cable and fiber optic for DAS/SCADA system'],
      [null, 'All EGC sized per NEC 250.122 | PVC Sch 40 conduit (1"-4") | EMT (1/2"-1") | Rigid steel (4")'],
      [null, 'All fittings, terminations (Burndy compression lugs, MC4, 3M QT-III MV kits), wire clips, pull boxes'],
      [null, 'Grounding materials: ground rods, clamps, #6/#4 bare CU wire, WEEB clips, Cadweld, bus bars'],
      [null, 'Underground warning tape, sand bedding, labels (Brady BMP21), consumables'],
      [],
      ['2. ELECTRICAL LABOR (All Installation Labor Provided by Contractor)'],
      [null, 'String formation: MC4 terminations & lead dressing for 5,520 modules (920 strings x 6 modules/string)'],
      [null, 'Module grounding bonds (WEEB clips) for 5,520 modules'],
      [null, 'String harness assembly & install: (12) 4-string and (109) 8-string harnesses'],
      [null, 'DC home run wire pull ~38,000 LF per E-300 | DC combiner install & wiring for 77 combiners'],
      [null, 'DC feeder cable pull: 500 MCM AL in 4" PVC — 10 circuits, ~5,660 LF total per E-301'],
      [null, 'Inverter setting, DC wiring, AC wiring for 10 Solectria XGI1500-200-480-DCG units'],
      [null, 'AC switchboard setting & wiring (ABB ReliaGear) | MV transformer setting & wiring (Howard 2550 kVA)'],
      [null, 'All aux equipment install: transformers, panels, UPS, DAS, GPS, motor controller, outlets, SPD, breaker'],
      [null, 'All conduit install, wire pulling, termination | Complete grounding system | DAS/SCADA cabling'],
      [null, 'NEC 690 labeling of all strings, combiners, disconnects, inverters, warning placards'],
      [],
      ['3. UNDERGROUND / CIVIL (Electrical Scope Only)'],
      [null, 'DC string home run trench: ~3,800 LF at 24" depth | DC feeder trench: ~5,660 LF at 36" depth'],
      [null, 'AC motor trench: ~960 LF at 24" | MV trench: ~420 LF at 36" | Comm trench: ~2,875 LF at 24"'],
      [null, 'Backfill, compaction, sand bedding | 25 pull pits/handholes | 3 equipment pads | 12 bollards'],
      [],
      ['4. TESTING & COMMISSIONING'],
      [null, 'String testing (Voc, Isc, polarity) all 920 strings | Combiner verification all 77 units'],
      [null, 'Megger testing all circuits | Inverter commissioning assist (10 units) | Ground resistance test (IEEE 81)'],
      [null, 'Switchboard relay/breaker functional test | As-built redline documentation'],
      [],
      ['5. GENERAL CONDITIONS'],
      [null, `Mobilization: Denver, CO to Girard, KS (~530 mi one-way) — 2 round trips for ${settings.crewSize}-man crew`],
      [null, 'Working foreman (12% of field MH) full time | General foreman (5%) periodic oversight'],
      [null, 'Equipment rental: trencher, mini excavator, skid steer, compactor, 25-ton crane (3 days), RT forklift, boom lift, cable puller, tugger, reel stands, generator, job trailer, conex, restrooms, water trailer'],
      [null, `Per diem: $${settings.perDiemDaily}/day (GSA CONUS rate, Crawford County KS) | Lodging: $${settings.lodgingNightly}/night (Girard/Pittsburg area)`],
      [null, `Travel kicker: $${settings.travelKicker}/hr per electrician for out-of-state work`],
      [],
      ['═══════════════════════════════════════════════════════════════'],
      ['SCOPE EXCLUSIONS — NOT INCLUDED IN CONTRACT PRICE'],
      ['═══════════════════════════════════════════════════════════════'],
      [],
      ['1. OWNER-PROVIDED EQUIPMENT (All Major Equipment by Others)'],
      [null, 'PV Modules: (5,520) First Solar FS-6-465A-B-P, 465W — delivery & unloading by owner'],
      [null, 'Inverters: (10) Solectria XGI1500-200-480-DCG — delivery to pad by owner'],
      [null, 'DC Combiners: (77) 1500VDC, 12-input, 400A, NEMA 3R — delivery by owner'],
      [null, 'AC Switchboard: (1) ABB ReliaGear 3000A 480/277V — delivery by owner'],
      [null, 'MV Transformer: (1) Howard Industries 2550 kVA 12.47kV/480V — delivery by owner'],
      [null, 'Main Breaker, Aux Transformers (2), Aux Panels (2), DAS, GPS, UPS, SPD, Motor Controller, Outlets — all by owner'],
      [null, 'Tracker racking: ATI DuraTrack — mechanical installation by others'],
      [],
      ['2. MECHANICAL SCOPE'],
      [null, 'Racking/tracker mechanical installation | Module mechanical mounting | Pier driving & structural assembly'],
      [],
      ['3. CIVIL & SITE WORK (Beyond Electrical Scope)'],
      [null, 'Site grading/clearing | Access roads | Perimeter fencing | Stormwater/SWPPP | Geotech | Final restoration'],
      [],
      ['4. UTILITY & INTERCONNECTION'],
      [null, 'Work beyond customer riser pole w/ GOAB switch | Utility recloser & metering | OH MV line work | Revenue meter'],
      [],
      ['5. ENGINEERING, PERMITS & ADMIN'],
      [null, 'Electrical engineering design | Building/electrical permits & fees | Structural engineering | Bonds | Project insurance'],
      [],
      ['6. OEM COMMISSIONING'],
      [null, 'Solectria factory commissioning (contractor provides support) | DAS programming (Also Energy) | Revenue meter programming'],
      [],
      ['═══════════════════════════════════════════════════════════════'],
      ['CLARIFICATIONS & ASSUMPTIONS'],
      ['═══════════════════════════════════════════════════════════════'],
      [],
      ['DRAWING BASIS'],
      [null, 'Based on 90% sealed drawings Rev 0 dated 3/20/2026. Changes at IFC will be addressed via change order.'],
      [null, 'Cable routing per E-300/E-301/E-302 with 20% waste factor. Conduit sized per NEC Ch 9 Table 1 (40% fill).'],
      [null, 'All work per NEC 2017 (KS adopted), 2018 IFC, 2018 IBC as noted on E-002.'],
      [],
      ['LABOR & SCHEDULE'],
      [null, `Estimated ${totals.totalMH.toLocaleString()} total MH | ${settings.crewSize}-man crew | 10-hr days, 5 days/wk | ~${calDays} days (~${wks} weeks)`],
      [null, `Labor rate: $${settings.laborRate}/hr base + $${settings.travelKicker}/hr kicker = $${effectiveRate}/hr effective`],
      [null, 'Overtime not included. Weekend/accelerated work billed at 1.5x. 2 weeks advance notice for mobilization.'],
      [],
      ['SITE CONDITIONS'],
      [null, 'Owner provides clear graded access & laydown area prior to mob. Existing UG utilities to be marked by owner.'],
      [null, 'Stable soil assumed. Rock, caliche, or high water table = additional cost. Equipment delivered to site by owner.'],
      [],
      ['COMMERCIAL'],
      [null, 'Proposal valid 30 days. Material prices subject to copper/AL/PVC commodity markets beyond 30 days.'],
      [null, 'Progress billing monthly by % completion per division. Retainage 5% max, released at substantial completion.'],
      [null, 'Change orders for scope changes, IFC revisions, or differing site conditions at contract rate + material + markup.'],
      [null, settings.materialTaxRate > 0 ? `Sales tax included at ${settings.materialTaxRate}%.` : 'Sales tax TBD — KS renewable energy exemption per K.S.A. 79-3606(tt) may apply.'],
      [],
      ['PROJECT-SPECIFIC NOTES'],
      [null, 'Riser pole w/ GOAB switch at SE corner per E-010 — MV cable to pole included, pole install by others.'],
      [null, 'Isolation fence panel per E-010 — excluded, assumed under civil/fencing contract.'],
      [null, 'Tracker motor circuits: 2 circuits from switchboard (600 LF + 200 LF per E-302). Controllers by owner.'],
      [null, 'Inverters co-located with switchboard per E-100 — short AC runs assumed. Layout change = cable qty change.'],
      [null, 'String labels per E-002 Note 12: I-C-H-S-P format. Brady BMP21 with B-595 outdoor vinyl.'],
      [null, 'Grounding: WEEB clips (5,520) + Cadweld One-Shot at rod/bus connections + #6 bare CU ground ring.'],
    ];

    const ws4 = XLSX.utils.aoa_to_sheet(clarData);
    ws4['!cols'] = [{ wch: 12 }, { wch: 110 }];
    ws4['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 1 } },
      { s: { r: 4, c: 0 }, e: { r: 4, c: 1 } },
      { s: { r: 5, c: 0 }, e: { r: 5, c: 1 } },
    ];
    XLSX.utils.book_append_sheet(wb, ws4, 'Clarifications');

    const filename = `${p.name.replace(/\s+/g, '_')}_Electrical_Proposal.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium shadow-sm transition-colors"
    >
      <Download className="w-4 h-4" />
      Export Proposal
    </button>
  );
}

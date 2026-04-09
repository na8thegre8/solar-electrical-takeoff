import type { SolarProjectInputs, TakeoffLineItem, TakeoffSummary } from '../types/solar';
import { DEFAULT_MATERIAL_COSTS, DEFAULT_LABOR_COSTS } from '../data/defaults';

let idCounter = 0;
const nextId = () => `item-${++idCounter}`;

function section(name: string): TakeoffLineItem {
  return {
    id: nextId(),
    section: name,
    code: '',
    equipment: name,
    description: '',
    specification: '',
    unit: '',
    quantity: 0,
    materialUnitCost: 0,
    materialTotal: 0,
    laborUnitCost: 0,
    laborTotal: 0,
    totalCost: 0,
    notes: '',
    isSection: true,
    isEditable: false,
  };
}

function line(
  sec: string,
  code: string,
  equipment: string,
  description: string,
  specification: string,
  unit: string,
  quantity: number,
  matCostKey: string,
  labCostKey: string,
  notes = '',
  matCostOverride?: number,
  labCostOverride?: number,
): TakeoffLineItem {
  const matUnit = matCostOverride ?? DEFAULT_MATERIAL_COSTS[matCostKey] ?? 0;
  const labUnit = labCostOverride ?? DEFAULT_LABOR_COSTS[labCostKey] ?? 0;
  const qty = Math.round(quantity * 100) / 100;
  return {
    id: nextId(),
    section: sec,
    code,
    equipment,
    description,
    specification,
    unit,
    quantity: qty,
    materialUnitCost: matUnit,
    materialTotal: Math.round(qty * matUnit * 100) / 100,
    laborUnitCost: labUnit,
    laborTotal: Math.round(qty * labUnit * 100) / 100,
    totalCost: Math.round(qty * (matUnit + labUnit) * 100) / 100,
    notes,
    isSection: false,
    isEditable: true,
  };
}

export function calculateTakeoff(inputs: SolarProjectInputs): TakeoffLineItem[] {
  idCounter = 0;
  const { project, module: mod, inverter: inv, racking, combiner, harnesses, cableRuns, equipment } = inputs;
  const items: TakeoffLineItem[] = [];

  // ── Derived quantities ──
  const totalModules = Math.ceil((project.targetDcKw * 1000) / mod.wattage);
  const totalStrings = Math.ceil(totalModules / mod.modulesPerString);
  const totalInverters = Math.ceil(project.targetAcKw / inv.acRatingKw);
  const stringsPerCombiner = combiner.stringsPerInput * combiner.inputsPerCombiner;
  const totalCombiners = Math.ceil(totalStrings / stringsPerCombiner);
  const primaryArrays = Math.floor(totalModules / racking.primaryArraySize);
  const remainderModules = totalModules - primaryArrays * racking.primaryArraySize;
  const secondaryArrays = racking.secondaryArraySize > 0 && remainderModules > 0
    ? Math.ceil(remainderModules / racking.secondaryArraySize) : 0;
  const totalRows = primaryArrays + secondaryArrays;
  const totalRowLengthPrimary = primaryArrays * racking.rowLengthPrimary;
  const totalRowLengthSecondary = secondaryArrays * racking.rowLengthSecondary;
  const trackerMotors = Math.ceil(totalRows / racking.maxRowsPerMotor);
  const moduleMatCost = mod.wattage * (DEFAULT_MATERIAL_COSTS['PV Module'] ?? 0.22);

  // ═══════════════════════════════════════════
  // SECTION: PV MODULES
  // ═══════════════════════════════════════════
  items.push(section('PV MODULES'));
  items.push(line(
    'PV MODULES', '', 'PV Modules',
    `${mod.manufacturer} ${mod.model}`,
    `${mod.wattage}W STC, Mech Install (Covered Under Mechanical)`,
    'EA', totalModules,
    '', 'PV Module Install',
    '', moduleMatCost, undefined,
  ));
  items.push(line(
    'PV MODULES', '', 'PV Modules',
    `${mod.manufacturer} ${mod.model}`,
    'String Formation - MC4 Leads and Terminations',
    'EA', totalModules,
    'MC4 Connector Pair', 'String Formation',
  ));
  items.push(line(
    'PV MODULES', '', 'PV Modules',
    'Module Qty Per String', '', 'EA', mod.modulesPerString,
    '', '', 'Design parameter', 0, 0,
  ));
  items.push(line(
    'PV MODULES', '', 'PV Modules',
    'No of Strings', '', 'EA', totalStrings,
    '', '', 'Calculated', 0, 0,
  ));

  // String Harnesses
  for (const h of harnesses) {
    const matKey = `String Harness - ${h.stringsPerHarness}`;
    items.push(line(
      'PV MODULES', '', 'String Harnesses',
      h.label, `${h.stringsPerHarness}-String Harness`,
      'EA', h.quantity,
      matKey, 'String Harness Install',
    ));
  }

  // ═══════════════════════════════════════════
  // SECTION: RACKING
  // ═══════════════════════════════════════════
  items.push(section('RACKING'));
  items.push(line(
    'RACKING', '', 'Tracker Arrays',
    `${racking.manufacturer} ${racking.model}`,
    `${racking.primaryArraySize} Modules`,
    'EA', primaryArrays,
    'Tracker Array - 96', 'Tracker Array Install - 96',
  ));
  if (secondaryArrays > 0) {
    items.push(line(
      'RACKING', '', 'Tracker Arrays',
      `${racking.manufacturer} ${racking.model}`,
      `${racking.secondaryArraySize} Modules`,
      'EA', secondaryArrays,
      'Tracker Array - 48', 'Tracker Array Install - 48',
    ));
  }
  items.push(line(
    'RACKING', '', 'Row Lengths',
    `Total Row Length - ${racking.primaryArraySize} Modules`,
    `${racking.rowLengthPrimary} ft per row`,
    'FT', totalRowLengthPrimary,
    '', '', 'Calculated', 0, 0,
  ));
  if (secondaryArrays > 0) {
    items.push(line(
      'RACKING', '', 'Row Lengths',
      `Total Row Length - ${racking.secondaryArraySize} Modules`,
      `${racking.rowLengthSecondary} ft per row`,
      'FT', totalRowLengthSecondary,
      '', '', 'Calculated', 0, 0,
    ));
  }
  items.push(line(
    'RACKING', '', 'Rows and Lengths',
    'No of Rows', '', '', totalRows,
    '', '', 'Calculated', 0, 0,
  ));
  items.push(line(
    'RACKING', '', 'Tracker Motors',
    'Tracker Motors',
    `Max ${racking.maxRowsPerMotor} rows per motor`,
    'EA', trackerMotors,
    'Tracker Motor', 'Tracker Motor Install',
  ));

  // ═══════════════════════════════════════════
  // SECTION: DC COLLECTION
  // ═══════════════════════════════════════════
  items.push(section('DC COLLECTION'));

  // DC String Wire
  const dcStringRun = cableRuns.find(r => r.description.includes('String Harnesses to Combiners'));
  if (dcStringRun) {
    items.push(line(
      'DC COLLECTION', dcStringRun.code, 'DC String Wire',
      dcStringRun.description,
      `${dcStringRun.gaugeOrSize} ${dcStringRun.conductorType}`,
      'FT', dcStringRun.totalFeet,
      'DC-CU-10AWG', 'Cable Install DC-10AWG',
      dcStringRun.source,
    ));
  }

  // Combiners
  items.push(line(
    'DC COLLECTION', '', 'Combiners',
    'DC Combiner Install / Grounding',
    `${combiner.voltage}VDC, UL 1741, ${combiner.enclosureRating}, ${combiner.ampRating}A, ${combiner.inputsPerCombiner} Inputs, ${combiner.fuseRating}A Fused`,
    'EA', totalCombiners,
    'DC Combiner Box', 'DC Combiner Install',
  ));
  items.push(line(
    'DC COLLECTION', '', 'Combiner Fusing',
    'Combiner Fusing (String)',
    `Total strings: ${totalStrings}`,
    'EA', totalStrings,
    'Combiner Fuse 30A', 'Combiner Fuse Install',
  ));
  items.push(line(
    'DC COLLECTION', '', 'Grounding',
    'Mechanical Lug Grounding', '', 'EA', 1,
    'Grounding Kit', 'Grounding Kit Install',
  ));

  // ═══════════════════════════════════════════
  // SECTION: INVERTERS
  // ═══════════════════════════════════════════
  items.push(section('INVERTERS'));
  items.push(line(
    'INVERTERS', '', 'Inverter',
    `${inv.manufacturer} ${inv.model}`,
    `${inv.acRatingKw}kW AC, ${inv.voltage}V ${inv.phases}PH, FLA=${inv.fla}A${inv.hasDcDisconnect ? ', w/ Integrated DC Disconnect' : ''}`,
    'EA', totalInverters,
    'Inverter 200kW', 'Inverter Install',
  ));
  items.push(line(
    'INVERTERS', '', 'Inverter',
    'Inverter - Skid - Install', 'Inverter Skid Install',
    'EA', totalInverters,
    'Inverter Skid Install', 'Inverter Install',
    '', 0, 0,
  ));
  items.push(line(
    'INVERTERS', '', 'Inverter',
    'Inverter - Skid - Wiring', 'Inverter Skid Wiring',
    'EA', totalInverters,
    'Inverter Skid Wiring', 'Inverter Wiring',
    '', 0, undefined,
  ));

  // ═══════════════════════════════════════════
  // SECTION: MAJOR EQUIPMENT
  // ═══════════════════════════════════════════
  items.push(section('MAJOR EQUIPMENT'));
  const equipmentCosts: Record<string, { mat: string; lab: string; labCost?: number }> = {
    'AC Switchboard': { mat: 'AC Switchboard', lab: '', labCost: 3500 },
    'Aux Transformer #1': { mat: 'Aux Transformer 10kVA', lab: '', labCost: 1200 },
    'Aux Panel #1': { mat: 'Aux Panel 125A', lab: '', labCost: 450 },
    'UPS': { mat: 'UPS', lab: 'Equipment Install Small' },
    'DAS Controller': { mat: 'DAS Controller', lab: '', labCost: 1200 },
    'Site Data Controller': { mat: 'Site Data Controller', lab: 'Equipment Install Small' },
    'GPS': { mat: 'GPS', lab: 'Equipment Install Small' },
    'Motor Controller': { mat: 'Motor Controller', lab: 'Equipment Install Medium' },
    'Outlets': { mat: 'Outlets', lab: 'Equipment Install Small' },
    'SPD': { mat: 'SPD', lab: 'Equipment Install Small' },
    'Aux Transformer #2': { mat: 'Aux Transformer 3kVA', lab: 'Equipment Install Medium' },
    'Aux Panel #2': { mat: 'Aux Panel 150A', lab: 'Equipment Install Small' },
    'MV Transformer': { mat: 'MV Transformer 2550kVA', lab: 'Equipment Install Large' },
    'Main Breaker': { mat: 'Main Breaker 4000A', lab: 'Equipment Install Medium' },
  };

  for (const eq of equipment) {
    const costs = equipmentCosts[eq.category] ?? { mat: '', lab: 'Equipment Install Small' };
    items.push(line(
      'MAJOR EQUIPMENT', '', eq.category,
      eq.description, eq.specification,
      eq.unit, eq.quantity,
      costs.mat, costs.lab,
      '', undefined, costs.labCost,
    ));
  }
  // Priority Power Knock Combs
  items.push(line(
    'MAJOR EQUIPMENT', '', 'Knock Combs',
    'Priority Power Knock Combs', '',
    'EA', 1,
    'Knock Combs', 'Equipment Install Small',
  ));

  // ═══════════════════════════════════════════
  // SECTION: CABLE & WIRE
  // ═══════════════════════════════════════════
  items.push(section('CABLE & WIRE'));

  const cableCostMap: Record<string, { mat: string; lab: string }> = {
    'DC-CU-10AWG-WMS': { mat: 'DC-CU-10AWG', lab: 'Cable Install DC-10AWG' },
    'DC-AL-500-C': { mat: 'DC-AL-500MCM', lab: 'Cable Install DC-500MCM' },
    'DC-AL-700-C': { mat: 'DC-AL-700MCM', lab: 'Cable Install DC-700MCM' },
    'DC-CU-500-C': { mat: 'DC-CU-500MCM', lab: 'Cable Install DC-500MCM' },
    'AC-CU-8AWG-C': { mat: 'AC-CU-8AWG', lab: 'Cable Install AC-8AWG' },
    'AC-CU-10AWG-C': { mat: 'AC-CU-10AWG', lab: 'Cable Install AC-10AWG' },
    'AC-CU-4AWG-C': { mat: 'AC-CU-4AWG', lab: 'Cable Install AC-4AWG' },
    'AC-CU-12AWG-C': { mat: 'AC-CU-12AWG', lab: 'Cable Install AC-12AWG' },
    'AC-AL-1/0-C': { mat: 'AC-AL-1/0', lab: 'Cable Install MV-1/0' },
  };

  // Skip the first cable run (DC string wire, already in DC COLLECTION)
  for (const cr of cableRuns.slice(1)) {
    const costs = cableCostMap[cr.code] ?? { mat: '', lab: '' };
    items.push(line(
      'CABLE & WIRE', cr.code,
      `${cr.circuitType} Cable - Install & Termination`,
      cr.description,
      `${cr.gaugeOrSize} ${cr.conductorType}`,
      'FT', cr.totalFeet,
      costs.mat, costs.lab,
      cr.source,
    ));
  }

  // ═══════════════════════════════════════════
  // SECTION: DAS, COMM & FIBER
  // ═══════════════════════════════════════════
  items.push(section('DAS, COMM & FIBER'));
  items.push(line(
    'DAS, COMM & FIBER', '', 'DAS, Comm & Fiber Network',
    'DAS, Comm, Fiber Allowance', '',
    'LOT', 1,
    'DAS Comm Fiber', 'DAS Comm Fiber Labor',
  ));

  // ═══════════════════════════════════════════
  // SECTION: TESTING & COMMISSIONING
  // ═══════════════════════════════════════════
  items.push(section('TESTING & COMMISSIONING'));
  items.push(line(
    'TESTING & COMMISSIONING', '', 'Testing & Commissioning',
    'Testing & Commissioning', 'Full system testing & commissioning',
    'LOT', 1,
    'Testing Commissioning', 'Testing Commissioning Labor',
  ));

  // ═══════════════════════════════════════════
  // SECTION: EBOS & MOBILIZATION
  // ═══════════════════════════════════════════
  items.push(section('EBOS & MOBILIZATION'));
  items.push(line(
    'EBOS & MOBILIZATION', '', 'EBOS Bulk',
    'EBOS Bulk (Consumables and Tools)', 'Misc hardware, consumables, tools',
    'LOT', 1,
    'EBOS Bulk', 'EBOS Bulk Labor',
  ));
  items.push(line(
    'EBOS & MOBILIZATION', '', 'Mob/Demob',
    'Electrical Mobilization and Demobilization', '',
    'LOT', 1,
    'Mob Demob', 'Mob Demob Labor',
  ));

  return items;
}

export function calculateSummary(inputs: SolarProjectInputs, items: TakeoffLineItem[]): TakeoffSummary {
  const { project, module: mod, inverter: inv, racking, combiner } = inputs;
  const totalModules = Math.ceil((project.targetDcKw * 1000) / mod.wattage);
  const totalStrings = Math.ceil(totalModules / mod.modulesPerString);
  const totalInverters = Math.ceil(project.targetAcKw / inv.acRatingKw);
  const stringsPerCombiner = combiner.stringsPerInput * combiner.inputsPerCombiner;
  const totalCombiners = Math.ceil(totalStrings / stringsPerCombiner);
  const primaryArrays = Math.floor(totalModules / racking.primaryArraySize);
  const remainderModules = totalModules - primaryArrays * racking.primaryArraySize;
  const secondaryArrays = racking.secondaryArraySize > 0 && remainderModules > 0
    ? Math.ceil(remainderModules / racking.secondaryArraySize) : 0;
  const totalRows = primaryArrays + secondaryArrays;
  const totalDcKw = (totalModules * mod.wattage) / 1000;
  const totalAcKw = totalInverters * inv.acRatingKw;

  const dataItems = items.filter(i => !i.isSection);
  const totalMaterialCost = dataItems.reduce((s, i) => s + i.materialTotal, 0);
  const totalLaborCost = dataItems.reduce((s, i) => s + i.laborTotal, 0);
  const grandTotal = totalMaterialCost + totalLaborCost;

  return {
    totalDcKw,
    totalAcKw,
    dcAcRatio: Math.round((totalDcKw / totalAcKw) * 100) / 100,
    totalModules,
    totalStrings,
    totalInverters,
    totalCombiners,
    totalRows,
    primaryArrays,
    secondaryArrays,
    totalMaterialCost: Math.round(totalMaterialCost),
    totalLaborCost: Math.round(totalLaborCost),
    grandTotal: Math.round(grandTotal),
    costPerWattDc: Math.round((grandTotal / (totalDcKw * 1000)) * 1000) / 1000,
    costPerWattAc: Math.round((grandTotal / (totalAcKw * 1000)) * 1000) / 1000,
  };
}

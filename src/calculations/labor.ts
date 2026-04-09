/**
 * Solar Electrical Labor Calculation
 * Calculates all man-hours and labor costs for the solar electrical project.
 *
 * Categories: Module Electrical, Wire Pull, Terminations, Conduit Install,
 * Trenching, Equipment Install, Grounding, Testing & Commissioning,
 * Labels, Supervision, and Travel.
 *
 * Uses LABOR_UNITS rates from laborUnits.ts as defaults.
 * All values are overridable in the UI.
 */

import type { CableRoute } from '../data/cableRoutes';
import type { TravelCosts } from '../data/materialPricing';
import { LABOR_UNITS, DEFAULT_LABOR_RATE } from '../data/laborUnits';

// ── Return Types ──────────────────────────────────────────────

export interface LaborLineItem {
  id: string;
  section: string;
  task: string;
  unit: string;
  quantity: number;
  mhPerUnit: number;
  totalMH: number;
  laborRate: number;      // $/MH (effective rate with kicker)
  laborCost: number;      // totalMH * laborRate
  source: string;
  isSection: boolean;
}

export interface LaborSummary {
  totalFieldMH: number;
  foremanMH: number;
  generalForemanMH: number;
  totalMH: number;
  laborCost: number;
  perDiemCost: number;
  lodgingCost: number;
  mobilizationCost: number;
  travelTotal: number;
  grandTotal: number;     // laborCost + travelTotal
}

// ── Helpers ───────────────────────────────────────────────────

/** Look up a labor unit rate by ID. Returns the mhPerUnit or a fallback. */
function luRate(id: string, fallback: number): number {
  const lu = LABOR_UNITS.find((u) => u.id === id);
  return lu ? lu.mhPerUnit : fallback;
}

/** Create a section header row */
function sectionHeader(id: string, section: string): LaborLineItem {
  return {
    id,
    section,
    task: section,
    unit: '',
    quantity: 0,
    mhPerUnit: 0,
    totalMH: 0,
    laborRate: 0,
    laborCost: 0,
    source: '',
    isSection: true,
  };
}

/** Create a labor line item */
function laborLine(
  id: string,
  section: string,
  task: string,
  unit: string,
  quantity: number,
  mhPerUnit: number,
  rate: number,
  source: string,
): LaborLineItem {
  const totalMH = round2(quantity * mhPerUnit);
  return {
    id,
    section,
    task,
    unit,
    quantity: round2(quantity),
    mhPerUnit,
    totalMH,
    laborRate: rate,
    laborCost: round2(totalMH * rate),
    source,
    isSection: false,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// ── Wire Pull rate matching ───────────────────────────────────

/**
 * Match a cable route to the best wire-pull labor unit.
 * Uses conductor size + type to pick the right rate from LABOR_UNITS.
 */
function getWirePullRate(route: CableRoute): number {
  const size = route.conductorSize.toUpperCase();
  const type = route.conductorType.toUpperCase();

  // PV wire 10 AWG along racking
  if (size.includes('10') && type.includes('PV')) {
    return route.racewayMethod === 'WIRE_MGMT'
      ? luRate('PULL-PV10', 3.0)
      : luRate('PULL-PV10-UG', 5.5);
  }
  // 500 MCM AL
  if (size.includes('500')) {
    return route.circuitType === 'AC'
      ? luRate('PULL-500AL-AC', 22.0)
      : luRate('PULL-500AL', 20.0);
  }
  // 700 MCM AL
  if (size.includes('700')) return luRate('PULL-700AL', 24.0);
  // 1/0 MV
  if (size.includes('1/0') && route.circuitType === 'MV') return luRate('PULL-1/0AL', 12.0);
  // 8 AWG CU
  if (size.includes('8') && !size.includes('18')) return luRate('PULL-8CU', 6.0);
  // 4 AWG CU
  if (size === '4 AWG' || size === '4AWG') return luRate('PULL-4CU', 7.5);
  // 10 AWG CU (non-PV)
  if (size.includes('10')) return luRate('PULL-10CU', 5.5);
  // 12 AWG CU
  if (size.includes('12')) return luRate('PULL-12CU', 4.5);
  // CAT6 / Fiber / comm
  if (type.includes('CAT') || type.includes('FIBER') || route.circuitType === 'CTRL') {
    return luRate('PULL-COMM', 4.0);
  }

  // Default fallback
  return 5.0;
}

/** Determine wire-pull labor unit ID for source reference */
function getWirePullSourceId(route: CableRoute): string {
  const size = route.conductorSize.toUpperCase();
  const type = route.conductorType.toUpperCase();

  if (size.includes('10') && type.includes('PV')) {
    return route.racewayMethod === 'WIRE_MGMT' ? 'PULL-PV10' : 'PULL-PV10-UG';
  }
  if (size.includes('500')) return route.circuitType === 'AC' ? 'PULL-500AL-AC' : 'PULL-500AL';
  if (size.includes('700')) return 'PULL-700AL';
  if (size.includes('1/0') && route.circuitType === 'MV') return 'PULL-1/0AL';
  if (size.includes('8') && !size.includes('18')) return 'PULL-8CU';
  if (size === '4 AWG' || size === '4AWG') return 'PULL-4CU';
  if (size.includes('10')) return 'PULL-10CU';
  if (size.includes('12')) return 'PULL-12CU';
  if (type.includes('CAT') || type.includes('FIBER') || route.circuitType === 'CTRL') return 'PULL-COMM';
  return 'PULL-DEFAULT';
}

// ── Conduit install rate matching ─────────────────────────────

function getConduitInstallRate(route: CableRoute): number {
  const condType = route.conduitType;
  const condSize = route.conduitSize;

  if (condType === 'PVC-40') {
    if (condSize.includes('4')) return luRate('COND-PVC-4', 8.5);
    if (condSize.includes('3')) return luRate('COND-PVC-3', 6.5);
    if (condSize.includes('1') && !condSize.includes('/')) return luRate('COND-PVC-1', 4.0);
    return luRate('COND-PVC-1', 4.0);
  }
  if (condType === 'EMT') {
    if (condSize.includes('1') && !condSize.includes('/')) return luRate('COND-EMT-1', 5.5);
    if (condSize.includes('3/4')) return luRate('COND-EMT-075', 5.0);
    if (condSize.includes('1/2')) return luRate('COND-EMT-05', 4.5);
    return luRate('COND-EMT-05', 4.5);
  }
  if (condType === 'RGS') {
    return luRate('COND-RGS-4', 18.0);
  }
  return 5.0;
}

function getConduitSourceId(route: CableRoute): string {
  const condType = route.conduitType;
  const condSize = route.conduitSize;

  if (condType === 'PVC-40') {
    if (condSize.includes('4')) return 'COND-PVC-4';
    if (condSize.includes('3')) return 'COND-PVC-3';
    return 'COND-PVC-1';
  }
  if (condType === 'EMT') {
    if (condSize.includes('1') && !condSize.includes('/')) return 'COND-EMT-1';
    if (condSize.includes('3/4')) return 'COND-EMT-075';
    return 'COND-EMT-05';
  }
  if (condType === 'RGS') return 'COND-RGS-4';
  return 'COND-DEFAULT';
}

// ── Termination helpers ───────────────────────────────────────

function isLargeCable(conductorSize: string): boolean {
  const upper = conductorSize.toUpperCase();
  return upper.includes('500') || upper.includes('700') || upper.includes('MCM');
}

function isSmallCable(conductorSize: string): boolean {
  const upper = conductorSize.toUpperCase();
  return (
    upper.includes('4 AWG') ||
    upper.includes('8 AWG') ||
    upper.includes('10 AWG') ||
    upper.includes('12 AWG') ||
    upper === '4AWG' ||
    upper === '8AWG' ||
    upper === '10AWG' ||
    upper === '12AWG'
  );
}

function getTerminationRate(conductorSize: string): number {
  const upper = conductorSize.toUpperCase();
  if (upper.includes('700')) return luRate('TERM-700', 2.0);
  if (upper.includes('500')) return luRate('TERM-500', 1.5);
  if (upper.includes('1/0')) return luRate('TERM-1/0', 0.75);
  return luRate('TERM-SM', 0.20);
}

// ── Trench depth rate ─────────────────────────────────────────

function getTrenchRate(depthInches: number): number {
  if (depthInches >= 36) return luRate('TRENCH-36', 4.0);
  return luRate('TRENCH-24', 2.5);
}

function getTrenchSourceId(depthInches: number): string {
  return depthInches >= 36 ? 'TRENCH-36' : 'TRENCH-24';
}

// ══════════════════════════════════════════════════════════════
// MAIN CALCULATION
// ══════════════════════════════════════════════════════════════

export function calculateLabor(
  routes: CableRoute[],
  moduleCount: number,
  stringCount: number,
  inverterCount: number,
  combinerCount: number,
  rowCount: number,
  harnessConfigs: { stringsPerHarness: number; quantity: number }[],
  travelCosts: TravelCosts,
): { items: LaborLineItem[]; summary: LaborSummary } {
  const items: LaborLineItem[] = [];
  const rate = travelCosts.effectiveLaborRate || DEFAULT_LABOR_RATE;
  let lineNum = 0;

  const nextId = (prefix: string) => `${prefix}-${++lineNum}`;

  // ═══════════════════════════════════════════
  // 1. MODULE ELECTRICAL
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-MOD', 'Module Electrical'));

  items.push(laborLine(
    nextId('MOD'), 'Module Electrical',
    'String Formation -- MC4 Terminations & Lead Dressing',
    'EA (per module)', moduleCount, luRate('MOD-TERM', 0.12),
    rate, 'MOD-TERM',
  ));

  items.push(laborLine(
    nextId('MOD'), 'Module Electrical',
    'Module Equipment Grounding Bond',
    'EA (per module)', moduleCount, luRate('MOD-GND', 0.04),
    rate, 'MOD-GND',
  ));

  for (const hc of harnessConfigs) {
    if (hc.stringsPerHarness === 4) {
      items.push(laborLine(
        nextId('MOD'), 'Module Electrical',
        'String Harness Assembly & Install -- 4 String',
        'EA', hc.quantity, luRate('HARNESS-4', 2.0),
        rate, 'HARNESS-4',
      ));
    } else if (hc.stringsPerHarness === 8) {
      items.push(laborLine(
        nextId('MOD'), 'Module Electrical',
        'String Harness Assembly & Install -- 8 String',
        'EA', hc.quantity, luRate('HARNESS-8', 3.5),
        rate, 'HARNESS-8',
      ));
    }
  }

  // ═══════════════════════════════════════════
  // 2. WIRE PULL
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-PULL', 'Wire Pull'));

  for (const route of routes) {
    if (route.totalWireFt <= 0) continue;
    const kft = route.totalWireFt / 1000;
    const mhRate = getWirePullRate(route);
    const srcId = getWirePullSourceId(route);

    items.push(laborLine(
      nextId('PULL'), 'Wire Pull',
      `Wire Pull -- ${route.description}`,
      '1000 FT', kft, mhRate,
      rate, srcId,
    ));
  }

  // ═══════════════════════════════════════════
  // 3. TERMINATIONS
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-TERM', 'Terminations'));

  for (const route of routes) {
    // Skip routes with no wire (comm/ctrl ground-only, etc.)
    if (route.totalWireFt <= 0 && route.circuitType !== 'MV') continue;
    // Skip PV wire along racking (terminated via MC4 in module section)
    if (route.racewayMethod === 'WIRE_MGMT') continue;

    const size = route.conductorSize.toUpperCase();

    if (route.circuitType === 'MV') {
      // MV terminations: 2 ends per circuit
      const mvTermCount = 2 * route.circuits;
      items.push(laborLine(
        nextId('TERM'), 'Terminations',
        `MV Cable Termination -- ${route.description}`,
        'EA', mvTermCount, luRate('TERM-MV', 4.0),
        rate, 'TERM-MV',
      ));
    } else if (isLargeCable(route.conductorSize)) {
      // Large cable: conductorQty * 2 ends * circuits
      const termCount = route.conductorQty * 2 * route.circuits;
      const termRate = getTerminationRate(route.conductorSize);
      const srcId = size.includes('700') ? 'TERM-700' : 'TERM-500';
      items.push(laborLine(
        nextId('TERM'), 'Terminations',
        `Cable Termination ${route.conductorSize} -- ${route.description}`,
        'EA', termCount, termRate,
        rate, srcId,
      ));
    } else if (isSmallCable(route.conductorSize)) {
      // Small cable: conductorQty * 2 ends * circuits
      const termCount = route.conductorQty * 2 * route.circuits;
      items.push(laborLine(
        nextId('TERM'), 'Terminations',
        `Wire Termination ${route.conductorSize} -- ${route.description}`,
        'EA', termCount, luRate('TERM-SM', 0.20),
        rate, 'TERM-SM',
      ));
    }
  }

  // ═══════════════════════════════════════════
  // 4. CONDUIT INSTALLATION
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-COND', 'Conduit Install'));

  for (const route of routes) {
    if (route.conduitLengthFt <= 0 || route.conduitType === 'N/A') continue;
    const per100 = route.conduitLengthFt / 100;
    const mhRate = getConduitInstallRate(route);
    const srcId = getConduitSourceId(route);

    items.push(laborLine(
      nextId('COND'), 'Conduit Install',
      `${route.conduitType} ${route.conduitSize} -- ${route.description}`,
      '100 FT', per100, mhRate,
      rate, srcId,
    ));
  }

  // ═══════════════════════════════════════════
  // 5. TRENCHING
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-TRENCH', 'Trenching'));

  for (const route of routes) {
    if (!route.trenchRequired || route.trenchLengthFt <= 0) continue;
    const per100 = route.trenchLengthFt / 100;
    const trenchMH = getTrenchRate(route.trenchDepth);
    const trenchSrc = getTrenchSourceId(route.trenchDepth);

    items.push(laborLine(
      nextId('TRENCH'), 'Trenching',
      `Trench ${route.trenchDepth}" Deep -- ${route.description}`,
      '100 FT', per100, trenchMH,
      rate, trenchSrc,
    ));

    items.push(laborLine(
      nextId('TRENCH'), 'Trenching',
      `Backfill & Compact -- ${route.description}`,
      '100 FT', per100, luRate('BACKFILL', 2.0),
      rate, 'BACKFILL',
    ));

    items.push(laborLine(
      nextId('TRENCH'), 'Trenching',
      `Sand Bedding -- ${route.description}`,
      '100 FT', per100, luRate('SAND-BED', 1.5),
      rate, 'SAND-BED',
    ));
  }

  // ═══════════════════════════════════════════
  // 6. EQUIPMENT INSTALL
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-EQ', 'Equipment Install'));

  // Combiner boxes
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'DC Combiner Box -- Mount & Ground',
    'EA', combinerCount, luRate('EQ-CMB', 4.0),
    rate, 'EQ-CMB',
  ));
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'DC Combiner Box -- Internal Wiring & Termination',
    'EA', combinerCount, luRate('EQ-CMB-WIRE', 3.5),
    rate, 'EQ-CMB-WIRE',
  ));

  // Inverters
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Inverter -- Set on Pad/Skid',
    'EA', inverterCount, luRate('EQ-INV-SET', 16.0),
    rate, 'EQ-INV-SET',
  ));
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Inverter -- DC Wiring & Termination',
    'EA', inverterCount, luRate('EQ-INV-DC', 12.0),
    rate, 'EQ-INV-DC',
  ));
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Inverter -- AC Wiring & Termination',
    'EA', inverterCount, luRate('EQ-INV-AC', 16.0),
    rate, 'EQ-INV-AC',
  ));

  // Switchboard (1 unit: set + wire = 24 + 16 = 40 MH total)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'AC Switchboard -- Set & Anchor',
    'EA', 1, luRate('EQ-SWB', 24.0),
    rate, 'EQ-SWB',
  ));
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'AC Switchboard -- Internal Wiring',
    'EA', 1, luRate('EQ-SWB-WIRE', 16.0),
    rate, 'EQ-SWB-WIRE',
  ));

  // MV Transformer (1 unit: set + wire = 16 + 24 = 40 MH total)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'MV Transformer -- Set on Pad',
    'EA', 1, luRate('EQ-MVXFMR', 16.0),
    rate, 'EQ-MVXFMR',
  ));
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'MV Transformer -- Primary & Secondary Wiring',
    'EA', 1, luRate('EQ-MVXFMR-WIRE', 24.0),
    rate, 'EQ-MVXFMR-WIRE',
  ));

  // Aux transformers (2 units)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Aux Transformer -- Mount & Wire',
    'EA', 2, luRate('EQ-AUX-XFMR', 8.0),
    rate, 'EQ-AUX-XFMR',
  ));

  // Panels (2 units)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Panel -- Mount & Wire',
    'EA', 2, luRate('EQ-PNL', 6.0),
    rate, 'EQ-PNL',
  ));

  // Small equipment: DAS, GPS, UPS, SPD, outlets, motor controller, site controller (7 units)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Small Equipment -- Mount & Wire (DAS, GPS, UPS, SPD, Outlets, Motor Ctrl, Site Ctrl)',
    'EA', 7, luRate('EQ-SMALL', 3.0),
    rate, 'EQ-SMALL',
  ));

  // Main breaker (1 unit)
  items.push(laborLine(
    nextId('EQ'), 'Equipment Install',
    'Main Breaker -- Install in Switchboard',
    'EA', 1, luRate('EQ-BKR', 8.0),
    rate, 'EQ-BKR',
  ));

  // ═══════════════════════════════════════════
  // 7. GROUNDING
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-GND', 'Grounding'));

  const groundRodCount = 15;
  const groundWireFt = 800;
  const groundClampCount = 30;

  items.push(laborLine(
    nextId('GND'), 'Grounding',
    'Ground Rod -- Drive & Connect (8ft)',
    'EA', groundRodCount, luRate('GND-ROD', 1.5),
    rate, 'GND-ROD',
  ));
  items.push(laborLine(
    nextId('GND'), 'Grounding',
    'Ground Wire -- Install (#6 CU bare)',
    '100 FT', groundWireFt / 100, luRate('GND-WIRE', 2.5),
    rate, 'GND-WIRE',
  ));
  items.push(laborLine(
    nextId('GND'), 'Grounding',
    'Ground Clamp / Exothermic Weld',
    'EA', groundClampCount, luRate('GND-CLAMP', 0.50),
    rate, 'GND-CLAMP',
  ));
  items.push(laborLine(
    nextId('GND'), 'Grounding',
    'Racking Ground Bond (WEEB or equiv)',
    'EA (per row)', rowCount, luRate('GND-RACK', 1.5),
    rate, 'GND-RACK',
  ));

  // ═══════════════════════════════════════════
  // 8. TESTING & COMMISSIONING
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-TEST', 'Testing & Commissioning'));

  const meggerCircuits = 25;

  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'String Test -- Voc, Isc, Polarity',
    'EA (per string)', stringCount, luRate('TEST-STRING', 0.15),
    rate, 'TEST-STRING',
  ));
  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'Combiner Box Test & Verify',
    'EA', combinerCount, luRate('TEST-CMB', 0.75),
    rate, 'TEST-CMB',
  ));
  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'Inverter Commissioning Assist',
    'EA', inverterCount, luRate('TEST-INV', 8.0),
    rate, 'TEST-INV',
  ));
  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'Megger / Insulation Resistance -- Cable',
    'EA (per circuit)', meggerCircuits, luRate('TEST-MEGGER', 0.50),
    rate, 'TEST-MEGGER',
  ));
  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'Ground Resistance Test (fall of potential)',
    'EA', 1, luRate('TEST-GROUND', 4.0),
    rate, 'TEST-GROUND',
  ));
  items.push(laborLine(
    nextId('TEST'), 'Testing & Commissioning',
    'Protective Relay / Switchboard Functional Test',
    'EA', 1, luRate('TEST-RELAY', 8.0),
    rate, 'TEST-RELAY',
  ));

  // ═══════════════════════════════════════════
  // 9. LABELS
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-LABEL', 'Labels & Markups'));

  const labelCount = 200;

  items.push(laborLine(
    nextId('LABEL'), 'Labels & Markups',
    'Labels, Tags, Placards (per device)',
    'EA', labelCount, luRate('LABEL', 0.25),
    rate, 'LABEL',
  ));

  // ═══════════════════════════════════════════
  // Calculate total field MH (before supervision)
  // ═══════════════════════════════════════════
  const totalFieldMH = items
    .filter((i) => !i.isSection)
    .reduce((sum, i) => sum + i.totalMH, 0);

  // ═══════════════════════════════════════════
  // 10. SUPERVISION
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-SUPER', 'Supervision'));

  const foremanPct = luRate('SUPER-FORE', 0.12);
  const gfPct = luRate('SUPER-GF', 0.05);
  const foremanMH = round2(totalFieldMH * foremanPct);
  const generalForemanMH = round2(totalFieldMH * gfPct);

  items.push(laborLine(
    nextId('SUPER'), 'Supervision',
    'Working Foreman (12% of field MH)',
    '% of total MH', totalFieldMH, foremanPct,
    rate, 'SUPER-FORE',
  ));
  items.push(laborLine(
    nextId('SUPER'), 'Supervision',
    'General Foreman (5% of field MH)',
    '% of total MH', totalFieldMH, gfPct,
    rate, 'SUPER-GF',
  ));

  // ═══════════════════════════════════════════
  // SUMMARY CALCULATIONS
  // ═══════════════════════════════════════════
  const totalMH = round2(totalFieldMH + foremanMH + generalForemanMH);
  const laborCost = round2(totalMH * rate);

  // Travel costs
  // Man-days = totalMH / 10 (10-hr days typical for solar)
  const totalManDays = Math.ceil(totalMH / 10);
  const perDiemCost = round2(totalManDays * travelCosts.perDiemDaily);
  const lodgingCost = round2(totalManDays * travelCosts.lodgingNightly);
  // Mobilization: 2 round trips * crewSize * miles * cost/mile
  const mobilizationCost = round2(
    2 * travelCosts.crewSize * travelCosts.mobilizationMiles * travelCosts.mobilizationCostPerMile,
  );
  const travelTotal = round2(perDiemCost + lodgingCost + mobilizationCost);
  const grandTotal = round2(laborCost + travelTotal);

  // ═══════════════════════════════════════════
  // 11. TRAVEL (info section in items for display)
  // ═══════════════════════════════════════════
  items.push(sectionHeader('SEC-TRAVEL', 'Travel & Per Diem'));

  items.push({
    id: nextId('TRAVEL'),
    section: 'Travel & Per Diem',
    task: `Per Diem (${totalManDays} man-days @ $${travelCosts.perDiemDaily}/day)`,
    unit: 'MAN-DAY',
    quantity: totalManDays,
    mhPerUnit: 0,
    totalMH: 0,
    laborRate: travelCosts.perDiemDaily,
    laborCost: perDiemCost,
    source: 'TRAVEL',
    isSection: false,
  });

  items.push({
    id: nextId('TRAVEL'),
    section: 'Travel & Per Diem',
    task: `Lodging (${totalManDays} man-days @ $${travelCosts.lodgingNightly}/night)`,
    unit: 'MAN-DAY',
    quantity: totalManDays,
    mhPerUnit: 0,
    totalMH: 0,
    laborRate: travelCosts.lodgingNightly,
    laborCost: lodgingCost,
    source: 'TRAVEL',
    isSection: false,
  });

  items.push({
    id: nextId('TRAVEL'),
    section: 'Travel & Per Diem',
    task: `Mobilization (2 round trips, ${travelCosts.crewSize} crew, ${travelCosts.mobilizationMiles} mi)`,
    unit: 'LS',
    quantity: 1,
    mhPerUnit: 0,
    totalMH: 0,
    laborRate: 0,
    laborCost: mobilizationCost,
    source: 'TRAVEL',
    isSection: false,
  });

  const summary: LaborSummary = {
    totalFieldMH: round2(totalFieldMH),
    foremanMH,
    generalForemanMH,
    totalMH,
    laborCost,
    perDiemCost,
    lodgingCost,
    mobilizationCost,
    travelTotal,
    grandTotal,
  };

  return { items, summary };
}

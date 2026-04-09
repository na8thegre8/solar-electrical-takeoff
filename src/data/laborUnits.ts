/**
 * Solar Electrical Labor Units
 * Man-Hours per unit for each task category.
 * Based on NECA labor units adapted for utility-scale solar.
 * All values are EDITABLE in the UI — these are starting defaults.
 *
 * Rates: Default blended crew rate. Override with Tegra's actual rate.
 */

export interface LaborUnit {
  id: string;
  category: string;
  task: string;
  unit: string;          // EA, 1000FT, 100FT, etc.
  mhPerUnit: number;     // man-hours per unit
  notes: string;
}

export const LABOR_UNITS: LaborUnit[] = [
  // ═══════════════════════════════════════════
  // MODULE ELECTRICAL WORK
  // ═══════════════════════════════════════════
  { id: 'MOD-TERM', category: 'Module Electrical', task: 'String Formation — MC4 Terminations & Lead Dressing', unit: 'EA (per module)', mhPerUnit: 0.12, notes: 'MC4 connectors, lead routing, clip installation per module' },
  { id: 'MOD-GND', category: 'Module Electrical', task: 'Module Equipment Grounding Bond', unit: 'EA (per module)', mhPerUnit: 0.04, notes: 'WEEB clip or bonding jumper per module-to-rail connection' },
  { id: 'HARNESS-4', category: 'Module Electrical', task: 'String Harness Assembly & Install — 4 String', unit: 'EA', mhPerUnit: 2.0, notes: 'Assemble, route, and secure 4-string harness along tracker' },
  { id: 'HARNESS-8', category: 'Module Electrical', task: 'String Harness Assembly & Install — 8 String', unit: 'EA', mhPerUnit: 3.5, notes: 'Assemble, route, and secure 8-string harness along tracker' },

  // ═══════════════════════════════════════════
  // DC WIRE PULL
  // ═══════════════════════════════════════════
  { id: 'PULL-PV10', category: 'Wire Pull — DC', task: 'PV Wire Pull — 10 AWG Along Racking', unit: '1000 FT', mhPerUnit: 3.0, notes: 'PV wire in wire management along tracker. Includes clips.' },
  { id: 'PULL-PV10-UG', category: 'Wire Pull — DC', task: 'PV Wire Pull — 10 AWG in Conduit (Home Run)', unit: '1000 FT', mhPerUnit: 5.5, notes: 'Home run from row end to combiner in conduit.' },
  { id: 'PULL-500AL', category: 'Wire Pull — DC', task: 'Cable Pull — 500 MCM AL in 4" Conduit', unit: '1000 FT', mhPerUnit: 20.0, notes: 'Large DC feeder pull. Includes setup, pull, makeup.' },
  { id: 'PULL-700AL', category: 'Wire Pull — DC/AC', task: 'Cable Pull — 700 MCM AL in 4" Conduit', unit: '1000 FT', mhPerUnit: 24.0, notes: 'Parallel feeder pull. Multiple sets.' },

  // ═══════════════════════════════════════════
  // AC WIRE PULL
  // ═══════════════════════════════════════════
  { id: 'PULL-8CU', category: 'Wire Pull — AC', task: 'Wire Pull — 8 AWG CU in EMT', unit: '1000 FT', mhPerUnit: 6.0, notes: 'Branch circuit pull.' },
  { id: 'PULL-10CU', category: 'Wire Pull — AC', task: 'Wire Pull — 10 AWG CU in Conduit', unit: '1000 FT', mhPerUnit: 5.5, notes: 'Branch circuit pull.' },
  { id: 'PULL-4CU', category: 'Wire Pull — AC', task: 'Wire Pull — 4 AWG CU in Conduit', unit: '1000 FT', mhPerUnit: 7.5, notes: 'Feeder pull.' },
  { id: 'PULL-12CU', category: 'Wire Pull — AC', task: 'Wire Pull — 12 AWG CU in Conduit', unit: '1000 FT', mhPerUnit: 4.5, notes: 'Control/branch circuit pull.' },
  { id: 'PULL-500AL-AC', category: 'Wire Pull — AC', task: 'Cable Pull — 500 MCM AL in Rigid', unit: '1000 FT', mhPerUnit: 22.0, notes: 'AC feeder pull in rigid conduit.' },
  { id: 'PULL-1/0AL', category: 'Wire Pull — MV', task: 'Cable Pull — 1/0 AL MV in 3" PVC', unit: '1000 FT', mhPerUnit: 12.0, notes: 'MV cable pull.' },
  { id: 'PULL-COMM', category: 'Wire Pull — Comm', task: 'CAT6 / Fiber Pull in Conduit', unit: '1000 FT', mhPerUnit: 4.0, notes: 'Communication cable pull.' },

  // ═══════════════════════════════════════════
  // TERMINATIONS
  // ═══════════════════════════════════════════
  { id: 'TERM-500', category: 'Terminations', task: 'Cable Termination — 500 MCM (crimp lug + torque)', unit: 'EA', mhPerUnit: 1.5, notes: 'Compression lug, crimp, torque, tape/boot.' },
  { id: 'TERM-700', category: 'Terminations', task: 'Cable Termination — 700 MCM (crimp lug + torque)', unit: 'EA', mhPerUnit: 2.0, notes: 'Compression lug, crimp, torque, tape/boot.' },
  { id: 'TERM-1/0', category: 'Terminations', task: 'Cable Termination — 1/0 (crimp lug)', unit: 'EA', mhPerUnit: 0.75, notes: 'MV termination or ground lug.' },
  { id: 'TERM-SM', category: 'Terminations', task: 'Wire Termination — Small (4-12 AWG)', unit: 'EA', mhPerUnit: 0.20, notes: 'Strip, lug or wirenut, land on terminal.' },
  { id: 'TERM-MV', category: 'Terminations', task: 'MV Cable Termination / Splice Kit', unit: 'EA', mhPerUnit: 4.0, notes: 'Heat-shrink MV termination kit. Per end.' },

  // ═══════════════════════════════════════════
  // CONDUIT INSTALLATION
  // ═══════════════════════════════════════════
  { id: 'COND-PVC-1', category: 'Conduit Install', task: 'PVC Sch 40 — 1" Underground', unit: '100 FT', mhPerUnit: 4.0, notes: 'Cut, glue, lay in trench. Includes fittings.' },
  { id: 'COND-PVC-3', category: 'Conduit Install', task: 'PVC Sch 40 — 3" Underground', unit: '100 FT', mhPerUnit: 6.5, notes: 'Cut, glue, lay in trench. Includes fittings.' },
  { id: 'COND-PVC-4', category: 'Conduit Install', task: 'PVC Sch 40 — 4" Underground', unit: '100 FT', mhPerUnit: 8.5, notes: 'Cut, glue, lay in trench. Includes fittings.' },
  { id: 'COND-EMT-05', category: 'Conduit Install', task: 'EMT — 1/2" Above Grade', unit: '100 FT', mhPerUnit: 4.5, notes: 'Cut, ream, couple, strap. Includes fittings.' },
  { id: 'COND-EMT-075', category: 'Conduit Install', task: 'EMT — 3/4" Above Grade', unit: '100 FT', mhPerUnit: 5.0, notes: 'Cut, ream, couple, strap. Includes fittings.' },
  { id: 'COND-EMT-1', category: 'Conduit Install', task: 'EMT — 1" Above Grade', unit: '100 FT', mhPerUnit: 5.5, notes: 'Cut, ream, couple, strap. Includes fittings.' },
  { id: 'COND-RGS-4', category: 'Conduit Install', task: 'Rigid Steel — 4" Above Grade', unit: '100 FT', mhPerUnit: 18.0, notes: 'Thread, couple, support. Heavy conduit.' },

  // ═══════════════════════════════════════════
  // TRENCHING
  // ═══════════════════════════════════════════
  { id: 'TRENCH-24', category: 'Trenching', task: 'Trench — 24" Deep x 18" Wide (machine)', unit: '100 FT', mhPerUnit: 2.5, notes: 'Machine trench, LF rate. Excludes backfill.' },
  { id: 'TRENCH-36', category: 'Trenching', task: 'Trench — 36" Deep x 24" Wide (machine)', unit: '100 FT', mhPerUnit: 4.0, notes: 'Machine trench, LF rate. Excludes backfill.' },
  { id: 'BACKFILL', category: 'Trenching', task: 'Backfill & Compact', unit: '100 FT', mhPerUnit: 2.0, notes: 'Backfill trench, compact, grade.' },
  { id: 'SAND-BED', category: 'Trenching', task: 'Sand Bedding (6" above & below)', unit: '100 FT', mhPerUnit: 1.5, notes: 'Place sand above and below conduit bank.' },

  // ═══════════════════════════════════════════
  // EQUIPMENT INSTALL (Labor only — equipment owner-provided)
  // ═══════════════════════════════════════════
  { id: 'EQ-CMB', category: 'Equipment Install', task: 'DC Combiner Box — Mount & Ground', unit: 'EA', mhPerUnit: 4.0, notes: 'Mount on post/rack, ground, label.' },
  { id: 'EQ-CMB-WIRE', category: 'Equipment Install', task: 'DC Combiner Box — Internal Wiring & Termination', unit: 'EA', mhPerUnit: 3.5, notes: 'Land strings, fuses, output cables.' },
  { id: 'EQ-INV-SET', category: 'Equipment Install', task: 'Inverter — Set on Pad/Skid', unit: 'EA', mhPerUnit: 16.0, notes: 'Crane/forklift set, anchor, level.' },
  { id: 'EQ-INV-DC', category: 'Equipment Install', task: 'Inverter — DC Wiring & Termination', unit: 'EA', mhPerUnit: 12.0, notes: 'Land DC feeders, torque, label.' },
  { id: 'EQ-INV-AC', category: 'Equipment Install', task: 'Inverter — AC Wiring & Termination', unit: 'EA', mhPerUnit: 16.0, notes: 'Land AC feeders, torque, label.' },
  { id: 'EQ-SWB', category: 'Equipment Install', task: 'AC Switchboard — Set & Anchor', unit: 'EA', mhPerUnit: 24.0, notes: 'Set on pad, anchor, level, bus verification.' },
  { id: 'EQ-SWB-WIRE', category: 'Equipment Install', task: 'AC Switchboard — Internal Wiring', unit: 'EA', mhPerUnit: 16.0, notes: 'Land all feeders, CTs, control wiring.' },
  { id: 'EQ-MVXFMR', category: 'Equipment Install', task: 'MV Transformer — Set on Pad', unit: 'EA', mhPerUnit: 16.0, notes: 'Crane set, anchor, oil check.' },
  { id: 'EQ-MVXFMR-WIRE', category: 'Equipment Install', task: 'MV Transformer — Primary & Secondary Wiring', unit: 'EA', mhPerUnit: 24.0, notes: 'Land MV cables, LV feeders, ground.' },
  { id: 'EQ-AUX-XFMR', category: 'Equipment Install', task: 'Aux Transformer — Mount & Wire', unit: 'EA', mhPerUnit: 8.0, notes: 'Mount, land primary and secondary, ground.' },
  { id: 'EQ-PNL', category: 'Equipment Install', task: 'Panel — Mount & Wire', unit: 'EA', mhPerUnit: 6.0, notes: 'Mount, land feeder, set breakers, label.' },
  { id: 'EQ-SMALL', category: 'Equipment Install', task: 'Small Equipment — Mount & Wire (DAS, GPS, UPS, SPD, Outlets)', unit: 'EA', mhPerUnit: 3.0, notes: 'Mount, connect power & comm, label.' },
  { id: 'EQ-BKR', category: 'Equipment Install', task: 'Main Breaker — Install in Switchboard', unit: 'EA', mhPerUnit: 8.0, notes: 'Rack in breaker, torque connections, test.' },

  // ═══════════════════════════════════════════
  // GROUNDING
  // ═══════════════════════════════════════════
  { id: 'GND-ROD', category: 'Grounding', task: 'Ground Rod — Drive & Connect (8ft)', unit: 'EA', mhPerUnit: 1.5, notes: 'Drive rod, attach clamp, exothermic weld or mech connector.' },
  { id: 'GND-WIRE', category: 'Grounding', task: 'Ground Wire — Install (#6 CU bare)', unit: '100 FT', mhPerUnit: 2.5, notes: 'Route, support, connect ground conductor.' },
  { id: 'GND-WIRE-LG', category: 'Grounding', task: 'Ground Wire — Install (#4 or #2 CU bare)', unit: '100 FT', mhPerUnit: 3.5, notes: 'Larger ground conductor for MV/main ground ring.' },
  { id: 'GND-CLAMP', category: 'Grounding', task: 'Ground Clamp / Exothermic Weld', unit: 'EA', mhPerUnit: 0.50, notes: 'Acorn clamp, split bolt, or Cadweld connection.' },
  { id: 'GND-RACK', category: 'Grounding', task: 'Racking Ground Bond (WEEB or equiv)', unit: 'EA (per row)', mhPerUnit: 1.5, notes: 'Ground bond per tracker row including jumpers.' },

  // ═══════════════════════════════════════════
  // TESTING & COMMISSIONING
  // ═══════════════════════════════════════════
  { id: 'TEST-STRING', category: 'Testing', task: 'String Test — Voc, Isc, Polarity', unit: 'EA (per string)', mhPerUnit: 0.15, notes: 'Measure Voc, Isc, verify polarity for each string.' },
  { id: 'TEST-CMB', category: 'Testing', task: 'Combiner Box Test & Verify', unit: 'EA', mhPerUnit: 0.75, notes: 'Verify fuses, polarity, voltage at each input.' },
  { id: 'TEST-INV', category: 'Testing', task: 'Inverter Commissioning Assist', unit: 'EA', mhPerUnit: 8.0, notes: 'Assist OEM with startup. Pre-checks, insulation test.' },
  { id: 'TEST-MEGGER', category: 'Testing', task: 'Megger / Insulation Resistance — Cable', unit: 'EA (per circuit)', mhPerUnit: 0.50, notes: 'IR test each cable circuit.' },
  { id: 'TEST-GROUND', category: 'Testing', task: 'Ground Resistance Test (fall of potential)', unit: 'EA', mhPerUnit: 4.0, notes: 'Full ground system resistance test.' },
  { id: 'TEST-RELAY', category: 'Testing', task: 'Protective Relay / Switchboard Functional Test', unit: 'EA', mhPerUnit: 8.0, notes: 'Trip test breakers, verify relay settings.' },

  // ═══════════════════════════════════════════
  // SUPPORT & OVERHEAD
  // ═══════════════════════════════════════════
  { id: 'LABEL', category: 'Labels & Markups', task: 'Labels, Tags, Placards (per device)', unit: 'EA', mhPerUnit: 0.25, notes: 'NEC-required labeling: strings, combiners, disconnects, inverters, warnings.' },
  { id: 'SUPER-FORE', category: 'Supervision', task: 'Working Foreman', unit: '% of total MH', mhPerUnit: 0.12, notes: '~12% of total field MH. Adjust per project.' },
  { id: 'SUPER-GF', category: 'Supervision', task: 'General Foreman', unit: '% of total MH', mhPerUnit: 0.05, notes: '~5% of total field MH for large projects.' },
];

// Default blended labor rate ($/MH) — override with Tegra's actual rate
export const DEFAULT_LABOR_RATE = 72.00; // $/man-hour (burdened journeyman rate)

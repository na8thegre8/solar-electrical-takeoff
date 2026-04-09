/**
 * Cable Route Reference Data — derived from Girard 90% Sealed Plans
 * Sheets: E-300 (DC String Layout), E-301 (DC/AC Cable Schedule), E-302 (AC/MV Cable Schedule)
 *
 * Each route captures the physical path between two points, the conductors,
 * raceway method, and calculated conduit sizing per NEC Chapter 9 Table 1.
 */

export interface CableRoute {
  id: string;
  circuitType: 'DC' | 'AC' | 'MV' | 'CTRL' | 'GND';
  fromEquipment: string;
  toEquipment: string;
  description: string;
  // Conductor info
  conductorQty: number;        // number of current-carrying conductors
  conductorSize: string;       // e.g. "10 AWG", "500 MCM"
  conductorMaterial: 'CU' | 'AL';
  conductorType: string;       // e.g. "PV Wire USE-2", "THWN-2", "XHHW-2", "MV-105"
  groundSize: string;          // EGC size per NEC 250.122
  // Route measurements
  baseLengthFt: number;        // measured route length from plans
  conductorMultiplier: number; // total conductors (phase + neutral + ground) per circuit
  circuits: number;            // parallel circuits
  wasteFactor: number;         // 1.10 = 10% waste, 1.20 = 20%
  // Calculated
  totalWireFt: number;         // baseLengthFt * conductorMultiplier * circuits * wasteFactor
  totalGroundFt: number;       // baseLengthFt * circuits * wasteFactor
  // Raceway
  racewayMethod: 'CONDUIT_UG' | 'CONDUIT_AG' | 'CABLE_TRAY' | 'WIRE_MGMT' | 'DIRECT_BURIAL' | 'NONE';
  conduitType: 'PVC-40' | 'PVC-80' | 'RGS' | 'EMT' | 'LFMC' | 'N/A';
  conduitSize: string;         // NEC sized: "3/4\"", "1\"", "2\"", "4\"", etc.
  conduitLengthFt: number;     // route length (conduit carries all conductors)
  // Location & method
  installMethod: string;       // "Underground in trench", "Above grade on strut", etc.
  trenchRequired: boolean;
  trenchLengthFt: number;
  trenchDepth: number;         // inches
  // Reference
  sourceSheet: string;
  notes: string;
}

/**
 * Complete cable route table for Girard Solar
 * Measurements from E-300, E-301, E-302 plan sheets
 */
export const GIRARD_CABLE_ROUTES: CableRoute[] = [
  // ═══════════════════════════════════════════════════════
  // DC STRING COLLECTION (E-300)
  // ═══════════════════════════════════════════════════════
  {
    id: 'DC-STRING-HOME',
    circuitType: 'DC',
    fromEquipment: 'String Junction (Tracker Row)',
    toEquipment: 'DC Combiners (10 total)',
    description: 'DC String Home Runs — Tracker to Combiners',
    conductorQty: 2,              // +/- per string
    conductorSize: '10 AWG',
    conductorMaterial: 'CU',
    conductorType: 'PV Wire USE-2 2000V',
    groundSize: '10 AWG',
    baseLengthFt: 38000,          // Sum from E-300 table
    conductorMultiplier: 1,       // Already includes both + and - in base
    circuits: 1,
    wasteFactor: 1.05,            // 5% waste for field routing
    totalWireFt: 39900,           // 38000 * 1.05
    totalGroundFt: 0,             // Ground via racking, not separate conductor
    racewayMethod: 'WIRE_MGMT',
    conduitType: 'N/A',
    conduitSize: 'N/A',
    conduitLengthFt: 0,
    installMethod: 'Wire management clips along tracker rail, then underground in conduit from row end to combiner',
    trenchRequired: true,
    trenchLengthFt: 3800,         // ~10% of wire run is underground home run
    trenchDepth: 24,
    sourceSheet: 'E-300',
    notes: '920 strings, avg ~41ft per string home run. Mix of along-rack and short underground runs to combiners.',
  },

  // ═══════════════════════════════════════════════════════
  // DC COMBINER TO INVERTER (E-301)
  // ═══════════════════════════════════════════════════════
  {
    id: 'DC-CMB-INV',
    circuitType: 'DC',
    fromEquipment: 'DC Combiners (10)',
    toEquipment: 'Inverters (10)',
    description: 'DC Feeder — Combiner to Inverter',
    conductorQty: 2,              // + and - per circuit
    conductorSize: '500 MCM',
    conductorMaterial: 'AL',
    conductorType: 'XHHW-2 2000V',
    groundSize: '1/0 AWG',
    baseLengthFt: 4717,           // Total from E-301: sum of all combiner-to-inverter runs
    conductorMultiplier: 2,       // + and -
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 11321,           // 4717 * 2 * 1.20
    totalGroundFt: 5660,          // 4717 * 1.20
    racewayMethod: 'CONDUIT_UG',
    conduitType: 'PVC-40',
    conduitSize: '4"',            // 2x 500MCM AL + 1x 1/0 GND in 4" PVC
    conduitLengthFt: 5660,        // 4717 * 1.20
    installMethod: 'Underground in PVC conduit in trench',
    trenchRequired: true,
    trenchLengthFt: 5660,
    trenchDepth: 36,
    sourceSheet: 'E-301',
    notes: '10 parallel combiner-to-inverter circuits. Avg ~472ft each. 4" PVC per NEC fill calc (2x 500MCM + 1x 1/0).',
  },

  // ═══════════════════════════════════════════════════════
  // INVERTER TO AC SWITCHBOARD (E-301)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-INV-SWB',
    circuitType: 'AC',
    fromEquipment: 'Inverters (10)',
    toEquipment: 'AC Switchboard',
    description: 'AC Feeder — Inverter to AC Switchboard',
    conductorQty: 3,              // 3-phase, no neutral
    conductorSize: '500 MCM',
    conductorMaterial: 'AL',
    conductorType: 'XHHW-2',
    groundSize: '1/0 AWG',
    baseLengthFt: 100,            // Total from E-301 (short runs, inverters near switchboard)
    conductorMultiplier: 3,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 360,
    totalGroundFt: 120,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'RGS',
    conduitSize: '4"',
    conduitLengthFt: 120,
    installMethod: 'Above grade in rigid conduit on strut supports',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-301',
    notes: '10 inverter output circuits to AC switchboard. ~10ft avg each. 3x 500MCM AL + 1x 1/0 GND in 4" RGS.',
  },

  // ═══════════════════════════════════════════════════════
  // AC SWITCHBOARD TO MV TRANSFORMER (E-301)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-SWB-MVXFMR',
    circuitType: 'AC',
    fromEquipment: 'AC Switchboard',
    toEquipment: 'MV Transformer',
    description: 'AC Feeder — Switchboard to MV Transformer',
    conductorQty: 3,
    conductorSize: '700 MCM',
    conductorMaterial: 'AL',
    conductorType: 'XHHW-2',
    groundSize: '2/0 AWG',
    baseLengthFt: 15,
    conductorMultiplier: 3,
    circuits: 9,                  // 9 parallel sets per E-301
    wasteFactor: 1.20,
    totalWireFt: 486,             // 15 * 3 * 9 * 1.20 = 486
    totalGroundFt: 162,           // 15 * 9 * 1.20
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'RGS',
    conduitSize: '4"',            // Per parallel set
    conduitLengthFt: 162,         // 15 * 9 * 1.20 (9 parallel conduits)
    installMethod: 'Above grade in rigid conduit, short run between pads',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-301',
    notes: '9 parallel sets of 3x 700MCM AL in 4" RGS each. Very short run (~15ft).',
  },

  // ═══════════════════════════════════════════════════════
  // SWITCHBOARD TO AUX TRANSFORMER #1 (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-SWB-AUX1',
    circuitType: 'AC',
    fromEquipment: 'AC Switchboard',
    toEquipment: 'Aux Transformer #1 (10kVA)',
    description: 'AC Branch — Switchboard to Aux Xfmr #1',
    conductorQty: 2,
    conductorSize: '8 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '10 AWG',
    baseLengthFt: 15,
    conductorMultiplier: 2,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 36,
    totalGroundFt: 18,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '3/4"',
    conduitLengthFt: 18,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '2x 8AWG CU + 1x 10AWG GND in 3/4" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // SWITCHBOARD TO TRACKER MOTOR #1 (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-SWB-TM1',
    circuitType: 'AC',
    fromEquipment: 'AC Switchboard',
    toEquipment: 'Tracker Motor #1',
    description: 'AC Branch — Switchboard to Tracker Motor #1',
    conductorQty: 3,
    conductorSize: '10 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '10 AWG',
    baseLengthFt: 600,
    conductorMultiplier: 3,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 2160,
    totalGroundFt: 720,
    racewayMethod: 'CONDUIT_UG',
    conduitType: 'PVC-40',
    conduitSize: '1"',
    conduitLengthFt: 720,
    installMethod: 'Underground in PVC conduit to tracker motor location',
    trenchRequired: true,
    trenchLengthFt: 720,
    trenchDepth: 24,
    sourceSheet: 'E-302',
    notes: '3x 10AWG CU + 1x 10AWG GND in 1" PVC. Long run to field motor.',
  },

  // ═══════════════════════════════════════════════════════
  // SWITCHBOARD TO TRACKER MOTOR #2 (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-SWB-TM2',
    circuitType: 'AC',
    fromEquipment: 'AC Switchboard',
    toEquipment: 'Tracker Motor #2',
    description: 'AC Branch — Switchboard to Tracker Motor #2',
    conductorQty: 3,
    conductorSize: '10 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '10 AWG',
    baseLengthFt: 200,
    conductorMultiplier: 3,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 720,
    totalGroundFt: 240,
    racewayMethod: 'CONDUIT_UG',
    conduitType: 'PVC-40',
    conduitSize: '1"',
    conduitLengthFt: 240,
    installMethod: 'Underground in PVC conduit to tracker motor location',
    trenchRequired: true,
    trenchLengthFt: 240,
    trenchDepth: 24,
    sourceSheet: 'E-302',
    notes: '3x 10AWG CU + 1x 10AWG GND in 1" PVC.',
  },

  // ═══════════════════════════════════════════════════════
  // AUX TRANSFORMER TO AUX PANEL #1 (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-AUX1-PNL1',
    circuitType: 'AC',
    fromEquipment: 'Aux Transformer #1',
    toEquipment: 'Aux Panel #1',
    description: 'AC Branch — Aux Xfmr #1 to Aux Panel #1',
    conductorQty: 3,
    conductorSize: '4 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '8 AWG',
    baseLengthFt: 10,
    conductorMultiplier: 3,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 36,
    totalGroundFt: 12,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '1"',
    conduitLengthFt: 12,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '3x 4AWG CU + 1x 8AWG GND in 1" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // AUX TRANSFORMER TO DAS CONTROLLER (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-AUX1-DAS',
    circuitType: 'AC',
    fromEquipment: 'Aux Transformer #1',
    toEquipment: 'DAS Controller',
    description: 'AC Branch — Aux Xfmr to DAS Controller',
    conductorQty: 2,
    conductorSize: '12 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '12 AWG',
    baseLengthFt: 10,
    conductorMultiplier: 2,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 24,
    totalGroundFt: 12,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '1/2"',
    conduitLengthFt: 12,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '2x 12AWG CU + 1x 12AWG GND in 1/2" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // AUX TRANSFORMER TO SITE CONTROLLER (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-AUX1-SITE',
    circuitType: 'AC',
    fromEquipment: 'Aux Transformer #1',
    toEquipment: 'Site Data Controller',
    description: 'AC Branch — Aux Xfmr to Site Controller',
    conductorQty: 2,
    conductorSize: '12 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '12 AWG',
    baseLengthFt: 10,
    conductorMultiplier: 2,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 24,
    totalGroundFt: 12,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '1/2"',
    conduitLengthFt: 12,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '2x 12AWG CU + 1x 12AWG GND in 1/2" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // AUX TRANSFORMER TO MOTOR CONTROLLER (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-AUX1-MC',
    circuitType: 'AC',
    fromEquipment: 'Aux Transformer #1',
    toEquipment: 'Motor Controller',
    description: 'AC Branch — Aux Xfmr to Motor Controller',
    conductorQty: 2,
    conductorSize: '12 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '12 AWG',
    baseLengthFt: 10,
    conductorMultiplier: 2,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 24,
    totalGroundFt: 12,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '1/2"',
    conduitLengthFt: 12,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '2x 12AWG CU + 1x 12AWG GND in 1/2" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // AUX TRANSFORMER TO OUTLETS (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'AC-AUX1-OUT',
    circuitType: 'AC',
    fromEquipment: 'Aux Transformer #1',
    toEquipment: 'Convenience Outlets',
    description: 'AC Branch — Aux Xfmr to Outlets',
    conductorQty: 2,
    conductorSize: '12 AWG',
    conductorMaterial: 'CU',
    conductorType: 'THWN-2',
    groundSize: '12 AWG',
    baseLengthFt: 5,
    conductorMultiplier: 2,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 12,
    totalGroundFt: 6,
    racewayMethod: 'CONDUIT_AG',
    conduitType: 'EMT',
    conduitSize: '1/2"',
    conduitLengthFt: 6,
    installMethod: 'Above grade in EMT',
    trenchRequired: false,
    trenchLengthFt: 0,
    trenchDepth: 0,
    sourceSheet: 'E-302',
    notes: '2x 12AWG CU + 1x 12AWG GND in 1/2" EMT.',
  },

  // ═══════════════════════════════════════════════════════
  // MV TRANSFORMER TO RISER POLE (E-302)
  // ═══════════════════════════════════════════════════════
  {
    id: 'MV-XFMR-RISER',
    circuitType: 'MV',
    fromEquipment: 'MV Transformer',
    toEquipment: 'Customer Riser Pole',
    description: 'MV Circuit — Transformer to Riser Pole',
    conductorQty: 3,
    conductorSize: '1/0',
    conductorMaterial: 'AL',
    conductorType: 'MV-105 15kV',
    groundSize: '4 AWG',
    baseLengthFt: 350,
    conductorMultiplier: 3,
    circuits: 1,
    wasteFactor: 1.20,
    totalWireFt: 1260,
    totalGroundFt: 420,
    racewayMethod: 'CONDUIT_UG',
    conduitType: 'PVC-40',
    conduitSize: '3"',
    conduitLengthFt: 420,
    installMethod: 'Underground in PVC conduit, 36" depth minimum for MV',
    trenchRequired: true,
    trenchLengthFt: 420,
    trenchDepth: 36,
    sourceSheet: 'E-302',
    notes: '3x 1/0 AL MV-105 + 1x 4AWG GND in 3" PVC Sch 40. Includes riser to pole.',
  },

  // ═══════════════════════════════════════════════════════
  // CONTROL / COMMUNICATION CABLE
  // ═══════════════════════════════════════════════════════
  {
    id: 'CTRL-DAS',
    circuitType: 'CTRL',
    fromEquipment: 'DAS Controller',
    toEquipment: 'Inverters / Sensors / Meter',
    description: 'DAS Communication & Control Cabling',
    conductorQty: 1,
    conductorSize: 'CAT6 / Fiber',
    conductorMaterial: 'CU',
    conductorType: 'CAT6 Shielded / MM Fiber',
    groundSize: 'N/A',
    baseLengthFt: 2500,          // Estimated allowance
    conductorMultiplier: 1,
    circuits: 1,
    wasteFactor: 1.15,
    totalWireFt: 2875,
    totalGroundFt: 0,
    racewayMethod: 'CONDUIT_UG',
    conduitType: 'PVC-40',
    conduitSize: '1"',
    conduitLengthFt: 2875,
    installMethod: 'Underground in dedicated PVC conduit with comm cables',
    trenchRequired: true,
    trenchLengthFt: 2875,
    trenchDepth: 24,
    sourceSheet: 'E-302',
    notes: 'Allowance for DAS/SCADA communication. Includes CAT6 to inverters, weather station, revenue meter.',
  },
];

// Summary totals computed from routes
export function getRouteSummary(routes: CableRoute[]) {
  const totalWireFt = routes.reduce((s, r) => s + r.totalWireFt, 0);
  const totalGroundFt = routes.reduce((s, r) => s + r.totalGroundFt, 0);
  const totalConduitFt = routes.reduce((s, r) => s + r.conduitLengthFt, 0);
  const totalTrenchFt = routes.reduce((s, r) => s + r.trenchLengthFt, 0);
  return { totalWireFt, totalGroundFt, totalConduitFt, totalTrenchFt };
}

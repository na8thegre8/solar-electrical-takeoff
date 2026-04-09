import type { SolarProjectInputs } from '../types/solar';

export const DEFAULT_INPUTS: SolarProjectInputs = {
  project: {
    name: 'Girard Solar',
    location: 'Enterprise Dr, Girard, KS 66743',
    owner: 'City of Girard',
    developer: 'Priority Power Management LLC',
    engineer: 'Castillo Engineering Services LLC',
    targetDcKw: 2566.8,
    targetAcKw: 2000,
  },
  module: {
    manufacturer: 'First Solar',
    model: 'FS-6-465A-B-P',
    wattage: 465,
    voc: 222.2,
    isc: 2.72,
    vmp: 185.8,
    imp: 2.50,
    modulesPerString: 6,
  },
  inverter: {
    manufacturer: 'Solectria',
    model: 'XGI1500-200-480-DCG',
    acRatingKw: 200,
    voltage: 480,
    phases: 3,
    fla: 240.6,
    mpptCount: 1,
    hasDcDisconnect: true,
  },
  racking: {
    manufacturer: 'ATI',
    model: 'DuraTrack',
    primaryArraySize: 96,
    secondaryArraySize: 48,
    rowLengthPrimary: 400,
    rowLengthSecondary: 200,
    interRowSpacing: 11.36,
    maxRowsPerMotor: 32,
    tiltRange: '+-52',
    axisAzimuth: 180,
  },
  combiner: {
    stringsPerInput: 1,
    inputsPerCombiner: 12,
    voltage: 1500,
    ampRating: 400,
    fuseRating: 30,
    enclosureRating: 'NEMA 3R',
  },
  harnesses: [
    { label: '4-String Harness', stringsPerHarness: 4, quantity: 12 },
    { label: '8-String Harness', stringsPerHarness: 8, quantity: 109 },
  ],
  cableRuns: [
    {
      code: 'DC-CU-10AWG-WMS',
      description: 'DC String Harnesses to Combiners',
      conductorType: 'CU',
      gaugeOrSize: '10 AWG',
      circuitType: 'DC',
      baseLength: 38000,
      conductorCount: 1,
      wasteFactor: 1.0,
      totalFeet: 38000,
      source: 'E-300',
    },
    {
      code: 'DC-AL-500-C',
      description: 'Combiner to Inverter',
      conductorType: 'AL',
      gaugeOrSize: '500 MCM',
      circuitType: 'DC',
      baseLength: 4717,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 11320.8,
      source: 'E-301',
    },
    {
      code: 'DC-AL-500-C',
      description: 'Inverter to AC Switchboard',
      conductorType: 'AL',
      gaugeOrSize: '500 MCM',
      circuitType: 'AC',
      baseLength: 100,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 360,
      source: 'E-301',
    },
    {
      code: 'DC-AL-700-C',
      description: 'Inverter to MV Transformer',
      conductorType: 'AL',
      gaugeOrSize: '700 MCM',
      circuitType: 'AC',
      baseLength: 15,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 486,
      source: 'E-301',
    },
    {
      code: 'AC-CU-8AWG-C',
      description: 'AC Switchboard to Aux Transformer',
      conductorType: 'CU',
      gaugeOrSize: '8 AWG',
      circuitType: 'AC',
      baseLength: 15,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 36,
      source: 'E-302',
    },
    {
      code: 'AC-CU-10AWG-C',
      description: 'AC Switchboard to Tracker Motor #1',
      conductorType: 'CU',
      gaugeOrSize: '10 AWG',
      circuitType: 'AC',
      baseLength: 600,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 2160,
      source: 'E-302',
    },
    {
      code: 'AC-CU-10AWG-C',
      description: 'AC Switchboard to Tracker Motor #2',
      conductorType: 'CU',
      gaugeOrSize: '10 AWG',
      circuitType: 'AC',
      baseLength: 200,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 720,
      source: 'E-302',
    },
    {
      code: 'AC-CU-4AWG-C',
      description: 'Aux Transformer to Aux Panel #1',
      conductorType: 'CU',
      gaugeOrSize: '4 AWG',
      circuitType: 'AC',
      baseLength: 10,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 36,
      source: 'E-302',
    },
    {
      code: 'AC-CU-12AWG-C',
      description: 'Aux Transformer to DAS Controller',
      conductorType: 'CU',
      gaugeOrSize: '12 AWG',
      circuitType: 'AC',
      baseLength: 10,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 24,
      source: 'E-302',
    },
    {
      code: 'AC-CU-12AWG-C',
      description: 'Aux Transformer to Site Controller',
      conductorType: 'CU',
      gaugeOrSize: '12 AWG',
      circuitType: 'AC',
      baseLength: 10,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 24,
      source: 'E-302',
    },
    {
      code: 'AC-CU-12AWG-C',
      description: 'Aux Transformer to Motor Controller',
      conductorType: 'CU',
      gaugeOrSize: '12 AWG',
      circuitType: 'AC',
      baseLength: 10,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 24,
      source: 'E-302',
    },
    {
      code: 'AC-CU-12AWG-C',
      description: 'Aux Transformer to Outlets',
      conductorType: 'CU',
      gaugeOrSize: '12 AWG',
      circuitType: 'AC',
      baseLength: 5,
      conductorCount: 2,
      wasteFactor: 1.2,
      totalFeet: 12,
      source: 'E-302',
    },
    {
      code: 'AC-AL-1/0-C',
      description: 'MV Transformer to Riser Pole',
      conductorType: 'AL',
      gaugeOrSize: '1/0',
      circuitType: 'MV',
      baseLength: 350,
      conductorCount: 3,
      wasteFactor: 1.2,
      totalFeet: 1260,
      source: 'E-302',
    },
  ],
  equipment: [
    {
      category: 'AC Switchboard',
      description: 'ABB ReliaGear Switchboard CTO',
      specification: '3-Phase, 3 Wire 480/277V, 3000A, 65 kAIC NEMA 3R, 3000 AF/3000 AT LSI Main Breaker',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Aux Transformer #1',
      description: 'Aux Transformer',
      specification: '10kVA, 480V PRI 120/240V SEC %Z = 3%',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Aux Panel #1',
      description: 'Aux Panel',
      specification: '125A, 10 kA, 120/240V, Split Phase, NEMA 3R',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'UPS',
      description: 'Uninterruptible Power Supply',
      specification: 'Site UPS',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'DAS Controller',
      description: 'Also Energy DAS Controller',
      specification: 'Data Acquisition System',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Site Data Controller',
      description: 'Site Data Controller',
      specification: 'Site monitoring',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'GPS',
      description: 'GPS Unit',
      specification: 'Tracker GPS',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Motor Controller',
      description: 'Motor Controller',
      specification: 'Tracker motor control',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Outlets',
      description: 'Convenience Outlets',
      specification: 'Service outlets',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'SPD',
      description: 'Surge Protective Device',
      specification: 'SPD',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Aux Transformer #2',
      description: 'Isolation Transformer',
      specification: '3 kVA, ONAN Cooling 480V, Del PRI 480V, WYE-N SEC',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Aux Panel #2',
      description: 'Aux Panel',
      specification: '150A, 10 kA, 480/277V, 6-Circuit (3-Used), 3-Phase NEMA 3R',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'MV Transformer',
      description: 'Howard Industries Inc Pad-Mount Transformer',
      specification: '2550 kVA, ONAN @65C, 12.47 kV Del PRI, 480V WYE SEC, 3-Phase, %Z = 5.75%, 60Hz',
      unit: 'EA',
      quantity: 1,
    },
    {
      category: 'Main Breaker',
      description: 'ABB 3VA6712-7HQ31-2AA0',
      specification: '4000A, 600V AC, 4000 AT 3P LSI',
      unit: 'EA',
      quantity: 1,
    },
  ],
};

// Material unit costs ($/unit) - solar industry averages, user can override
export const DEFAULT_MATERIAL_COSTS: Record<string, number> = {
  // Modules & Strings
  'PV Module': 0.22,             // $/W
  'String Harness - 4': 85,     // $ per harness
  'String Harness - 8': 145,    // $ per harness
  'MC4 Connector Pair': 4.50,   // $ per pair

  // Racking
  'Tracker Array - 96': 18500,  // $ per array
  'Tracker Array - 48': 10500,  // $ per array
  'Tracker Motor': 3200,        // $ per motor

  // Combiners
  'DC Combiner Box': 2800,      // $ per combiner
  'Combiner Fuse 30A': 12,      // $ per fuse
  'Grounding Kit': 450,         // $ per kit

  // Inverters
  'Inverter 200kW': 22000,      // $ per inverter
  'Inverter Skid Install': 0,   // labor only
  'Inverter Skid Wiring': 0,    // labor only

  // Major Equipment
  'AC Switchboard': 45000,
  'Aux Transformer 10kVA': 3500,
  'Aux Panel 125A': 1800,
  'UPS': 2500,
  'DAS Controller': 8500,
  'Site Data Controller': 3000,
  'GPS': 1200,
  'Motor Controller': 4500,
  'Outlets': 250,
  'SPD': 1500,
  'Aux Transformer 3kVA': 2200,
  'Aux Panel 150A': 2400,
  'MV Transformer 2550kVA': 85000,
  'Main Breaker 4000A': 12000,
  'Knock Combs': 500,

  // Cable (per foot)
  'DC-CU-10AWG': 0.35,
  'DC-AL-500MCM': 3.80,
  'DC-AL-700MCM': 5.20,
  'DC-CU-500MCM': 6.50,
  'AC-CU-8AWG': 0.55,
  'AC-CU-10AWG': 0.35,
  'AC-CU-4AWG': 0.95,
  'AC-CU-12AWG': 0.25,
  'AC-AL-1/0': 1.45,

  // Lump sum items
  'DAS Comm Fiber': 15000,
  'Testing Commissioning': 25000,
  'EBOS Bulk': 35000,
  'Mob Demob': 18000,
};

// Labor unit costs ($/unit or $/hour based)
export const DEFAULT_LABOR_COSTS: Record<string, number> = {
  'PV Module Install': 12,          // $ per module (mech, covered under mechanical)
  'String Formation': 8,            // $ per module
  'String Harness Install': 45,     // $ per harness
  'Tracker Array Install - 96': 4200, // $ per array
  'Tracker Array Install - 48': 2400,
  'Tracker Motor Install': 800,
  'DC Combiner Install': 650,
  'Combiner Fuse Install': 3,
  'Grounding Kit Install': 150,
  'Inverter Install': 3500,
  'Inverter Wiring': 2800,

  'Equipment Install Small': 450,   // small equipment (UPS, GPS, outlets, etc.)
  'Equipment Install Medium': 1200, // medium (panels, transformers < 50kVA)
  'Equipment Install Large': 3500,  // large (switchboard, MV transformer)

  // Cable labor (per foot installed + terminated)
  'Cable Install DC-10AWG': 0.45,
  'Cable Install DC-500MCM': 2.50,
  'Cable Install DC-700MCM': 3.00,
  'Cable Install AC-8AWG': 0.55,
  'Cable Install AC-10AWG': 0.45,
  'Cable Install AC-4AWG': 0.75,
  'Cable Install AC-12AWG': 0.35,
  'Cable Install MV-1/0': 2.80,

  'DAS Comm Fiber Labor': 12000,
  'Testing Commissioning Labor': 35000,
  'EBOS Bulk Labor': 20000,
  'Mob Demob Labor': 15000,
};

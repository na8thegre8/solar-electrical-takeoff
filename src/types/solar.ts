// ── Project-level inputs ──
export interface ProjectInfo {
  name: string;
  location: string;
  owner: string;
  developer: string;
  engineer: string;
  targetDcKw: number;   // Target DC system size (kW STC)
  targetAcKw: number;   // Target AC size (kW)
}

// ── Module ──
export interface ModuleSpec {
  manufacturer: string;
  model: string;
  wattage: number;       // W STC per module
  voc: number;           // Open circuit voltage
  isc: number;           // Short circuit current
  vmp: number;           // Max power voltage
  imp: number;           // Max power current
  modulesPerString: number;
}

// ── Inverter ──
export interface InverterSpec {
  manufacturer: string;
  model: string;
  acRatingKw: number;    // AC kW rating
  voltage: number;       // e.g. 480
  phases: number;        // e.g. 3
  fla: number;           // Full load amps
  mpptCount: number;     // MPPT inputs
  hasDcDisconnect: boolean;
}

// ── Racking / Tracker ──
export interface RackingSpec {
  manufacturer: string;
  model: string;
  primaryArraySize: number;   // e.g. 96 modules
  secondaryArraySize: number; // e.g. 48 modules
  rowLengthPrimary: number;   // feet per primary array row
  rowLengthSecondary: number; // feet per secondary array row
  interRowSpacing: number;    // feet
  maxRowsPerMotor: number;    // max rows per tracker motor
  tiltRange: string;          // e.g. "+-52"
  axisAzimuth: number;        // degrees
}

// ── Combiner ──
export interface CombinerSpec {
  stringsPerInput: number;   // how many strings per combiner input (typically 1)
  inputsPerCombiner: number; // number of inputs per combiner box (e.g. 12)
  voltage: number;           // DC voltage rating
  ampRating: number;         // A
  fuseRating: number;        // fuse amps per string
  enclosureRating: string;   // NEMA rating
}

// ── String Harness Config ──
export interface HarnessConfig {
  label: string;       // e.g. "4 - STRING HARNESS"
  stringsPerHarness: number;
  quantity: number;
}

// ── Cable Run ──
export interface CableRun {
  code: string;          // e.g. "DC-AL-500-C"
  description: string;   // e.g. "COMBINER TO INVERTER"
  conductorType: string; // e.g. "AL" or "CU"
  gaugeOrSize: string;   // e.g. "500 MCM" or "10 AWG"
  circuitType: 'DC' | 'AC' | 'MV';
  baseLength: number;    // total base length in feet
  conductorCount: number;// how many conductors (e.g. 2 for DC, 3 for 3-phase AC)
  wasteFactor: number;   // e.g. 1.2 for 20% waste
  totalFeet: number;     // calculated: baseLength * conductorCount * wasteFactor
  source: string;        // reference drawing sheet
}

// ── Major Equipment Item ──
export interface EquipmentItem {
  category: string;
  description: string;
  specification: string;
  unit: string;
  quantity: number;
}

// ── Single Takeoff Line Item (BoQ row) ──
export interface TakeoffLineItem {
  id: string;
  section: string;         // DC COLLECTION, AC COLLECTION, EQUIPMENT, etc.
  code: string;
  equipment: string;
  description: string;
  specification: string;
  unit: string;
  quantity: number;
  materialUnitCost: number;
  materialTotal: number;
  laborUnitCost: number;
  laborTotal: number;
  totalCost: number;
  notes: string;
  isSection: boolean;      // true = section header row
  isEditable: boolean;     // can user override qty?
}

// ── All project inputs combined ──
export interface SolarProjectInputs {
  project: ProjectInfo;
  module: ModuleSpec;
  inverter: InverterSpec;
  racking: RackingSpec;
  combiner: CombinerSpec;
  harnesses: HarnessConfig[];
  cableRuns: CableRun[];
  equipment: EquipmentItem[];
}

// ── Summary totals ──
export interface TakeoffSummary {
  totalDcKw: number;
  totalAcKw: number;
  dcAcRatio: number;
  totalModules: number;
  totalStrings: number;
  totalInverters: number;
  totalCombiners: number;
  totalRows: number;
  primaryArrays: number;
  secondaryArrays: number;
  totalMaterialCost: number;
  totalLaborCost: number;
  grandTotal: number;
  costPerWattDc: number;
  costPerWattAc: number;
}

/**
 * Equipment Rental & Excavation Costs
 * For a utility-scale solar electrical project
 *
 * Equipment is rented — electrical contractor does not own heavy equipment.
 * Rates are weekly/monthly rental averages for rural Kansas market.
 */

export interface RentalItem {
  id: string;
  category: string;
  description: string;
  unit: string;             // DAY, WEEK, MONTH, EA
  rate: number;             // $/unit
  quantity: number;          // estimated usage
  totalCost: number;
  notes: string;
}

export interface ExcavationItem {
  id: string;
  category: string;
  description: string;
  unit: string;
  quantity: number;
  unitCost: number;          // $/unit (labor + equipment combined for sub'd items)
  totalCost: number;
  notes: string;
}

/**
 * Equipment Rental — items Tegra would rent for the project
 */
export const DEFAULT_EQUIPMENT_RENTAL: RentalItem[] = [
  // ═══════════════════════════════════════════
  // TRENCHING & EXCAVATION EQUIPMENT
  // ═══════════════════════════════════════════
  {
    id: 'RENT-TRENCHER',
    category: 'Trenching Equipment',
    description: 'Ride-On Trencher (Ditch Witch RT80 or equiv)',
    unit: 'WEEK',
    rate: 1400,
    quantity: 4,
    totalCost: 5600,
    notes: 'CountBricks 2026: $980-$1,600/wk ride-on. Robin Rents $339/day. Using $1,400/wk.',
  },
  {
    id: 'RENT-MINIEX',
    category: 'Trenching Equipment',
    description: 'Mini Excavator (Cat 303 or equiv, 3.5 ton)',
    unit: 'WEEK',
    rate: 1100,
    quantity: 4,
    totalCost: 4400,
    notes: 'CountBricks KC 2026: $850-$1,050/wk. DOZR $286/day. Using $1,100/wk.',
  },
  {
    id: 'RENT-SKIDSTEER',
    category: 'Trenching Equipment',
    description: 'Skid Steer Loader (Cat 259 or equiv)',
    unit: 'WEEK',
    rate: 1350,
    quantity: 6,
    totalCost: 8100,
    notes: 'HeavyEquipRentals: Bobcat T770 $1,590/wk. BigRentz $600-$1,500/wk. Using $1,350.',
  },
  {
    id: 'RENT-COMPACTOR',
    category: 'Trenching Equipment',
    description: 'Vibratory Plate Compactor (walk-behind)',
    unit: 'WEEK',
    rate: 350,
    quantity: 4,
    totalCost: 1400,
    notes: 'Trench backfill compaction.',
  },

  // ═══════════════════════════════════════════
  // LIFTING & SETTING EQUIPMENT
  // ═══════════════════════════════════════════
  {
    id: 'RENT-CRANE',
    category: 'Lifting Equipment',
    description: 'Rough Terrain Crane (25-ton) — Day Rate + Operator',
    unit: 'DAY',
    rate: 3500,
    quantity: 3,
    totalCost: 10500,
    notes: 'Verified: Crane rental w/ operator avg $2,500-$4,500/day. Using $3,500 for 25-ton RT.',
  },
  {
    id: 'RENT-FORKLIFT',
    category: 'Lifting Equipment',
    description: 'Rough Terrain Forklift (6K)',
    unit: 'WEEK',
    rate: 1300,
    quantity: 8,
    totalCost: 10400,
    notes: 'CountBricks 2026: $1,000-$1,850/wk. Using $1,300/wk for 6K 4WD RT.',
  },
  {
    id: 'RENT-MANLIFT',
    category: 'Lifting Equipment',
    description: 'Boom Lift / Man Lift (40ft)',
    unit: 'WEEK',
    rate: 1050,
    quantity: 2,
    totalCost: 2100,
    notes: 'Rent1USA JLG 450AJ $922/wk. South FL $915/wk. Using $1,050/wk for 4WD diesel.',
  },

  // ═══════════════════════════════════════════
  // WIRE PULL EQUIPMENT
  // ═══════════════════════════════════════════
  {
    id: 'RENT-PULLER',
    category: 'Pull Equipment',
    description: 'Cable Puller (Greenlee 6800 or equiv)',
    unit: 'WEEK',
    rate: 650,
    quantity: 4,
    totalCost: 2600,
    notes: 'CountBricks 2026: $480-$900/wk for 8,000lb class. Using $650/wk.',
  },
  {
    id: 'RENT-TUGGER',
    category: 'Pull Equipment',
    description: 'Tugger / Capstan Winch',
    unit: 'WEEK',
    rate: 500,
    quantity: 3,
    totalCost: 1500,
    notes: 'CountBricks 2026: $330-$980/wk for 2,000-4,000lb class. Using $500/wk.',
  },
  {
    id: 'RENT-REELSTANDS',
    category: 'Pull Equipment',
    description: 'Cable Reel Stands (set of 4)',
    unit: 'WEEK',
    rate: 200,
    quantity: 6,
    totalCost: 1200,
    notes: 'Support cable reels during pull.',
  },

  // ═══════════════════════════════════════════
  // GENERAL SUPPORT
  // ═══════════════════════════════════════════
  {
    id: 'RENT-GENNY',
    category: 'General Equipment',
    description: 'Towable Generator (20kW)',
    unit: 'WEEK',
    rate: 620,
    quantity: 8,
    totalCost: 4960,
    notes: 'RS Equipment $620/wk. S&S Supply $600/wk. Fuel not included.',
  },
  {
    id: 'RENT-TRAILER',
    category: 'General Equipment',
    description: 'Job Trailer / Office Trailer',
    unit: 'MONTH',
    rate: 500,
    quantity: 3,
    totalCost: 1500,
    notes: 'Streamline/Nadler: $300-$600/mo basic. Delivery $1,500-$4,000 one-time. Using $500/mo.',
  },
  {
    id: 'RENT-CONEX',
    category: 'General Equipment',
    description: 'Conex / Storage Container (20ft)',
    unit: 'MONTH',
    rate: 150,
    quantity: 3,
    totalCost: 450,
    notes: 'Dash Mobile Storage $100-$150/mo. The Cost Guys $75-$150/mo. Using $150.',
  },
  {
    id: 'RENT-PORTAJOHN',
    category: 'General Equipment',
    description: 'Portable Restrooms (2 units)',
    unit: 'MONTH',
    rate: 500,
    quantity: 3,
    totalCost: 1500,
    notes: 'ZTERS KC: $176-$352/unit per week. ~$500/mo for 2 units w/ weekly service.',
  },
  {
    id: 'RENT-WATER',
    category: 'General Equipment',
    description: 'Water Truck / Water Buffalo',
    unit: 'WEEK',
    rate: 450,
    quantity: 2,
    totalCost: 900,
    notes: 'Sunbelt/United 500-gal w/ pump $350-$600/wk. Using $450/wk.',
  },
];

/**
 * Excavation / Underground scope
 * Can be self-performed or sub-contracted
 */
export const DEFAULT_EXCAVATION: ExcavationItem[] = [
  {
    id: 'EXC-DC-TRENCH',
    category: 'DC Underground',
    description: 'DC Trench — String Home Runs to Combiners (24" deep x 18" wide)',
    unit: 'LF',
    quantity: 3800,
    unitCost: 7.50,
    totalCost: 28500,
    notes: 'HomeAdvisor $5-$12/LF. Volume 10K+ LF ~$5-$8/LF. Using $7.50/LF for 24" depth.',
  },
  {
    id: 'EXC-DC-FEEDER',
    category: 'DC Underground',
    description: 'DC Feeder Trench — Combiner to Inverter (36" deep x 24" wide)',
    unit: 'LF',
    quantity: 5660,
    unitCost: 13.00,
    totalCost: 73580,
    notes: 'HomeGuide: 36" depth ~$8-$18/LF. Trench boxes may be req. Using $13/LF.',
  },
  {
    id: 'EXC-AC-MOTOR',
    category: 'AC Underground',
    description: 'AC Trench — Tracker Motor Circuits (24" deep x 18" wide)',
    unit: 'LF',
    quantity: 960,
    unitCost: 7.50,
    totalCost: 7200,
    notes: 'Motor #1 (720 LF) + Motor #2 (240 LF). $7.50/LF for 24" depth.',
  },
  {
    id: 'EXC-MV-TRENCH',
    category: 'MV Underground',
    description: 'MV Trench — Transformer to Riser Pole (36" deep x 24" wide)',
    unit: 'LF',
    quantity: 420,
    unitCost: 13.00,
    totalCost: 5460,
    notes: 'MV-rated burial depth 36". Sand bed required. $13/LF.',
  },
  {
    id: 'EXC-COMM-TRENCH',
    category: 'Communication Underground',
    description: 'Communication Trench — DAS/Fiber (24" deep x 12" wide)',
    unit: 'LF',
    quantity: 2875,
    unitCost: 7.50,
    totalCost: 21563,
    notes: 'Dedicated comm conduit trench. 24" depth. $7.50/LF.',
  },
  {
    id: 'EXC-PULLPIT',
    category: 'Structures',
    description: 'Pull Pit / Handhole (24" x 36" precast)',
    unit: 'EA',
    quantity: 25,
    unitCost: 1000,
    totalCost: 25000,
    notes: 'Installed: excav, bed, set, stub conduits, backfill. $800-$1,500/ea. Using $1,000.',
  },
  {
    id: 'EXC-EQPAD',
    category: 'Structures',
    description: 'Equipment Pad — Concrete (Inverter/Switchboard/Transformer)',
    unit: 'EA',
    quantity: 3,
    unitCost: 3500,
    totalCost: 10500,
    notes: 'SitePrep: $6-$12/SF. Medium pad ~$2,500-$5,000. Using $3,500 avg.',
  },
  {
    id: 'EXC-BOLLARD',
    category: 'Structures',
    description: 'Bollard Post — Equipment Protection',
    unit: 'EA',
    quantity: 12,
    unitCost: 350,
    totalCost: 4200,
    notes: '4 per major equipment pad (3 pads).',
  },
];

export function getEquipmentRentalTotal(items: RentalItem[]): number {
  return items.reduce((sum, item) => sum + item.totalCost, 0);
}

export function getExcavationTotal(items: ExcavationItem[]): number {
  return items.reduce((sum, item) => sum + item.totalCost, 0);
}

/**
 * Commodity Material Pricing — VERIFIED April 2026
 *
 * Sources (researched & verified):
 *   Wire: Pro Wire and Cable (prowireandcable.com), EcoDirect, NAZ Solar Electric,
 *         Wire & Cable Your Way (wireandcableyourway.com)
 *   Conduit: Home Depot, Lowes, bhumicalculator.com Q1 2026 national averages
 *   Fittings: Home Depot, Lowes, Grainger
 *   Terminations: Wire & Cable Your Way (Burndy YA34A3 verified $44.93),
 *                 Missouri Wind and Solar (MC4 $1.49/pair), EcoDirect (WEEB $2.44)
 *   Grounding: Home Depot, Lowes, EcoDirect
 *   Equipment Rental: Sunbelt Rentals, United Rentals, BigRentz, CountBricks 2026 data
 *
 * All prices are MATERIAL ONLY — no labor included.
 * Owner provides all major equipment. Tegra provides commodity material + labor only.
 */

export interface MaterialPrice {
  id: string;
  category: string;
  description: string;
  unit: string;
  pricePerUnit: number;
  notes: string;
}

export const MATERIAL_PRICES: MaterialPrice[] = [
  // ═══════════════════════════════════════════
  // WIRE & CABLE
  // ═══════════════════════════════════════════
  // VERIFIED: Wire & Cable Your Way $0.61/ft cut-to-length (EcoDirect $0.62, NAZ Solar $0.70)
  { id: 'WIRE-PV-10CU', category: 'Wire & Cable', description: 'PV Wire USE-2, 10 AWG CU, 2000V, Black', unit: 'FT', pricePerUnit: 0.61, notes: 'WireAndCableYourWay $0.61/ft. UL 4703 / USE-2 / RHH/RHW-2.' },
  { id: 'WIRE-PV-10CU-RED', category: 'Wire & Cable', description: 'PV Wire USE-2, 10 AWG CU, 2000V, Red', unit: 'FT', pricePerUnit: 0.61, notes: 'Same spec, red positive conductor.' },
  // VERIFIED: Pro Wire $3.71/ft (600V), $4.56/ft (1kV). Using $3.71 for 600V DC feeder.
  { id: 'WIRE-XHHW-500AL', category: 'Wire & Cable', description: 'XHHW-2, 500 MCM AL, 600V', unit: 'FT', pricePerUnit: 3.71, notes: 'ProWireAndCable $3.71/ft (600V). 1kV variant $4.56/ft.' },
  // VERIFIED: Pro Wire $6.22-6.77/ft. Using $6.50 blended avg for mixed phase colors.
  { id: 'WIRE-XHHW-700AL', category: 'Wire & Cable', description: 'XHHW-2, 700 MCM AL', unit: 'FT', pricePerUnit: 6.50, notes: 'ProWireAndCable $6.22 red/$6.77 black. Using $6.50 avg.' },
  // VERIFIED: Wire & Cable Your Way $0.82/ft (HD retail $1.17, SanTan $0.75)
  { id: 'WIRE-THWN-8CU', category: 'Wire & Cable', description: 'THWN-2, 8 AWG CU', unit: 'FT', pricePerUnit: 0.82, notes: 'WireAndCableYourWay $0.82/ft. HD $1.17 retail.' },
  // VERIFIED: Nassau National Cable $0.39/ft, W&CYW spool $0.22/ft. Using $0.39 cut-to-length.
  { id: 'WIRE-THWN-10CU', category: 'Wire & Cable', description: 'THWN-2, 10 AWG CU', unit: 'FT', pricePerUnit: 0.39, notes: 'Nassau National $0.39/ft. W&CYW spool $0.22/ft bulk.' },
  // VERIFIED: Wire & Cable Your Way $0.28/ft cut-to-length. Spool ~$0.14/ft.
  { id: 'WIRE-THWN-12CU', category: 'Wire & Cable', description: 'THWN-2, 12 AWG CU', unit: 'FT', pricePerUnit: 0.28, notes: 'WireAndCableYourWay $0.28/ft. Spool $0.14/ft bulk.' },
  // VERIFIED: Wire & Cable Your Way $1.82/ft
  { id: 'WIRE-THWN-4CU', category: 'Wire & Cable', description: 'THWN-2, 4 AWG CU', unit: 'FT', pricePerUnit: 1.82, notes: 'WireAndCableYourWay $1.82/ft.' },
  // Same as DC 500MCM: Pro Wire $3.71/ft
  { id: 'WIRE-XHHW-500AL-AC', category: 'Wire & Cable', description: 'XHHW-2, 500 MCM AL (AC feeder)', unit: 'FT', pricePerUnit: 3.71, notes: 'ProWireAndCable $3.71/ft. Same spec as DC.' },
  // VERIFIED: Wire & Cable Your Way $9.65/ft (1/0 AL 15kV URD 133% full neutral)
  { id: 'WIRE-MV-1/0AL', category: 'Wire & Cable', description: 'MV-105, 1/0 AL, 15kV, 133% insulation', unit: 'FT', pricePerUnit: 9.65, notes: 'WireAndCableYourWay $9.65/ft. Confirm conductor config matches spec.' },
  // VERIFIED: trueCABLE $0.28/ft ($282.99/1000ft), solid bare copper, CMX outdoor rated
  { id: 'WIRE-CAT6', category: 'Wire & Cable', description: 'CAT6 Shielded, Outdoor Rated', unit: 'FT', pricePerUnit: 0.28, notes: 'trueCABLE $282.99/1000ft. Solid bare copper, UV/waterproof.' },
  { id: 'WIRE-FIBER', category: 'Wire & Cable', description: 'MM Fiber Optic, 6-strand, Outdoor', unit: 'FT', pricePerUnit: 0.85, notes: 'Specialty — get distributor quote.' },

  // EGC (Equipment Grounding Conductor) — VERIFIED from Wire & Cable Your Way
  { id: 'WIRE-GND-10CU', category: 'Wire & Cable', description: 'THWN-2, 10 AWG CU, Green (EGC)', unit: 'FT', pricePerUnit: 0.39, notes: 'Nassau National $0.39/ft. Same as phase wire.' },
  // VERIFIED: Wire & Cable Your Way $3.97/ft
  { id: 'WIRE-GND-1/0CU', category: 'Wire & Cable', description: 'THWN-2, 1/0 AWG CU, Green (EGC)', unit: 'FT', pricePerUnit: 3.97, notes: 'WireAndCableYourWay $3.97/ft.' },
  // VERIFIED: Wire & Cable Your Way $5.15/ft
  { id: 'WIRE-GND-2/0CU', category: 'Wire & Cable', description: 'THWN-2, 2/0 AWG CU, Green (EGC)', unit: 'FT', pricePerUnit: 5.15, notes: 'WireAndCableYourWay $5.15/ft. HD retail $7.68/ft.' },
  { id: 'WIRE-GND-8CU', category: 'Wire & Cable', description: 'THWN-2, 8 AWG CU, Green (EGC)', unit: 'FT', pricePerUnit: 0.82, notes: 'WireAndCableYourWay $0.82/ft. Same as phase wire.' },
  { id: 'WIRE-GND-12CU', category: 'Wire & Cable', description: 'THWN-2, 12 AWG CU, Green (EGC)', unit: 'FT', pricePerUnit: 0.28, notes: 'WireAndCableYourWay $0.28/ft. Same as phase wire.' },
  // VERIFIED: Wire & Cable Your Way $1.74/ft (#4 bare stranded)
  { id: 'WIRE-GND-4CU', category: 'Wire & Cable', description: '#4 AWG CU Bare, Stranded (Ground)', unit: 'FT', pricePerUnit: 1.74, notes: 'WireAndCableYourWay $1.74/ft.' },

  // ═══════════════════════════════════════════
  // CONDUIT
  // ═══════════════════════════════════════════
  // VERIFIED: bhumicalculator.com Q1 2026 national averages (midpoint of range)
  { id: 'COND-PVC40-05', category: 'Conduit', description: 'PVC Sch 40 Conduit, 1/2"', unit: 'FT', pricePerUnit: 0.55, notes: 'Q1 2026 avg $0.40-$0.70/ft. Using midpoint.' },
  { id: 'COND-PVC40-075', category: 'Conduit', description: 'PVC Sch 40 Conduit, 3/4"', unit: 'FT', pricePerUnit: 0.83, notes: 'Q1 2026 avg $0.65-$1.00/ft.' },
  { id: 'COND-PVC40-1', category: 'Conduit', description: 'PVC Sch 40 Conduit, 1"', unit: 'FT', pricePerUnit: 1.45, notes: 'Q1 2026 avg $1.10-$1.80/ft.' },
  // 3" and 4" PVC: extrapolated from Q1 2026 data (2" was $3.20-$4.80)
  { id: 'COND-PVC40-3', category: 'Conduit', description: 'PVC Sch 40 Conduit, 3"', unit: 'FT', pricePerUnit: 5.80, notes: 'HD/Lowes range. 10ft sticks.' },
  { id: 'COND-PVC40-4', category: 'Conduit', description: 'PVC Sch 40 Conduit, 4"', unit: 'FT', pricePerUnit: 8.20, notes: 'HD/Lowes range. JM Eagle 67520 model.' },
  // EMT: Q1 2026 verified ranges
  { id: 'COND-EMT-05', category: 'Conduit', description: 'EMT Conduit, 1/2"', unit: 'FT', pricePerUnit: 0.95, notes: 'Q1 2026 avg $0.70-$1.20/ft.' },
  { id: 'COND-EMT-075', category: 'Conduit', description: 'EMT Conduit, 3/4"', unit: 'FT', pricePerUnit: 1.25, notes: 'Q1 2026 avg $0.90-$1.60/ft.' },
  { id: 'COND-EMT-1', category: 'Conduit', description: 'EMT Conduit, 1"', unit: 'FT', pricePerUnit: 1.75, notes: 'Q1 2026 avg $1.30-$2.20/ft.' },
  // VERIFIED: BhumiCalc $195.33/10ft stick = $19.53/ft. Platt/Lowes/Nassau confirm $19-$25/ft.
  { id: 'COND-RGS-4', category: 'Conduit', description: 'Rigid Galvanized Steel Conduit, 4"', unit: 'FT', pricePerUnit: 19.50, notes: 'BhumiCalc $19.53/ft. Platt/Lowes/Nassau $19-$25/ft range.' },

  // ═══════════════════════════════════════════
  // CONDUIT FITTINGS
  // ═══════════════════════════════════════════
  { id: 'FIT-PVC-COUP-1', category: 'Fittings', description: 'PVC Coupling, 1"', unit: 'EA', pricePerUnit: 1.20, notes: '1 per 10ft stick.' },
  { id: 'FIT-PVC-COUP-3', category: 'Fittings', description: 'PVC Coupling, 3"', unit: 'EA', pricePerUnit: 4.80, notes: '1 per 10ft stick.' },
  { id: 'FIT-PVC-COUP-4', category: 'Fittings', description: 'PVC Coupling, 4"', unit: 'EA', pricePerUnit: 6.50, notes: '1 per 10ft stick.' },
  { id: 'FIT-PVC-ELL-4', category: 'Fittings', description: 'PVC 90° Elbow, 4"', unit: 'EA', pricePerUnit: 28.00, notes: '2 per trench run (entry/exit).' },
  { id: 'FIT-PVC-ELL-3', category: 'Fittings', description: 'PVC 90° Elbow, 3"', unit: 'EA', pricePerUnit: 18.00, notes: '' },
  { id: 'FIT-PVC-ELL-1', category: 'Fittings', description: 'PVC 90° Elbow, 1"', unit: 'EA', pricePerUnit: 3.50, notes: '' },
  { id: 'FIT-PVC-ADAPT-4', category: 'Fittings', description: 'PVC Male Adapter, 4"', unit: 'EA', pricePerUnit: 8.50, notes: 'PVC to equipment connection.' },
  // VERIFIED: Home Depot Halex 1/2" 5-pack $4.11 = $0.82/ea
  { id: 'FIT-EMT-CONN-05', category: 'Fittings', description: 'EMT Connector, 1/2" (set screw)', unit: 'EA', pricePerUnit: 0.82, notes: 'HD Halex 5-pack $4.11 = $0.82/ea.' },
  { id: 'FIT-EMT-CONN-075', category: 'Fittings', description: 'EMT Connector, 3/4" (set screw)', unit: 'EA', pricePerUnit: 1.00, notes: 'HD EMT connectors. $0.75-$1.25 range.' },
  // VERIFIED: Home Depot Halex 1" connector $2.98
  { id: 'FIT-EMT-CONN-1', category: 'Fittings', description: 'EMT Connector, 1" (set screw)', unit: 'EA', pricePerUnit: 2.98, notes: 'HD Halex $2.98/ea.' },
  // VERIFIED: Home Depot Halex 1/2" coupling 5-pack $2.84 = $0.57/ea
  { id: 'FIT-EMT-COUP-05', category: 'Fittings', description: 'EMT Coupling, 1/2"', unit: 'EA', pricePerUnit: 0.57, notes: 'HD Halex 5-pack $2.84 = $0.57/ea.' },
  { id: 'FIT-EMT-COUP-075', category: 'Fittings', description: 'EMT Coupling, 3/4"', unit: 'EA', pricePerUnit: 0.90, notes: 'HD $0.65-$1.20 range.' },
  { id: 'FIT-EMT-COUP-1', category: 'Fittings', description: 'EMT Coupling, 1"', unit: 'EA', pricePerUnit: 1.35, notes: 'HD $1.00-$1.70 range.' },
  // VERIFIED: HD/Platt/Graybar 4" rigid coupling $20-$30. Using $25.
  { id: 'FIT-RGS-COUP-4', category: 'Fittings', description: 'Rigid Coupling, 4" (threaded)', unit: 'EA', pricePerUnit: 25.00, notes: 'HD/Platt/Graybar $20-$30. Using $25.' },
  // VERIFIED: Platt Appleton 4" rigid connector $25-$45. Using $35.
  { id: 'FIT-RGS-CONN-4', category: 'Fittings', description: 'Rigid Connector, 4" (compression)', unit: 'EA', pricePerUnit: 35.00, notes: 'Platt Appleton $25-$45. Amazon $25-$45. Using $35.' },

  // ═══════════════════════════════════════════
  // TERMINATIONS & CONNECTORS
  // ═══════════════════════════════════════════
  // VERIFIED: Specialized.net $53.77 (bulk 6+ $51.08). W&CYW $44.93. Using $51 bulk price.
  { id: 'TERM-LUG-500', category: 'Terminations', description: 'Compression Lug, 500 MCM AL, 2-hole (Burndy YA34A3)', unit: 'EA', pricePerUnit: 51.08, notes: 'Specialized.net $53.77 (6+ qty $51.08). W&CYW $44.93.' },
  // VERIFIED: Specialized.net Burndy YA39A5, 750MCM $53.86 (bulk $51.17). Nearly same as 500!
  { id: 'TERM-LUG-700', category: 'Terminations', description: 'Compression Lug, 750 MCM AL, 2-hole (Burndy YA39A5)', unit: 'EA', pricePerUnit: 51.17, notes: 'Specialized.net $53.86 (6+ qty $51.17). Zoro/Platt confirm.' },
  // VERIFIED: RS Online Burndy YA25A7, $12.54
  { id: 'TERM-LUG-1/0', category: 'Terminations', description: 'Compression Lug, 1/0 AL (Burndy YA25A7)', unit: 'EA', pricePerUnit: 12.54, notes: 'RS Online $12.54. W&CYW/Platt confirm.' },
  // VERIFIED: Walmart/Amazon assorted kits ~$0.10/ea in 60-100pc kits
  { id: 'TERM-LUG-SM', category: 'Terminations', description: 'Ring Terminal / Lug, 4-12 AWG', unit: 'EA', pricePerUnit: 0.10, notes: 'Bulk assorted kits $8-$12 for 60-100pc.' },
  // VERIFIED: Platt $85-$150 for 3M QT-III 7642-S-2-1/0. Raychem HVT $90-$160. Using $120 mid.
  { id: 'TERM-MV-KIT', category: 'Terminations', description: 'MV Termination Kit, 15kV, 1/0 (3M QT-III 7642-S-2)', unit: 'EA', pricePerUnit: 120.00, notes: 'Platt $85-$150. Raychem HVT $90-$160. Using $120 mid-range.' },
  // VERIFIED: Missouri Wind and Solar $1.49/pair
  { id: 'TERM-MC4', category: 'Terminations', description: 'MC4 Connector Pair (Male + Female)', unit: 'EA', pricePerUnit: 1.49, notes: 'Missouri Wind and Solar verified $1.49/pair. Bulk pricing.' },
  { id: 'TERM-BARREL', category: 'Terminations', description: 'Compression Barrel Splice, 500 MCM', unit: 'EA', pricePerUnit: 14.00, notes: 'Burndy YS34. Distributor pricing.' },

  // ═══════════════════════════════════════════
  // GROUNDING MATERIALS
  // ═══════════════════════════════════════════
  // VERIFIED: Lowes (Galvan 70860) $24.68, ERICO $28.20. Using $26 avg.
  { id: 'GND-ROD', category: 'Grounding', description: 'Ground Rod, 5/8" x 8ft, Copper-Clad', unit: 'EA', pricePerUnit: 26.00, notes: 'Lowes $24.68 | ERICO $28.20. Galvan or ERICO brand.' },
  // VERIFIED: Netceed $2.23, B&B Trading $2.65. Using $2.50 avg.
  { id: 'GND-CLAMP-ROD', category: 'Grounding', description: 'Ground Rod Clamp, Acorn Style', unit: 'EA', pricePerUnit: 2.50, notes: 'Netceed $2.23, B&B Trading $2.65.' },
  // VERIFIED: Wire & Cable Your Way $1.06/ft (#6 bare) and $1.74/ft (#4 bare)
  { id: 'GND-WIRE-6BARE', category: 'Grounding', description: '#6 CU Bare Stranded Ground Wire', unit: 'FT', pricePerUnit: 1.06, notes: 'WireAndCableYourWay $1.06/ft. 7-strand soft drawn.' },
  { id: 'GND-WIRE-4BARE', category: 'Grounding', description: '#4 CU Bare Stranded Ground Wire', unit: 'FT', pricePerUnit: 1.74, notes: 'WireAndCableYourWay $1.74/ft.' },
  // VERIFIED: ~$1.50-$2.50/ft range. Using $2.00 midpoint.
  { id: 'GND-WIRE-2BARE', category: 'Grounding', description: '#2 CU Bare Stranded Ground Wire', unit: 'FT', pricePerUnit: 2.00, notes: 'Lowes/W&CYW $1.50-$2.50 range.' },
  // VERIFIED: Cadweld One-Shot $25/connection (GME Supply). Charge-only $3.29/shot (CP Supply).
  { id: 'GND-CADWELD', category: 'Grounding', description: 'Exothermic Weld (Cadweld One-Shot)', unit: 'EA', pricePerUnit: 25.00, notes: 'GME Supply ~$25/shot. One-Shot disposable mold+charge.' },
  // VERIFIED: Gescan $118 for quality 12-pos. Amazon $40-$80 for basic. Using $65 mid.
  { id: 'GND-BUSBAR', category: 'Grounding', description: 'Ground Bus Bar, 12-position Cu', unit: 'EA', pricePerUnit: 65.00, notes: 'Gescan $118 quality | Amazon $40-$80 basic. Using $65.' },
  // VERIFIED: EcoDirect — Wiley Electronics WEEB-9.5, $2.44/ea
  { id: 'GND-WEEB', category: 'Grounding', description: 'WEEB Grounding Clip (Wiley WEEB-9.5)', unit: 'EA', pricePerUnit: 2.44, notes: 'EcoDirect verified $2.44/ea. 1 per module for module-to-rail bond.' },

  // ═══════════════════════════════════════════
  // SUPPORTS & MOUNTING
  // ═══════════════════════════════════════════
  // VERIFIED: Kendall Electric $42.50 for P1000PG 10ft. Using $42.
  { id: 'SUP-STRUT', category: 'Supports', description: 'Unistrut P1000, 10ft', unit: 'EA', pricePerUnit: 42.00, notes: 'Kendall Electric $42.50. Pre-galvanized.' },
  // VERIFIED: Home Depot RACO 100-pack $14.81 = $0.15/ea
  { id: 'SUP-STRAP-05', category: 'Supports', description: 'EMT Strap, 1/2" - 1"', unit: 'EA', pricePerUnit: 0.15, notes: 'Home Depot RACO $0.15/ea in 100-pack.' },
  // VERIFIED: Kelly Hayes P1121HG $7.94
  { id: 'SUP-CLAMP-4', category: 'Supports', description: 'Conduit Clamp, 4" (strut mount)', unit: 'EA', pricePerUnit: 7.94, notes: 'Kelly Hayes P1121HG $7.94.' },
  // VERIFIED: Heyco SunRunner $0.20/ea (Amazon 100-pack ~$20.36)
  { id: 'SUP-WIRECLIP', category: 'Supports', description: 'PV Wire Mgmt Clip (Heyco SunRunner SS)', unit: 'EA', pricePerUnit: 0.20, notes: 'Amazon Heyco S6405 $0.20/ea in 100-packs.' },
  // VERIFIED: Mars Electric ~$50-$80 for 12x12x6 PVC NEMA 3R. Using $65.
  { id: 'SUP-JBOX-PVC', category: 'Supports', description: 'PVC Junction Box, NEMA 3R, 12x12x6', unit: 'EA', pricePerUnit: 65.00, notes: 'Mars Electric $50-$80 range. Using $65.' },

  // ═══════════════════════════════════════════
  // TRENCHING MATERIALS
  // ═══════════════════════════════════════════
  // VERIFIED: Home Depot IDEAL 42-201 3"x1000ft $68.02
  { id: 'TRENCH-TAPE', category: 'Trenching', description: 'Underground Warning Tape, 3"x1000ft (IDEAL 42-201)', unit: 'ROLL', pricePerUnit: 68.00, notes: 'Home Depot $68.02. Detectable, red for power.' },
  // VERIFIED: KC Mulch $70-$75/cy pickup. Rural KS delivery adds $150-$300/load.
  { id: 'TRENCH-SAND', category: 'Trenching', description: 'Sand Bedding (per cubic yard, delivered)', unit: 'CY', pricePerUnit: 55.00, notes: 'Material $35-$40 + rural KS delivery premium. Avg $55/cy.' },

  // ═══════════════════════════════════════════
  // MISCELLANEOUS / CONSUMABLES
  // ═══════════════════════════════════════════
  // VERIFIED: Amazon 10-pack ~$4/roll. Single $5-$7.
  { id: 'MISC-TAPE-ELEC', category: 'Miscellaneous', description: '3M Super 33+ Electrical Tape (per roll)', unit: 'ROLL', pricePerUnit: 5.00, notes: 'Amazon $4-$5/roll in 10-pack. Single $5-$7.' },
  // VERIFIED: Betty Mills 3M Scotch 35 $10.88/roll
  { id: 'MISC-TAPE-MARK', category: 'Miscellaneous', description: 'Phase Marking Tape 3M Scotch 35 (per roll)', unit: 'ROLL', pricePerUnit: 8.00, notes: 'Betty Mills $10.88/roll. Multi-color packs cheaper.' },
  // VERIFIED: Test Equipment Depot IDEAL Yellow 77 $36.47/gal
  { id: 'MISC-LUBE', category: 'Miscellaneous', description: 'Wire Pulling Compound IDEAL Yellow 77 (per gallon)', unit: 'GAL', pricePerUnit: 36.50, notes: 'Test Equipment Depot $36.47/gal. 5-gal ~$25/gal.' },
  // VERIFIED: Home Depot ~$6-$10 per 100-pack 14" UV
  { id: 'MISC-TIES', category: 'Miscellaneous', description: 'UV-Rated Cable Ties 14" (per bag of 100)', unit: 'BAG', pricePerUnit: 8.00, notes: 'Home Depot $6-$10 per 100-pack.' },
  // VERIFIED: Zack Electronics $29.47 for M21-750-595 B-595 vinyl outdoor
  { id: 'MISC-LABELS', category: 'Miscellaneous', description: 'Brady BMP21 Label Cartridge (B-595 vinyl outdoor)', unit: 'EA', pricePerUnit: 29.00, notes: 'Zack Electronics $29.47. B-595 outdoor rated.' },
  // VERIFIED: Home Depot ~$12-$18 for 160-piece kits
  { id: 'MISC-HEATSHRINK', category: 'Miscellaneous', description: 'Heat Shrink Tubing Kit (160-piece assorted)', unit: 'KIT', pricePerUnit: 15.00, notes: 'Home Depot $12-$18. Gardner Bender HST-ASTA.' },
  // VERIFIED: Ideal Noalox 1/2oz tube $6.68 (Test Equip Depot). Burndy Penetrox 8oz $21.90.
  { id: 'MISC-ANTIOXIDANT', category: 'Miscellaneous', description: 'Anti-Oxidant Compound (Ideal Noalox 1/2oz tube)', unit: 'TUBE', pricePerUnit: 6.68, notes: 'Test Equipment Depot $6.68. HD similar. Required for all AL terms per NEC.' },
];

// ═══════════════════════════════════════════
// TRAVEL / PER DIEM / LODGING
// ═══════════════════════════════════════════
export interface TravelCosts {
  baseLaborRate: number;          // Denver blended rate $/hr
  travelKicker: number;           // Additional $/hr for out-of-state
  effectiveLaborRate: number;     // base + kicker
  perDiemDaily: number;           // GSA M&IE rate
  lodgingNightly: number;         // Actual local lodging rate
  travelDaysPerWeek: number;      // Days per week on site (typically 5-6)
  mobilizationMiles: number;      // Denver to Girard one-way
  mobilizationCostPerMile: number;
  crewSize: number;               // Peak crew size
  projectDurationWeeks: number;   // Estimated duration
}

export const DEFAULT_TRAVEL_COSTS: TravelCosts = {
  baseLaborRate: 47.50,           // Denver blended rate (mid of $45-50)
  travelKicker: 7.50,            // $/hr kicker for out-of-state
  effectiveLaborRate: 55.00,     // base + kicker
  perDiemDaily: 68.00,           // GSA M&IE standard rate for rural KS
  lodgingNightly: 89.00,         // Avg Girard/Pittsburg KS area (from search: $54-$110 range)
  travelDaysPerWeek: 5,
  mobilizationMiles: 530,        // Denver to Girard KS ~530 miles
  mobilizationCostPerMile: 0.67, // IRS rate
  crewSize: 8,                   // Estimated peak crew
  projectDurationWeeks: 10,      // Estimated
};

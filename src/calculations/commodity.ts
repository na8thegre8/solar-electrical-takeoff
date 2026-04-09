/**
 * Commodity Material Calculation
 *
 * Produces a detailed line-item bill of materials for all commodity (non-equipment)
 * items on a solar project. Driven by the cable routes and project inputs.
 *
 * Sections: Wire & Cable, Conduit, Terminations, Grounding, Supports,
 *           Trenching Materials, Miscellaneous Consumables
 */

import type { CableRoute } from '../data/cableRoutes';
import { MATERIAL_PRICES, type MaterialPrice } from '../data/materialPricing';

// ────────────────────────────────────────────────────────────────
// Return type
// ────────────────────────────────────────────────────────────────
export interface CommodityLineItem {
  id: string;
  section: string;           // "Wire & Cable", "Conduit", etc.
  description: string;
  specification: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  source: string;            // reference (route ID or calculation note)
  isSection: boolean;
}

// ────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────

/** Look up a material price by ID. Returns 0 if not found. */
function price(id: string): number {
  const mat = MATERIAL_PRICES.find((m) => m.id === id);
  return mat ? mat.pricePerUnit : 0;
}

/** Find a MaterialPrice record by ID. */
function priceMat(id: string): MaterialPrice | undefined {
  return MATERIAL_PRICES.find((m) => m.id === id);
}

let _seqId = 0;
function nextId(prefix: string): string {
  _seqId += 1;
  return `${prefix}-${String(_seqId).padStart(3, '0')}`;
}

function sectionHeader(section: string): CommodityLineItem {
  return {
    id: nextId('SEC'),
    section,
    description: section,
    specification: '',
    unit: '',
    quantity: 0,
    unitPrice: 0,
    totalPrice: 0,
    source: '',
    isSection: true,
  };
}

function lineItem(
  section: string,
  description: string,
  specification: string,
  unit: string,
  quantity: number,
  unitPrice: number,
  source: string,
): CommodityLineItem {
  const qty = Math.ceil(quantity);
  return {
    id: nextId('COM'),
    section,
    description,
    specification,
    unit,
    quantity: qty,
    unitPrice,
    totalPrice: Math.round(qty * unitPrice * 100) / 100,
    source,
    isSection: false,
  };
}

// ────────────────────────────────────────────────────────────────
// Wire price lookup by conductor attributes
// ────────────────────────────────────────────────────────────────

/** Map a route's conductor properties to a MATERIAL_PRICES id. */
function getWirePriceId(route: CableRoute): string {
  const { conductorType, conductorSize, conductorMaterial, circuitType } = route;

  // PV Wire
  if (conductorType.startsWith('PV Wire') && conductorSize === '10 AWG') return 'WIRE-PV-10CU';

  // XHHW-2 Aluminum
  if (conductorType.startsWith('XHHW-2') && conductorSize === '500 MCM' && conductorMaterial === 'AL') {
    return circuitType === 'AC' ? 'WIRE-XHHW-500AL-AC' : 'WIRE-XHHW-500AL';
  }
  if (conductorType.startsWith('XHHW-2') && conductorSize === '700 MCM') return 'WIRE-XHHW-700AL';

  // THWN-2 Copper
  if (conductorType.startsWith('THWN-2') && conductorSize === '4 AWG') return 'WIRE-THWN-4CU';
  if (conductorType.startsWith('THWN-2') && conductorSize === '8 AWG') return 'WIRE-THWN-8CU';
  if (conductorType.startsWith('THWN-2') && conductorSize === '10 AWG') return 'WIRE-THWN-10CU';
  if (conductorType.startsWith('THWN-2') && conductorSize === '12 AWG') return 'WIRE-THWN-12CU';

  // MV cable
  if (conductorType.startsWith('MV-105')) return 'WIRE-MV-1/0AL';

  // Communication / control
  if (conductorType.includes('CAT6')) return 'WIRE-CAT6';

  // Fallback
  return '';
}

/** Map a route's ground conductor to a MATERIAL_PRICES id. */
function getGroundPriceId(route: CableRoute): string {
  const gs = route.groundSize;
  if (gs === 'N/A' || !gs) return '';
  if (gs === '12 AWG') return 'WIRE-GND-12CU';
  if (gs === '10 AWG') return 'WIRE-GND-10CU';
  if (gs === '8 AWG') return 'WIRE-GND-8CU';
  if (gs === '1/0 AWG') return 'WIRE-GND-1/0CU';
  if (gs === '2/0 AWG') return 'WIRE-GND-2/0CU';
  if (gs === '4 AWG') return 'WIRE-GND-4CU';
  return '';
}

// ────────────────────────────────────────────────────────────────
// Conduit price lookup
// ────────────────────────────────────────────────────────────────

function getConduitPriceId(conduitType: string, conduitSize: string): string {
  const sizeNorm = conduitSize.replace(/"/g, '').replace(/\s/g, '');
  const typeNorm = conduitType.replace('-', '').toUpperCase(); // PVC40, PVC80, RGS, EMT

  if (typeNorm === 'PVC40') {
    if (sizeNorm === '1/2') return 'COND-PVC40-05';
    if (sizeNorm === '3/4') return 'COND-PVC40-075';
    if (sizeNorm === '1') return 'COND-PVC40-1';
    if (sizeNorm === '3') return 'COND-PVC40-3';
    if (sizeNorm === '4') return 'COND-PVC40-4';
  }
  if (typeNorm === 'EMT') {
    if (sizeNorm === '1/2') return 'COND-EMT-05';
    if (sizeNorm === '3/4') return 'COND-EMT-075';
    if (sizeNorm === '1') return 'COND-EMT-1';
  }
  if (typeNorm === 'RGS') {
    if (sizeNorm === '4') return 'COND-RGS-4';
  }
  return '';
}

/** Get fitting price IDs for couplings, connectors, and elbows based on conduit type/size. */
function getCouplingPriceId(conduitType: string, conduitSize: string): string {
  const sizeNorm = conduitSize.replace(/"/g, '').replace(/\s/g, '');
  const typeNorm = conduitType.replace('-', '').toUpperCase();

  if (typeNorm === 'PVC40') {
    if (sizeNorm === '1') return 'FIT-PVC-COUP-1';
    if (sizeNorm === '3') return 'FIT-PVC-COUP-3';
    if (sizeNorm === '4') return 'FIT-PVC-COUP-4';
    // Small PVC sizes use generic coupling cost
    return 'FIT-PVC-COUP-1';
  }
  if (typeNorm === 'EMT') {
    if (sizeNorm === '1/2') return 'FIT-EMT-COUP-05';
    if (sizeNorm === '3/4') return 'FIT-EMT-COUP-075';
    if (sizeNorm === '1') return 'FIT-EMT-COUP-1';
  }
  if (typeNorm === 'RGS') return 'FIT-RGS-COUP-4';
  return '';
}

function getConnectorPriceId(conduitType: string, conduitSize: string): string {
  const sizeNorm = conduitSize.replace(/"/g, '').replace(/\s/g, '');
  const typeNorm = conduitType.replace('-', '').toUpperCase();

  if (typeNorm === 'PVC40') return 'FIT-PVC-ADAPT-4'; // PVC male adapter at equipment
  if (typeNorm === 'EMT') {
    if (sizeNorm === '1/2') return 'FIT-EMT-CONN-05';
    if (sizeNorm === '3/4') return 'FIT-EMT-CONN-075';
    if (sizeNorm === '1') return 'FIT-EMT-CONN-1';
  }
  if (typeNorm === 'RGS') return 'FIT-RGS-CONN-4';
  return '';
}

function getElbowPriceId(conduitType: string, conduitSize: string): string {
  const sizeNorm = conduitSize.replace(/"/g, '').replace(/\s/g, '');
  const typeNorm = conduitType.replace('-', '').toUpperCase();

  if (typeNorm === 'PVC40') {
    if (sizeNorm === '4') return 'FIT-PVC-ELL-4';
    if (sizeNorm === '3') return 'FIT-PVC-ELL-3';
    if (sizeNorm === '1') return 'FIT-PVC-ELL-1';
    return 'FIT-PVC-ELL-1'; // fallback for small PVC
  }
  // EMT and RGS elbows are field-bent or not stocked here; use conduit price as proxy
  return '';
}

// ────────────────────────────────────────────────────────────────
// Conductor size helpers
// ────────────────────────────────────────────────────────────────

/** Returns true for sizes 500 MCM and above (large compression lugs). */
function isLargeSize(size: string): boolean {
  const s = size.toUpperCase();
  if (s.includes('MCM')) {
    const val = parseInt(s, 10);
    return !isNaN(val) && val >= 500;
  }
  // 1/0 and larger AWG (e.g., 1/0, 2/0, etc.)
  if (s.includes('/0')) return true;
  return false;
}

/** Returns true for AWG sizes from 4 to 12 (small terminals). */
function isSmallSize(size: string): boolean {
  const s = size.toUpperCase().replace(' AWG', '');
  const val = parseInt(s, 10);
  return !isNaN(val) && val >= 4 && val <= 12;
}

/** Get the appropriate lug price ID for the conductor size. */
function getLugPriceId(size: string): string {
  const s = size.toUpperCase();
  if (s.includes('700 MCM')) return 'TERM-LUG-700';
  if (s.includes('500 MCM')) return 'TERM-LUG-500';
  if (s.includes('1/0')) return 'TERM-LUG-1/0';
  return 'TERM-LUG-SM';
}

// ════════════════════════════════════════════════════════════════
// Main calculation
// ════════════════════════════════════════════════════════════════

export function calculateCommodityMaterial(
  routes: CableRoute[],
  moduleCount: number,
  inverterCount: number,
  combinerCount: number,
): CommodityLineItem[] {
  _seqId = 0; // reset for deterministic IDs
  const items: CommodityLineItem[] = [];

  // ──────────────────────────────────────────────────
  // 1. WIRE & CABLE
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Wire & Cable'));

  for (const route of routes) {
    // Phase / signal conductors
    if (route.totalWireFt > 0) {
      const wirePriceId = getWirePriceId(route);
      const mat = priceMat(wirePriceId);
      const wirePrice = mat ? mat.pricePerUnit : 0;
      const wireDesc = mat ? mat.description : `${route.conductorType} ${route.conductorSize}`;

      items.push(
        lineItem(
          'Wire & Cable',
          `${wireDesc}`,
          `${route.conductorSize} ${route.conductorMaterial} ${route.conductorType}`,
          'FT',
          route.totalWireFt,
          wirePrice,
          route.id,
        ),
      );
    }

    // Ground conductor
    if (route.totalGroundFt > 0) {
      const gndPriceId = getGroundPriceId(route);
      const mat = priceMat(gndPriceId);
      const gndPrice = mat ? mat.pricePerUnit : 0;
      const gndDesc = mat ? mat.description : `EGC ${route.groundSize}`;

      items.push(
        lineItem(
          'Wire & Cable',
          `${gndDesc}`,
          `${route.groundSize} Green EGC`,
          'FT',
          route.totalGroundFt,
          gndPrice,
          route.id,
        ),
      );
    }
  }

  // ──────────────────────────────────────────────────
  // 2. CONDUIT
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Conduit'));

  for (const route of routes) {
    if (route.conduitLengthFt <= 0 || route.conduitType === 'N/A') continue;

    const conduitFt = route.conduitLengthFt;

    // Conduit pipe
    const condPriceId = getConduitPriceId(route.conduitType, route.conduitSize);
    const condMat = priceMat(condPriceId);
    const condPrice = condMat ? condMat.pricePerUnit : 0;
    const condDesc = condMat ? condMat.description : `${route.conduitType} ${route.conduitSize}`;

    items.push(
      lineItem('Conduit', condDesc, `${route.conduitType} ${route.conduitSize}`, 'FT', conduitFt, condPrice, route.id),
    );

    // Couplings: 1 per 10ft stick
    const couplingQty = Math.ceil(conduitFt / 10);
    const coupPriceId = getCouplingPriceId(route.conduitType, route.conduitSize);
    const coupMat = priceMat(coupPriceId);
    if (coupMat) {
      items.push(
        lineItem('Conduit', `Coupling - ${route.conduitSize} ${route.conduitType}`, coupMat.description, 'EA', couplingQty, coupMat.pricePerUnit, route.id),
      );
    }

    // Connectors/adapters: 2 per conduit run (entry + exit at equipment)
    const connPriceId = getConnectorPriceId(route.conduitType, route.conduitSize);
    const connMat = priceMat(connPriceId);
    if (connMat) {
      const connQty = 2 * route.circuits;
      items.push(
        lineItem('Conduit', `Connector/Adapter - ${route.conduitSize} ${route.conduitType}`, connMat.description, 'EA', connQty, connMat.pricePerUnit, route.id),
      );
    }

    // Elbows: 2 per underground run (up from trench each end), 1 per above-grade run
    const elbPriceId = getElbowPriceId(route.conduitType, route.conduitSize);
    const elbMat = priceMat(elbPriceId);
    if (elbMat) {
      const isUnderground = route.racewayMethod === 'CONDUIT_UG';
      const elbowsPerRun = isUnderground ? 2 : 1;
      const elbowQty = elbowsPerRun * route.circuits;
      items.push(
        lineItem('Conduit', `90\u00B0 Elbow - ${route.conduitSize} ${route.conduitType}`, elbMat.description, 'EA', elbowQty, elbMat.pricePerUnit, route.id),
      );
    }
  }

  // ──────────────────────────────────────────────────
  // 3. TERMINATIONS
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Terminations'));

  for (const route of routes) {
    // Skip control/comm -- they use RJ45 / fiber connectors, not lugs
    if (route.circuitType === 'CTRL') continue;
    // Skip PV wire strings -- they use MC4 connectors
    if (route.conductorType.startsWith('PV Wire')) {
      // MC4 connectors: 1 pair per string end at combiner (already on harness typically)
      // We add MC4 as an allowance for spares/repairs
      continue;
    }

    const size = route.conductorSize;
    const ends = 2; // each conductor terminated at both ends

    if (isLargeSize(size)) {
      // Compression lugs for 500 MCM+ and 1/0+ sizes
      // Qty: conductorQty * 2 ends * circuits (2-hole lugs for large conductors)
      const lugPriceId = getLugPriceId(size);
      const lugMat = priceMat(lugPriceId);
      if (lugMat) {
        const lugQty = route.conductorQty * ends * route.circuits;
        items.push(
          lineItem(
            'Terminations',
            `Compression Lug - ${size}`,
            lugMat.description,
            'EA',
            lugQty,
            lugMat.pricePerUnit,
            route.id,
          ),
        );
      }
    } else if (isSmallSize(size)) {
      // Small ring terminals for 4-12 AWG
      const termQty = route.conductorQty * ends * route.circuits;
      items.push(
        lineItem(
          'Terminations',
          `Ring Terminal - ${size}`,
          'Ring Terminal / Lug, 4-12 AWG',
          'EA',
          termQty,
          price('TERM-LUG-SM'),
          route.id,
        ),
      );
    }

    // Ground conductor terminations
    if (route.totalGroundFt > 0 && route.groundSize !== 'N/A') {
      const gndLugPriceId = getLugPriceId(route.groundSize);
      const gndLugMat = priceMat(gndLugPriceId);
      if (gndLugMat) {
        // 1 ground termination per end per circuit
        const gndTermQty = ends * route.circuits;
        items.push(
          lineItem(
            'Terminations',
            `Ground Lug/Terminal - ${route.groundSize}`,
            gndLugMat.description,
            'EA',
            gndTermQty,
            gndLugMat.pricePerUnit,
            route.id,
          ),
        );
      }
    }

    // MV termination kits: 1 set (3 per set) per end for MV circuits
    if (route.circuitType === 'MV') {
      const mvKitQty = ends * route.circuits; // 1 kit (3-phase set) per end per circuit
      items.push(
        lineItem(
          'Terminations',
          'MV Termination Kit (3-phase set)',
          'MV Termination Kit, 15kV heat-shrink',
          'EA',
          mvKitQty,
          price('TERM-MV-KIT'),
          route.id,
        ),
      );
    }
  }

  // MC4 connectors allowance for DC string connections
  const dcStringRoute = routes.find((r) => r.id === 'DC-STRING-HOME');
  if (dcStringRoute) {
    // Estimate ~920 strings, 2 MC4 pairs per string (module-to-module already installed; these are harness-to-combiner)
    const mc4Qty = Math.ceil((dcStringRoute.baseLengthFt / 41) * 2); // ~920 strings * 2
    items.push(
      lineItem(
        'Terminations',
        'MC4 Connector Pairs (string-to-combiner)',
        'MC4 Connector Pair (Male + Female)',
        'EA',
        mc4Qty,
        price('TERM-MC4'),
        'DC-STRING-HOME',
      ),
    );
  }

  // Anti-oxidant for all aluminum connections
  const alRoutes = routes.filter((r) => r.conductorMaterial === 'AL');
  if (alRoutes.length > 0) {
    const totalAlTerminations = alRoutes.reduce((s, r) => s + r.conductorQty * 2 * r.circuits, 0);
    // 1 tube covers ~20-30 terminations
    const tubesNeeded = Math.ceil(totalAlTerminations / 25);
    items.push(
      lineItem(
        'Terminations',
        'Anti-Oxidant Compound (AL connections)',
        'Noalox or equivalent',
        'TUBE',
        tubesNeeded,
        price('MISC-ANTIOXIDANT'),
        'All AL routes',
      ),
    );
  }

  // ──────────────────────────────────────────────────
  // 4. GROUNDING
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Grounding'));

  // Major equipment locations: inverters, switchboard (1), MV transformer (1), combiners
  const majorEquipLocations = inverterCount + 1 + 1 + combinerCount;

  // Ground rods: 2 per major equipment location
  const groundRodQty = majorEquipLocations * 2;
  items.push(
    lineItem(
      'Grounding',
      'Ground Rod, 5/8" x 8ft, Copper-Clad',
      'Copper-clad steel ground rod',
      'EA',
      groundRodQty,
      price('GND-ROD'),
      `${majorEquipLocations} equipment locations x 2`,
    ),
  );

  // Ground clamps: 2 per rod
  const groundClampQty = groundRodQty * 2;
  items.push(
    lineItem(
      'Grounding',
      'Ground Rod Clamp, Acorn Style',
      'Acorn clamp for ground rod',
      'EA',
      groundClampQty,
      price('GND-CLAMP-ROD'),
      `${groundRodQty} rods x 2 clamps`,
    ),
  );

  // Ground wire #6 bare: 50ft per equipment location for ground ring
  const gndWire6Ft = majorEquipLocations * 50;
  items.push(
    lineItem(
      'Grounding',
      '#6 CU Bare Ground Wire (equipment ground rings)',
      '#6 CU Bare Stranded',
      'FT',
      gndWire6Ft,
      price('GND-WIRE-6BARE'),
      `${majorEquipLocations} locations x 50ft`,
    ),
  );

  // Exothermic welds (Cadweld) for ground rod connections
  const cadweldQty = groundRodQty; // 1 per rod connection
  items.push(
    lineItem(
      'Grounding',
      'Exothermic Weld Kit (Cadweld)',
      'Mold + charge per connection',
      'EA',
      cadweldQty,
      price('GND-CADWELD'),
      `${groundRodQty} rod connections`,
    ),
  );

  // WEEB clips: 1 per module
  items.push(
    lineItem(
      'Grounding',
      'WEEB Grounding Clip (module-to-rail bond)',
      'WEEB clip, 1 per module',
      'EA',
      moduleCount,
      price('GND-WEEB'),
      `${moduleCount} modules`,
    ),
  );

  // Ground bus bars: 1 per equipment pad
  // Equipment pads: inverter pad (shared), switchboard pad, MV xfmr pad, combiner pads (may share)
  // Estimate: inverters share 1-2 pads, switchboard 1, MV xfmr 1, combiners ~5 pads (2 combiners per pad)
  const equipmentPads = Math.ceil(inverterCount / 5) + 1 + 1 + Math.ceil(combinerCount / 2);
  items.push(
    lineItem(
      'Grounding',
      'Ground Bus Bar, 12-position',
      'Ground bus bar at equipment pad',
      'EA',
      equipmentPads,
      price('GND-BUSBAR'),
      `${equipmentPads} equipment pads`,
    ),
  );

  // ──────────────────────────────────────────────────
  // 5. SUPPORTS
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Supports'));

  // Wire management clips: 1 per 2ft of PV wire along racking
  const pvWireRoute = routes.find((r) => r.racewayMethod === 'WIRE_MGMT');
  if (pvWireRoute) {
    const clipQty = Math.ceil(pvWireRoute.baseLengthFt / 2);
    items.push(
      lineItem(
        'Supports',
        'PV Wire Management Clip (tracker rail)',
        '1 per 2ft of wire run along tracker',
        'EA',
        clipQty,
        price('SUP-WIRECLIP'),
        pvWireRoute.id,
      ),
    );
  }

  // Strut for above-grade conduit runs
  const agRoutes = routes.filter((r) => r.racewayMethod === 'CONDUIT_AG');
  if (agRoutes.length > 0) {
    const totalAgFt = agRoutes.reduce((s, r) => s + r.conduitLengthFt, 0);
    // Strut support every 6ft; strut comes in 10ft sticks
    const strutFt = totalAgFt; // need strut along the full run
    const strutSticks = Math.ceil(strutFt / 10);
    items.push(
      lineItem(
        'Supports',
        'Unistrut P1000, 10ft (conduit support)',
        'For above-grade conduit runs',
        'EA',
        strutSticks,
        price('SUP-STRUT'),
        `${totalAgFt}ft AG conduit`,
      ),
    );

    // Conduit clamps for large conduit (4" RGS)
    const largeAgRoutes = agRoutes.filter(
      (r) => r.conduitType === 'RGS' || r.conduitSize.includes('4'),
    );
    if (largeAgRoutes.length > 0) {
      const largeAgFt = largeAgRoutes.reduce((s, r) => s + r.conduitLengthFt, 0);
      const clampQty = Math.ceil(largeAgFt / 6); // 1 clamp per 6ft
      items.push(
        lineItem(
          'Supports',
          'Conduit Clamp, 4" (strut mount)',
          'Heavy conduit clamp for RGS/large conduit',
          'EA',
          clampQty,
          price('SUP-CLAMP-4'),
          'AG large conduit runs',
        ),
      );
    }

    // Conduit straps for small EMT runs
    const smallAgRoutes = agRoutes.filter(
      (r) => r.conduitType === 'EMT',
    );
    if (smallAgRoutes.length > 0) {
      const smallAgFt = smallAgRoutes.reduce((s, r) => s + r.conduitLengthFt, 0);
      const strapQty = Math.ceil(smallAgFt / 6); // 1 strap per 6ft
      items.push(
        lineItem(
          'Supports',
          'EMT Strap, 1/2"-1"',
          'Conduit strap for EMT runs',
          'EA',
          strapQty,
          price('SUP-STRAP-05'),
          'AG EMT conduit runs',
        ),
      );
    }
  }

  // PVC junction / pull boxes for long underground runs (1 every 250ft)
  const ugRoutes = routes.filter((r) => r.racewayMethod === 'CONDUIT_UG');
  if (ugRoutes.length > 0) {
    let pullBoxQty = 0;
    for (const r of ugRoutes) {
      if (r.conduitLengthFt > 250) {
        pullBoxQty += Math.floor(r.conduitLengthFt / 250);
      }
    }
    if (pullBoxQty > 0) {
      items.push(
        lineItem(
          'Supports',
          'PVC Junction Box, NEMA 3R (pull point)',
          'Pull point every ~250ft on long UG runs',
          'EA',
          pullBoxQty,
          price('SUP-JBOX-PVC'),
          'UG runs > 250ft',
        ),
      );
    }
  }

  // ──────────────────────────────────────────────────
  // 6. TRENCHING MATERIALS
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Trenching Materials'));

  const totalTrenchFt = routes.reduce((s, r) => s + r.trenchLengthFt, 0);

  if (totalTrenchFt > 0) {
    // Warning tape: 1 roll per 1000ft of trench
    const tapeRolls = Math.ceil(totalTrenchFt / 1000);
    items.push(
      lineItem(
        'Trenching Materials',
        'Underground Warning Tape',
        'Red (power) and orange (comm), 1000ft rolls',
        'ROLL',
        tapeRolls,
        price('TRENCH-TAPE'),
        `${totalTrenchFt}ft total trench`,
      ),
    );

    // Sand bedding: 6" above + 6" below conduit = 1ft depth of sand
    // Typical trench width ~12" for single conduit, ~18" for multiple
    // Volume (CY) = trenchFt * width(ft) * sandDepth(ft) / 27
    // Estimate avg trench width 1.5ft, sand depth 1ft
    const sandCY = Math.ceil((totalTrenchFt * 1.5 * 1) / 27);
    items.push(
      lineItem(
        'Trenching Materials',
        'Sand Bedding (6" above & below conduit)',
        'Clean sand for conduit bedding',
        'CY',
        sandCY,
        price('TRENCH-SAND'),
        `${totalTrenchFt}ft trench x 1.5ft wide x 1ft sand`,
      ),
    );
  }

  // ──────────────────────────────────────────────────
  // 7. MISCELLANEOUS CONSUMABLES
  // ──────────────────────────────────────────────────
  items.push(sectionHeader('Miscellaneous Consumables'));

  // Electrical tape: ~1 roll per 500ft of wire terminated (rough allowance)
  const totalWireFt = routes.reduce((s, r) => s + r.totalWireFt, 0);
  const elecTapeRolls = Math.max(12, Math.ceil(totalWireFt / 5000));
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'Electrical Tape, Super 33+',
      '3M Super 33+ vinyl electrical tape',
      'ROLL',
      elecTapeRolls,
      price('MISC-TAPE-ELEC'),
      'Project allowance',
    ),
  );

  // Phase marking tape
  const phaseMarkingRolls = 6; // 2 per phase color (A/B/C)
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'Phase Marking Tape (color-coded)',
      'Per NEC phase identification',
      'ROLL',
      phaseMarkingRolls,
      price('MISC-TAPE-MARK'),
      'Project allowance',
    ),
  );

  // Wire pulling compound: ~1 gallon per 2000ft of conduit pull
  const totalConduitFt = routes.reduce((s, r) => s + r.conduitLengthFt, 0);
  const pullLubeGal = Math.max(2, Math.ceil(totalConduitFt / 2000));
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'Wire Pulling Compound',
      'Yellow 77 or equivalent',
      'GAL',
      pullLubeGal,
      price('MISC-LUBE'),
      `${totalConduitFt}ft conduit`,
    ),
  );

  // Cable ties: 1 bag per 200ft of wire run (rough)
  const tieBags = Math.max(10, Math.ceil(totalWireFt / 2000));
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'UV-Rated Cable Ties (bag of 100)',
      'UV-resistant nylon ties',
      'BAG',
      tieBags,
      price('MISC-TIES'),
      'Project allowance',
    ),
  );

  // Labels
  const labelCartridges = 4; // String labels, combiner labels, disconnect labels, panel labels
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'Brady Label Cartridge',
      'For label printer - circuit identification',
      'EA',
      labelCartridges,
      price('MISC-LABELS'),
      'Project allowance',
    ),
  );

  // Heat shrink tubing
  const heatShrinkKits = 3; // Assorted sizes
  items.push(
    lineItem(
      'Miscellaneous Consumables',
      'Heat Shrink Tubing Kit (assorted)',
      'Assorted sizes for wire insulation',
      'KIT',
      heatShrinkKits,
      price('MISC-HEATSHRINK'),
      'Project allowance',
    ),
  );

  return items;
}

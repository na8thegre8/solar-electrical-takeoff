import { AlertTriangle, CheckCircle, XCircle, FileText } from 'lucide-react';
import type { EstimateSettingsData } from './EstimateSettings';
import type { EstimateTotals } from '../App';

interface Props {
  settings: EstimateSettingsData;
  totals: EstimateTotals;
}

function Section({ icon: Icon, title, color, children }: {
  icon: typeof CheckCircle; title: string; color: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className={`px-5 py-3 ${color} flex items-center gap-2`}>
        <Icon className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wide">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function Item({ children, bold }: { children: React.ReactNode; bold?: boolean }) {
  return (
    <li className={`py-1.5 border-b border-gray-100 last:border-0 text-sm text-gray-700 ${bold ? 'font-semibold text-gray-900' : ''}`}>
      {children}
    </li>
  );
}

export default function ClarificationsView({ settings, totals }: Props) {
  const effectiveRate = settings.laborRate + settings.travelKicker;
  const manDays = Math.round(totals.totalMH / 10);
  const calendarDays = Math.round(manDays / settings.crewSize);
  const weeks = Math.round(calendarDays / 5);

  return (
    <div className="space-y-6">
      {/* Document Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900">Clarifications, Inclusions & Exclusions</h2>
        <p className="text-sm text-gray-500 mt-1">Girard Solar — 2,566.8 kW DC / 2,000 kW AC Solar PV System</p>
        <p className="text-sm text-gray-500">Enterprise Dr, Girard, KS 66743 (Crawford County)</p>
        <p className="text-sm text-gray-500 mt-2">
          <span className="font-medium text-gray-700">Basis of Estimate:</span> Castillo Engineering Services LLC — 90% Sealed Electrical Drawings,
          Rev 0, dated March 20, 2026. Drawing set E-001 through E-302. Project ID 259-359.
          Engineer of Record: Ermocrates Castillo, PE (KS License #27429).
        </p>
      </div>

      {/* SCOPE INCLUSIONS */}
      <Section icon={CheckCircle} title="Scope of Work — Inclusions" color="bg-emerald-700 text-white">
        <p className="text-xs text-gray-500 italic mb-3">The following scope items are included in the Davis Electrical contract price for the Girard Solar project:</p>
        <ol className="list-none space-y-0">
          {/* Commodity Material */}
          <li className="py-2 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm mb-1">1. Commodity Electrical Material (All Material Provided by Contractor)</p>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              <li>PV Wire USE-2, 10 AWG CU, 2000V — string home runs from tracker rows to DC combiners per sheet E-300</li>
              <li>DC feeder cable: XHHW-2, 500 MCM AL from DC combiners to inverters per sheet E-301</li>
              <li>AC feeder cable: XHHW-2, 500 MCM AL from inverters to AC switchboard per E-301</li>
              <li>AC feeder cable: XHHW-2, 700 MCM AL (9 parallel sets) from AC switchboard to MV transformer per E-301</li>
              <li>MV cable: MV-105, 1/0 AL, 15kV, 133% insulation from MV transformer to customer riser pole per E-302</li>
              <li>All branch circuit wiring: THWN-2, 4 AWG through 12 AWG CU for auxiliary loads per E-302</li>
              <li>CAT6 shielded outdoor communication cable and fiber optic for DAS/SCADA system</li>
              <li>All equipment grounding conductors (EGC) sized per NEC 250.122 for each circuit</li>
              <li>PVC Schedule 40 conduit (1" through 4") for all underground electrical circuits</li>
              <li>EMT conduit (1/2" through 1") for all above-grade branch circuits at equipment pad</li>
              <li>Rigid galvanized steel conduit (4") for above-grade AC feeder and switchboard connections</li>
              <li>All conduit fittings: couplings, connectors, elbows, adapters, male adapters</li>
              <li>All terminations: compression lugs (Burndy or approved equal), MC4 connectors, MV termination kits (3M QT-III)</li>
              <li>Wire management clips (Heyco SunRunner stainless steel) for PV wire routing along tracker rails</li>
              <li>PVC junction boxes / pull boxes (NEMA 3R) at intervals per NEC and at direction changes</li>
              <li>Anti-oxidant compound (Noalox) for all aluminum conductor terminations per NEC</li>
              <li>Underground warning tape (detectable, red) for all power trenches</li>
              <li>Sand bedding material for underground conduit per specification</li>
              <li>All labels, tags, and placards per NEC 690 and project specifications (Brady BMP21 system)</li>
              <li>Miscellaneous consumables: electrical tape, phase tape, pulling compound, cable ties, heat shrink</li>
            </ul>
          </li>

          {/* Labor */}
          <li className="py-2 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm mb-1">2. Electrical Labor (All Installation Labor Provided by Contractor)</p>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              <li>String formation: MC4 terminations and lead dressing for all 5,520 modules (920 strings x 6 modules/string)</li>
              <li>Module equipment grounding bonds (WEEB clips) for all 5,520 modules</li>
              <li>String harness assembly and installation: (12) 4-string and (109) 8-string harnesses</li>
              <li>DC home run wire pull from tracker rows to DC combiners — approximately 38,000 LF per E-300</li>
              <li>DC combiner box mounting, grounding, internal wiring, and fuse installation for all 77 combiners</li>
              <li>DC feeder cable pull: 500 MCM AL in 4" PVC conduit from combiners to inverters — 10 circuits, ~5,660 LF total</li>
              <li>Inverter setting on pad/skid (10 units), DC wiring, and AC wiring for all Solectria XGI1500-200-480-DCG inverters</li>
              <li>AC switchboard setting, anchoring, bus verification, and all feeder landing (ABB ReliaGear)</li>
              <li>MV pad-mount transformer setting and primary/secondary wiring (Howard Industries 2550 kVA)</li>
              <li>All auxiliary equipment installation and wiring: aux transformers (2), aux panels (2), UPS, DAS controller, site controller, GPS, motor controller, outlets, SPD, main breaker</li>
              <li>All conduit installation: underground PVC, above-grade EMT, and rigid steel</li>
              <li>All wire and cable pulling, termination, and testing</li>
              <li>Complete site grounding system: ground rods, ground wire, exothermic welds, ground bus bars, racking ground bonds</li>
              <li>Tracker motor power circuit installation (2 circuits to tracker motors per E-302)</li>
              <li>DAS/SCADA communication cable installation</li>
              <li>NEC-compliant labeling of all strings, combiners, disconnects, inverters, and warning placards per NEC 690</li>
            </ul>
          </li>

          {/* Underground */}
          <li className="py-2 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm mb-1">3. Underground / Civil (Electrical Scope Only)</p>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              <li>DC string home run trenching: ~3,800 LF at 24" depth x 18" wide for conduit from tracker rows to combiners</li>
              <li>DC feeder trenching: ~5,660 LF at 36" depth x 24" wide for 4" PVC conduit, combiner to inverter circuits</li>
              <li>AC tracker motor trenching: ~960 LF at 24" depth for motor power circuits per E-302</li>
              <li>MV circuit trenching: ~420 LF at 36" depth for MV cable from transformer to customer riser pole</li>
              <li>Communication trench: ~2,875 LF at 24" depth for dedicated DAS/fiber conduit</li>
              <li>All trench backfill, compaction, and rough grading to pre-existing contours</li>
              <li>Sand bedding (6" above and below conduit) for all underground runs</li>
              <li>Pull pits / handholes: approximately 25 precast polymer units (24"x36") at intervals and direction changes</li>
              <li>Concrete equipment pads: 3 pads (inverter rack area, AC switchboard, MV transformer) — formed, poured, and finished</li>
              <li>Bollard posts: 12 steel bollards at equipment pad perimeters for vehicle protection</li>
            </ul>
          </li>

          {/* Testing */}
          <li className="py-2 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm mb-1">4. Testing & Commissioning</p>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              <li>String-level testing: open circuit voltage (Voc), short circuit current (Isc), and polarity verification for all 920 strings</li>
              <li>Combiner box verification: fuse continuity, voltage, and polarity at all 77 combiner inputs</li>
              <li>Insulation resistance (megger) testing on all DC feeder, AC feeder, and MV cable circuits</li>
              <li>Inverter pre-commissioning checks and commissioning startup assistance for all 10 Solectria inverters (OEM startup by others — contractor provides electrical support)</li>
              <li>Ground system resistance testing: fall-of-potential method per IEEE 81</li>
              <li>Protective relay and AC switchboard functional testing: breaker trip tests, relay coordination verification</li>
              <li>As-built redline documentation of all installed circuits, routing deviations, and field changes</li>
            </ul>
          </li>

          {/* General Conditions */}
          <li className="py-2 border-b border-gray-200">
            <p className="font-bold text-gray-900 text-sm mb-1">5. General Conditions & Project Support</p>
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
              <li>Electrical mobilization from Denver, CO to Girard, KS (~530 miles one-way) — 2 round trips for crew of {settings.crewSize}</li>
              <li>Working foreman (12% of field man-hours) on site full time</li>
              <li>General foreman (5% of field man-hours) — periodic site visits and project oversight</li>
              <li>Equipment rental: ride-on trencher, mini excavator, skid steer, vibratory compactor, 25-ton RT crane (3 days), RT forklift, 40ft boom lift, cable puller, tugger, reel stands, 20kW generator, job trailer, storage container, portable restrooms, water trailer</li>
              <li>Small tools, consumables, and EBOS bulk materials</li>
              <li>Travel per diem for crew: ${settings.perDiemDaily}/day per person (GSA standard CONUS M&IE rate for Crawford County, KS)</li>
              <li>Crew lodging: ${settings.lodgingNightly}/night per person (Girard/Pittsburg, KS area — Super 8, Comfort Inn, or equivalent)</li>
              <li>Hourly travel kicker: ${settings.travelKicker}/hr per electrician for out-of-state work</li>
            </ul>
          </li>
        </ol>
      </Section>

      {/* SCOPE EXCLUSIONS */}
      <Section icon={XCircle} title="Scope Exclusions — Not Included in Contract Price" color="bg-red-700 text-white">
        <p className="text-xs text-gray-500 italic mb-3">The following items are specifically excluded from the Davis Electrical scope and contract price:</p>
        <ol className="list-none space-y-0">
          <Item bold>1. Owner-Provided Equipment (All Major Equipment by Others)</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>PV Modules: (5,520) First Solar FS-6-465A-B-P, 465W — delivery and unloading by owner</li>
              <li>Inverters: (10) Solectria XGI1500-200-480-DCG, 200kW — delivery to pad by owner</li>
              <li>DC Combiners: (77) 1500VDC rated, 12-input, 400A, NEMA 3R — delivery by owner</li>
              <li>AC Switchboard: (1) ABB ReliaGear, 3000A, 480/277V, 65 kAIC NEMA 3R — delivery to pad by owner</li>
              <li>MV Transformer: (1) Howard Industries, 2550 kVA, 12.47kV/480V — delivery to pad by owner</li>
              <li>Main Breaker: (1) ABB 3VA6712, 4000A, 600V — delivery by owner</li>
              <li>Aux Transformers: (2) 10kVA and 3kVA units — delivery by owner</li>
              <li>Aux Panels: (2) 125A and 150A — delivery by owner</li>
              <li>DAS Controller (Also Energy), Site Data Controller, GPS, Motor Controller, UPS, SPD, Outlets — all delivery by owner</li>
              <li>Tracker racking system: ATI DuraTrack (57 x 96-module arrays, 1 x 48-module array) — mechanical installation by others</li>
              <li>Tracker motors: (2) — delivery and mechanical installation by others</li>
              <li>String harness whips / pre-fabricated harnesses (if owner-supplied) — contractor to install owner-provided harnesses if applicable</li>
            </ul>
          </li>

          <Item bold>2. Mechanical Scope</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Racking / tracker system mechanical installation (ATI DuraTrack) — under separate mechanical contract</li>
              <li>Module mechanical mounting to racking — under separate mechanical contract</li>
              <li>Torque tube installation, pier driving, and structural assembly — by others</li>
            </ul>
          </li>

          <Item bold>3. Civil & Site Work (Beyond Electrical Scope)</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Site grading, clearing, and vegetation management</li>
              <li>Access roads and site road construction or maintenance</li>
              <li>Perimeter fencing (Priority Power provided fence per drawing E-010)</li>
              <li>Stormwater management, erosion control, and SWPPP compliance</li>
              <li>Geotechnical investigation or soil testing</li>
              <li>Final site restoration and seeding</li>
            </ul>
          </li>

          <Item bold>4. Utility & Interconnection</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Utility interconnection work beyond the customer riser pole with GOAB switch (per E-010)</li>
              <li>Utility recloser pole and metering — by utility company</li>
              <li>Overhead MV line work on existing utility poles — by utility company</li>
              <li>Revenue metering equipment and CT/PT cabinets — by utility</li>
              <li>Interconnection agreement coordination and utility fees</li>
            </ul>
          </li>

          <Item bold>5. Engineering, Permitting & Administrative</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Electrical engineering design (by Castillo Engineering Services LLC)</li>
              <li>Building permits, electrical permits, and inspection fees — Crawford County / City of Girard jurisdiction</li>
              <li>Structural engineering for equipment pads</li>
              <li>Performance or payment bonds (available upon request at additional cost)</li>
              <li>Builder's risk or project-specific insurance beyond standard contractor GL/WC policies</li>
            </ul>
          </li>

          <Item bold>6. Inverter OEM Commissioning</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Solectria factory commissioning and startup — by Solectria/Yaskawa authorized service (contractor provides electrical support and assistance only)</li>
              <li>DAS/SCADA programming and configuration — by Also Energy or designated integrator</li>
              <li>Revenue meter programming — by utility or metering provider</li>
            </ul>
          </li>
        </ol>
      </Section>

      {/* CLARIFICATIONS & ASSUMPTIONS */}
      <Section icon={AlertTriangle} title="Clarifications & Assumptions" color="bg-amber-600 text-white">
        <p className="text-xs text-gray-500 italic mb-3">This proposal is based on the following clarifications and assumptions. Material deviations may result in a change order:</p>
        <ol className="list-none space-y-0">
          <Item bold>Drawing Basis & Scope</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Estimate based on Castillo Engineering 90% sealed electrical drawings, Rev 0, dated 3/20/2026 (sheets E-001 through E-302)</li>
              <li>Final 100% IFC (Issued for Construction) drawings may result in scope adjustments — any material changes to quantities, routing, or specifications from the 90% set will be addressed via change order</li>
              <li>Cable routing distances are derived from E-300, E-301, and E-302 plan sheets with a 20% waste factor applied to all cable footage (industry standard for utility-scale solar)</li>
              <li>Conduit sizing per NEC Chapter 9 Table 1 (40% fill for 3+ conductors)</li>
              <li>All work per NEC 2017 (Kansas state-adopted), 2018 IFC, and 2018 IBC as noted on drawing E-002</li>
            </ul>
          </li>

          <Item bold>Labor & Crew</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Estimated {totals.totalMH.toLocaleString()} total man-hours ({Math.round(totals.totalMH - totals.totalMH * 0.17).toLocaleString()} field + supervision)</li>
              <li>Crew size: {settings.crewSize} electricians (journeyman and apprentice blend), working 10-hour days, 5 days/week</li>
              <li>Estimated project duration: approximately {calendarDays} working days ({weeks} weeks) from electrical mobilization to substantial completion</li>
              <li>Base labor rate: ${settings.laborRate.toFixed(2)}/hr (Denver blended journeyman/apprentice rate) plus ${settings.travelKicker.toFixed(2)}/hr travel kicker = ${effectiveRate.toFixed(2)}/hr effective rate</li>
              <li>Overtime is not included in base estimate. If owner/EPC requires accelerated schedule or weekend work, overtime will be billed at 1.5x base rate</li>
              <li>All electricians are licensed or registered in the State of Kansas or hold reciprocal qualifications</li>
            </ul>
          </li>

          <Item bold>Travel, Per Diem & Lodging</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Crew mobilizes from Denver, CO to Girard, KS — approximately 530 miles one-way</li>
              <li>Per diem: ${settings.perDiemDaily.toFixed(2)}/day per person — based on GSA FY2026 standard CONUS M&IE rate for Crawford County, Kansas (non-designated area)</li>
              <li>Lodging: ${settings.lodgingNightly.toFixed(2)}/night per person — based on available lodging in Girard/Pittsburg, KS area (Super 8, Comfort Inn, Rodeway Inn, or equivalent extended-stay)</li>
              <li>Mobilization includes 2 round trips (initial mob + demob) for full crew with tools and company vehicles</li>
              <li>Mid-project crew rotation travel is included in the per diem/lodging allowance</li>
              <li>If project duration extends beyond {weeks + 2} weeks due to owner delays, additional travel costs will apply</li>
            </ul>
          </li>

          <Item bold>Site Conditions & Access</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Owner/EPC to provide clear, graded access to all work areas prior to electrical mobilization</li>
              <li>Laydown area for material storage (minimum 50' x 100') adjacent to work area — provided by owner/EPC</li>
              <li>Site assumed to have stable soil conditions suitable for machine trenching. If rock, caliche, or high water table is encountered, additional costs will apply</li>
              <li>Existing underground utilities (if any) to be located and marked by owner prior to trenching — contractor not responsible for damage to unmarked utilities</li>
              <li>All owner-provided equipment to be delivered to site, set on pads or staging area, and ready for electrical connection prior to scheduled installation date</li>
              <li>Site power (temporary) is included via towable generator until system energization</li>
            </ul>
          </li>

          <Item bold>Schedule & Coordination</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Electrical work to commence after mechanical racking and module installation is substantially complete (minimum 80% of rows complete before DC collection begins)</li>
              <li>Contractor requires 2 weeks advance notice for mobilization</li>
              <li>Weather delays (sustained rain, lightning, extreme heat above 105°F) are excusable delays — not included in duration estimate</li>
              <li>Owner/EPC to coordinate with utility (Empire District Electric / Liberty Utilities) for interconnection schedule and outage windows</li>
              <li>Crane mobilization requires 1 week advance scheduling — owner to confirm equipment pad readiness for crane days</li>
            </ul>
          </li>

          <Item bold>Commercial Terms</Item>
          <li className="pb-2 border-b border-gray-200">
            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-600">
              <li>Proposal valid for 30 days from date of issue — material prices subject to commodity market fluctuations (copper, aluminum, PVC) beyond 30 days</li>
              <li>Progress billing: monthly, based on percentage of completion by division</li>
              <li>Retainage: 5% maximum, released upon substantial completion</li>
              <li>Change orders for scope changes, design revisions from 90% to IFC, or differing site conditions will be priced on a T&M basis at the contract labor rate plus material cost plus markup</li>
              <li>Sales tax on materials is {settings.materialTaxRate > 0 ? `included at ${settings.materialTaxRate}% (Kansas state + Crawford County)` : 'to be confirmed — Kansas sales tax exemption for renewable energy projects may apply per K.S.A. 79-3606(tt)'}</li>
            </ul>
          </li>
        </ol>
      </Section>

      {/* Project-Specific Notes */}
      <Section icon={FileText} title="Project-Specific Notes — Girard Solar" color="bg-primary-700 text-white">
        <ul className="list-disc ml-5 space-y-2 text-sm text-gray-700">
          <li><span className="font-semibold">Riser Pole & GOAB Switch:</span> Customer riser pole with gang-operated air-break (GOAB) switch is shown on E-010 at the southeast corner of the site. Contractor scope includes MV cable from transformer pad to riser pole only — pole installation and overhead connections are by utility or others.</li>
          <li><span className="font-semibold">Isolation Fence Panel:</span> Drawing E-010 notes "Isolation Fence Panel Required" at the site entrance. Fence panel is excluded from electrical scope — assumed under civil/fencing contract.</li>
          <li><span className="font-semibold">Tracker Motor Circuits:</span> Two tracker motor power circuits run from AC switchboard to field motor locations (600 LF and 200 LF per E-302). Motor controllers and tracker control systems are owner-provided and installed.</li>
          <li><span className="font-semibold">Point of Hook-Up (POH) Lines:</span> Multiple POH references on E-010 and E-011 indicate overhead MV utility connection points — these are utility scope, not included in contractor pricing.</li>
          <li><span className="font-semibold">Inverter Location:</span> Inverters are shown on skids at a central equipment area per E-100. Short AC feeder runs (~10 ft avg per inverter to switchboard) assume inverters are co-located with switchboard — if field layout differs, cable quantities may change.</li>
          <li><span className="font-semibold">DAS Weather Station:</span> Drawing E-010 notes "Suggested Location of POA, Module Temperature Sensors to be Field Installed" — sensor installation is included in DAS/comm allowance. Final sensor locations to be coordinated with Also Energy.</li>
          <li><span className="font-semibold">String Labeling:</span> Per E-002 Note 12, strings to be labeled in format I-C-H-S-P (Inverter-Combiner-Harness-String-Polarity). All labels included in contractor scope using Brady BMP21 system with outdoor-rated B-595 vinyl.</li>
          <li><span className="font-semibold">Grounding Method:</span> Per E-002 grounding notes, all exposed raceways and equipment to be bonded per NEC 250. Module-to-rail bonding via WEEB clips (5,520 units). Exothermic welds (Cadweld One-Shot) at all ground rod and bus bar connections.</li>
        </ul>
      </Section>
    </div>
  );
}

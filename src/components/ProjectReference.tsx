import type { SolarProjectInputs, EquipmentItem } from '../types/solar';
import type { CableRoute } from '../data/cableRoutes';

interface ProjectReferenceProps {
  inputs: SolarProjectInputs;
  cableRoutes: CableRoute[];
}

const fmtNum = (n: number) => n.toLocaleString('en-US');

export default function ProjectReference({ inputs, cableRoutes }: ProjectReferenceProps) {
  const { project, module: mod, inverter: inv, racking, combiner } = inputs;
  const totalModules = Math.ceil((project.targetDcKw * 1000) / mod.wattage);
  const totalStrings = Math.ceil(totalModules / mod.modulesPerString);
  const totalInverters = Math.ceil(project.targetAcKw / inv.acRatingKw);
  const stringsPerCombiner = combiner.stringsPerInput * combiner.inputsPerCombiner;
  const totalCombiners = Math.ceil(totalStrings / stringsPerCombiner);
  const dcKw = (totalModules * mod.wattage) / 1000;
  const acKw = totalInverters * inv.acRatingKw;
  const dcAcRatio = Math.round((dcKw / acKw) * 100) / 100;
  const primaryArrays = Math.floor(totalModules / racking.primaryArraySize);
  const remainderModules = totalModules - primaryArrays * racking.primaryArraySize;
  const secondaryArrays = racking.secondaryArraySize > 0 && remainderModules > 0
    ? Math.ceil(remainderModules / racking.secondaryArraySize) : 0;
  const totalRows = primaryArrays + secondaryArrays;
  const trackerMotors = Math.ceil(totalRows / racking.maxRowsPerMotor);

  // Owner-provided equipment -- modules, inverters, combiners, plus everything from inputs.equipment
  const ownerEquipment: EquipmentItem[] = [
    { category: 'PV Modules', description: `${mod.manufacturer} ${mod.model}`, specification: `${mod.wattage}W STC`, unit: 'EA', quantity: totalModules },
    { category: 'Inverters', description: `${inv.manufacturer} ${inv.model}`, specification: `${inv.acRatingKw}kW AC, ${inv.voltage}V, ${inv.phases}PH`, unit: 'EA', quantity: totalInverters },
    { category: 'DC Combiners', description: `${combiner.inputsPerCombiner}-input, ${combiner.voltage}VDC`, specification: `${combiner.ampRating}A, ${combiner.fuseRating}A Fuse, ${combiner.enclosureRating}`, unit: 'EA', quantity: totalCombiners },
    ...inputs.equipment,
  ];

  return (
    <div className="space-y-6">
      {/* ── PROJECT INFO ── */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="text-lg font-bold text-gray-800 mb-1">{project.name}</h2>
        <p className="text-sm text-gray-500">{project.location}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-sm">
          <div><span className="text-gray-400">Owner:</span> <span className="font-medium">{project.owner}</span></div>
          <div><span className="text-gray-400">Developer:</span> <span className="font-medium">{project.developer}</span></div>
          <div><span className="text-gray-400">Engineer:</span> <span className="font-medium">{project.engineer}</span></div>
          <div><span className="text-gray-400">DC/AC Ratio:</span> <span className="font-medium">{dcAcRatio}</span></div>
        </div>
      </div>

      {/* ── SYSTEM OVERVIEW ── */}
      <div>
        <h3 className="text-base font-bold text-gray-800 mb-3">System Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <OverviewCard label="DC Size" value={`${fmtNum(dcKw)} kW`} sub={`AC Size: ${fmtNum(acKw)} kW | DC/AC: ${dcAcRatio}`} />
          <OverviewCard label="Modules" value={`${fmtNum(totalModules)} x ${mod.manufacturer} ${mod.model}`} sub={`${mod.wattage}W STC`} />
          <OverviewCard label="Strings" value={`${fmtNum(totalStrings)}`} sub={`${mod.modulesPerString} modules/string`} />
          <OverviewCard label="Inverters" value={`${totalInverters} x ${inv.manufacturer} ${inv.model}`} sub={`${inv.acRatingKw}kW each`} />
          <OverviewCard label="Combiners" value={`${totalCombiners}`} sub={`${combiner.inputsPerCombiner} input, ${combiner.voltage}VDC`} />
          <OverviewCard label="Racking" value={`${racking.manufacturer} ${racking.model}`} sub={`${primaryArrays} x ${racking.primaryArraySize}-mod + ${secondaryArrays} x ${racking.secondaryArraySize}-mod, ${totalRows} rows`} />
          <OverviewCard label="Tracker Motors" value={`${trackerMotors}`} sub={`Max ${racking.maxRowsPerMotor} rows/motor`} />
        </div>
      </div>

      {/* ── CABLE ROUTE TABLE ── */}
      <div>
        <h3 className="text-base font-bold text-gray-800 mb-3">Cable Route Reference</h3>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase tracking-wide">
                <th className="px-3 py-2 text-left font-semibold">Circuit</th>
                <th className="px-3 py-2 text-left font-semibold">From</th>
                <th className="px-3 py-2 text-left font-semibold">To</th>
                <th className="px-3 py-2 text-left font-semibold">Conductor</th>
                <th className="px-3 py-2 text-left font-semibold">Size</th>
                <th className="px-3 py-2 text-right font-semibold">Base (ft)</th>
                <th className="px-3 py-2 text-right font-semibold">Wire Total (ft)</th>
                <th className="px-3 py-2 text-left font-semibold">Conduit</th>
                <th className="px-3 py-2 text-left font-semibold">Cond Size</th>
                <th className="px-3 py-2 text-right font-semibold">Conduit (ft)</th>
                <th className="px-3 py-2 text-right font-semibold">Trench (ft)</th>
                <th className="px-3 py-2 text-left font-semibold">Sheet</th>
              </tr>
            </thead>
            <tbody>
              {cableRoutes.map((route, idx) => (
                <tr key={route.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-1.5">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      route.circuitType === 'DC' ? 'bg-blue-100 text-blue-700' :
                      route.circuitType === 'AC' ? 'bg-green-100 text-green-700' :
                      route.circuitType === 'MV' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {route.circuitType}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-gray-700">{route.fromEquipment}</td>
                  <td className="px-3 py-1.5 text-gray-700">{route.toEquipment}</td>
                  <td className="px-3 py-1.5 text-gray-600">{route.conductorType}</td>
                  <td className="px-3 py-1.5 text-gray-600">{route.conductorSize}</td>
                  <td className="px-3 py-1.5 text-right text-gray-600">{fmtNum(route.baseLengthFt)}</td>
                  <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmtNum(route.totalWireFt)}</td>
                  <td className="px-3 py-1.5 text-gray-600">{route.conduitType === 'N/A' ? '--' : route.conduitType}</td>
                  <td className="px-3 py-1.5 text-gray-600">{route.conduitSize === 'N/A' ? '--' : route.conduitSize}</td>
                  <td className="px-3 py-1.5 text-right text-gray-600">{route.conduitLengthFt > 0 ? fmtNum(route.conduitLengthFt) : '--'}</td>
                  <td className="px-3 py-1.5 text-right text-gray-600">{route.trenchLengthFt > 0 ? fmtNum(route.trenchLengthFt) : '--'}</td>
                  <td className="px-3 py-1.5 text-gray-500">{route.sourceSheet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── OWNER-PROVIDED EQUIPMENT ── */}
      <div>
        <h3 className="text-base font-bold text-gray-800 mb-3">Owner-Provided Equipment</h3>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-gray-600 uppercase tracking-wide text-xs">
                <th className="px-4 py-2 text-left font-semibold">Category</th>
                <th className="px-4 py-2 text-left font-semibold">Description</th>
                <th className="px-4 py-2 text-left font-semibold">Specification</th>
                <th className="px-4 py-2 text-center font-semibold">Qty</th>
              </tr>
            </thead>
            <tbody>
              {ownerEquipment.map((eq, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-4 py-2 font-medium text-gray-800">{eq.category}</td>
                  <td className="px-4 py-2 text-gray-700">{eq.description}</td>
                  <td className="px-4 py-2 text-gray-500 text-xs">{eq.specification}</td>
                  <td className="px-4 py-2 text-center text-gray-700">{eq.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Small card component ──────────────────────────────────────

function OverviewCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
    </div>
  );
}

import { DollarSign, Package, Wrench, Truck, HardHat, Plane } from 'lucide-react';

interface DivisionBreakdown {
  name: string;
  total: number;
  color: string;
}

interface SummaryDashboardProps {
  grandTotal: number;
  materialCost: number;
  laborCost: number;
  equipmentRental: number;
  undergroundCivil: number;
  travelPerDiem: number;
  divisions: DivisionBreakdown[];
  dcKw: number;
  acKw: number;
  materialTax?: number;
  overhead?: number;
  markup?: number;
  subtotal?: number;
}

const fmtCurrency = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtCurrencyShort = (n: number) => {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
};

export default function SummaryDashboard({
  grandTotal,
  materialCost,
  laborCost,
  equipmentRental,
  undergroundCivil,
  travelPerDiem,
  divisions,
  dcKw,
  acKw,
  materialTax = 0,
  overhead = 0,
  markup = 0,
  subtotal = 0,
}: SummaryDashboardProps) {
  const perWattDc = grandTotal / (dcKw * 1000);
  const perWattAc = grandTotal / (acKw * 1000);

  const cards = [
    { icon: DollarSign, label: 'Total Estimate', value: fmtCurrency(grandTotal), color: 'bg-emerald-100 text-emerald-700', sub: `$${perWattDc.toFixed(3)}/Wdc | $${perWattAc.toFixed(3)}/Wac` },
    { icon: Package, label: 'Material Cost', value: fmtCurrency(materialCost), color: 'bg-blue-100 text-blue-700', sub: `${((materialCost / grandTotal) * 100).toFixed(1)}% of total` },
    { icon: Wrench, label: 'Labor Cost', value: fmtCurrency(laborCost), color: 'bg-purple-100 text-purple-700', sub: `${((laborCost / grandTotal) * 100).toFixed(1)}% of total` },
    { icon: Truck, label: 'Equipment Rental', value: fmtCurrency(equipmentRental), color: 'bg-orange-100 text-orange-700', sub: `${((equipmentRental / grandTotal) * 100).toFixed(1)}% of total` },
    { icon: HardHat, label: 'Underground / Civil', value: fmtCurrency(undergroundCivil), color: 'bg-amber-100 text-amber-700', sub: `${((undergroundCivil / grandTotal) * 100).toFixed(1)}% of total` },
    { icon: Plane, label: 'Travel / Per Diem', value: fmtCurrency(travelPerDiem), color: 'bg-red-100 text-red-700', sub: `${((travelPerDiem / grandTotal) * 100).toFixed(1)}% of total` },
  ];

  const maxDivTotal = Math.max(...divisions.map((d) => d.total));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-start gap-3">
            <div className={`p-2 rounded-lg ${card.color}`}>
              <card.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{card.label}</p>
              <p className="text-lg font-bold text-gray-900 truncate">{card.value}</p>
              {card.sub && <p className="text-xs text-gray-400">{card.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Division Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">Cost by Division</h3>
          <div className="space-y-3">
            {divisions.map((div) => {
              const pct = (div.total / grandTotal) * 100;
              const barWidth = maxDivTotal > 0 ? (div.total / maxDivTotal) * 100 : 0;
              return (
                <div key={div.name}>
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-xs text-gray-600 font-medium truncate pr-2">{div.name}</span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">{fmtCurrencyShort(div.total)} ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${div.color}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* $/Watt and Summary Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">Project Metrics</h3>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-primary-50 rounded-lg p-4 text-center">
              <p className="text-xs text-primary-600 font-medium uppercase">$/Watt DC</p>
              <p className="text-2xl font-bold text-primary-800">${perWattDc.toFixed(3)}</p>
              <p className="text-xs text-primary-500 mt-1">{(dcKw).toLocaleString()} kW DC</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-xs text-blue-600 font-medium uppercase">$/Watt AC</p>
              <p className="text-2xl font-bold text-blue-800">${perWattAc.toFixed(3)}</p>
              <p className="text-xs text-blue-500 mt-1">{(acKw).toLocaleString()} kW AC</p>
            </div>
          </div>

          {/* Division table */}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs text-gray-500 uppercase">
                <th className="py-2 text-left font-semibold">Division</th>
                <th className="py-2 text-right font-semibold">Amount</th>
                <th className="py-2 text-right font-semibold">%</th>
              </tr>
            </thead>
            <tbody>
              {divisions.map((div) => (
                <tr key={div.name} className="border-b border-gray-100">
                  <td className="py-2 text-gray-700">{div.name}</td>
                  <td className="py-2 text-right text-gray-800 font-medium">{fmtCurrency(div.total)}</td>
                  <td className="py-2 text-right text-gray-500">{((div.total / grandTotal) * 100).toFixed(1)}%</td>
                </tr>
              ))}
              {materialTax > 0 && (
                <tr className="border-b border-gray-100 bg-yellow-50">
                  <td className="py-2 text-yellow-800">Material Tax</td>
                  <td className="py-2 text-right text-yellow-800 font-medium">{fmtCurrency(materialTax)}</td>
                  <td className="py-2 text-right text-yellow-600">—</td>
                </tr>
              )}
              {overhead > 0 && (
                <tr className="border-b border-gray-100 bg-orange-50">
                  <td className="py-2 text-orange-800">Overhead</td>
                  <td className="py-2 text-right text-orange-800 font-medium">{fmtCurrency(overhead)}</td>
                  <td className="py-2 text-right text-orange-600">—</td>
                </tr>
              )}
              {markup > 0 && (
                <tr className="border-b border-gray-100 bg-emerald-50">
                  <td className="py-2 text-emerald-800">Markup / Profit</td>
                  <td className="py-2 text-right text-emerald-800 font-medium">{fmtCurrency(markup)}</td>
                  <td className="py-2 text-right text-emerald-600">—</td>
                </tr>
              )}
              <tr className="bg-gray-50 font-bold">
                <td className="py-2 text-gray-900">Grand Total</td>
                <td className="py-2 text-right text-gray-900">{fmtCurrency(grandTotal)}</td>
                <td className="py-2 text-right text-gray-900">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

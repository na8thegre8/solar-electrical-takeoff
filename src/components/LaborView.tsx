import type { LaborLineItem, LaborSummary } from '../calculations/labor';
import type { TravelCosts } from '../data/materialPricing';
import { Clock, Users, Truck, DollarSign, HardHat } from 'lucide-react';

interface Props {
  items: LaborLineItem[];
  summary: LaborSummary;
  travelCosts: TravelCosts;
}

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtMoney = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

function KpiCard({ icon: Icon, label, value, sub, color }: {
  icon: typeof Clock; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-start gap-3">
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-lg font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
    </div>
  );
}

export default function LaborView({ items, summary, travelCosts }: Props) {
  // Group items by section, preserving order
  const sections: { name: string; items: LaborLineItem[] }[] = [];
  let current: { name: string; items: LaborLineItem[] } | null = null;

  for (const item of items) {
    if (item.isSection) {
      current = { name: item.section, items: [] };
      sections.push(current);
    } else if (current) {
      current.items.push(item);
    }
  }

  const manDays = summary.totalMH / 10; // 10-hr days
  const crewWeeks = manDays / (travelCosts.crewSize * travelCosts.travelDaysPerWeek);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiCard
          icon={Clock} label="Total Man-Hours" color="bg-blue-100 text-blue-700"
          value={fmtInt(summary.totalMH) + ' MH'}
          sub={`Field: ${fmtInt(summary.totalFieldMH)} | Supervision: ${fmtInt(summary.foremanMH + summary.generalForemanMH)}`}
        />
        <KpiCard
          icon={DollarSign} label="Labor Cost" color="bg-emerald-100 text-emerald-700"
          value={fmtMoney(summary.laborCost)}
          sub={`@ $${travelCosts.effectiveLaborRate}/MH (${travelCosts.baseLaborRate} base + ${travelCosts.travelKicker} kicker)`}
        />
        <KpiCard
          icon={Truck} label="Travel / Per Diem" color="bg-red-100 text-red-700"
          value={fmtMoney(summary.travelTotal)}
          sub={`Per diem: ${fmtMoney(summary.perDiemCost)} | Lodging: ${fmtMoney(summary.lodgingCost)}`}
        />
        <KpiCard
          icon={Users} label="Crew Estimate" color="bg-purple-100 text-purple-700"
          value={`${travelCosts.crewSize} electricians`}
          sub={`~${fmt(crewWeeks, 0)} weeks on site | ${fmtInt(manDays)} man-days`}
        />
        <KpiCard
          icon={HardHat} label="Labor + Travel" color="bg-solar-100 text-solar-700"
          value={fmtMoney(summary.grandTotal)}
          sub={`$${fmt(summary.grandTotal / (summary.totalMH || 1), 2)}/MH fully burdened`}
        />
      </div>

      {/* Labor Detail Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="px-3 py-2.5 text-left font-semibold">Task</th>
                <th className="px-3 py-2.5 text-left font-semibold w-[140px]">Unit</th>
                <th className="px-3 py-2.5 text-right font-semibold w-[80px]">Qty</th>
                <th className="px-3 py-2.5 text-right font-semibold w-[80px]">MH/Unit</th>
                <th className="px-3 py-2.5 text-right font-semibold w-[90px]">Total MH</th>
                <th className="px-3 py-2.5 text-right font-semibold w-[80px]">Rate</th>
                <th className="px-3 py-2.5 text-right font-semibold w-[110px]">Labor Cost</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => {
                const sectionMH = section.items.reduce((s, i) => s + i.totalMH, 0);
                const sectionCost = section.items.reduce((s, i) => s + i.laborCost, 0);

                return (
                  <Fragment key={section.name}>
                    {/* Section Header */}
                    <tr className="bg-primary-700 text-white font-semibold">
                      <td colSpan={4} className="px-3 py-2 text-sm">{section.name}</td>
                      <td className="px-3 py-2 text-right text-sm">{fmt(sectionMH)} MH</td>
                      <td className="px-3 py-2"></td>
                      <td className="px-3 py-2 text-right text-sm">{fmtMoney(sectionCost)}</td>
                    </tr>
                    {/* Line Items */}
                    {section.items.map((item, idx) => (
                      <tr
                        key={item.id}
                        className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50/50 transition-colors`}
                      >
                        <td className="px-3 py-1.5 text-gray-800">{item.task}</td>
                        <td className="px-3 py-1.5 text-gray-500">{item.unit}</td>
                        <td className="px-3 py-1.5 text-right text-gray-700">{fmt(item.quantity)}</td>
                        <td className="px-3 py-1.5 text-right text-gray-500">{fmt(item.mhPerUnit, 2)}</td>
                        <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmt(item.totalMH)}</td>
                        <td className="px-3 py-1.5 text-right text-gray-500">${fmt(item.laborRate, 2)}</td>
                        <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmtMoney(item.laborCost)}</td>
                      </tr>
                    ))}
                  </Fragment>
                );
              })}

              {/* Subtotal: Field Labor */}
              <tr className="bg-gray-200 font-semibold text-sm">
                <td colSpan={4} className="px-3 py-2">SUBTOTAL — Field Labor</td>
                <td className="px-3 py-2 text-right">{fmt(summary.totalFieldMH)} MH</td>
                <td className="px-3 py-2"></td>
                <td className="px-3 py-2 text-right">{fmtMoney(summary.totalFieldMH * travelCosts.effectiveLaborRate)}</td>
              </tr>

              {/* Supervision */}
              <tr className="bg-gray-100 border-b border-gray-200">
                <td className="px-3 py-1.5 text-gray-800 font-medium">Working Foreman (12% of field MH)</td>
                <td className="px-3 py-1.5 text-gray-500">% of field MH</td>
                <td className="px-3 py-1.5 text-right text-gray-700">12%</td>
                <td className="px-3 py-1.5 text-right text-gray-500">—</td>
                <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmt(summary.foremanMH)}</td>
                <td className="px-3 py-1.5 text-right text-gray-500">${fmt(travelCosts.effectiveLaborRate, 2)}</td>
                <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmtMoney(summary.foremanMH * travelCosts.effectiveLaborRate)}</td>
              </tr>
              <tr className="bg-gray-100 border-b border-gray-200">
                <td className="px-3 py-1.5 text-gray-800 font-medium">General Foreman (5% of field MH)</td>
                <td className="px-3 py-1.5 text-gray-500">% of field MH</td>
                <td className="px-3 py-1.5 text-right text-gray-700">5%</td>
                <td className="px-3 py-1.5 text-right text-gray-500">—</td>
                <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmt(summary.generalForemanMH)}</td>
                <td className="px-3 py-1.5 text-right text-gray-500">${fmt(travelCosts.effectiveLaborRate, 2)}</td>
                <td className="px-3 py-1.5 text-right font-medium text-gray-800">{fmtMoney(summary.generalForemanMH * travelCosts.effectiveLaborRate)}</td>
              </tr>

              {/* Grand Total: All Labor MH */}
              <tr className="bg-gray-800 text-white font-bold text-sm">
                <td colSpan={4} className="px-3 py-3">TOTAL LABOR</td>
                <td className="px-3 py-3 text-right">{fmtInt(summary.totalMH)} MH</td>
                <td className="px-3 py-3"></td>
                <td className="px-3 py-3 text-right">{fmtMoney(summary.laborCost)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Travel & Per Diem Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-red-700 text-white font-semibold text-sm">
          Travel, Per Diem & Lodging
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-3 py-2 text-left font-semibold text-gray-700">Item</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-700">Calculation</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700 w-[80px]">Rate</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700 w-[80px]">Qty</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-700 w-[120px]">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="px-3 py-2 font-medium text-gray-800">Hourly Kicker (Out-of-State)</td>
                <td className="px-3 py-2 text-gray-500">Included in effective labor rate (${travelCosts.baseLaborRate} + ${travelCosts.travelKicker} = ${travelCosts.effectiveLaborRate}/MH)</td>
                <td className="px-3 py-2 text-right text-gray-500">${fmt(travelCosts.travelKicker, 2)}/MH</td>
                <td className="px-3 py-2 text-right text-gray-700">{fmtInt(summary.totalMH)} MH</td>
                <td className="px-3 py-2 text-right font-medium text-gray-800">{fmtMoney(summary.totalMH * travelCosts.travelKicker)}</td>
              </tr>
              <tr className="border-b border-gray-100 bg-gray-50">
                <td className="px-3 py-2 font-medium text-gray-800">Per Diem (M&IE)</td>
                <td className="px-3 py-2 text-gray-500">GSA standard CONUS rate for Crawford County, KS. {fmtInt(manDays)} man-days on site.</td>
                <td className="px-3 py-2 text-right text-gray-500">${fmt(travelCosts.perDiemDaily, 2)}/day</td>
                <td className="px-3 py-2 text-right text-gray-700">{fmtInt(manDays)} days</td>
                <td className="px-3 py-2 text-right font-medium text-gray-800">{fmtMoney(summary.perDiemCost)}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="px-3 py-2 font-medium text-gray-800">Lodging</td>
                <td className="px-3 py-2 text-gray-500">Girard/Pittsburg KS area avg. Super 8, Comfort Inn range $54-$110.</td>
                <td className="px-3 py-2 text-right text-gray-500">${fmt(travelCosts.lodgingNightly, 2)}/night</td>
                <td className="px-3 py-2 text-right text-gray-700">{fmtInt(manDays)} nights</td>
                <td className="px-3 py-2 text-right font-medium text-gray-800">{fmtMoney(summary.lodgingCost)}</td>
              </tr>
              <tr className="border-b border-gray-100 bg-gray-50">
                <td className="px-3 py-2 font-medium text-gray-800">Mobilization / Demobilization</td>
                <td className="px-3 py-2 text-gray-500">Denver to Girard KS: {travelCosts.mobilizationMiles} mi one-way. 2 round trips x {travelCosts.crewSize} crew.</td>
                <td className="px-3 py-2 text-right text-gray-500">${fmt(travelCosts.mobilizationCostPerMile, 2)}/mi</td>
                <td className="px-3 py-2 text-right text-gray-700">{fmtInt(travelCosts.mobilizationMiles * 2 * 2 * travelCosts.crewSize)} mi</td>
                <td className="px-3 py-2 text-right font-medium text-gray-800">{fmtMoney(summary.mobilizationCost)}</td>
              </tr>
              {/* Total */}
              <tr className="bg-red-800 text-white font-bold text-sm">
                <td colSpan={4} className="px-3 py-3">TOTAL TRAVEL / PER DIEM / LODGING</td>
                <td className="px-3 py-3 text-right">{fmtMoney(summary.travelTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Grand Total Card */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 uppercase tracking-wide font-medium">Grand Total — Labor + Travel</p>
          <p className="text-3xl font-bold mt-1">{fmtMoney(summary.grandTotal)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">{fmtInt(summary.totalMH)} Total MH</p>
          <p className="text-sm text-gray-400">${fmt(summary.grandTotal / (summary.totalMH || 1), 2)}/MH fully burdened</p>
          <p className="text-sm text-gray-400">~{fmt(crewWeeks, 0)} weeks @ {travelCosts.crewSize}-man crew</p>
        </div>
      </div>
    </div>
  );
}

// Need Fragment for the section grouping
import { Fragment } from 'react';

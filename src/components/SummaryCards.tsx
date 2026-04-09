import type { TakeoffSummary } from '../types/solar';
import { Zap, Sun, BarChart3, DollarSign, Grid3X3, Cable } from 'lucide-react';

interface Props {
  summary: TakeoffSummary;
}

function Card({ icon: Icon, label, value, sub, color }: {
  icon: typeof Sun; label: string; value: string; sub?: string; color: string;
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

const fmt = (n: number) => n.toLocaleString('en-US');
const fmtCurrency = (n: number) => '$' + n.toLocaleString('en-US');

export default function SummaryCards({ summary }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
      <Card
        icon={Sun} label="DC System Size" color="bg-solar-100 text-solar-700"
        value={`${fmt(summary.totalDcKw)} kW`}
        sub={`${fmt(summary.totalModules)} modules`}
      />
      <Card
        icon={Zap} label="AC System Size" color="bg-blue-100 text-blue-700"
        value={`${fmt(summary.totalAcKw)} kW`}
        sub={`DC/AC: ${summary.dcAcRatio}`}
      />
      <Card
        icon={Grid3X3} label="Inverters" color="bg-green-100 text-green-700"
        value={`${summary.totalInverters}`}
        sub={`${summary.totalCombiners} combiners`}
      />
      <Card
        icon={Cable} label="Strings / Rows" color="bg-purple-100 text-purple-700"
        value={`${fmt(summary.totalStrings)} strings`}
        sub={`${summary.totalRows} rows (${summary.primaryArrays}+${summary.secondaryArrays})`}
      />
      <Card
        icon={DollarSign} label="Total Estimate" color="bg-emerald-100 text-emerald-700"
        value={fmtCurrency(summary.grandTotal)}
        sub={`Mat: ${fmtCurrency(summary.totalMaterialCost)} | Lab: ${fmtCurrency(summary.totalLaborCost)}`}
      />
      <Card
        icon={BarChart3} label="$/Watt" color="bg-red-100 text-red-700"
        value={`$${summary.costPerWattDc}/Wdc`}
        sub={`$${summary.costPerWattAc}/Wac`}
      />
    </div>
  );
}

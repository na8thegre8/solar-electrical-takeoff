import { Settings, DollarSign, Percent, Users, Truck } from 'lucide-react';

export interface EstimateSettingsData {
  laborRate: number;
  travelKicker: number;
  materialTaxRate: number;
  overheadRate: number;
  markupRate: number;
  perDiemDaily: number;
  lodgingNightly: number;
  crewSize: number;
}

export const DEFAULT_ESTIMATE_SETTINGS: EstimateSettingsData = {
  laborRate: 47.50,
  travelKicker: 7.50,
  materialTaxRate: 0,
  overheadRate: 0,
  markupRate: 0,
  perDiemDaily: 68.00,
  lodgingNightly: 89.00,
  crewSize: 8,
};

interface Props {
  settings: EstimateSettingsData;
  onChange: (settings: EstimateSettingsData) => void;
}

function Field({ label, value, onChange, prefix, suffix, width = 'w-28' }: {
  label: string; value: number; onChange: (v: number) => void;
  prefix?: string; suffix?: string; width?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
      <div className="flex items-center gap-1">
        {prefix && <span className="text-sm text-gray-400 font-medium">{prefix}</span>}
        <input
          type="number"
          step="0.01"
          value={value || ''}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className={`${width} px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-right
            focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white
            transition-shadow`}
          placeholder="0"
        />
        {suffix && <span className="text-sm text-gray-400 font-medium">{suffix}</span>}
      </div>
    </div>
  );
}

export default function EstimateSettings({ settings, onChange }: Props) {
  const update = (field: keyof EstimateSettingsData, value: number) => {
    onChange({ ...settings, [field]: value });
  };

  const effectiveRate = settings.laborRate + settings.travelKicker;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-gray-500" />
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Estimate Settings</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Labor Rates */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 mb-1">
            <DollarSign className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-blue-700 uppercase">Labor Rate</span>
          </div>
          <Field label="Base Rate (Denver)" value={settings.laborRate} onChange={v => update('laborRate', v)} prefix="$" suffix="/hr" />
          <Field label="Travel Kicker" value={settings.travelKicker} onChange={v => update('travelKicker', v)} prefix="$" suffix="/hr" />
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mt-1">
            <p className="text-xs text-blue-600 font-medium">Effective Rate</p>
            <p className="text-lg font-bold text-blue-800">${effectiveRate.toFixed(2)}<span className="text-sm font-normal text-blue-500"> /hr</span></p>
          </div>
        </div>

        {/* Tax, Overhead, Markup */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Percent className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-700 uppercase">Tax, Overhead & Markup</span>
          </div>
          <Field label="Material Tax" value={settings.materialTaxRate} onChange={v => update('materialTaxRate', v)} suffix="%" />
          <Field label="Overhead" value={settings.overheadRate} onChange={v => update('overheadRate', v)} suffix="%" />
          <Field label="Markup / Profit" value={settings.markupRate} onChange={v => update('markupRate', v)} suffix="%" />
        </div>

        {/* Travel & Crew */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Truck className="w-4 h-4 text-red-600" />
            <span className="text-xs font-bold text-red-700 uppercase">Travel & Crew</span>
          </div>
          <Field label="Per Diem (M&IE)" value={settings.perDiemDaily} onChange={v => update('perDiemDaily', v)} prefix="$" suffix="/day" />
          <Field label="Lodging" value={settings.lodgingNightly} onChange={v => update('lodgingNightly', v)} prefix="$" suffix="/night" />
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-gray-400" />
            <Field label="Crew Size" value={settings.crewSize} onChange={v => update('crewSize', v)} suffix="guys" width="w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}

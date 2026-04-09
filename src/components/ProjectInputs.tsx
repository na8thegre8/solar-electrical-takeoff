import { useState } from 'react';
import type { SolarProjectInputs } from '../types/solar';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface Props {
  inputs: SolarProjectInputs;
  onChange: (inputs: SolarProjectInputs) => void;
}

function InputField({ label, value, onChange, type = 'text', suffix }: {
  label: string; value: string | number; onChange: (v: string) => void;
  type?: string; suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</label>
      <div className="flex items-center gap-1">
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
        />
        {suffix && <span className="text-xs text-gray-400 whitespace-nowrap">{suffix}</span>}
      </div>
    </div>
  );
}

function SectionHeader({ title, open, toggle }: { title: string; open: boolean; toggle: () => void }) {
  return (
    <button onClick={toggle} className="flex items-center gap-2 w-full text-left py-2 px-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
      {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      <span className="text-sm font-semibold text-gray-700">{title}</span>
    </button>
  );
}

export default function ProjectInputs({ inputs, onChange }: Props) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    project: true, module: false, inverter: false, racking: false, combiner: false,
  });

  const toggle = (key: string) => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const update = <K extends keyof SolarProjectInputs>(
    section: K,
    field: string,
    value: string,
    isNumber = false,
  ) => {
    const sectionData = { ...inputs[section] } as Record<string, unknown>;
    sectionData[field] = isNumber ? (parseFloat(value) || 0) : value;
    onChange({ ...inputs, [section]: sectionData });
  };

  const { project, module: mod, inverter: inv, racking, combiner } = inputs;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-3">
      <h2 className="text-base font-bold text-gray-800 px-1">Project Parameters</h2>

      {/* Project Info */}
      <SectionHeader title="Project Information" open={openSections.project} toggle={() => toggle('project')} />
      {openSections.project && (
        <div className="grid grid-cols-2 gap-3 px-2 pb-2">
          <InputField label="Project Name" value={project.name} onChange={v => update('project', 'name', v)} />
          <InputField label="Location" value={project.location} onChange={v => update('project', 'location', v)} />
          <InputField label="Owner" value={project.owner} onChange={v => update('project', 'owner', v)} />
          <InputField label="Developer" value={project.developer} onChange={v => update('project', 'developer', v)} />
          <InputField label="Target DC Size" value={project.targetDcKw} onChange={v => update('project', 'targetDcKw', v, true)} type="number" suffix="kW" />
          <InputField label="Target AC Size" value={project.targetAcKw} onChange={v => update('project', 'targetAcKw', v, true)} type="number" suffix="kW" />
        </div>
      )}

      {/* Module */}
      <SectionHeader title="PV Module" open={openSections.module} toggle={() => toggle('module')} />
      {openSections.module && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-2 pb-2">
          <InputField label="Manufacturer" value={mod.manufacturer} onChange={v => update('module', 'manufacturer', v)} />
          <InputField label="Model" value={mod.model} onChange={v => update('module', 'model', v)} />
          <InputField label="Wattage" value={mod.wattage} onChange={v => update('module', 'wattage', v, true)} type="number" suffix="W" />
          <InputField label="Modules / String" value={mod.modulesPerString} onChange={v => update('module', 'modulesPerString', v, true)} type="number" />
          <InputField label="Voc" value={mod.voc} onChange={v => update('module', 'voc', v, true)} type="number" suffix="V" />
          <InputField label="Isc" value={mod.isc} onChange={v => update('module', 'isc', v, true)} type="number" suffix="A" />
          <InputField label="Vmp" value={mod.vmp} onChange={v => update('module', 'vmp', v, true)} type="number" suffix="V" />
          <InputField label="Imp" value={mod.imp} onChange={v => update('module', 'imp', v, true)} type="number" suffix="A" />
        </div>
      )}

      {/* Inverter */}
      <SectionHeader title="Inverter" open={openSections.inverter} toggle={() => toggle('inverter')} />
      {openSections.inverter && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-2 pb-2">
          <InputField label="Manufacturer" value={inv.manufacturer} onChange={v => update('inverter', 'manufacturer', v)} />
          <InputField label="Model" value={inv.model} onChange={v => update('inverter', 'model', v)} />
          <InputField label="AC Rating" value={inv.acRatingKw} onChange={v => update('inverter', 'acRatingKw', v, true)} type="number" suffix="kW" />
          <InputField label="Voltage" value={inv.voltage} onChange={v => update('inverter', 'voltage', v, true)} type="number" suffix="V" />
          <InputField label="Phases" value={inv.phases} onChange={v => update('inverter', 'phases', v, true)} type="number" />
          <InputField label="FLA" value={inv.fla} onChange={v => update('inverter', 'fla', v, true)} type="number" suffix="A" />
          <InputField label="MPPT Count" value={inv.mpptCount} onChange={v => update('inverter', 'mpptCount', v, true)} type="number" />
        </div>
      )}

      {/* Racking */}
      <SectionHeader title="Racking / Tracker" open={openSections.racking} toggle={() => toggle('racking')} />
      {openSections.racking && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-2 pb-2">
          <InputField label="Manufacturer" value={racking.manufacturer} onChange={v => update('racking', 'manufacturer', v)} />
          <InputField label="Model" value={racking.model} onChange={v => update('racking', 'model', v)} />
          <InputField label="Primary Array Size" value={racking.primaryArraySize} onChange={v => update('racking', 'primaryArraySize', v, true)} type="number" suffix="modules" />
          <InputField label="Secondary Array Size" value={racking.secondaryArraySize} onChange={v => update('racking', 'secondaryArraySize', v, true)} type="number" suffix="modules" />
          <InputField label="Row Length (Primary)" value={racking.rowLengthPrimary} onChange={v => update('racking', 'rowLengthPrimary', v, true)} type="number" suffix="ft" />
          <InputField label="Row Length (Secondary)" value={racking.rowLengthSecondary} onChange={v => update('racking', 'rowLengthSecondary', v, true)} type="number" suffix="ft" />
          <InputField label="Inter-Row Spacing" value={racking.interRowSpacing} onChange={v => update('racking', 'interRowSpacing', v, true)} type="number" suffix="ft" />
          <InputField label="Max Rows / Motor" value={racking.maxRowsPerMotor} onChange={v => update('racking', 'maxRowsPerMotor', v, true)} type="number" />
        </div>
      )}

      {/* Combiner */}
      <SectionHeader title="DC Combiner" open={openSections.combiner} toggle={() => toggle('combiner')} />
      {openSections.combiner && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 px-2 pb-2">
          <InputField label="Strings / Input" value={combiner.stringsPerInput} onChange={v => update('combiner', 'stringsPerInput', v, true)} type="number" />
          <InputField label="Inputs / Combiner" value={combiner.inputsPerCombiner} onChange={v => update('combiner', 'inputsPerCombiner', v, true)} type="number" />
          <InputField label="Voltage Rating" value={combiner.voltage} onChange={v => update('combiner', 'voltage', v, true)} type="number" suffix="VDC" />
          <InputField label="Amp Rating" value={combiner.ampRating} onChange={v => update('combiner', 'ampRating', v, true)} type="number" suffix="A" />
          <InputField label="Fuse Rating" value={combiner.fuseRating} onChange={v => update('combiner', 'fuseRating', v, true)} type="number" suffix="A" />
          <InputField label="Enclosure" value={combiner.enclosureRating} onChange={v => update('combiner', 'enclosureRating', v)} />
        </div>
      )}
    </div>
  );
}

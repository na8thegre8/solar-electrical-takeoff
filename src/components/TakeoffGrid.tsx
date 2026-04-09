import { useState } from 'react';
import type { TakeoffLineItem } from '../types/solar';

interface Props {
  items: TakeoffLineItem[];
  onItemChange: (id: string, field: keyof TakeoffLineItem, value: number) => void;
}

const fmtNum = (n: number, decimals = 0) => {
  if (n === 0) return '-';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

const fmtMoney = (n: number) => {
  if (n === 0) return '-';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export default function TakeoffGrid({ items, onItemChange }: Props) {
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const startEdit = (id: string, field: string, currentValue: number) => {
    setEditingCell(`${id}-${field}`);
    setEditValue(String(currentValue));
  };

  const commitEdit = (id: string, field: keyof TakeoffLineItem) => {
    const num = parseFloat(editValue) || 0;
    onItemChange(id, field, num);
    setEditingCell(null);
  };

  const sectionTotals = new Map<string, { material: number; labor: number; total: number }>();
  for (const item of items) {
    if (item.isSection) continue;
    const existing = sectionTotals.get(item.section) ?? { material: 0, labor: 0, total: 0 };
    existing.material += item.materialTotal;
    existing.labor += item.laborTotal;
    existing.total += item.totalCost;
    sectionTotals.set(item.section, existing);
  }

  const grandMaterial = items.filter(i => !i.isSection).reduce((s, i) => s + i.materialTotal, 0);
  const grandLabor = items.filter(i => !i.isSection).reduce((s, i) => s + i.laborTotal, 0);
  const grandTotal = grandMaterial + grandLabor;

  const renderEditableCell = (item: TakeoffLineItem, field: keyof TakeoffLineItem, value: number, format: (n: number) => string) => {
    const cellId = `${item.id}-${field}`;
    if (editingCell === cellId) {
      return (
        <input
          type="number"
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onBlur={() => commitEdit(item.id, field)}
          onKeyDown={e => { if (e.key === 'Enter') commitEdit(item.id, field); if (e.key === 'Escape') setEditingCell(null); }}
          className="w-full px-1 py-0.5 text-right text-xs border border-primary-400 rounded bg-primary-50 focus:outline-none"
          autoFocus
        />
      );
    }
    return (
      <span
        onClick={() => item.isEditable && startEdit(item.id, String(field), value)}
        className={item.isEditable ? 'cursor-pointer hover:bg-blue-50 px-1 py-0.5 rounded block text-right' : 'block text-right'}
        title={item.isEditable ? 'Click to edit' : ''}
      >
        {format(value)}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="px-2 py-2.5 text-left font-semibold w-[100px]">Code</th>
              <th className="px-2 py-2.5 text-left font-semibold w-[120px]">Equipment</th>
              <th className="px-2 py-2.5 text-left font-semibold">Description</th>
              <th className="px-2 py-2.5 text-left font-semibold">Specification</th>
              <th className="px-2 py-2.5 text-center font-semibold w-[50px]">Unit</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[80px]">Qty</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[90px]">Mat $/Unit</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[100px]">Mat Total</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[90px]">Lab $/Unit</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[100px]">Lab Total</th>
              <th className="px-2 py-2.5 text-right font-semibold w-[110px]">Total Cost</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              if (item.isSection) {
                const totals = sectionTotals.get(item.equipment);
                return (
                  <tr key={item.id} className="bg-primary-700 text-white font-semibold">
                    <td colSpan={7} className="px-3 py-2 text-sm">{item.equipment}</td>
                    <td className="px-2 py-2 text-right">{totals ? fmtMoney(totals.material) : ''}</td>
                    <td className="px-2 py-2 text-right"></td>
                    <td className="px-2 py-2 text-right">{totals ? fmtMoney(totals.labor) : ''}</td>
                    <td className="px-2 py-2 text-right">{totals ? fmtMoney(totals.total) : ''}</td>
                  </tr>
                );
              }

              return (
                <tr key={item.id} className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50/50 transition-colors`}>
                  <td className="px-2 py-1.5 text-gray-500 font-mono">{item.code}</td>
                  <td className="px-2 py-1.5 text-gray-700 font-medium">{item.equipment}</td>
                  <td className="px-2 py-1.5 text-gray-800">{item.description}</td>
                  <td className="px-2 py-1.5 text-gray-500 truncate max-w-[200px]" title={item.specification}>{item.specification}</td>
                  <td className="px-2 py-1.5 text-center text-gray-500">{item.unit}</td>
                  <td className="px-2 py-1.5">{renderEditableCell(item, 'quantity', item.quantity, n => fmtNum(n, 1))}</td>
                  <td className="px-2 py-1.5">{renderEditableCell(item, 'materialUnitCost', item.materialUnitCost, fmtMoney)}</td>
                  <td className="px-2 py-1.5 text-right text-gray-700 font-medium">{fmtMoney(item.materialTotal)}</td>
                  <td className="px-2 py-1.5">{renderEditableCell(item, 'laborUnitCost', item.laborUnitCost, fmtMoney)}</td>
                  <td className="px-2 py-1.5 text-right text-gray-700 font-medium">{fmtMoney(item.laborTotal)}</td>
                  <td className="px-2 py-1.5 text-right text-gray-900 font-bold">{fmtMoney(item.totalCost)}</td>
                </tr>
              );
            })}

            {/* Grand Total Row */}
            <tr className="bg-gray-900 text-white font-bold text-sm">
              <td colSpan={7} className="px-3 py-3">GRAND TOTAL - ELECTRICAL</td>
              <td className="px-2 py-3 text-right">{fmtMoney(grandMaterial)}</td>
              <td className="px-2 py-3 text-right"></td>
              <td className="px-2 py-3 text-right">{fmtMoney(grandLabor)}</td>
              <td className="px-2 py-3 text-right text-solar-400">{fmtMoney(grandTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

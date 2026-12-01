import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Plus, Trash2, FileDown } from 'lucide-react';
import { saveMaintenanceJobCard, getApiErrorMessage } from '../../../services/maintenanceService';
import { downloadJobCard } from './jobCard';

const emptyRow = () => ({ description: '', no: '', uom: '', quantity: '' });
const CELL_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-slate-700 focus:ring-1 focus:ring-slate-700';

/*
 * Vendor fills the job card's "Payment Details" (description, no., quantity)
 * after marking the work completed; saved rows appear in the downloaded job card.
 */
const JobCardPaymentForm = ({ ticket, onSaved }) => {
  // Electrical complaints: S. No. / Description / UoM / Quantity; others keep "No.".
  const isElectrical = ticket.issue_type === 'electrical';
  const unitKey = isElectrical ? 'uom' : 'no';
  const saved = Array.isArray(ticket.job_card_items) ? ticket.job_card_items : [];
  const [rows, setRows] = useState(() => (saved.length ? saved.map((row) => ({ ...emptyRow(), ...row })) : [emptyRow()]));
  const [saving, setSaving] = useState(false);

  const setCell = (index, name, value) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [name]: value } : row)));

  const handleSave = async () => {
    const filled = rows
      .map((row) => ({ description: row.description, [unitKey]: row[unitKey], quantity: row.quantity }))
      .filter((row) => row.description.trim() || row[unitKey].trim() || row.quantity.trim());
    const missing = filled.findIndex((row) => !row.description.trim());
    if (missing !== -1) {
      toast.error(`Row ${missing + 1}: enter the description`);
      return;
    }
    setSaving(true);
    try {
      const detail = await saveMaintenanceJobCard(ticket.ticket_id, filled);
      toast.success('Job card updated');
      onSaved(detail);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not save the job card'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">
        Add the material / items used for this work. They are printed in the job card's Payment Details.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 px-1 py-1">S. No.</th>
              <th className="px-1 py-1">Description</th>
              <th className="w-24 px-1 py-1">{isElectrical ? 'UoM' : 'No.'}</th>
              <th className="w-28 px-1 py-1">Quantity</th>
              <th className="w-8 px-1 py-1" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="px-1 py-1 text-center text-slate-600">{index + 1}</td>
                <td className="px-1 py-1">
                  <input value={row.description} maxLength={300} onChange={(e) => setCell(index, 'description', e.target.value)} className={CELL_CLASS} placeholder="Item / work description" />
                </td>
                <td className="px-1 py-1">
                  <input
                    value={row[unitKey]}
                    maxLength={30}
                    onChange={(e) => setCell(index, unitKey, e.target.value)}
                    className={CELL_CLASS}
                    placeholder={isElectrical ? 'e.g. Nos, Mtr' : ''}
                    title={isElectrical ? 'Unit of measurement' : undefined}
                  />
                </td>
                <td className="px-1 py-1">
                  <input value={row.quantity} maxLength={30} onChange={(e) => setCell(index, 'quantity', e.target.value)} className={CELL_CLASS} />
                </td>
                <td className="px-1 py-1">
                  <button
                    type="button"
                    onClick={() => setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : [emptyRow()]))}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label={`Remove row ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, emptyRow()])}
          disabled={rows.length >= 30}
          className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add row
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Payment Details
        </button>
        <button
          type="button"
          onClick={() => downloadJobCard(ticket)}
          className="inline-flex items-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
        >
          <FileDown className="mr-1 h-4 w-4" />
          Download Job Card
        </button>
      </div>
    </div>
  );
};

export default JobCardPaymentForm;

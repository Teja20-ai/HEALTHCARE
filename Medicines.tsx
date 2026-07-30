import { useEffect, useState } from 'react';
import { Plus, Pill, X, Pencil, Trash2, User } from 'lucide-react';
import { supabase, type Medicine, type Patient } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function Medicines() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [form, setForm] = useState({
    patient_id: '', name: '', dosage: '', frequency: '', start_date: '', end_date: '', notes: '',
  });

  const load = async () => {
    if (!user) return;
    const [meds, pats] = await Promise.all([
      supabase.from('medicines').select('*, patient:patients(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('patients').select('*').eq('user_id', user.id).order('name'),
    ]);
    setMedicines(meds.data ?? []);
    setPatients(pats.data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const openAdd = () => {
    setEditing(null);
    setForm({ patient_id: '', name: '', dosage: '', frequency: '', start_date: '', end_date: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (m: Medicine) => {
    setEditing(m);
    setForm({
      patient_id: m.patient_id, name: m.name, dosage: m.dosage ?? '', frequency: m.frequency ?? '',
      start_date: m.start_date ?? '', end_date: m.end_date ?? '', notes: m.notes ?? '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      patient_id: form.patient_id,
      name: form.name,
      dosage: form.dosage || null,
      frequency: form.frequency || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      notes: form.notes || null,
    };
    if (editing) {
      await supabase.from('medicines').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('medicines').insert(payload);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this medicine?')) return;
    await supabase.from('medicines').delete().eq('id', id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medicines</h1>
          <p className="text-slate-500 mt-1">Track medicines and prescriptions for your patients.</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-colors">
          <Plus size={18} /> Add Medicine
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : medicines.length === 0 ? (
        <div className="text-center py-16">
          <Pill className="mx-auto text-slate-300 mb-3" size={48} />
          <p className="text-slate-500">No medicines tracked yet.</p>
          {patients.length === 0 && <p className="text-sm text-slate-400 mt-1">Add a patient first, then track their medicines.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {medicines.map((m) => (
            <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                  <Pill size={26} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate">{m.name}</h3>
                  <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <User size={13} /> {m.patient?.name}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-slate-500">
                {m.dosage && <div><span className="font-medium text-slate-600">Dosage:</span> {m.dosage}</div>}
                {m.frequency && <div><span className="font-medium text-slate-600">Frequency:</span> {m.frequency}</div>}
                {(m.start_date || m.end_date) && (
                  <div>
                    <span className="font-medium text-slate-600">Duration:</span> {m.start_date ?? '—'} to {m.end_date ?? '—'}
                  </div>
                )}
              </div>
              {m.notes && <p className="text-sm text-slate-400 mt-2 line-clamp-2">{m.notes}</p>}
              <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                <button onClick={() => openEdit(m)} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-teal-600 font-medium">
                  <Pencil size={15} /> Edit
                </button>
                <button onClick={() => handleDelete(m.id)} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-red-600 font-medium ml-auto">
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-800 text-lg">{editing ? 'Edit Medicine' : 'Add Medicine'}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
                <select required value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Select patient...</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dosage</label>
                  <input placeholder="e.g. 500mg" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Frequency</label>
                  <input placeholder="e.g. Twice daily" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                  <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                  <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg">{editing ? 'Save' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

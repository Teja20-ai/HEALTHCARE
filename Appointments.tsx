import { useEffect, useState } from 'react';
import { Plus, CalendarDays, X, Pencil, Trash2, Clock, User, Stethoscope } from 'lucide-react';
import { supabase, type Appointment, type Patient, type Doctor } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '',
    reason: '', status: 'scheduled', notes: '',
  });

  const load = async () => {
    if (!user) return;
    const [apps, pats, docs] = await Promise.all([
      supabase.from('appointments').select('*, doctor:doctors(*), patient:patients(*)')
        .eq('user_id', user.id).order('appointment_date', { ascending: true }),
      supabase.from('patients').select('*').eq('user_id', user.id).order('name'),
      supabase.from('doctors').select('*').order('name'),
    ]);
    setAppointments(apps.data ?? []);
    setPatients(pats.data ?? []);
    setDoctors(docs.data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const openAdd = () => {
    setEditing(null);
    setForm({ patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '', reason: '', status: 'scheduled', notes: '' });
    setShowForm(true);
  };

  const openEdit = (a: Appointment) => {
    setEditing(a);
    setForm({
      patient_id: a.patient_id, doctor_id: a.doctor_id,
      appointment_date: a.appointment_date, appointment_time: a.appointment_time.slice(0, 5),
      reason: a.reason ?? '', status: a.status, notes: a.notes ?? '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      patient_id: form.patient_id,
      doctor_id: form.doctor_id,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
      reason: form.reason || null,
      status: form.status,
      notes: form.notes || null,
    };
    if (editing) {
      await supabase.from('appointments').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('appointments').insert(payload);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this appointment?')) return;
    await supabase.from('appointments').delete().eq('id', id);
    load();
  };

  const statusColors: Record<string, string> = {
    scheduled: 'bg-teal-50 text-teal-700',
    completed: 'bg-slate-100 text-slate-600',
    cancelled: 'bg-red-50 text-red-600',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
          <p className="text-slate-500 mt-1">Book and manage your appointments.</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-colors">
          <Plus size={18} /> Book Appointment
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : appointments.length === 0 ? (
        <div className="text-center py-16">
          <CalendarDays className="mx-auto text-slate-300 mb-3" size={48} />
          <p className="text-slate-500">No appointments yet.</p>
          {patients.length === 0 && <p className="text-sm text-slate-400 mt-1">Add a patient first, then book an appointment.</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="w-14 h-14 rounded-xl bg-amber-50 text-amber-600 flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium">{new Date(a.appointment_date).toLocaleDateString('en', { month: 'short' })}</span>
                  <span className="text-lg font-bold leading-none">{new Date(a.appointment_date).getDate()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-slate-800">{a.patient?.name}</h3>
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[a.status] ?? statusColors.scheduled}`}>
                      {a.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1.5"><Stethoscope size={14} /> {a.doctor?.name} ({a.doctor?.specialty})</span>
                    <span className="flex items-center gap-1.5"><Clock size={14} /> {a.appointment_time.slice(0, 5)}</span>
                  </div>
                  {a.reason && <p className="text-sm text-slate-400 mt-1">Reason: {a.reason}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(a)} className="p-2 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => handleDelete(a.id)} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-semibold text-slate-800 text-lg">{editing ? 'Edit Appointment' : 'Book Appointment'}</h2>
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
                <label className="block text-sm font-medium text-slate-700 mb-1">Doctor</label>
                <select required value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Select doctor...</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input type="date" required value={form.appointment_date} onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                  <input type="time" required value={form.appointment_time} onChange={(e) => setForm({ ...form, appointment_time: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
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
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg">{editing ? 'Save' : 'Book'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

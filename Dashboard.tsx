import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Users, CalendarDays, Pill, TrendingUp, Clock } from 'lucide-react';
import { supabase, type Doctor, type Patient, type Appointment, type Medicine } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ doctors: 0, patients: 0, appointments: 0, medicines: 0 });
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [docs, pats, apps, meds] = await Promise.all([
        supabase.from('doctors').select('*', { count: 'exact', head: true }),
        supabase.from('patients').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('medicines').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      ]);

      setStats({
        doctors: docs.count ?? 0,
        patients: pats.count ?? 0,
        appointments: apps.count ?? 0,
        medicines: meds.count ?? 0,
      });

      const { data: upcomingApps } = await supabase
        .from('appointments')
        .select('*, doctor:doctors(*), patient:patients(*)')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true })
        .limit(5);

      setUpcoming(upcomingApps ?? []);
      setLoading(false);
    }
    load();
  }, [user]);

  const cards = [
    { label: 'Doctors', value: stats.doctors, icon: Stethoscope, to: '/doctors', color: 'teal' },
    { label: 'Patients', value: stats.patients, icon: Users, to: '/patients', color: 'blue' },
    { label: 'Appointments', value: stats.appointments, icon: CalendarDays, to: '/appointments', color: 'amber' },
    { label: 'Medicines', value: stats.medicines, icon: Pill, to: '/medicines', color: 'rose' },
  ];

  const colorMap: Record<string, string> = {
    teal: 'bg-teal-50 text-teal-600',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back. Here's your healthcare overview.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className={`w-11 h-11 rounded-lg flex items-center justify-center mb-3 ${colorMap[c.color]}`}>
                <Icon size={22} />
              </div>
              <p className="text-3xl font-bold text-slate-800">{loading ? '—' : c.value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{c.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Upcoming appointments */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock size={20} className="text-teal-600" />
            <h2 className="font-semibold text-slate-800">Upcoming Appointments</h2>
          </div>
          <Link to="/appointments" className="text-sm text-teal-600 font-medium hover:underline">
            View all
          </Link>
        </div>
        <div className="p-5">
          {loading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-8">
              <CalendarDays className="mx-auto text-slate-300 mb-2" size={36} />
              <p className="text-slate-500 text-sm">No appointments yet.</p>
              <Link to="/appointments" className="text-sm text-teal-600 font-medium hover:underline mt-1 inline-block">
                Book one now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-4 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-lg bg-teal-50 text-teal-700 flex flex-col items-center justify-center text-xs font-bold">
                    <span>{new Date(a.appointment_date).toLocaleDateString('en', { month: 'short' })}</span>
                    <span className="text-lg leading-none">{new Date(a.appointment_date).getDate()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">
                      {a.patient?.name} — {a.doctor?.name}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {a.doctor?.specialty} · {a.appointment_time.slice(0, 5)}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    a.status === 'scheduled' ? 'bg-teal-50 text-teal-700' :
                    a.status === 'completed' ? 'bg-slate-100 text-slate-600' :
                    'bg-red-50 text-red-600'
                  }`}>
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/doctors" className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-xl p-6 text-white hover:shadow-lg transition-shadow">
          <TrendingUp size={24} className="mb-3" />
          <h3 className="font-semibold text-lg">Find a Doctor</h3>
          <p className="text-teal-100 text-sm mt-1">Browse our directory of specialists.</p>
        </Link>
        <Link to="/patients" className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white hover:shadow-lg transition-shadow">
          <Users size={24} className="mb-3" />
          <h3 className="font-semibold text-lg">Manage Patients</h3>
          <p className="text-blue-100 text-sm mt-1">Add and track your family members.</p>
        </Link>
        <Link to="/medicines" className="bg-gradient-to-br from-rose-600 to-rose-700 rounded-xl p-6 text-white hover:shadow-lg transition-shadow">
          <Pill size={24} className="mb-3" />
          <h3 className="font-semibold text-lg">Track Medicines</h3>
          <p className="text-rose-100 text-sm mt-1">Keep up with prescriptions and dosages.</p>
        </Link>
      </div>
    </div>
  );
}

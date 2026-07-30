import { HeartPulse, Shield, Stethoscope, CalendarDays, Pill, Users, Award, Heart } from 'lucide-react';

export default function About() {
  const features = [
    { icon: Stethoscope, title: 'Doctor Directory', desc: 'Browse a curated directory of specialists across multiple fields of medicine.' },
    { icon: Users, title: 'Patient Management', desc: 'Keep track of all your family members with detailed patient profiles.' },
    { icon: CalendarDays, title: 'Appointment Booking', desc: 'Schedule, reschedule, and manage appointments with ease.' },
    { icon: Pill, title: 'Medicine Tracking', desc: 'Never miss a dose — track prescriptions, dosages, and schedules.' },
  ];

  const values = [
    { icon: Shield, title: 'Security First', desc: 'Your health data is protected with industry-standard security and row-level access control.' },
    { icon: Heart, title: 'Patient-Centered', desc: 'Every feature is designed around making healthcare simpler for you and your loved ones.' },
    { icon: Award, title: 'Quality Care', desc: 'We partner with board-certified professionals to ensure the highest standard of care.' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">About MediCare</h1>
        <p className="text-slate-500 mt-1">Compassionate healthcare management for everyone.</p>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-2xl p-8 lg:p-12 text-white mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <HeartPulse size={26} />
          </div>
          <span className="text-2xl font-bold tracking-tight">MediCare</span>
        </div>
        <h2 className="text-3xl lg:text-4xl font-bold leading-tight max-w-2xl">
          Bringing healthcare management to your fingertips.
        </h2>
        <p className="text-teal-100 text-lg mt-4 max-w-2xl leading-relaxed">
          MediCare is a comprehensive healthcare platform that lets you manage doctors,
          patients, appointments, and medicines — all in one secure, easy-to-use application.
        </p>
      </div>

      {/* Features */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-800 mb-5">What We Offer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white rounded-xl border border-slate-200 p-5 flex gap-4">
                <div className="w-12 h-12 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{f.title}</h3>
                  <p className="text-sm text-slate-500 mt-1">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Values */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-800 mb-5">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="bg-white rounded-xl border border-slate-200 p-6 text-center">
                <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
                  <Icon size={28} />
                </div>
                <h3 className="font-semibold text-slate-800">{v.title}</h3>
                <p className="text-sm text-slate-500 mt-2">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { value: '8+', label: 'Specialist Doctors' },
          { value: '24/7', label: 'Support Available' },
          { value: '100%', label: 'Secure & Private' },
          { value: '5K+', label: 'Happy Patients' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-5 text-center">
            <p className="text-3xl font-bold text-teal-600">{s.value}</p>
            <p className="text-sm text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

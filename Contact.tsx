import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, MessageSquare } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Contact Us</h1>
        <p className="text-slate-500 mt-1">We're here to help. Reach out anytime.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact info */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="w-11 h-11 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <Phone size={22} />
            </div>
            <h3 className="font-semibold text-slate-800">Phone</h3>
            <p className="text-sm text-slate-500 mt-1">+1 (555) 123-4567</p>
            <p className="text-sm text-slate-400">Mon–Fri, 8am–6pm</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Mail size={22} />
            </div>
            <h3 className="font-semibold text-slate-800">Email</h3>
            <p className="text-sm text-slate-500 mt-1">support@medicare.com</p>
            <p className="text-sm text-slate-400">We reply within 24 hours</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <MapPin size={22} />
            </div>
            <h3 className="font-semibold text-slate-800">Address</h3>
            <p className="text-sm text-slate-500 mt-1">123 Health Street</p>
            <p className="text-sm text-slate-400">Medical District, City 12345</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="w-11 h-11 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <Clock size={22} />
            </div>
            <h3 className="font-semibold text-slate-800">Emergency</h3>
            <p className="text-sm text-slate-500 mt-1">24/7 Hotline</p>
            <p className="text-sm text-slate-400">+1 (555) 911-0000</p>
          </div>
        </div>

        {/* Contact form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-5">
              <MessageSquare size={20} className="text-teal-600" />
              <h2 className="font-semibold text-slate-800 text-lg">Send us a message</h2>
            </div>
            {sent && (
              <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                Your message has been sent. We'll get back to you soon.
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none" />
              </div>
              <button type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-colors">
                <Send size={18} /> Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

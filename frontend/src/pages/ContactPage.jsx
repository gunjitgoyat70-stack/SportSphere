import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Message received! Our sports gear specialists will reply within 24 hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">Athlete Support</span>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#101827] mt-1">Contact Us</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2">
          Need sizing advice, bulk academy quotes, or order assistance? Reach out to our team.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {[
            { icon: MapPin, title: 'Headquarters', line1: '100 Feet Road, Indiranagar', line2: 'Bengaluru, Karnataka 560038' },
            { icon: Phone, title: 'Phone Support', line1: '+91 80 4123 9800', line2: 'Mon–Sat, 9:00 AM – 7:00 PM IST' },
            { icon: Mail, title: 'Email', line1: 'support@sportssphere.in', line2: 'academies@sportssphere.in' },
            { icon: Clock, title: 'Dispatch SLA', line1: 'Same-day dispatch before 3 PM', line2: 'Pan-India tracked courier' },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-card flex gap-4 items-start">
              <div className="h-11 w-11 rounded-xl bg-[#FFF0E9] text-[#FF6B2C] flex items-center justify-center shrink-0">
                <card.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101827]">{card.title}</h3>
                <p className="text-sm text-slate-600">{card.line1}</p>
                <p className="text-xs text-slate-400 mt-0.5">{card.line2}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 rounded-3xl bg-white p-7 sm:p-9 border border-slate-200/80 shadow-card space-y-4">
          <h2 className="font-display text-2xl font-extrabold uppercase text-[#101827] mb-2">Send Us A Message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-3 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-3 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Subject (e.g., Cricket bat weight query)"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-3 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <textarea
            rows={5}
            required
            placeholder="How can we help you?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-3 text-sm focus:bg-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#E85A1B] shadow-orangeGlow"
          >
            <Send className="h-4 w-4" />
            <span>Send Message</span>
          </button>
        </form>
      </div>
    </div>
  );
}

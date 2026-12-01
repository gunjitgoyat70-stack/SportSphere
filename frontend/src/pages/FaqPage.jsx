import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'How does the SportSphere AI Shopping Assistant work?',
    a: 'Our backend AI Assistant parses your sport, skill requirements, and Indian Rupee budget (e.g., "Suggest cricket bats under ₹2000") and queries our live MongoDB catalog. When an LLM API key is configured on the server, it enhances natural conversation; otherwise, our built-in rule-based gear matcher delivers instant database-backed picks.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'You can place orders using Cash on Delivery (COD) or our Simulated Online Payment option for assessment/demo testing. No real credit card or live payment gateway charges are made.',
  },
  {
    q: 'How long does delivery take and what is the shipping fee?',
    a: 'Orders above ₹1,999 qualify for FREE Express Delivery across India. Orders below ₹1,999 carry a flat ₹149 shipping charge and typically arrive within 2–5 business days.',
  },
  {
    q: 'Can I cancel my order after placing it?',
    a: 'Yes! Orders in "Pending" or "Confirmed" status can be cancelled directly from the My Orders page, and inventory stock is automatically restored.',
  },
  {
    q: 'Does my shopping cart stay saved?',
    a: 'Yes. Logged-in customers have their cart persisted in MongoDB across sessions and devices, and any guest cart items are automatically merged when you sign in.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">
          <HelpCircle className="h-4 w-4" />
          <span>Knowledge Base</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#101827] mt-1">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-bold text-[#101827] hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm sm:text-base">{item.q}</span>
                <ChevronDown className={`h-5 w-5 text-[#FF6B2C] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Award, Bot, ShieldCheck, Target, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-[#F5F6F8]">
      <section className="bg-[#101827] text-white py-16 sm:py-20 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B2C]">About SportSphere</span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase">
            Built For Athletes. <span className="text-[#FF6B2C]">Powered By AI.</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            SportSphere combines tournament-grade sports equipment with intelligent commerce technology—helping players across India discover the exact gear for their sport, skill level, and budget.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Target,
            title: 'Our Mission',
            desc: 'Eliminate guesswork when buying sports equipment by pairing curated pro brands with AI-driven budget & performance matching.',
          },
          {
            icon: Bot,
            title: 'AI For Commerce',
            desc: 'Our backend AI Shopping Assistant searches live inventory, understands Indian Rupee budget constraints, and recommends tailored equipment.',
          },
          {
            icon: ShieldCheck,
            title: 'Verified Quality',
            desc: 'Every bat, ball, shoe, and training kit is sourced from trusted athletic manufacturers with strict stock & quality tracking.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl bg-white p-7 border border-slate-200/80 shadow-card space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-[#FFF0E9] text-[#FF6B2C] flex items-center justify-center">
              <item.icon className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-[#101827]">{item.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-white p-8 sm:p-12 border border-slate-200/80 shadow-card flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-4 text-[#FF6B2C]">
              <Award className="h-6 w-6" />
              <Users className="h-6 w-6" />
            </div>
            <h2 className="font-display text-3xl font-extrabold uppercase text-[#101827]">
              Ready To Upgrade Your Kit?
            </h2>
            <p className="text-sm text-slate-600">
              Explore 8 major sports categories from Cricket and Football to Badminton, Basketball, and Fitness.
            </p>
          </div>
          <Link
            to="/shop"
            className="rounded-xl bg-[#FF6B2C] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#E85A1B] shadow-orangeGlow shrink-0"
          >
            Browse All Equipment
          </Link>
        </div>
      </section>
    </div>
  );
}

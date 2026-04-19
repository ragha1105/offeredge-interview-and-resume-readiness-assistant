import { Link } from 'react-router-dom'
import { ArrowRight, Target, FileSearch, Mic2, ChevronDown, BarChart3 } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen">
      <section className="relative bg-navy-900 overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, #4ecdc4 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-sage-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-ember-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative max-w-5xl mx-auto px-6 pt-24 pb-32 text-center">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-xs text-cream/60 font-body tracking-widest uppercase mb-8">
            <Target size={12} className="text-sage-400" />
            Role-specific interview prep
          </div>

          <h1 className="font-display text-5xl md:text-7xl text-cream leading-[1.05] mb-6">
            Win the job you want<br />
            <span className="text-sage-400">not generic career tips</span>
          </h1>

          <p className="text-cream/50 font-body text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            OfferEdge reads your real job description, compares it to your resume signals, and builds resume notes,
            skill-gap focus, STAR coaching, structured mocks, and a dashboard to track readiness over time.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/prepare"
              className="btn-primary bg-sage-400 text-navy-900 hover:bg-sage-500 text-base px-8 py-4"
            >
              Prep a specific role <ArrowRight size={18} />
            </Link>
            <a
              href="#how-it-works"
              className="btn-outline border-white/20 text-cream/70 hover:bg-white/5 hover:text-cream hover:border-white/40 text-base px-8 py-4"
            >
              How it works <ChevronDown size={18} />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-8 mt-16 text-center">
            {[
              { val: 'JD-first', label: 'Skill gap map' },
              { val: 'STAR + mocks', label: 'Structured practice' },
              { val: 'Dashboard', label: 'Progress tracking' },
            ].map(s => (
              <div key={s.label}>
                <div className="font-display text-3xl text-sage-400 font-semibold">{s.val}</div>
                <div className="text-cream/40 font-body text-xs tracking-widest uppercase mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream py-20">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-6">
          {[
            {
              icon: FileSearch,
              title: 'Resume vs JD',
              desc: 'Role-specific bullets on what to foreground, what to prove, and which JD phrases you still need evidence for.',
              color: 'text-ember-500',
              bg: 'bg-ember-500/10',
            },
            {
              icon: Mic2,
              title: 'Structured mocks',
              desc: 'Timed phases (warm-up, depth, behavioral, close) with prompts grounded in the posting you pasted.',
              color: 'text-sage-400',
              bg: 'bg-sage-400/10',
            },
            {
              icon: BarChart3,
              title: 'Readiness tracking',
              desc: 'Signed-in users see readiness bands and score trends across prep runs — not one-off generic advice.',
              color: 'text-navy-600',
              bg: 'bg-navy-600/10',
            },
          ].map(f => (
            <div key={f.title} className="card p-6">
              <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon size={20} className={f.color} />
              </div>
              <h3 className="font-display text-xl text-navy-900 mb-2">{f.title}</h3>
              <p className="text-navy-600/70 font-body text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-parchment py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl text-navy-900 mb-3">How it works</h2>
            <p className="text-navy-600/60 font-body">From a real posting to a focused practice plan</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-px bg-parchment border-t border-dashed border-navy-800/20" />

            {[
              { n: '01', title: 'Paste the JD', desc: 'Target title, company (optional), posting, resume excerpt, skills.' },
              { n: '02', title: 'Analyze fit', desc: 'Token-level overlap surfaces matched strengths and missing JD signals.' },
              { n: '03', title: 'Practice pack', desc: 'Resume notes, STAR coach, checklist, and phased mock questions.' },
              { n: '04', title: 'Track progress', desc: 'Dashboard shows readiness bands and scores across runs.' },
            ].map(step => (
              <div key={step.n} className="relative text-center">
                <div className="w-16 h-16 rounded-2xl bg-navy-900 text-cream font-display text-lg font-semibold flex items-center justify-center mx-auto mb-4 relative z-10">
                  {step.n}
                </div>
                <h4 className="font-body font-semibold text-navy-900 mb-1 text-sm">{step.title}</h4>
                <p className="font-body text-xs text-navy-600/60 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-900 py-16 text-center">
        <div className="max-w-xl mx-auto px-6">
          <h2 className="font-display text-3xl text-cream mb-4">Ready to prep with focus?</h2>
          <p className="text-cream/40 font-body text-sm mb-8">Bring a real job description — OfferEdge does the rest.</p>
          <Link to="/prepare" className="btn-primary bg-sage-400 text-navy-900 hover:bg-sage-500 text-base px-8 py-4">
            Start a prep run <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="bg-navy-900 border-t border-white/5 py-6 text-center">
        <p className="text-cream/30 font-body text-xs">
          © 2026 OfferEdge · Practice and coaching aid only. Hiring decisions remain with employers and human reviewers.
        </p>
      </footer>
    </div>
  )
}

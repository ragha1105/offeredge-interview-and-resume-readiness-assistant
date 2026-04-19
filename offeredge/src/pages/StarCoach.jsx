import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Wand2 } from 'lucide-react'
import { enhanceStarAnswer } from '../data/prepEngine'

export default function StarCoach() {
  const [draft, setDraft] = useState('')
  const [out, setOut] = useState(null)

  const run = () => {
    setOut(enhanceStarAnswer(draft))
  }

  return (
    <div className="min-h-screen bg-parchment pb-16">
      <div className="bg-navy-900 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <p className="text-cream/40 font-body text-xs tracking-widest uppercase mb-2">Behavioral</p>
          <h1 className="font-display text-3xl text-cream mb-2 flex items-center gap-2">
            <Sparkles className="text-sage-400" size={28} />
            STAR answer enhancer
          </h1>
          <p className="text-cream/50 font-body text-sm">
            Paste a rough story. OfferEdge splits it into STAR sections so you can tighten each part — best after a{' '}
            <Link to="/prepare" className="text-sage-400 underline">
              JD prep run
            </Link>
            .
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
        <div className="card p-5">
          <label className="label">Your draft answer</label>
          <textarea
            rows={8}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder="Free-write a behavioral story. Don’t worry about structure yet…"
            className="input-field resize-none font-body"
          />
          <button type="button" onClick={run} className="btn-primary mt-4 gap-2 bg-sage-400 text-navy-900 hover:bg-sage-500">
            <Wand2 size={16} /> Structure with STAR
          </button>
        </div>

        {out && (
          <div className="grid sm:grid-cols-2 gap-4">
            {['situation', 'task', 'action', 'result'].map(key => (
              <div key={key} className="card p-4 border-l-4 border-sage-400">
                <p className="text-xs uppercase tracking-widest text-navy-600/50 font-body mb-2">{key}</p>
                <p className="text-sm text-navy-800 font-body leading-relaxed">{out[key]}</p>
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-xs text-navy-600/40 font-body">
          This is a lightweight heuristic. Pair it with the role-specific STAR coach on your prep results page.
        </p>
      </div>
    </div>
  )
}

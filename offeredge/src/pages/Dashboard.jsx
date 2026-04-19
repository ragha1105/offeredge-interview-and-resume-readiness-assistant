import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { MOCK_PREP_SESSIONS } from '../data/prepEngine'
import { apiDashboardStats, apiGetSessions } from '../api/client'
import { Target, TrendingUp, List, Loader2, AlertCircle } from 'lucide-react'

const READINESS_COLORS = {
  STRONG: '#059669',
  READY: '#4ecdc4',
  NEEDS_FOCUS: '#f59e0b',
  GAP_HEAVY: '#ef4444',
}
const READINESS_LABELS = {
  STRONG: 'Strong fit',
  READY: 'Ready',
  NEEDS_FOCUS: 'Needs focus',
  GAP_HEAVY: 'Gap heavy',
}

function badgeClass(cat) {
  return (
    {
      STRONG: 'bg-emerald-100 text-emerald-800',
      READY: 'bg-teal-100 text-teal-800',
      NEEDS_FOCUS: 'bg-amber-100 text-amber-800',
      GAP_HEAVY: 'bg-red-100 text-red-800',
    }[cat] || 'bg-parchment text-navy-700'
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const usingRealApi = !!import.meta.env.VITE_API_URL

  useEffect(() => {
    if (user) loadData()
  }, [user])

  const buildMockStats = () => {
    const s = MOCK_PREP_SESSIONS
    const dist = {}
    s.forEach(x => {
      dist[x.category] = (dist[x.category] || 0) + 1
    })
    setStats({
      total_sessions: s.length,
      latest_category: s[s.length - 1]?.category,
      avg_severity: +(s.reduce((a, x) => a + x.score, 0) / s.length).toFixed(1),
      high_priority_count: s.filter(x => ['NEEDS_FOCUS', 'GAP_HEAVY'].includes(x.category)).length,
      urgency_distribution: dist,
      severity_over_time: s.map(x => ({ date: x.date.slice(5), score: x.score })),
    })
    setSessions(
      s.map(x => ({
        id: x.id,
        category: x.category,
        risk_score: x.score,
        severity: x.score,
        duration: 'mid',
        symptom_summary: x.summary,
        timestamp: x.date,
      }))
    )
  }

  const loadData = async () => {
    setLoading(true)
    try {
      if (usingRealApi) {
        const [statsData, sessionsData] = await Promise.all([apiDashboardStats(), apiGetSessions()])
        setStats(statsData)
        setSessions(sessionsData)
      } else {
        await new Promise(r => setTimeout(r, 400))
        buildMockStats()
      }
    } catch {
      buildMockStats()
    } finally {
      setLoading(false)
    }
  }

  if (!user)
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center text-center px-4">
        <div>
          <p className="font-display text-2xl text-navy-900 mb-3">Sign in to track prep runs</p>
          <Link to="/login" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    )

  if (loading)
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-navy-900/30" />
      </div>
    )

  const pieData = Object.entries(stats?.urgency_distribution || {}).map(([cat, value]) => ({
    name: READINESS_LABELS[cat] || cat,
    value,
    color: READINESS_COLORS[cat] || '#888',
  }))
  const lineData = (stats?.severity_over_time || []).map((d, i) => ({
    label: `#${i + 1}`,
    score: d.score,
    date: d.date,
  }))
  const statCards = [
    { label: 'Prep runs', value: stats?.total_sessions ?? 0, icon: List, color: 'text-navy-600' },
    {
      label: 'Latest readiness band',
      value: READINESS_LABELS[stats?.latest_category] || '—',
      icon: Target,
      color: 'text-sage-500',
    },
    {
      label: 'Avg readiness score',
      value: stats?.avg_severity != null ? `${stats.avg_severity}/100` : '—',
      icon: TrendingUp,
      color: 'text-navy-500',
    },
    {
      label: 'Runs needing deep work',
      value: stats?.high_priority_count ?? 0,
      icon: AlertCircle,
      color: 'text-ember-500',
    },
  ]

  return (
    <div className="min-h-screen bg-parchment pb-16">
      <div className="bg-navy-900 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-cream/40 font-body text-sm tracking-widest uppercase mb-1">Performance</p>
            <h1 className="font-display text-3xl text-cream">Hello, {user.name.split(' ')[0]}</h1>
            <p className="text-cream/50 font-body text-sm mt-1">Readiness trends across your target roles</p>
          </div>
          <button type="button" onClick={() => navigate('/prepare')} className="btn-primary bg-sage-400 text-navy-900 shrink-0">
            New prep run
          </button>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 pt-8 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map(s => (
            <div key={s.label} className="card p-4">
              <div className={`${s.color} mb-2`}>
                <s.icon size={20} />
              </div>
              <div className="font-display text-2xl text-navy-900 font-semibold">{s.value}</div>
              <div className="text-navy-600/50 font-body text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-5">
            <h2 className="font-display text-lg text-navy-900 mb-4">Readiness mix</h2>
            {pieData.length === 0 ? (
              <p className="text-navy-600/30 font-body text-sm text-center py-12">No data yet</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v, n) => [v, n]}
                      contentStyle={{
                        fontFamily: 'DM Sans',
                        fontSize: 12,
                        borderRadius: 12,
                        border: '1px solid #ede8df',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {pieData.map(p => (
                    <div key={p.name} className="flex items-center gap-1.5 text-xs font-body text-navy-600">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
                      {p.name} ({p.value})
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="card p-5">
            <h2 className="font-display text-lg text-navy-900 mb-4">Score trajectory</h2>
            {lineData.length === 0 ? (
              <p className="text-navy-600/30 font-body text-sm text-center py-12">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ede8df" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fontFamily: 'DM Sans', fill: '#94939a' }} />
                  <YAxis tick={{ fontSize: 10, fontFamily: 'DM Sans', fill: '#94939a' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      fontFamily: 'DM Sans',
                      fontSize: 12,
                      borderRadius: 12,
                      border: '1px solid #ede8df',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#0f1729"
                    strokeWidth={2}
                    dot={{ fill: '#4ecdc4', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-lg text-navy-900 mb-4">Recent prep runs</h2>
          {sessions.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-navy-600/30 font-body text-sm">No runs yet.</p>
              <Link to="/prepare" className="btn-primary mt-4 inline-flex">
                Prep a specific role
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-body">
                <thead>
                  <tr className="text-left text-xs text-navy-600/40 uppercase tracking-widest border-b border-parchment">
                    <th className="pb-3 pr-4 font-medium">Date</th>
                    <th className="pb-3 pr-4 font-medium">Target</th>
                    <th className="pb-3 pr-4 font-medium">Band</th>
                    <th className="pb-3 font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-parchment">
                  {[...sessions].reverse().map(s => (
                    <tr key={s.id} className="hover:bg-parchment/50 transition-colors">
                      <td className="py-3 pr-4 text-navy-600/60 text-xs whitespace-nowrap">
                        {String(s.timestamp).slice(0, 10)}
                      </td>
                      <td className="py-3 pr-4 text-navy-700 max-w-[220px] truncate">
                        {s.symptom_summary || <span className="text-navy-600/30 italic">Private</span>}
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass(s.category)}`}>
                          {READINESS_LABELS[s.category] || s.category}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="font-mono text-navy-900 font-medium">{s.risk_score}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

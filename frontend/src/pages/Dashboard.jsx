import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import {
  Brain, BookOpen, BarChart3, TrendingUp,
  Flame, Plus, ArrowRight, Sun, Moon, Sunset
} from 'lucide-react'

const MOOD_EMOJIS = { 1:'😞', 2:'😔', 3:'😕', 4:'😐', 5:'🙂', 6:'😊', 7:'😄', 8:'😁', 9:'🤩', 10:'🥳' }
const MOOD_LABELS = {
  1:'Terrible', 2:'Very Bad', 3:'Bad', 4:'Meh', 5:'Okay',
  6:'Good', 7:'Great', 8:'Awesome', 9:'Amazing', 10:'Euphoric'
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good morning', Icon: Sun, color: 'text-amber-400' }
  if (h < 17) return { text: 'Good afternoon', Icon: Sunset, color: 'text-orange-400' }
  return { text: 'Good evening', Icon: Moon, color: 'text-purple-400' }
}

export default function Dashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [recentMoods, setRecentMoods] = useState([])
  const [loading, setLoading] = useState(true)
  const { text: greeting, Icon: GreetIcon, color: greetColor } = getGreeting()

  useEffect(() => {
    Promise.all([api.get('/analytics/summary'), api.get('/moods?limit=5')])
      .then(([summaryRes, moodsRes]) => {
        setSummary(summaryRes.data)
        setRecentMoods(moodsRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const firstName = user?.name?.split(' ')[0]

  const statCards = summary ? [
    { label: 'Avg Mood', value: summary.avg_mood || '—', sub: 'last 30 days', color: 'from-purple-500/20 to-pink-500/20', border: 'border-purple-500/20' },
    { label: 'Day Streak 🔥', value: summary.streak || 0, sub: 'days in a row', color: 'from-amber-500/20 to-orange-500/20', border: 'border-amber-500/20' },
    { label: 'Entries', value: summary.total_entries || 0, sub: 'mood logs', color: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/20' },
    { label: 'Journals', value: summary.total_journals || 0, sub: 'written', color: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/20' },
  ] : []

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className={`flex items-center gap-2 text-sm font-medium ${greetColor} mb-2`}>
          <GreetIcon size={15} />
          <span>{greeting}</span>
        </div>
        <h1 className="font-display font-bold text-3xl lg:text-4xl text-white">
          How are you, <span className="text-purple-300">{firstName}</span>? 🌱
        </h1>
        <p className="text-white/40 mt-1 text-sm">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Quick log CTA */}
      <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-purple-500/15 via-pink-500/10 to-purple-500/5 border border-purple-500/20 flex flex-col sm:flex-row items-start sm:items-center gap-4 animate-slide-up">
        <div className="flex-1">
          <p className="font-display font-semibold text-white text-lg">Log today's mood</p>
          <p className="text-white/50 text-sm mt-0.5">Track how you're feeling right now</p>
        </div>
        <Link
          to="/mood"
          className="btn-primary px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 flex-shrink-0"
        >
          <Plus size={15} />
          <span>Log Mood</span>
        </Link>
      </div>

      {/* Stats grid */}
      {!loading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {statCards.map((card, i) => (
            <div
              key={card.label}
              className={`rounded-2xl p-4 bg-gradient-to-br ${card.color} border ${card.border} card-hover`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <p className="text-3xl font-display font-bold text-white">{card.value}</p>
              <p className="text-sm font-medium text-white/70 mt-1">{card.label}</p>
              <p className="text-xs text-white/30 mt-0.5">{card.sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent moods */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-white">Recent Moods</h2>
            <Link to="/mood" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />)}
            </div>
          ) : recentMoods.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🌱</p>
              <p className="text-white/40 text-sm">No mood logs yet</p>
              <Link to="/mood" className="text-xs text-purple-400 mt-2 inline-block">Log your first mood →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentMoods.map(mood => (
                <div key={mood.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/6 transition-colors">
                  <span className="text-2xl">{MOOD_EMOJIS[mood.mood_score]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{mood.mood_label}</p>
                    <p className="text-xs text-white/30 truncate">{mood.note || 'No note'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-purple-300">{mood.mood_score}/10</p>
                    <p className="text-xs text-white/30">{new Date(mood.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="space-y-3">
          {[
            { to: '/mood', icon: Brain, label: 'Mood Tracker', desc: 'Log & track your daily feelings', color: 'from-purple-500/20', border: 'border-purple-500/20' },
            { to: '/journal', icon: BookOpen, label: 'Journal', desc: 'Write your thoughts freely', color: 'from-blue-500/20', border: 'border-blue-500/20' },
            { to: '/analytics', icon: BarChart3, label: 'Analytics', desc: 'See your wellness patterns', color: 'from-green-500/20', border: 'border-green-500/20' },
          ].map(({ to, icon: Icon, label, desc, color, border }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r ${color} to-transparent border ${border} card-hover`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <Icon size={18} className="text-white/70" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-white text-sm">{label}</p>
                <p className="text-xs text-white/40">{desc}</p>
              </div>
              <ArrowRight size={15} className="text-white/30" />
            </Link>
          ))}

          {/* Wellness tip */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20">
            <p className="text-xs text-amber-400/80 font-medium uppercase tracking-wide mb-1">💡 Daily Tip</p>
            <p className="text-sm text-white/60">Taking 5 minutes to reflect on your emotions daily can significantly improve mental clarity and emotional resilience.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

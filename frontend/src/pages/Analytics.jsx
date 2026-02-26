import { useState, useEffect } from 'react'
import api from '../utils/api'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, Activity, Star, Zap } from 'lucide-react'

const MOOD_COLORS = ['#ef4444','#f97316','#f59e0b','#84cc16','#22c55e','#10b981','#06b6d4','#3b82f6','#8b5cf6','#d946ef']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-3 py-2 rounded-lg text-xs">
        <p className="text-white/60">{label}</p>
        <p className="text-purple-300 font-bold">{payload[0].value ? `${payload[0].value}/10` : 'No data'}</p>
      </div>
    )
  }
  return null
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/summary')
      .then(res => setData(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-white/40 text-sm">Analyzing your wellness...</p>
      </div>
    </div>
  )

  if (!data || data.total_entries === 0) return (
    <div className="p-8 text-center">
      <Activity size={48} className="text-white/10 mx-auto mb-4" />
      <h2 className="font-display font-bold text-2xl text-white mb-2">No data yet</h2>
      <p className="text-white/40 text-sm">Log some moods to see your analytics!</p>
    </div>
  )

  const weeklyWithFill = data.weekly_data.map(d => ({ ...d, score: d.score || 0 }))

  const moodTrend = () => {
    const valid = data.weekly_data.filter(d => d.score)
    if (valid.length < 2) return 'neutral'
    return valid[valid.length - 1].score > valid[0].score ? 'up' : valid[valid.length - 1].score < valid[0].score ? 'down' : 'neutral'
  }
  const trend = moodTrend()

  const getMoodEmoji = (score) => {
    const emojis = ['','😞','😔','😕','😐','🙂','😊','😄','😁','🤩','🥳']
    return emojis[Math.round(score)] || '😐'
  }

  const getMoodInsight = (avg) => {
    if (avg >= 8) return { text: "You're thriving! Keep up those positive habits.", color: 'text-green-400' }
    if (avg >= 6) return { text: "Doing well overall. Small improvements can make a big difference.", color: 'text-blue-400' }
    if (avg >= 4) return { text: "You're in the middle ground. What activities lift your mood?", color: 'text-amber-400' }
    return { text: "Things seem tough. Remember: every day is a new start. 💙", color: 'text-purple-400' }
  }

  const insight = getMoodInsight(data.avg_mood)

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1">Analytics</h1>
        <p className="text-white/40 text-sm">Your wellness patterns at a glance</p>
      </div>

      {/* Insight banner */}
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-purple-500/15 via-pink-500/10 to-transparent border border-purple-500/20">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{getMoodEmoji(data.avg_mood)}</span>
          <div>
            <p className="text-xs text-purple-300/70 font-medium uppercase tracking-wide mb-1">💡 Wellness Insight</p>
            <p className={`text-sm font-medium ${insight.color}`}>{insight.text}</p>
          </div>
        </div>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          {
            icon: Star, label: 'Avg Mood', value: `${data.avg_mood}/10`,
            sub: getMoodEmoji(data.avg_mood), color: 'text-purple-400', bg: 'from-purple-500/15'
          },
          {
            icon: Activity, label: 'Streak', value: `${data.streak}d 🔥`,
            sub: 'days logged', color: 'text-amber-400', bg: 'from-amber-500/15'
          },
          {
            icon: TrendingUp, label: 'Best Mood', value: `${data.best_mood}/10`,
            sub: getMoodEmoji(data.best_mood), color: 'text-green-400', bg: 'from-green-500/15'
          },
          {
            icon: Zap, label: 'Total Entries', value: data.total_entries,
            sub: 'logs', color: 'text-blue-400', bg: 'from-blue-500/15'
          },
        ].map(({ icon: Icon, label, value, sub, color, bg }) => (
          <div key={label} className={`glass rounded-2xl p-4 bg-gradient-to-br ${bg} to-transparent`}>
            <Icon size={16} className={`${color} mb-2`} />
            <p className="font-display font-bold text-2xl text-white">{value}</p>
            <p className="text-xs text-white/50 mt-0.5">{label}</p>
            <p className="text-xs text-white/30">{sub}</p>
          </div>
        ))}
      </div>

      {/* Weekly chart */}
      <div className="glass rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-white">7-Day Mood Trend</h2>
          <div className="flex items-center gap-1.5 text-sm">
            {trend === 'up' && <><TrendingUp size={14} className="text-green-400" /><span className="text-green-400 text-xs">Improving</span></>}
            {trend === 'down' && <><TrendingDown size={14} className="text-red-400" /><span className="text-red-400 text-xs">Declining</span></>}
            {trend === 'neutral' && <><Minus size={14} className="text-white/40" /><span className="text-white/40 text-xs">Stable</span></>}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weeklyWithFill}>
            <defs>
              <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c026d3" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#c026d3" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 10]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} width={25} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="score" stroke="#c026d3" strokeWidth={2} fill="url(#moodGrad)" dot={{ fill: '#c026d3', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top activities */}
      {data.activity_frequency && data.activity_frequency.length > 0 && (
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display font-semibold text-white mb-4">Top Activities</h2>
          <div className="space-y-3">
            {data.activity_frequency.map(([activity, count], i) => {
              const max = data.activity_frequency[0][1]
              const pct = (count / max) * 100
              return (
                <div key={activity} className="flex items-center gap-3">
                  <span className="text-sm text-white/60 w-28 truncate">{activity}</span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: MOOD_COLORS[i * 2] || '#c026d3',
                        transition: 'width 1s ease'
                      }}
                    />
                  </div>
                  <span className="text-xs text-white/40 w-6 text-right">{count}x</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

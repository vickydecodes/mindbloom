import { useState, useEffect } from 'react'
import api from '../utils/api'
import { Trash2, Save, ChevronDown, ChevronUp, Zap, Moon } from 'lucide-react'

const MOODS = [
  { score: 1, emoji: '😞', label: 'Terrible' },
  { score: 2, emoji: '😔', label: 'Very Bad' },
  { score: 3, emoji: '😕', label: 'Bad' },
  { score: 4, emoji: '😐', label: 'Meh' },
  { score: 5, emoji: '🙂', label: 'Okay' },
  { score: 6, emoji: '😊', label: 'Good' },
  { score: 7, emoji: '😄', label: 'Great' },
  { score: 8, emoji: '😁', label: 'Awesome' },
  { score: 9, emoji: '🤩', label: 'Amazing' },
  { score: 10, emoji: '🥳', label: 'Euphoric' },
]

const ACTIVITIES = [
  '🏃 Exercise', '📚 Reading', '🧘 Meditation', '🎵 Music',
  '👥 Socializing', '🌿 Nature', '🍎 Healthy Eating', '🎮 Gaming',
  '✨ Self-care', '💼 Work', '🎨 Creative', '🛌 Rest',
]

const MOOD_COLORS = {
  1: '#ef4444', 2: '#f97316', 3: '#f59e0b', 4: '#84cc16',
  5: '#22c55e', 6: '#10b981', 7: '#06b6d4', 8: '#3b82f6',
  9: '#8b5cf6', 10: '#d946ef'
}

export default function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState(null)
  const [note, setNote] = useState('')
  const [activities, setActivities] = useState([])
  const [energy, setEnergy] = useState(5)
  const [sleep, setSleep] = useState(7)
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showHistory, setShowHistory] = useState(true)

  useEffect(() => { fetchEntries() }, [])

  const fetchEntries = async () => {
    const res = await api.get('/moods?limit=20')
    setEntries(res.data)
  }

  const toggleActivity = (a) => {
    setActivities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedMood) return
    setLoading(true)
    try {
      await api.post('/moods', {
        mood_score: selectedMood.score,
        mood_label: selectedMood.label,
        note,
        activities,
        energy_level: energy,
        sleep_hours: sleep,
      })
      setSuccess(true)
      setSelectedMood(null)
      setNote('')
      setActivities([])
      setEnergy(5)
      setSleep(7)
      fetchEntries()
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    await api.delete(`/moods/${id}`)
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1">Mood Tracker</h1>
        <p className="text-white/40 text-sm">How are you feeling right now?</p>
      </div>

      {success && (
        <div className="mb-4 p-4 rounded-xl bg-green-500/15 border border-green-500/25 text-green-300 flex items-center gap-2 animate-slide-up">
          <span>🌸</span> Mood logged! Keep blooming.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mood picker */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display font-semibold text-white mb-4">Select Your Mood</h2>
          <div className="grid grid-cols-5 gap-2">
            {MOODS.map(mood => (
              <button
                key={mood.score}
                type="button"
                onClick={() => setSelectedMood(mood)}
                className={`mood-btn flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all ${
                  selectedMood?.score === mood.score
                    ? 'bg-white/10 border-purple-400/50 scale-110'
                    : 'border-white/5 hover:bg-white/5 hover:border-white/15'
                }`}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-xs text-white/50">{mood.score}</span>
              </button>
            ))}
          </div>
          {selectedMood && (
            <div className="mt-4 text-center animate-fade-in">
              <span className="text-3xl">{selectedMood.emoji}</span>
              <p className="font-display font-semibold text-lg mt-1" style={{ color: MOOD_COLORS[selectedMood.score] }}>
                {selectedMood.label}
              </p>
            </div>
          )}
        </div>

        {/* Energy & Sleep */}
        <div className="glass rounded-2xl p-5 grid sm:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Zap size={15} className="text-amber-400" />
              <label className="text-sm font-medium text-white/70">Energy Level: <span className="text-white font-bold">{energy}/10</span></label>
            </div>
            <input
              type="range" min="1" max="10" value={energy}
              onChange={e => setEnergy(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #f59e0b ${energy * 10}%, rgba(255,255,255,0.1) 0)`
              }}
            />
            <div className="flex justify-between text-xs text-white/30 mt-1">
              <span>Drained</span><span>Energized</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Moon size={15} className="text-blue-400" />
              <label className="text-sm font-medium text-white/70">Sleep: <span className="text-white font-bold">{sleep}h</span></label>
            </div>
            <input
              type="range" min="0" max="12" step="0.5" value={sleep}
              onChange={e => setSleep(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #3b82f6 ${(sleep / 12) * 100}%, rgba(255,255,255,0.1) 0)`
              }}
            />
            <div className="flex justify-between text-xs text-white/30 mt-1">
              <span>0h</span><span>12h</span>
            </div>
          </div>
        </div>

        {/* Activities */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display font-semibold text-white mb-3">Activities Today</h2>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map(a => (
              <button
                key={a}
                type="button"
                onClick={() => toggleActivity(a)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  activities.includes(a)
                    ? 'bg-purple-500/25 border-purple-400/50 text-purple-200'
                    : 'border-white/10 text-white/50 hover:border-white/25 hover:text-white/70'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* Note */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display font-semibold text-white mb-3">Add a Note</h2>
          <textarea
            placeholder="What's on your mind? (optional)"
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={3}
            className="input-dark w-full px-4 py-3 rounded-xl text-sm resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={!selectedMood || loading}
          className="btn-primary w-full py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <><Save size={15} /><span>Save Mood Entry</span></>
          )}
        </button>
      </form>

      {/* History */}
      <div className="mt-8">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-4 font-display font-semibold"
        >
          Mood History
          {showHistory ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showHistory && (
          <div className="space-y-2 animate-fade-in">
            {entries.length === 0 ? (
              <p className="text-center text-white/30 py-8 text-sm">No entries yet. Start tracking!</p>
            ) : (
              entries.map(entry => (
                <div key={entry.id} className="glass rounded-xl p-4 flex items-center gap-3 group">
                  <span className="text-2xl">{MOODS.find(m => m.score === entry.mood_score)?.emoji || '😐'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{entry.mood_label}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{
                        background: MOOD_COLORS[entry.mood_score] + '30',
                        color: MOOD_COLORS[entry.mood_score]
                      }}>{entry.mood_score}/10</span>
                    </div>
                    {entry.note && <p className="text-xs text-white/40 truncate mt-0.5">{entry.note}</p>}
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-white/25">⚡ {entry.energy_level}/10</span>
                      <span className="text-xs text-white/25">🌙 {entry.sleep_hours}h</span>
                      {entry.activities && <span className="text-xs text-white/25 truncate">{entry.activities.split(',').slice(0,2).join(', ')}</span>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-white/30">{new Date(entry.created_at).toLocaleDateString()}</p>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="mt-1 text-red-400/0 group-hover:text-red-400/60 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

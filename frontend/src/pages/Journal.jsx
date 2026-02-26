import { useState, useEffect } from 'react'
import api from '../utils/api'
import { Plus, Trash2, BookOpen, X, Save } from 'lucide-react'

const MOOD_TAGS = [
  { value: 'happy', emoji: '😊', label: 'Happy', color: 'bg-green-500/20 text-green-300 border-green-500/30' },
  { value: 'sad', emoji: '😔', label: 'Sad', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { value: 'anxious', emoji: '😰', label: 'Anxious', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  { value: 'angry', emoji: '😤', label: 'Angry', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
  { value: 'grateful', emoji: '🙏', label: 'Grateful', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { value: 'excited', emoji: '🎉', label: 'Excited', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  { value: 'calm', emoji: '🧘', label: 'Calm', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
  { value: 'neutral', emoji: '😐', label: 'Neutral', color: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
]

const PROMPTS = [
  "What made you smile today?",
  "What challenge did you face, and how did you handle it?",
  "What are you grateful for right now?",
  "Describe a moment that brought you peace today.",
  "What's something you're looking forward to?",
  "How did you take care of yourself today?",
  "What emotion dominated your day, and why?",
]

export default function Journal() {
  const [entries, setEntries] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [form, setForm] = useState({ title: '', content: '', mood_tag: 'neutral' })
  const [loading, setLoading] = useState(false)
  const [prompt] = useState(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])

  useEffect(() => { fetchEntries() }, [])

  const fetchEntries = async () => {
    const res = await api.get('/journals')
    setEntries(res.data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return
    setLoading(true)
    try {
      await api.post('/journals', form)
      setForm({ title: '', content: '', mood_tag: 'neutral' })
      setShowForm(false)
      fetchEntries()
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    await api.delete(`/journals/${id}`)
    setEntries(prev => prev.filter(j => j.id !== id))
    if (selectedEntry?.id === id) setSelectedEntry(null)
  }

  const getTag = (val) => MOOD_TAGS.find(t => t.value === val) || MOOD_TAGS[7]

  const wordCount = form.content.split(/\s+/).filter(Boolean).length

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-1">Journal</h1>
          <p className="text-white/40 text-sm">Your private space to reflect</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setSelectedEntry(null) }}
          className="btn-primary px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
        >
          <Plus size={15} />
          <span>New Entry</span>
        </button>
      </div>

      {/* Write form */}
      {showForm && (
        <div className="glass-strong rounded-2xl p-6 mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-white">New Entry</h2>
            <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white/60">
              <X size={18} />
            </button>
          </div>

          {/* Prompt */}
          <div className="mb-4 px-4 py-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <p className="text-xs text-purple-300/70 font-medium mb-1">💭 Writing Prompt</p>
            <p className="text-sm text-white/60">{prompt}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Give this entry a title..."
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="input-dark w-full px-4 py-3 rounded-xl text-sm font-medium"
              required
            />

            {/* Mood tag */}
            <div>
              <p className="text-xs text-white/50 mb-2">How were you feeling?</p>
              <div className="flex flex-wrap gap-2">
                {MOOD_TAGS.map(tag => (
                  <button
                    key={tag.value}
                    type="button"
                    onClick={() => setForm({ ...form, mood_tag: tag.value })}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                      form.mood_tag === tag.value ? tag.color : 'border-white/10 text-white/40 hover:text-white/60'
                    }`}
                  >
                    {tag.emoji} {tag.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <textarea
                placeholder="Write freely... this is your space 🌿"
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                rows={8}
                className="input-dark w-full px-4 py-3 rounded-xl text-sm resize-none"
                required
              />
              <div className="absolute bottom-3 right-3 text-xs text-white/20">{wordCount} words</div>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:bg-white/5 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="btn-primary flex-1 py-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-40">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={14} /> Save Entry</>}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Entry list */}
        <div className={`${selectedEntry ? 'lg:col-span-2' : 'lg:col-span-5'}`}>
          {entries.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen size={40} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/30 text-sm">No journal entries yet</p>
              <button onClick={() => setShowForm(true)} className="text-purple-400 text-sm mt-2 hover:text-purple-300">
                Write your first entry →
              </button>
            </div>
          ) : (
            <div className={`${selectedEntry ? 'space-y-2' : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-3'}`}>
              {entries.map(entry => {
                const tag = getTag(entry.mood_tag)
                const isSelected = selectedEntry?.id === entry.id
                return (
                  <div
                    key={entry.id}
                    onClick={() => setSelectedEntry(isSelected ? null : entry)}
                    className={`glass rounded-xl p-4 cursor-pointer card-hover group transition-all ${
                      isSelected ? 'border border-purple-500/30 bg-purple-500/5' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-medium text-white text-sm leading-tight line-clamp-1">{entry.title}</h3>
                      <button
                        onClick={e => handleDelete(entry.id, e)}
                        className="text-red-400/0 group-hover:text-red-400/50 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <p className="text-xs text-white/40 line-clamp-2 mb-3">{entry.content}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${tag.color}`}>
                        {tag.emoji} {tag.label}
                      </span>
                      <span className="text-xs text-white/25">
                        {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Entry detail */}
        {selectedEntry && (
          <div className="lg:col-span-3 glass-strong rounded-2xl p-6 animate-fade-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-display font-bold text-xl text-white">{selectedEntry.title}</h2>
                <p className="text-xs text-white/30 mt-1">
                  {new Date(selectedEntry.created_at).toLocaleDateString('en-US', {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </p>
              </div>
              <button onClick={() => setSelectedEntry(null)} className="text-white/30 hover:text-white/60">
                <X size={18} />
              </button>
            </div>
            <div className="mb-4">
              {(() => { const t = getTag(selectedEntry.mood_tag); return (
                <span className={`text-xs px-3 py-1 rounded-full border ${t.color}`}>{t.emoji} {t.label}</span>
              )})()}
            </div>
            <div className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
              {selectedEntry.content}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

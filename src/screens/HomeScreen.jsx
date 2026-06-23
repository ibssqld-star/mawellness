import { useState, useCallback, useEffect } from 'react'
import { C, FD, FB, ph, statusBar, hdrStyle, divider, dividerTorii, secTitle, h2s, iconBtn, cardStyle, BottomNav, loadState, saveState } from '../shared.jsx'
import { supabase } from '../supabase.js'

const KEY = 'ma-home-state'

const QUOTES = [
  { text: "You have power over your mind, not outside events. Realise this, and you will find strength.", author: "Marcus Aurelius", theme: "Strength" },
  { text: "Between stimulus and response there is a space. In that space is our power to choose our response.", author: "Viktor Frankl", theme: "Choice" },
  { text: "You are enough. You have enough. You do enough.", author: "Brené Brown", theme: "Enoughness" },
  { text: "The impediment to action advances action. What stands in the way becomes the way.", author: "Marcus Aurelius", theme: "Resilience" },
  { text: "Fall seven times, stand up eight. 七転び八起き", author: "Japanese proverb", theme: "Persistence" },
  { text: "You yourself, as much as anybody in the entire universe, deserve your love and affection.", author: "Buddha", theme: "Self-worth" },
  { text: "Do not pray for an easy life. Pray for the strength to endure a difficult one.", author: "Bruce Lee", theme: "Endurance" },
  { text: "It is not because things are difficult that we do not dare. It is because we do not dare that things are difficult.", author: "Seneca", theme: "Courage" },
  { text: "The wound is the place where the light enters you.", author: "Rumi", theme: "Healing" },
  { text: "He who has a why to live can bear almost any how.", author: "Nietzsche", theme: "Ikigai" },
  { text: "知足者富 — Those who know when they have enough are truly rich.", author: "Laozi", theme: "Contentment" },
  { text: "Suffering is not holding you. You are holding suffering.", author: "Osho", theme: "Release" },
  { text: "Your craving is not for the thing itself but for how you believe it will make you feel. You already carry that feeling.", author: "Ma · Wellness", theme: "Freedom" },
  { text: "Brick by brick, day by day, a new self is built. The old one needed no ceremony — only a quiet goodbye.", author: "Ma · Wellness", theme: "Renewal" },
]

const CHECKLIST_DEFAULTS = [
  { id: 'meditate',  name: 'Morning meditation',      sub: '10 min · zazen or body scan',                     kanji: '瞑', checked: false },
  { id: 'tea',       name: 'Mindful tea ritual',       sub: 'Chado · prepare without distraction',             kanji: '茶', checked: false },
  { id: 'hara',      name: 'Hara hachi bu',            sub: 'Eat to 80% · pause before second helpings',      kanji: '食', checked: false },
  { id: 'walk',      name: '30-min outdoor walk',      sub: 'Forest, park or slow neighbourhood stroll',       kanji: '歩', checked: false },
  { id: 'light',     name: 'Natural light before 9am', sub: 'Regulate circadian rhythm · no screens first',    kanji: '陽', checked: false },
  { id: 'soji',      name: 'Soji · tidy one space',    sub: '5 min ritual clearing · clean space, clear mind', kanji: '整', checked: false },
  { id: 'seasonal',  name: 'Seasonal ingredient',      sub: 'One meal using what is in season now',            kanji: '季', checked: false },
  { id: 'ma',        name: 'Digital silence · Ma',     sub: '30 min offline · the rest between notes is music',kanji: '間', checked: false },
  { id: 'gratitude', name: 'Gratitude moment',         sub: 'Write three things · kansha · thankfulness',      kanji: '感', checked: false },
]

const HABITS_DEFAULTS = [
  { id: 'wine',  name: 'Evening wine',         sub: 'Releasing the ritual, not the rest',  emoji: '🍷', replace: 'Warm hojicha tea · same ritual, same slowness',         streak: 0, dots: [0,0,0,0,0,0,0] },
  { id: 'phone', name: 'Morning phone scroll', sub: 'First thought belongs to you',        emoji: '📱', replace: '10-min zazen · phone stays face-down until tea is ready', streak: 0, dots: [0,0,0,0,0,0,0] },
  { id: 'sugar', name: 'Afternoon sugar',      sub: 'The dip is a signal, not a need',    emoji: '🍬', replace: 'Walk outside + one piece of dark fruit',                  streak: 0, dots: [0,0,0,0,0,0,0] },
]

function getDailyQuote() {
  const now = new Date()
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)
  return QUOTES[dayOfYear % QUOTES.length]
}

export default function HomeScreen({ onNav, session }) {
  const today = new Date().toISOString().split('T')[0]
  const userId = session?.user?.id
  const userMeta = session?.user?.user_metadata || {}
  const displayName = userMeta.display_name || session?.user?.email?.split('@')[0] || 'Friend'
  const userEmoji = userMeta.emoji || '🌿'

  const init = loadState(KEY, { checklist: CHECKLIST_DEFAULTS, habits: HABITS_DEFAULTS, lastDate: today })
  const startState = init.lastDate !== today
    ? { checklist: init.checklist.map(c => ({ ...c, checked: false })), habits: init.habits, lastDate: today }
    : init

  const [st, setSt] = useState(startState)
  const [leaderboard, setLeaderboard] = useState([])
  const [loadingBoard, setLoadingBoard] = useState(true)

  // Load today's checklist from Supabase on mount
  useEffect(() => {
    if (!userId) return
    async function loadChecklist() {
      const { data } = await supabase
        .from('checklist_logs')
        .select('item_id, checked')
        .eq('user_id', userId)
        .eq('log_date', today)
      if (data && data.length > 0) {
        const map = {}
        data.forEach(row => { map[row.item_id] = row.checked })
        setSt(prev => ({
          ...prev,
          checklist: prev.checklist.map(c => ({ ...c, checked: map[c.id] ?? c.checked }))
        }))
      }
    }
    loadChecklist()
  }, [userId, today])

  // Load leaderboard
  useEffect(() => {
    async function loadLeaderboard() {
      setLoadingBoard(true)
      const { data } = await supabase.from('family_leaderboard').select('*')
      if (data) setLeaderboard(data)
      setLoadingBoard(false)
    }
    loadLeaderboard()
  }, [])

  const upd = useCallback((patch) => setSt(prev => {
    const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }
    saveState(KEY, next)
    return next
  }), [])

  const toggleCheck = async (id) => {
    const item = st.checklist.find(c => c.id === id)
    const newChecked = !item.checked
    upd(prev => ({
      ...prev,
      checklist: prev.checklist.map(c => c.id === id ? { ...c, checked: newChecked } : c)
    }))
    // Upsert to Supabase
    await supabase.from('checklist_logs').upsert({
      user_id: userId,
      log_date: today,
      item_id: id,
      checked: newChecked,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,log_date,item_id' })
    // Refresh leaderboard
    const { data } = await supabase.from('family_leaderboard').select('*')
    if (data) setLeaderboard(data)
  }

  const [editingItemId, setEditingItemId] = useState(null)
  const [itemDraft, setItemDraft] = useState(null)
  const [showAddItem, setShowAddItem] = useState(false)
  const [newItemDraft, setNewItemDraft] = useState({ name: '', sub: '', kanji: '' })

  const startEditItem = (item) => { setEditingItemId(item.id); setItemDraft({ name: item.name, sub: item.sub, kanji: item.kanji }) }
  const saveEditItem = () => {
    upd(prev => ({ ...prev, checklist: prev.checklist.map(c => c.id === editingItemId ? { ...c, ...itemDraft } : c) }))
    setEditingItemId(null); setItemDraft(null)
  }
  const deleteItem = (id) => {
    upd(prev => ({ ...prev, checklist: prev.checklist.filter(c => c.id !== id) }))
    setEditingItemId(null); setItemDraft(null)
  }
  const addItem = () => {
    if (!newItemDraft.name.trim()) return
    upd(prev => ({ ...prev, checklist: [...prev.checklist, {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
      name: newItemDraft.name, sub: newItemDraft.sub, kanji: newItemDraft.kanji || '·', checked: false,
    }]}))
    setNewItemDraft({ name: '', sub: '', kanji: '' }); setShowAddItem(false)
  }

  const [editingHabitId, setEditingHabitId] = useState(null)
  const [habitDraft, setHabitDraft] = useState(null)
  const [showAddHabit, setShowAddHabit] = useState(false)
  const [newHabitDraft, setNewHabitDraft] = useState({ name: '', sub: '', emoji: '✦', replace: '' })

  const startEditHabit = (h) => { setEditingHabitId(h.id); setHabitDraft({ name: h.name, sub: h.sub, emoji: h.emoji, replace: h.replace }) }
  const saveEditHabit = () => {
    upd(prev => ({ ...prev, habits: prev.habits.map(h => h.id === editingHabitId ? { ...h, ...habitDraft } : h) }))
    setEditingHabitId(null); setHabitDraft(null)
  }
  const deleteHabit = (id) => {
    upd(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }))
    setEditingHabitId(null); setHabitDraft(null)
  }
  const addHabit = () => {
    if (!newHabitDraft.name.trim()) return
    upd(prev => ({ ...prev, habits: [...prev.habits, {
      id: `habit_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
      name: newHabitDraft.name, sub: newHabitDraft.sub || 'Releasing what no longer serves',
      emoji: newHabitDraft.emoji || '✦', replace: newHabitDraft.replace || 'Notice the urge, choose differently',
      streak: 0, dots: [0,0,0,0,0,0,0],
    }]}))
    setNewHabitDraft({ name: '', sub: '', emoji: '✦', replace: '' }); setShowAddHabit(false)
  }

  const handleSignOut = async () => { await supabase.auth.signOut() }

  const checked = st.checklist.filter(c => c.checked).length
  const total   = st.checklist.length
  const pct     = total > 0 ? Math.round((checked / total) * 100) : 0
  const balance = pct
  const quote   = getDailyQuote()
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div style={ph}>
      <div style={statusBar}>
        <span>{now.getHours()}:{String(now.getMinutes()).padStart(2,'0')}</span>
        <span style={{ letterSpacing: 2 }}>● ● ●</span>
      </div>

      {/* Header */}
      <div style={hdrStyle}>
        <div style={{ fontFamily: FD, fontSize: 22, fontWeight: 300, letterSpacing: '0.14em' }}>
          <span style={{ color: C.torii }}>間</span> ma·wellness
        </div>
        <div onClick={handleSignOut} style={{
          width: 36, height: 36, borderRadius: '50%', background: C.ash,
          border: `1px solid ${C.torii}`, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 18, cursor: 'pointer', title: 'Sign out',
        }}>{userEmoji}</div>
      </div>

      {/* Greeting */}
      <div style={{ padding: '18px 26px 0' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.mist, marginBottom: 4 }}>
          {dateStr}
        </div>
        <div style={{ fontFamily: FD, fontSize: 28, fontWeight: 300, lineHeight: 1.2 }}>
          Ohayō, <em style={{ color: C.torii }}>{displayName}.</em>
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 12, paddingTop: 10, paddingBottom: 10,
          borderTop: `1px solid ${C.smoke}`, borderBottom: `1px solid ${C.smoke}` }}>
          {[['健','Health'],['食','Nourish'],['動','Move'],['静','Stillness'],['和','Harmony']].map(([k,m]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <span style={{ fontSize: 18, color: C.torii, opacity: 0.7 }}>{k}</span>
              <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.mist }}>{m}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Enso ring */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px 26px 10px', position: 'relative' }}>
        <div style={{ position: 'relative', width: 190, height: 190 }}>
          <svg width="190" height="190" style={{ transform: 'rotate(-90deg)', filter: `drop-shadow(0 0 24px ${C.torii}33)` }}>
            <defs>
              <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={C.torii} />
                <stop offset="60%" stopColor={C.gold} />
                <stop offset="100%" stopColor={C.torii} stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <circle cx="95" cy="95" r="82" fill="none" stroke={C.smoke} strokeWidth="12" />
            <circle cx="95" cy="95" r="82" fill="none" stroke="url(#rg)" strokeWidth="12"
              strokeLinecap="round" strokeDasharray="515"
              strokeDashoffset={515 - (515 * balance / 100)} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{ fontFamily: FD, fontSize: 42, fontWeight: 300, color: C.washi, lineHeight: 1 }}>
              {balance}<span style={{ fontSize: 18, color: C.mist }}>%</span>
            </div>
            <div style={{ fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.mist, marginTop: 5 }}>
              Today · 今日
            </div>
          </div>
        </div>
      </div>

      <div style={divider} />

      {/* Family Leaderboard */}
      <div style={secTitle()}>
        <span style={h2s}>Family · 家族</span>
      </div>
      <div style={{ padding: '0 26px 16px' }}>
        {loadingBoard ? (
          <div style={{ fontSize: 11, color: C.mist, fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>Loading...</div>
        ) : leaderboard.length === 0 ? (
          <div style={{ fontSize: 11, color: C.mist, fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>
            No family members yet — invite them to join!
          </div>
        ) : leaderboard.map((member, i) => (
          <div key={member.user_id} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
            background: member.user_id === userId ? `${C.torii}15` : C.charcoal,
            border: `1px solid ${member.user_id === userId ? C.torii + '44' : C.smoke}`,
            borderRadius: 12, marginBottom: 8,
          }}>
            <div style={{ fontFamily: FD, fontSize: 18, color: i === 0 ? C.gold : C.mist, width: 20, textAlign: 'center' }}>
              {i === 0 ? '1' : i === 1 ? '2' : i === 2 ? '3' : i + 1}
            </div>
            <div style={{ fontSize: 22 }}>{member.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: C.washi }}>{member.display_name}</div>
              <div style={{ height: 4, background: C.smoke, borderRadius: 99, marginTop: 5, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${member.pct_today || 0}%`,
                  background: i === 0 ? `linear-gradient(to right,${C.torii},${C.gold})` : C.torii,
                  borderRadius: 99, transition: 'width 0.4s' }} />
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: FD, fontSize: 18, color: i === 0 ? C.gold : C.washi }}>{member.pct_today || 0}<span style={{ fontSize: 10, color: C.mist }}>%</span></div>
              <div style={{ fontSize: 9, color: C.mist }}>{member.checked_today}/{member.total_items}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ ...dividerTorii }} />

      {/* Conscious Living Checklist */}
      <div style={secTitle()}>
        <span style={h2s}>Conscious Living · 暮らし</span>
      </div>
      <div style={{ padding: '0 26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 11, color: C.mist }}>Today</span>
          <span style={{ fontFamily: FD, fontSize: 14, color: C.torii }}>{checked} / {total}</span>
          <div style={{ flex: 1, height: 3, background: C.smoke, borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(to right,${C.torii},${C.gold})`,
              borderRadius: 99, transition: 'width 0.4s' }} />
          </div>
        </div>

        {st.checklist.map(item => (
          editingItemId === item.id ? (
            <div key={item.id} style={{ background: C.ash, border: `1px solid ${C.torii}55`, borderRadius: 10, padding: '12px', marginBottom: 8 }}>
              <div style={{ fontSize: 9, color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Edit Item</div>
              {[['Name','name'],['Description','sub'],['Kanji (1 character)','kanji']].map(([label,field]) => (
                <div key={field} style={{ marginBottom: 7 }}>
                  <div style={{ fontSize: 8, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>{label}</div>
                  <input value={itemDraft[field]} onChange={e => setItemDraft({ ...itemDraft, [field]: e.target.value })}
                    style={{ width: '100%', background: C.charcoal, border: `1px solid ${C.smoke}`, borderRadius: 8,
                      padding: '6px 9px', color: C.washi, fontSize: 11, fontFamily: FB, outline: 'none' }} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>
                <button onClick={saveEditItem} style={{ flex: 1, padding: '7px 0', borderRadius: 8, border: 'none',
                  background: C.torii, color: '#fff', fontSize: 10, cursor: 'pointer', fontFamily: FB }}>Save</button>
                <button onClick={() => deleteItem(item.id)} style={{ padding: '7px 12px', borderRadius: 8,
                  border: `1px solid ${C.smoke}`, background: 'none', color: C.mist, fontSize: 10, cursor: 'pointer', fontFamily: FB }}>Delete</button>
                <button onClick={() => { setEditingItemId(null); setItemDraft(null) }} style={{ padding: '7px 10px',
                  borderRadius: 8, border: `1px solid ${C.smoke}`, background: 'none', color: C.mist, fontSize: 10, cursor: 'pointer', fontFamily: FB }}>✕</button>
              </div>
            </div>
          ) : (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
              borderBottom: `1px solid ${C.smoke}44` }}>
              <div onClick={() => toggleCheck(item.id)} style={{
                width: 22, height: 22, borderRadius: '50%', flexShrink: 0, cursor: 'pointer',
                border: `1.5px solid ${item.checked ? C.torii : C.smoke}`,
                background: item.checked ? C.torii : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, color: '#fff', transition: 'all 0.2s',
              }}>{item.checked ? '✓' : ''}</div>
              <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => toggleCheck(item.id)}>
                <div style={{ fontSize: 13, color: item.checked ? C.mist : C.washi,
                  textDecoration: item.checked ? 'line-through' : 'none',
                  display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ fontSize: 13, color: C.torii, opacity: item.checked ? 0.3 : 0.55 }}>{item.kanji}</span>
                  {item.name}
                </div>
                <div style={{ fontSize: 10, color: C.mist, marginTop: 1, opacity: 0.7 }}>{item.sub}</div>
              </div>
              <button onClick={() => startEditItem(item)}
                style={{ background: 'none', border: 'none', color: C.mist, cursor: 'pointer', fontSize: 13, padding: 4, opacity: 0.6 }}>✎</button>
            </div>
          )
        ))}

        {!showAddItem ? (
          <div onClick={() => setShowAddItem(true)} style={{ textAlign: 'center', padding: '12px 0', fontSize: 10,
            color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', opacity: 0.8 }}>
            + Add Your Own Practice
          </div>
        ) : (
          <div style={{ background: C.charcoal, border: `1px solid ${C.torii}44`, borderRadius: 12, padding: '14px', marginTop: 10 }}>
            <div style={{ fontSize: 10, color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>New Practice</div>
            {[['Name','name','e.g. Evening journaling'],['Description','sub','e.g. 5 min · reflect on the day'],['Kanji (optional, 1 character)','kanji','e.g. 書']].map(([label,field,placeholder]) => (
              <div key={field} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 9, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                <input value={newItemDraft[field]} placeholder={placeholder}
                  onChange={e => setNewItemDraft({ ...newItemDraft, [field]: e.target.value })}
                  style={{ width: '100%', background: C.ash, border: `1px solid ${C.smoke}`, borderRadius: 8,
                    padding: '7px 10px', color: C.washi, fontSize: 12, fontFamily: FB, outline: 'none' }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <button onClick={addItem} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                background: C.torii, color: '#fff', fontSize: 11, cursor: 'pointer', fontFamily: FB }}>Add to Daily Practice</button>
              <button onClick={() => { setShowAddItem(false); setNewItemDraft({ name:'', sub:'', kanji:'' }) }}
                style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${C.smoke}`, background: C.ash,
                  color: C.mist, fontSize: 11, cursor: 'pointer', fontFamily: FB }}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div style={{ ...dividerTorii, marginTop: 20 }} />

      {/* Breaking Free */}
      <div style={secTitle(10)}>
        <span style={h2s}>Breaking Free · 手放す</span>
      </div>
      <div style={{ padding: '0 26px' }}>
        <div style={{ fontSize: 10, color: C.mist, fontStyle: 'italic', marginBottom: 14, lineHeight: 1.6 }}>
          Every habit you release creates space for something better.
        </div>

        <div style={{ background: C.charcoal, border: `1px solid ${C.smoke}`, borderLeft: `3px solid ${C.torii}`,
          borderRadius: 14, padding: '16px', marginBottom: 16, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -4, right: 14, fontSize: 52, color: C.torii, opacity: 0.07, fontFamily: FD, lineHeight: 1 }}>〝</div>
          <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.torii, opacity: 0.7, marginBottom: 8 }}>
            Day {dayOfYear} · {quote.theme}
          </div>
          <div style={{ fontFamily: FD, fontSize: 15, fontWeight: 300, fontStyle: 'italic', color: C.washi, lineHeight: 1.55, marginBottom: 8 }}>
            "{quote.text}"
          </div>
          <div style={{ fontSize: 10, color: C.mist, letterSpacing: '0.08em' }}>— {quote.author}</div>
        </div>

        {st.habits.map((h) => (
          editingHabitId === h.id ? (
            <div key={h.id} style={{ background: C.ash, border: `1px solid ${C.torii}55`, borderRadius: 12, padding: '14px', marginBottom: 10 }}>
              <div style={{ fontSize: 9, color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 9 }}>Edit Habit</div>
              {[['Habit name','name'],['Description','sub'],['Emoji','emoji'],['Replace with...','replace']].map(([label,field]) => (
                <div key={field} style={{ marginBottom: 7 }}>
                  <div style={{ fontSize: 8, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>{label}</div>
                  <input value={habitDraft[field]} onChange={e => setHabitDraft({ ...habitDraft, [field]: e.target.value })}
                    style={{ width: '100%', background: C.charcoal, border: `1px solid ${C.smoke}`, borderRadius: 8,
                      padding: '6px 9px', color: C.washi, fontSize: 11, fontFamily: FB, outline: 'none' }} />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>
                <button onClick={saveEditHabit} style={{ flex: 1, padding: '7px 0', borderRadius: 8, border: 'none',
                  background: C.torii, color: '#fff', fontSize: 10, cursor: 'pointer', fontFamily: FB }}>Save</button>
                <button onClick={() => deleteHabit(h.id)} style={{ padding: '7px 12px', borderRadius: 8,
                  border: `1px solid ${C.smoke}`, background: 'none', color: C.mist, fontSize: 10, cursor: 'pointer', fontFamily: FB }}>Delete</button>
                <button onClick={() => { setEditingHabitId(null); setHabitDraft(null) }} style={{ padding: '7px 10px',
                  borderRadius: 8, border: `1px solid ${C.smoke}`, background: 'none', color: C.mist, fontSize: 10, cursor: 'pointer', fontFamily: FB }}>✕</button>
              </div>
            </div>
          ) : (
            <div key={h.id} style={{ background: C.charcoal, border: `1px solid ${C.smoke}`, borderRadius: 14, padding: '14px', marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{h.emoji}</span>
                  <div>
                    <div style={{ fontSize: 13, color: C.washi }}>{h.name}</div>
                    <div style={{ fontSize: 10, color: C.mist, marginTop: 1 }}>{h.sub}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: FD, fontSize: 22, color: C.gold, lineHeight: 1 }}>{h.streak}</div>
                    <div style={{ fontSize: 9, color: C.mist, letterSpacing: '0.08em', textTransform: 'uppercase' }}>day streak</div>
                  </div>
                  <button onClick={() => startEditHabit(h)}
                    style={{ background: 'none', border: 'none', color: C.mist, cursor: 'pointer', fontSize: 13, padding: 2, opacity: 0.6 }}>✎</button>
                </div>
              </div>
              <div style={{ background: C.ash, borderRadius: 8, padding: '7px 10px', marginBottom: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ color: C.moss, fontSize: 11 }}>⟶</span>
                <span style={{ fontSize: 11, color: C.moss }}>
                  <span style={{ fontSize: 9, color: C.mist, textTransform: 'uppercase', letterSpacing: '0.1em', marginRight: 4 }}>Replace with</span>
                  {h.replace}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {h.dots.map((d, i) => (
                  <div key={i} style={{ width: 7, height: 7, borderRadius: '50%',
                    background: i === h.dots.length - 1 ? C.gold : d ? C.torii : C.smoke,
                    boxShadow: i === h.dots.length - 1 ? `0 0 6px ${C.gold}88` : 'none' }} />
                ))}
                <span style={{ fontSize: 9, color: C.mist, marginLeft: 4 }}>last 7 days</span>
              </div>
            </div>
          )
        ))}

        {!showAddHabit ? (
          <div onClick={() => setShowAddHabit(true)} style={{ textAlign: 'center', padding: '12px 0', fontSize: 10,
            color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', opacity: 0.8 }}>
            + Add a Habit to Release
          </div>
        ) : (
          <div style={{ background: C.charcoal, border: `1px solid ${C.torii}44`, borderRadius: 12, padding: '14px' }}>
            <div style={{ fontSize: 10, color: C.torii, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>New Habit to Release</div>
            {[['Habit name','name','e.g. Late-night snacking'],['Description','sub','e.g. The urge usually means something else'],
              ['Emoji','emoji','e.g. 🍪'],['Replace with...','replace','e.g. Herbal tea + close the kitchen']].map(([label,field,placeholder]) => (
              <div key={field} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 9, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                <input value={newHabitDraft[field]} placeholder={placeholder}
                  onChange={e => setNewHabitDraft({ ...newHabitDraft, [field]: e.target.value })}
                  style={{ width: '100%', background: C.ash, border: `1px solid ${C.smoke}`, borderRadius: 8,
                    padding: '7px 10px', color: C.washi, fontSize: 12, fontFamily: FB, outline: 'none' }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <button onClick={addHabit} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                background: C.torii, color: '#fff', fontSize: 11, cursor: 'pointer', fontFamily: FB }}>Start Tracking</button>
              <button onClick={() => { setShowAddHabit(false); setNewHabitDraft({ name:'', sub:'', emoji:'✦', replace:'' }) }}
                style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${C.smoke}`, background: C.ash,
                  color: C.mist, fontSize: 11, cursor: 'pointer', fontFamily: FB }}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div style={{ height: 100 }} />
      <BottomNav active="home" onNav={onNav} />
    </div>
  )
}

import { useState } from 'react'
import { supabase } from './supabase.js'
import { C, FD, FB } from './shared.jsx'

export default function AuthScreen() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🌿')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const EMOJIS = ['🌿','🌸','🍃','🌊','🌙','☀️','🔥','⛰️','🌺','🍵']

  const handleLogin = async () => {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoading(false)
  }

  const handleSignup = async () => {
    if (!name.trim()) { setError('Please enter your name'); return }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { display_name: name, emoji } }
    })
    if (error) setError(error.message)
    else setMessage('Check your email to confirm your account, then log in.')
    setLoading(false)
  }

  const inp = {
    width: '100%', background: C.ash, border: `1px solid ${C.smoke}`,
    borderRadius: 10, padding: '12px 14px', color: C.washi, fontSize: 14,
    fontFamily: FB, outline: 'none', marginBottom: 10,
  }

  return (
    <div style={{ width: '100%', maxWidth: 420, margin: '0 auto', background: C.sumi,
      minHeight: '100vh', fontFamily: FB, color: C.washi, display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 30px' }}>

      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ fontFamily: FD, fontSize: 52, color: C.torii, opacity: 0.6, lineHeight: 1 }}>間</div>
        <div style={{ fontFamily: FD, fontSize: 28, fontWeight: 300, letterSpacing: '0.14em', marginTop: 6 }}>
          ma·wellness
        </div>
        <div style={{ fontSize: 11, color: C.mist, letterSpacing: '0.1em', marginTop: 4 }}>
          健食動静和
        </div>
      </div>

      {/* Toggle */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: C.charcoal,
        borderRadius: 10, padding: 4, width: '100%' }}>
        {['login','signup'].map(m => (
          <button key={m} onClick={() => { setMode(m); setError(''); setMessage('') }}
            style={{ flex: 1, padding: '9px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: mode === m ? C.torii : 'transparent',
              color: mode === m ? '#fff' : C.mist, fontSize: 12,
              letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: FB }}>
            {m === 'login' ? 'Sign In' : 'Join Family'}
          </button>
        ))}
      </div>

      {/* Form */}
      <div style={{ width: '100%' }}>
        {mode === 'signup' && (
          <>
            <div style={{ fontSize: 10, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Your name</div>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Sofia" style={inp} />

            <div style={{ fontSize: 10, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Choose your emoji</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {EMOJIS.map(e => (
                <div key={e} onClick={() => setEmoji(e)}
                  style={{ width: 38, height: 38, borderRadius: 10, display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: 20, cursor: 'pointer',
                    background: emoji === e ? C.torii : C.charcoal,
                    border: `1px solid ${emoji === e ? C.torii : C.smoke}` }}>
                  {e}
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ fontSize: 10, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Email</div>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="your@email.com" style={inp} />

        <div style={{ fontSize: 10, color: C.mist, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Password</div>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          placeholder="••••••••" style={inp} />

        {error && <div style={{ fontSize: 12, color: '#e74c3c', marginBottom: 10, textAlign: 'center' }}>{error}</div>}
        {message && <div style={{ fontSize: 12, color: C.moss, marginBottom: 10, textAlign: 'center', lineHeight: 1.5 }}>{message}</div>}

        <button onClick={mode === 'login' ? handleLogin : handleSignup}
          disabled={loading}
          style={{ width: '100%', padding: '14px 0', borderRadius: 10, border: 'none',
            background: loading ? C.smoke : C.torii, color: '#fff', fontSize: 13,
            letterSpacing: '0.08em', textTransform: 'uppercase', cursor: loading ? 'default' : 'pointer',
            fontFamily: FB, marginTop: 4 }}>
          {loading ? '...' : mode === 'login' ? 'Enter' : 'Join'}
        </button>
      </div>

      <div style={{ fontSize: 10, color: C.mist, marginTop: 30, textAlign: 'center',
        fontStyle: 'italic', lineHeight: 1.7, opacity: 0.6 }}>
        間 · The space between<br/>where you are and who you are becoming
      </div>
    </div>
  )
}

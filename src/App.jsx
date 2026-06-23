import { useState, useEffect } from 'react'
import { supabase } from './supabase.js'
import AuthScreen from './AuthScreen.jsx'
import HomeScreen from './screens/HomeScreen.jsx'
import WorkoutScreen from './screens/WorkoutScreen.jsx'
import NutritionScreen from './screens/NutritionScreen.jsx'
import RestScreen from './screens/RestScreen.jsx'
import { C, FB, FD } from './shared.jsx'

function ExploreScreen({ onNav }) {
  const items = [
    { key:'home', icon:'○', label:'Today' },
    { key:'move', icon:'◇', label:'Move' },
    { key:'nourish', icon:'△', label:'Nourish' },
    { key:'rest', icon:'☽', label:'Rest' },
    { key:'explore', icon:'⊙', label:'Explore' },
  ]
  return (
    <div style={{ width:'100%', maxWidth:420, margin:'0 auto', background:C.sumi, minHeight:'100vh',
      fontFamily:FB, color:C.washi, display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', textAlign:'center', padding:'0 40px' }}>
      <div style={{ fontFamily:FD, fontSize:52, color:C.torii, opacity:0.3, marginBottom:16 }}>探</div>
      <div style={{ fontFamily:FD, fontSize:28, fontWeight:300, color:C.washi, marginBottom:8 }}>Explore</div>
      <div style={{ fontSize:12, color:C.mist, lineHeight:1.7, fontStyle:'italic', marginBottom:48 }}>
        Community, challenges, and cultural wellness content coming soon.<br/>
        <span style={{ color:C.torii, opacity:0.6 }}>近日公開</span>
      </div>
      <div style={{ position:'fixed', bottom:0, left:'50%', transform:'translateX(-50%)', width:'100%',
        maxWidth:420, background:'rgba(14,14,12,0.97)', backdropFilter:'blur(20px)',
        borderTop:`1px solid ${C.smoke}`, display:'flex', justifyContent:'space-around',
        alignItems:'center', padding:'14px 0 28px', zIndex:50 }}>
        {items.map(it => (
          <div key={it.key} onClick={()=>onNav(it.key)}
            style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4,
              cursor:'pointer', opacity:it.key==='explore'?1:0.35 }}>
            <span style={{ fontSize:18, color:it.key==='explore'?C.torii:C.washi }}>{it.icon}</span>
            <span style={{ fontSize:8, letterSpacing:'0.14em', textTransform:'uppercase',
              color:it.key==='explore'?C.torii:C.mist }}>{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading
  const [screen, setScreen] = useState('home')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const handleNav = (key) => {
    const map = { home:'home', move:'move', nourish:'nourish', rest:'rest', explore:'explore' }
    if (map[key]) setScreen(map[key])
  }

  // Loading
  if (session === undefined) {
    return (
      <div style={{ width:'100%', maxWidth:420, margin:'0 auto', background:C.sumi,
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ fontFamily:FD, fontSize:32, color:C.torii, opacity:0.4 }}>間</div>
      </div>
    )
  }

  // Not logged in
  if (!session) return <AuthScreen />

  // Logged in
  switch (screen) {
    case 'home':    return <HomeScreen      onNav={handleNav} session={session} />
    case 'move':    return <WorkoutScreen   onNav={handleNav} session={session} />
    case 'nourish': return <NutritionScreen onNav={handleNav} session={session} />
    case 'rest':    return <RestScreen      onNav={handleNav} session={session} />
    case 'explore': return <ExploreScreen   onNav={handleNav} />
    default:        return <HomeScreen      onNav={handleNav} session={session} />
  }
}

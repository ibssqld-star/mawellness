// ── Design tokens ─────────────────────────────────────────────────────────────
export const C = {
  sumi:     '#0E0E0C',
  charcoal: '#181816',
  ash:      '#242420',
  smoke:    '#2E2E2A',
  washi:    '#C8C0A8',
  mist:     '#7A7568',
  torii:    '#C0392B',
  gold:     '#B8956A',
  moss:     '#5A7D5B',
  indigo:   '#2D3A5A',
  violet:   '#4A3D6B',
  ice:      '#2A5568',
  ember:    '#7A3520',
  ocean:    '#3A6B7A',
}

export const FD = "'Cormorant Garamond', Georgia, serif"
export const FB = "'DM Sans', system-ui, sans-serif"

// ── Shared style helpers ──────────────────────────────────────────────────────
export const ph = {
  width: '100%', maxWidth: 420, margin: '0 auto',
  background: C.sumi, minHeight: '100vh',
  fontFamily: FB, fontWeight: 300, color: C.washi,
  position: 'relative', overflowX: 'hidden',
}

export const statusBar = {
  display: 'flex', justifyContent: 'space-between',
  padding: '16px 26px 8px', fontSize: 12, fontWeight: 500, color: C.mist,
}

export const hdrStyle = {
  display: 'flex', justifyContent: 'space-between',
  alignItems: 'center', padding: '6px 26px 0',
}

export const divider = {
  margin: '14px 26px 0', height: 1,
  background: `linear-gradient(to right,transparent,${C.smoke} 30%,${C.smoke} 70%,transparent)`,
}

export const dividerTorii = {
  margin: '0 26px', height: 1,
  background: `linear-gradient(to right,transparent,${C.torii} 30%,${C.torii} 70%,transparent)`,
  opacity: 0.25,
}

export const secTitle = (pb = 12) => ({
  padding: `18px 26px ${pb}px`,
  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
})

export const h2s = {
  fontFamily: FD, fontSize: 18, fontWeight: 400,
  letterSpacing: '0.04em', color: C.washi,
}

export const iconBtn = (active = false, color = C.torii) => ({
  width: 36, height: 36, borderRadius: '50%',
  border: `1px solid ${active ? color : C.smoke}`,
  background: active ? color : C.ash,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', fontSize: 15,
  color: active ? '#fff' : C.mist, flexShrink: 0,
})

export const cardStyle = (borderColor = C.smoke, extra = {}) => ({
  background: C.charcoal, border: `1px solid ${borderColor}`,
  borderRadius: 16, padding: '16px', marginBottom: 12, ...extra,
})

export const pill = (active, color = C.torii) => ({
  padding: '6px 14px', borderRadius: 99, fontSize: 11,
  letterSpacing: '0.06em', border: `1px solid ${active ? color : C.smoke}`,
  background: active ? color : C.charcoal,
  color: active ? '#fff' : C.mist,
  cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap', fontFamily: FB,
})

export const inputStyle = {
  width: '100%', background: C.ash, border: `1px solid ${C.smoke}`,
  borderRadius: 8, padding: '8px 10px', color: C.washi, fontSize: 12,
  fontFamily: FB, outline: 'none',
}

// ── Storage ───────────────────────────────────────────────────────────────────
export function loadState(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback }
  catch { return fallback }
}

export function saveState(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

// ── Bottom Nav (shared) ───────────────────────────────────────────────────────
export function BottomNav({ active, onNav }) {
  const items = [
    { key: 'home',    icon: '○', label: 'Today'   },
    { key: 'move',    icon: '◇', label: 'Move'    },
    { key: 'nourish', icon: '△', label: 'Nourish' },
    { key: 'rest',    icon: '☽', label: 'Rest'    },
    { key: 'explore', icon: '⊙', label: 'Explore' },
  ]
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 420,
      background: 'rgba(14,14,12,0.97)', backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: `1px solid ${C.smoke}`,
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      padding: '14px 0 28px', zIndex: 50,
    }}>
      {items.map(it => (
        <div key={it.key} onClick={() => onNav(it.key)}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            gap: 4, cursor: 'pointer',
            opacity: it.key === active ? 1 : 0.35, transition: 'opacity 0.2s',
          }}>
          <span style={{ fontSize: 18, color: it.key === active ? C.torii : C.washi }}>{it.icon}</span>
          <span style={{
            fontSize: 8, letterSpacing: '0.14em', textTransform: 'uppercase',
            color: it.key === active ? C.torii : C.mist,
          }}>{it.label}</span>
        </div>
      ))}
    </div>
  )
}

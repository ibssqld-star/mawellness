import { BottomNav } from "../shared.jsx"
import { useState, useEffect, useCallback, useRef } from "react"

// ── Palette & shared tokens ──────────────────────────────────────────────────
const C = {
  sumi:      "#0E0E0C",
  charcoal:  "#181816",
  ash:       "#242420",
  smoke:     "#2E2E2A",
  washi:     "#C8C0A8",
  mist:      "#7A7568",
  torii:     "#C0392B",
  gold:      "#B8956A",
  moss:      "#5A7D5B",
};

// ── 10-Week Program Data ─────────────────────────────────────────────────────
const PROGRAMS = [
  {
    id: "strength",
    name: "Iron & Stone",
    kanji: "力",
    subtitle: "Strength & Hypertrophy",
    emoji: "💪",
    color: C.torii,
    desc: "A progressive 10-week strength program built around compound lifts. Volume increases each week; weeks 4, 7 and 10 are deload weeks.",
    daysPerWeek: 4,
    weeks: Array.from({ length: 10 }, (_, wi) => {
      const deload = [3,6,9].includes(wi);
      const days = [
        { name: "Upper A — Push", exercises: [
          { name: "Bench Press",      sets: deload?3:4, reps: deload?"8":"6–8",   unit:"kg" },
          { name: "Overhead Press",   sets: deload?3:4, reps: deload?"10":"8–10", unit:"kg" },
          { name: "Incline DB Press", sets: 3,          reps: "10–12",            unit:"kg" },
          { name: "Lateral Raises",   sets: 3,          reps: "15",               unit:"kg" },
          { name: "Tricep Pushdown",  sets: 3,          reps: "12–15",            unit:"kg" },
        ]},
        { name: "Lower A — Squat", exercises: [
          { name: "Back Squat",       sets: deload?3:4, reps: deload?"8":"5–6",   unit:"kg" },
          { name: "Romanian Deadlift",sets: 3,          reps: "8–10",             unit:"kg" },
          { name: "Leg Press",        sets: 3,          reps: "12",               unit:"kg" },
          { name: "Walking Lunge",    sets: 3,          reps: "12 each",          unit:"kg" },
          { name: "Calf Raise",       sets: 4,          reps: "20",               unit:"kg" },
        ]},
        { name: "Upper B — Pull", exercises: [
          { name: "Deadlift",         sets: deload?3:4, reps: deload?"5":"3–5",   unit:"kg" },
          { name: "Barbell Row",      sets: 4,          reps: "6–8",              unit:"kg" },
          { name: "Pull-Up",          sets: 3,          reps: "max",              unit:"bw" },
          { name: "Face Pull",        sets: 3,          reps: "15",               unit:"kg" },
          { name: "Bicep Curl",       sets: 3,          reps: "12",               unit:"kg" },
        ]},
        { name: "Lower B — Hinge", exercises: [
          { name: "Sumo Deadlift",    sets: deload?3:4, reps: deload?"6":"4–6",   unit:"kg" },
          { name: "Hip Thrust",       sets: 4,          reps: "10",               unit:"kg" },
          { name: "Leg Curl",         sets: 3,          reps: "12",               unit:"kg" },
          { name: "Bulgarian Split",  sets: 3,          reps: "10 each",          unit:"kg" },
          { name: "Ab Wheel",         sets: 3,          reps: "12",               unit:"bw" },
        ]},
      ];
      return { week: wi + 1, label: deload ? "Deload" : `Build ${wi+1}`, days };
    }),
  },
  {
    id: "running",
    name: "Long Road",
    kanji: "走",
    subtitle: "Running & Endurance",
    emoji: "🏃",
    color: C.gold,
    desc: "Build from 5 km to half-marathon distance over 10 weeks. Combines easy runs, tempo work and a weekend long run. Rest days are active recovery.",
    daysPerWeek: 4,
    weeks: Array.from({ length: 10 }, (_, wi) => {
      const longKm = [5,6,7,8,9,11,13,15,17,19][wi];
      const tempoKm = [3,3,4,4,5,5,6,6,7,8][wi];
      const easyKm  = [4,4,5,5,6,6,7,7,8,8][wi];
      const deload = [3,6,9].includes(wi);
      const days = [
        { name: "Easy Run", exercises: [
          { name: `Easy Run — ${deload?Math.round(easyKm*0.7):easyKm} km`, sets:1, reps:"1", unit:"km", notes:"Conversational pace. Nasal breathing." },
          { name: "Dynamic Warm-up",  sets:1, reps:"5 min", unit:"" },
          { name: "Cool-down Walk",   sets:1, reps:"5 min", unit:"" },
        ]},
        { name: "Tempo + Strides", exercises: [
          { name: `Tempo Run — ${deload?Math.round(tempoKm*0.7):tempoKm} km`, sets:1, reps:"1", unit:"km", notes:"Comfortably hard — 7/10 effort." },
          { name: "Strides × 4",      sets:4, reps:"80 m",  unit:"" },
          { name: "Core Circuit",     sets:3, reps:"45 sec", unit:"" },
        ]},
        { name: "Rest / Mobility", exercises: [
          { name: "Hip Flexor Stretch", sets:2, reps:"60 sec each", unit:"" },
          { name: "Foam Roll — Legs",   sets:1, reps:"10 min",      unit:"" },
          { name: "Calf Raise",         sets:3, reps:"20",          unit:"bw" },
        ]},
        { name: "Long Run", exercises: [
          { name: `Long Run — ${longKm} km`, sets:1, reps:"1", unit:"km", notes:"Easy effort — enjoy the road." },
          { name: "Post-run stretch",    sets:1, reps:"10 min", unit:"" },
        ]},
      ];
      return { week: wi+1, label: deload ? "Recovery" : `Week ${wi+1}`, days };
    }),
  },
  {
    id: "functional",
    name: "Shizen",
    kanji: "然",
    subtitle: "Functional Fitness",
    emoji: "⚡",
    color: C.moss,
    desc: "Natural movement patterns — carries, crawls, jumps, throws and rotations. Inspired by budo conditioning and outdoor athleticism. 3 days/week, full body each session.",
    daysPerWeek: 3,
    weeks: Array.from({ length: 10 }, (_, wi) => {
      const deload = [3,6,9].includes(wi);
      const days = [
        { name: "Push & Carry", exercises: [
          { name: "Kettlebell Swing",   sets: deload?3:4, reps: deload?"10":"15", unit:"kg" },
          { name: "Push-Up Variation",  sets: 3,          reps: "12",             unit:"bw" },
          { name: "Farmer's Carry",     sets: 3,          reps: "30 m",           unit:"kg" },
          { name: "Box Jump",           sets: 3,          reps: "6",              unit:"bw" },
          { name: "Dead Bug",           sets: 3,          reps: "10 each",        unit:"bw" },
        ]},
        { name: "Pull & Hinge", exercises: [
          { name: "Pull-Up / Ring Row", sets: deload?3:4, reps: "max",  unit:"bw" },
          { name: "KB Romanian DL",     sets: 4,          reps: "10",   unit:"kg" },
          { name: "TRX Row",            sets: 3,          reps: "12",   unit:"bw" },
          { name: "Pallof Press",       sets: 3,          reps: "12 each", unit:"kg" },
          { name: "Suitcase Carry",     sets: 3,          reps: "20 m each", unit:"kg" },
        ]},
        { name: "Rotate & Explode", exercises: [
          { name: "Medicine Ball Slam", sets: 4,          reps: "8",    unit:"kg" },
          { name: "Rotational Throw",   sets: 3,          reps: "8 each", unit:"kg" },
          { name: "Bear Crawl",         sets: 3,          reps: "15 m", unit:"bw" },
          { name: "Single-leg RDL",     sets: 3,          reps: "10 each", unit:"kg" },
          { name: "Turkish Get-Up",     sets: 2,          reps: "3 each", unit:"kg" },
        ]},
      ];
      return { week: wi+1, label: deload ? "Deload" : `Week ${wi+1}`, days };
    }),
  },
  {
    id: "mediterranean",
    name: "Vita Attiva",
    kanji: "活",
    subtitle: "Mediterranean Active Life",
    emoji: "🌊",
    color: "#4A7FA5",
    desc: "Movement as a way of life — inspired by the longevity zones of Sardinia, Ikaria and Japan. Walking, swimming, light resistance and breathwork. Gentle, consistent, lifelong.",
    daysPerWeek: 5,
    weeks: Array.from({ length: 10 }, (_, wi) => {
      const walkKm = [3,3,4,4,5,5,6,6,7,8][wi];
      const days = [
        { name: "Morning Walk & Breathwork", exercises: [
          { name: `Slow Walk — ${walkKm} km`, sets:1, reps:"1", unit:"km", notes:"No phone. Notice three things." },
          { name: "4-7-8 Breathing",          sets:4, reps:"4 cycles", unit:"" },
          { name: "Sun Salutation × 3",       sets:3, reps:"1 round",  unit:"bw" },
        ]},
        { name: "Bodyweight Strength", exercises: [
          { name: "Bodyweight Squat",   sets:3, reps:"20", unit:"bw" },
          { name: "Wall Push-Up",       sets:3, reps:"15", unit:"bw" },
          { name: "Glute Bridge",       sets:3, reps:"20", unit:"bw" },
          { name: "Step-Up",            sets:3, reps:"12 each", unit:"bw" },
          { name: "Plank Hold",         sets:3, reps:"30–45 sec", unit:"bw" },
        ]},
        { name: "Swim or Cycle", exercises: [
          { name: "Open Water / Pool Swim", sets:1, reps:"30 min", unit:"", notes:"Or gentle cycle on flat terrain." },
          { name: "Shoulder Mobility",      sets:2, reps:"5 min",  unit:"" },
        ]},
        { name: "Riposo + Stretch", exercises: [
          { name: "Afternoon Rest",          sets:1, reps:"20 min", unit:"", notes:"Horizontal. No screens." },
          { name: "Full Body Stretch Flow",  sets:1, reps:"20 min", unit:"" },
          { name: "Gratitude Walk",          sets:1, reps:"15 min", unit:"" },
        ]},
        { name: "Garden / Nature Work", exercises: [
          { name: "Outdoor Activity",   sets:1, reps:"60 min", unit:"", notes:"Gardening, hiking, market walk — intentional natural movement." },
          { name: "Cold Water Rinse",   sets:1, reps:"30 sec", unit:"", notes:"End shower cold. Vasoconstriction, alertness." },
        ]},
      ];
      return { week: wi+1, label: `Week ${wi+1}`, days };
    }),
  },
];

// ── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = "ma-workout-state";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

// ── Tiny UI components ───────────────────────────────────────────────────────
const s = {
  phone: {
    width: "100%", maxWidth: 420, margin: "0 auto", background: C.sumi,
    minHeight: "100vh", fontFamily: "'DM Sans', system-ui, sans-serif",
    fontWeight: 300, color: C.washi, position: "relative",
  },
  statusBar: {
    display:"flex", justifyContent:"space-between", padding:"16px 26px 8px",
    fontSize:12, fontWeight:500, color:C.mist,
  },
  header: {
    display:"flex", justifyContent:"space-between", alignItems:"center",
    padding:"6px 26px 0",
  },
  iconBtn: (active) => ({
    width:36, height:36, borderRadius:"50%", border:`1px solid ${C.smoke}`,
    background: active ? C.torii : C.ash, display:"flex", alignItems:"center",
    justifyContent:"center", cursor:"pointer", fontSize:15, color: active ? "#fff" : C.mist,
    flexShrink:0,
  }),
  sectionTitle: {
    padding:"20px 26px 12px", display:"flex", justifyContent:"space-between",
    alignItems:"baseline",
  },
  h2: { fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:19, fontWeight:400,
        letterSpacing:"0.04em", color:C.washi },
  link: { fontSize:10, letterSpacing:"0.14em", textTransform:"uppercase",
          color:C.torii, cursor:"pointer", opacity:0.85 },
  divider: {
    margin:"12px 26px", height:1,
    background:`linear-gradient(to right, transparent, ${C.smoke} 30%, ${C.smoke} 70%, transparent)`,
  },
  card: (border) => ({
    background:C.charcoal, border:`1px solid ${border||C.smoke}`, borderRadius:14,
    padding:"14px 16px", marginBottom:10,
  }),
};

// ── Main App ─────────────────────────────────────────────────────────────────
export default function WorkoutScreen({ onNav }) {
  const initial = loadState() || {
    view: "library",          // library | program | session | logger
    activeProgramId: null,
    currentWeek: 1,
    currentDayIdx: 0,
    // logs: { [programId_week_dayIdx]: { completed, note, sets:[{reps,weight}] } }
    logs: {},
    // exercises per session can be swapped: { [programId_week_dayIdx_exIdx]: {name,sets,reps,unit} }
    overrides: {},
    // exercises a user has added to a specific session: { [programId_week_dayIdx]: [{name,sets,reps,unit}, ...] }
    customExercises: {},
    // base-program exercise indices a user has removed from a specific session: { [programId_week_dayIdx]: [idx, ...] }
    removedExercises: {},
  };

  const [state, setState] = useState(initial);

  const update = useCallback((patch) => {
    setState(prev => {
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      saveState(next);
      return next;
    });
  }, []);

  const { view, activeProgramId, currentWeek, currentDayIdx, logs, overrides } = state;

  const activeProgram = PROGRAMS.find(p => p.id === activeProgramId);

  // ── Views ──
  if (view === "library")   return <LibraryView programs={PROGRAMS} state={state} update={update} onNav={onNav} />;
  if (view === "program")   return <ProgramView program={activeProgram} state={state} update={update} onNav={onNav} />;
  if (view === "session")   return <SessionView program={activeProgram} state={state} update={update} onNav={onNav} />;
  if (view === "logger")    return <LoggerView  program={activeProgram} state={state} update={update} onNav={onNav} />;
  return null;
}

// ── Effective exercise list for a session: base exercises (minus removed) + custom-added ──────
function getSessionExercises(state, programId, week, dayIdx, baseExercises) {
  const sessionKey = `${programId}_${week}_${dayIdx}`;
  const removedIdx = state.removedExercises?.[sessionKey] || [];
  const custom = state.customExercises?.[sessionKey] || [];

  const base = baseExercises
    .map((ex, idx) => ({ ex, idx, isCustom: false }))
    .filter(item => !removedIdx.includes(item.idx));

  const customItems = custom.map((ex, ci) => ({ ex, idx: `custom_${ci}`, isCustom: true, customIdx: ci }));

  return [...base, ...customItems];
}

// ── LIBRARY VIEW ─────────────────────────────────────────────────────────────
function LibraryView({ programs, state, update, onNav }) {
  return (
    <div style={s.phone}>
      <div style={s.statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={s.header}>
        <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:22, fontWeight:300, letterSpacing:"0.14em"}}>
          <span style={{color:C.torii}}>動</span> Programs
        </div>
        <div style={{fontSize:11, color:C.mist, letterSpacing:"0.1em"}}>
          {programs.length} × 10 weeks
        </div>
      </div>

      <div style={{padding:"10px 26px 4px", fontSize:11, color:C.mist, fontStyle:"italic", lineHeight:1.6}}>
        Choose a program. Commit to ten weeks.<br/>
        <span style={{color:C.torii, opacity:0.7}}>継続は力なり</span>
        <span style={{color:C.mist, marginLeft:8}}>— persistence is power.</span>
      </div>

      <div style={s.divider} />

      <div style={{padding:"0 26px 100px"}}>
        {programs.map(p => {
          const isActive = state.activeProgramId === p.id;
          const totalSessions = p.weeks.reduce((a,w) => a + w.days.length, 0);
          const doneSessions = p.weeks.reduce((a,w,wi) =>
            a + w.days.filter((_,di) => state.logs[`${p.id}_${wi+1}_${di}`]?.completed).length, 0);
          const pct = Math.round((doneSessions / totalSessions) * 100);

          return (
            <div key={p.id} onClick={() => update({ view:"program", activeProgramId:p.id, currentWeek: isActive ? state.currentWeek : 1 })}
              style={{
                background: C.charcoal, border:`1px solid ${isActive ? p.color : C.smoke}`,
                borderLeft:`3px solid ${p.color}`, borderRadius:16, padding:"18px 18px 14px",
                marginBottom:14, cursor:"pointer", position:"relative", overflow:"hidden",
                transition:"border-color 0.2s",
              }}>
              {isActive && (
                <div style={{position:"absolute", top:10, right:12, fontSize:9,
                  letterSpacing:"0.14em", textTransform:"uppercase",
                  background:p.color, color:"#fff", padding:"3px 8px", borderRadius:99}}>
                  Active
                </div>
              )}
              <div style={{display:"flex", alignItems:"flex-start", gap:12, marginBottom:12}}>
                <div style={{fontSize:28, lineHeight:1}}>{p.emoji}</div>
                <div style={{flex:1}}>
                  <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:20,
                    fontWeight:400, color:C.washi, marginBottom:2, display:"flex", alignItems:"center", gap:8}}>
                    {p.name}
                    <span style={{fontSize:14, color:p.color, opacity:0.6}}>{p.kanji}</span>
                  </div>
                  <div style={{fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase",
                    color:p.color, opacity:0.8, marginBottom:6}}>{p.subtitle}</div>
                  <div style={{fontSize:11, color:C.mist, lineHeight:1.5}}>{p.desc}</div>
                </div>
              </div>

              <div style={{display:"flex", gap:16, marginBottom:12}}>
                {[["10","weeks"],[ p.daysPerWeek+"×","per week"],["—","intensity"]].map(([v,l]) => (
                  <div key={l} style={{textAlign:"center"}}>
                    <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:18, color:C.washi}}>{v}</div>
                    <div style={{fontSize:9, color:C.mist, letterSpacing:"0.08em", textTransform:"uppercase"}}>{l}</div>
                  </div>
                ))}
              </div>

              {isActive && (
                <>
                  <div style={{display:"flex", justifyContent:"space-between", marginBottom:4}}>
                    <span style={{fontSize:10, color:C.mist}}>Week {state.currentWeek} of 10</span>
                    <span style={{fontSize:10, color:p.color}}>{pct}% complete</span>
                  </div>
                  <div style={{height:4, background:C.smoke, borderRadius:99, overflow:"hidden"}}>
                    <div style={{height:"100%", width:`${pct}%`, background:`linear-gradient(to right, ${p.color}, ${C.gold})`, borderRadius:99}} />
                  </div>
                </>
              )}

              {!isActive && (
                <div style={{display:"inline-flex", alignItems:"center", gap:6, marginTop:4,
                  fontSize:10, letterSpacing:"0.12em", textTransform:"uppercase", color:p.color, opacity:0.7}}>
                  Start program →
                </div>
              )}
            </div>
          );
        })}
      </div>

      <BottomNav active="move" onNav={onNav} />
    </div>
  );
}

// ── PROGRAM VIEW ─────────────────────────────────────────────────────────────
function ProgramView({ program, state, update, onNav }) {
  const p = program;
  const week = p.weeks[state.currentWeek - 1];

  const sessionDone = (wi, di) => !!state.logs[`${p.id}_${wi+1}_${di}`]?.completed;

  return (
    <div style={s.phone}>
      <div style={s.statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={s.header}>
        <div style={s.iconBtn(false)} onClick={() => update({ view:"library" })}>←</div>
        <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:18, fontWeight:400,
          color:C.washi, display:"flex", alignItems:"center", gap:8}}>
          <span style={{color:p.color}}>{p.kanji}</span> {p.name}
        </div>
        <div style={{fontSize:18}}>{p.emoji}</div>
      </div>

      {/* Week selector */}
      <div style={{padding:"14px 26px 0"}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10}}>
          <span style={{fontSize:11, color:C.mist, letterSpacing:"0.1em", textTransform:"uppercase"}}>Select week</span>
          <span style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:16, color:p.color}}>
            {week.label}
          </span>
        </div>
        <div style={{display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", paddingBottom:4}}>
          {p.weeks.map((w, wi) => {
            const allDone = w.days.every((_,di) => sessionDone(wi, di));
            const anyDone = w.days.some((_,di) => sessionDone(wi, di));
            const isCurrent = state.currentWeek === wi+1;
            return (
              <div key={wi} onClick={() => update({ currentWeek: wi+1 })}
                style={{
                  width:34, height:34, borderRadius:8, display:"flex", alignItems:"center",
                  justifyContent:"center", flexShrink:0, cursor:"pointer", fontSize:12,
                  fontWeight:500, transition:"all 0.15s",
                  background: isCurrent ? p.color : allDone ? C.ash : C.charcoal,
                  border: `1px solid ${isCurrent ? p.color : anyDone ? p.color+"66" : C.smoke}`,
                  color: isCurrent ? "#fff" : allDone ? p.color : C.mist,
                }}>
                {wi+1}
              </div>
            );
          })}
        </div>
      </div>

      <div style={s.divider} />

      {/* Sessions for selected week */}
      <div style={s.sectionTitle}>
        <span style={s.h2}>Week {state.currentWeek} Sessions</span>
        <span style={{fontSize:10, color:C.mist}}>{week.days.length} sessions</span>
      </div>

      <div style={{padding:"0 26px 100px"}}>
        {week.days.map((day, di) => {
          const done = sessionDone(state.currentWeek - 1, di);
          const log = state.logs[`${p.id}_${state.currentWeek}_${di}`];
          const effectiveExercises = getSessionExercises(state, p.id, state.currentWeek, di, day.exercises).map(item => {
            const overrideKey = `${p.id}_${state.currentWeek}_${di}_${item.idx}`;
            return item.isCustom ? item.ex : (state.overrides[overrideKey] || item.ex);
          });
          return (
            <div key={di} style={{
              background:C.charcoal, border:`1px solid ${done ? p.color+"55" : C.smoke}`,
              borderRadius:14, padding:"14px 16px", marginBottom:10,
              opacity: done ? 0.75 : 1,
            }}>
              <div style={{display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:8}}>
                <div>
                  <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:3}}>
                    <div style={{width:8, height:8, borderRadius:"50%", background: done ? p.color : C.smoke, flexShrink:0}} />
                    <span style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:17, fontWeight:400, color:C.washi}}>
                      {day.name}
                    </span>
                  </div>
                  <div style={{fontSize:10, color:C.mist, paddingLeft:16}}>
                    {effectiveExercises.length} exercises · {effectiveExercises.reduce((a,e) => a+(+e.sets||0), 0)} sets
                  </div>
                </div>
                {done ? (
                  <div style={{background:p.color+"22", border:`1px solid ${p.color}66`,
                    borderRadius:99, padding:"3px 10px", fontSize:9,
                    color:p.color, letterSpacing:"0.1em", textTransform:"uppercase"}}>
                    Done ✓
                  </div>
                ) : (
                  <div style={{background:C.ash, border:`1px solid ${C.smoke}`,
                    borderRadius:99, padding:"3px 10px", fontSize:9,
                    color:C.mist, letterSpacing:"0.1em", textTransform:"uppercase"}}>
                    Pending
                  </div>
                )}
              </div>

              {/* Exercise preview */}
              <div style={{display:"flex", flexDirection:"column", gap:3, marginBottom:10, paddingLeft:16}}>
                {effectiveExercises.slice(0,3).map((ex,ei) => (
                  <div key={ei} style={{fontSize:11, color:C.mist}}>
                    {ex.sets}×{ex.reps} {ex.name}
                  </div>
                ))}
                {effectiveExercises.length > 3 && (
                  <div style={{fontSize:10, color:p.color, opacity:0.6}}>+{effectiveExercises.length - 3} more</div>
                )}
              </div>

              {log?.note && (
                <div style={{background:C.ash, borderRadius:8, padding:"6px 10px", marginBottom:8,
                  fontSize:10, color:C.mist, fontStyle:"italic", borderLeft:`2px solid ${p.color}55`}}>
                  "{log.note}"
                </div>
              )}

              <div style={{display:"flex", gap:8}}>
                <button onClick={() => update({ view:"logger", currentDayIdx: di })}
                  style={{flex:1, padding:"9px 0", borderRadius:10, border:"none",
                    background: done ? C.ash : p.color, color: done ? C.mist : "#fff",
                    fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer",
                    fontFamily:"'DM Sans',sans-serif"}}>
                  {done ? "Review / Edit" : "Start Session"}
                </button>
                {!done && (
                  <button onClick={() => update({ view:"session", currentDayIdx: di })}
                    style={{padding:"9px 14px", borderRadius:10, border:`1px solid ${C.smoke}`,
                      background:C.ash, color:C.mist, fontSize:11, cursor:"pointer",
                      fontFamily:"'DM Sans',sans-serif"}}>
                    Preview
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav active="move" onNav={onNav} />
    </div>
  );
}

// ── SESSION PREVIEW VIEW ──────────────────────────────────────────────────────
function SessionView({ program, state, update, onNav }) {
  const p = program;
  const week = p.weeks[state.currentWeek - 1];
  const day  = week.days[state.currentDayIdx];
  const sessionKey = `${p.id}_${state.currentWeek}_${state.currentDayIdx}`;
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ name:"", sets:"3", reps:"10", unit:"kg" });

  const items = getSessionExercises(state, p.id, state.currentWeek, state.currentDayIdx, day.exercises);

  const addExercise = () => {
    if (!draft.name.trim()) return;
    update(prev => {
      const existing = prev.customExercises[sessionKey] || [];
      return {
        ...prev,
        customExercises: { ...prev.customExercises, [sessionKey]: [...existing, { ...draft }] }
      };
    });
    setDraft({ name:"", sets:"3", reps:"10", unit:"kg" });
    setShowAdd(false);
  };

  const removeExercise = (item) => {
    update(prev => {
      if (item.isCustom) {
        const existing = [...(prev.customExercises[sessionKey] || [])];
        existing.splice(item.customIdx, 1);
        return { ...prev, customExercises: { ...prev.customExercises, [sessionKey]: existing } };
      } else {
        const existingRemoved = prev.removedExercises[sessionKey] || [];
        return { ...prev, removedExercises: { ...prev.removedExercises, [sessionKey]: [...existingRemoved, item.idx] } };
      }
    });
  };

  return (
    <div style={s.phone}>
      <div style={s.statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={s.header}>
        <div style={s.iconBtn(false)} onClick={() => update({ view:"program" })}>←</div>
        <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:16, color:C.washi, textAlign:"center"}}>
          <div>{day.name}</div>
          <div style={{fontSize:11, color:C.mist}}>Wk {state.currentWeek} · Session {state.currentDayIdx+1}</div>
        </div>
        <div style={s.iconBtn(false)} onClick={() => update({ view:"logger" })}>
          <span style={{fontSize:12}}>Log</span>
        </div>
      </div>

      <div style={s.divider} />

      <div style={{padding:"0 26px 100px"}}>
        {items.map((item) => {
          const overrideKey = `${p.id}_${state.currentWeek}_${state.currentDayIdx}_${item.idx}`;
          const exToShow = item.isCustom ? item.ex : (state.overrides[overrideKey] || item.ex);
          return (
            <ExercisePreviewCard key={item.idx} ex={exToShow} originalEx={item.ex} idx={item.idx}
              color={p.color} isCustom={item.isCustom}
              onSwap={(newEx) => {
                if (item.isCustom) {
                  update(prev => {
                    const existing = [...(prev.customExercises[sessionKey] || [])];
                    existing[item.customIdx] = newEx;
                    return { ...prev, customExercises: { ...prev.customExercises, [sessionKey]: existing } };
                  });
                } else {
                  update(prev => ({ ...prev, overrides: { ...prev.overrides, [overrideKey]: newEx } }));
                }
              }}
              onRemove={() => removeExercise(item)} />
          );
        })}

        {/* Add exercise */}
        {!showAdd ? (
          <button onClick={() => setShowAdd(true)}
            style={{width:"100%", padding:"12px 0", borderRadius:12,
              border:`1px dashed ${p.color}66`, background:"none",
              color:p.color, fontSize:11, letterSpacing:"0.1em",
              textTransform:"uppercase", cursor:"pointer", marginBottom:14,
              fontFamily:"'DM Sans',sans-serif"}}>
            + Add Your Own Exercise
          </button>
        ) : (
          <div style={{...s.card(p.color+"55"), marginBottom:14}}>
            <div style={{fontSize:10, color:p.color, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:10}}>
              New Exercise
            </div>
            {[["Exercise name","name"],["Sets","sets"],["Reps / Duration","reps"],["Unit (kg/km/bw)","unit"]].map(([label,field]) => (
              <div key={field} style={{marginBottom:8}}>
                <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3}}>{label}</div>
                <input value={draft[field]} onChange={e => setDraft({...draft,[field]:e.target.value})}
                  placeholder={field==="name" ? "e.g. Cable Lateral Raise" : ""}
                  style={{width:"100%", background:C.ash, border:`1px solid ${C.smoke}`,
                    borderRadius:8, padding:"7px 10px", color:C.washi, fontSize:12,
                    fontFamily:"'DM Sans',sans-serif", outline:"none"}} />
              </div>
            ))}
            <div style={{display:"flex", gap:8, marginTop:6}}>
              <button onClick={addExercise} style={{flex:1, padding:"8px 0", borderRadius:8, border:"none",
                background:p.color, color:"#fff", fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
                Add to Session
              </button>
              <button onClick={() => { setShowAdd(false); setDraft({ name:"", sets:"3", reps:"10", unit:"kg" }); }}
                style={{padding:"8px 14px", borderRadius:8, border:`1px solid ${C.smoke}`,
                  background:C.ash, color:C.mist, fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <button onClick={() => update({ view:"logger" })}
          style={{width:"100%", padding:"14px 0", borderRadius:12, border:"none",
            background:p.color, color:"#fff", fontSize:12, letterSpacing:"0.12em",
            textTransform:"uppercase", cursor:"pointer", marginTop:8,
            fontFamily:"'DM Sans',sans-serif"}}>
          Begin Logging →
        </button>
      </div>

      <BottomNav active="move" onNav={onNav} />
    </div>
  );
}

function ExercisePreviewCard({ ex, originalEx, idx, color, isCustom, onSwap, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ ...ex });

  const save = () => { onSwap(draft); setEditing(false); };

  return (
    <div style={{...s.card(), marginBottom:10}}>
      {!editing ? (
        <div style={{display:"flex", alignItems:"center", gap:12}}>
          <div style={{width:28, height:28, borderRadius:"50%", background:C.ash,
            border:`1px solid ${color}55`, display:"flex", alignItems:"center",
            justifyContent:"center", fontSize:isCustom?13:11, color:color, fontWeight:500, flexShrink:0}}>
            {isCustom ? "✦" : (typeof idx === "number" ? idx+1 : "·")}
          </div>
          <div style={{flex:1}}>
            <div style={{display:"flex", alignItems:"center", gap:6}}>
              <span style={{fontSize:13, fontWeight:400, color:C.washi}}>{ex.name}</span>
              {isCustom && (
                <span style={{fontSize:8, letterSpacing:"0.08em", textTransform:"uppercase",
                  color:color, background:color+"18", padding:"2px 6px", borderRadius:99}}>
                  Custom
                </span>
              )}
            </div>
            <div style={{fontSize:10, color:C.mist, marginTop:2}}>{ex.sets} sets · {ex.reps} {ex.unit}</div>
            {ex.notes && <div style={{fontSize:10, color:color, opacity:0.7, marginTop:2, fontStyle:"italic"}}>{ex.notes}</div>}
          </div>
          <button onClick={() => { setDraft({...ex}); setEditing(true); }}
            style={{background:"none", border:"none", color:C.mist, cursor:"pointer", fontSize:14, padding:4}}>
            ✎
          </button>
          <button onClick={onRemove}
            style={{background:"none", border:"none", color:C.mist, cursor:"pointer", fontSize:14, padding:4, opacity:0.6}}>
            ✕
          </button>
        </div>
      ) : (
        <div>
          <div style={{fontSize:10, color:color, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:10}}>
            Edit Exercise
          </div>
          {[["Exercise name","name"],["Sets","sets"],["Reps / Duration","reps"],["Unit (kg/km/bw)","unit"]].map(([label,field]) => (
            <div key={field} style={{marginBottom:8}}>
              <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3}}>{label}</div>
              <input value={draft[field]} onChange={e => setDraft({...draft,[field]:e.target.value})}
                style={{width:"100%", background:C.ash, border:`1px solid ${C.smoke}`,
                  borderRadius:8, padding:"7px 10px", color:C.washi, fontSize:12,
                  fontFamily:"'DM Sans',sans-serif", outline:"none"}} />
            </div>
          ))}
          <div style={{display:"flex", gap:8, marginTop:6}}>
            <button onClick={save} style={{flex:1, padding:"8px 0", borderRadius:8, border:"none",
              background:color, color:"#fff", fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
              Save
            </button>
            {!isCustom && (
              <button onClick={() => { onSwap(originalEx); setEditing(false); }}
                style={{flex:1, padding:"8px 0", borderRadius:8, border:`1px solid ${C.smoke}`,
                  background:C.ash, color:C.mist, fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
                Reset
              </button>
            )}
            <button onClick={() => setEditing(false)}
              style={{padding:"8px 12px", borderRadius:8, border:`1px solid ${C.smoke}`,
                background:C.ash, color:C.mist, fontSize:11, cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── LOGGER VIEW ───────────────────────────────────────────────────────────────
function LoggerView({ program, state, update, onNav }) {
  const p = program;
  const week = p.weeks[state.currentWeek - 1];
  const day  = week.days[state.currentDayIdx];
  const logKey = `${p.id}_${state.currentWeek}_${state.currentDayIdx}`;
  const existingLog = state.logs[logKey] || {};

  const sessionItems = getSessionExercises(state, p.id, state.currentWeek, state.currentDayIdx, day.exercises);

  const initSets = (ex) => Array.from({ length: +ex.sets || 1 }, (_, i) =>
    existingLog.sets?.[i] || { reps: "", weight: "" }
  );

  const allExercises = sessionItems.map((item) => {
    const overrideKey = `${p.id}_${state.currentWeek}_${state.currentDayIdx}_${item.idx}`;
    return item.isCustom ? item.ex : (state.overrides[overrideKey] || item.ex);
  });

  const [setLogs, setSetLogs] = useState(() => allExercises.map(ex => initSets(ex)));
  const [note, setNote] = useState(existingLog.note || "");
  const [saved, setSaved] = useState(false);

  const updateSet = (exIdx, setIdx, field, val) => {
    setSetLogs(prev => {
      const next = prev.map(s => [...s]);
      next[exIdx][setIdx] = { ...next[exIdx][setIdx], [field]: val };
      return next;
    });
  };

  const addSet = (exIdx) => {
    setSetLogs(prev => {
      const next = prev.map(s => [...s]);
      next[exIdx] = [...next[exIdx], { reps:"", weight:"" }];
      return next;
    });
  };

  const removeSet = (exIdx, setIdx) => {
    setSetLogs(prev => {
      const next = prev.map(s => [...s]);
      if (next[exIdx].length > 1) next[exIdx] = next[exIdx].filter((_,i) => i !== setIdx);
      return next;
    });
  };

  const save = (completed) => {
    update(prev => ({
      ...prev,
      logs: {
        ...prev.logs,
        [logKey]: { completed, note, sets: setLogs.flat(), exercises: setLogs }
      }
    }));
    setSaved(true);
    setTimeout(() => { update({ view:"program" }); }, 800);
  };

  return (
    <div style={s.phone}>
      <div style={s.statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={s.header}>
        <div style={s.iconBtn(false)} onClick={() => update({ view:"program" })}>←</div>
        <div style={{textAlign:"center"}}>
          <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:16, color:C.washi}}>{day.name}</div>
          <div style={{fontSize:10, color:C.mist}}>Wk {state.currentWeek} · Log session</div>
        </div>
        <div style={{width:36}} />
      </div>

      <div style={s.divider} />

      <div style={{padding:"0 26px 140px"}}>
        <div onClick={() => update({ view:"session" })}
          style={{textAlign:"right", fontSize:10, color:p.color, letterSpacing:"0.08em",
            textTransform:"uppercase", cursor:"pointer", marginBottom:10, opacity:0.8}}>
          + Add exercise to this session
        </div>
        {allExercises.map((ex, ei) => (
          <div key={ei} style={{...s.card(p.color+"33"), marginBottom:12}}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10}}>
              <div>
                <div style={{display:"flex", alignItems:"center", gap:6, marginBottom:1}}>
                  <span style={{fontSize:13, fontWeight:400, color:C.washi}}>{ex.name}</span>
                  {sessionItems[ei]?.isCustom && (
                    <span style={{fontSize:8, letterSpacing:"0.08em", textTransform:"uppercase",
                      color:p.color, background:p.color+"18", padding:"2px 6px", borderRadius:99}}>
                      Custom
                    </span>
                  )}
                </div>
                <div style={{fontSize:10, color:C.mist}}>Target: {ex.sets}×{ex.reps} {ex.unit}</div>
              </div>
              <div style={{fontSize:9, color:p.color, letterSpacing:"0.1em", textTransform:"uppercase",
                background:p.color+"18", padding:"3px 8px", borderRadius:99}}>
                {setLogs[ei]?.length || 0} sets
              </div>
            </div>

            {/* Set header */}
            <div style={{display:"grid", gridTemplateColumns:"30px 1fr 1fr 30px", gap:6,
              marginBottom:6, padding:"0 2px"}}>
              {["Set","Reps",ex.unit==="bw"?"Notes":"Weight",""].map((h,i) => (
                <div key={i} style={{fontSize:9, color:C.mist, letterSpacing:"0.1em",
                  textTransform:"uppercase", textAlign: i===0||i===3 ? "center":"left"}}>
                  {h}
                </div>
              ))}
            </div>

            {setLogs[ei]?.map((set, si) => (
              <div key={si} style={{display:"grid", gridTemplateColumns:"30px 1fr 1fr 30px",
                gap:6, marginBottom:6, alignItems:"center"}}>
                <div style={{textAlign:"center", fontSize:12, color:p.color, fontWeight:500}}>{si+1}</div>
                <input
                  type="text" inputMode="numeric" placeholder="—"
                  value={set.reps}
                  onChange={e => updateSet(ei, si, "reps", e.target.value)}
                  style={{background:C.ash, border:`1px solid ${C.smoke}`, borderRadius:8,
                    padding:"7px 8px", color:C.washi, fontSize:12, textAlign:"center",
                    fontFamily:"'DM Sans',sans-serif", outline:"none", width:"100%"}} />
                <input
                  type="text" inputMode="decimal" placeholder="—"
                  value={set.weight}
                  onChange={e => updateSet(ei, si, "weight", e.target.value)}
                  style={{background:C.ash, border:`1px solid ${C.smoke}`, borderRadius:8,
                    padding:"7px 8px", color:C.washi, fontSize:12, textAlign:"center",
                    fontFamily:"'DM Sans',sans-serif", outline:"none", width:"100%"}} />
                <button onClick={() => removeSet(ei, si)}
                  style={{background:"none", border:"none", color:C.mist, cursor:"pointer",
                    fontSize:14, textAlign:"center", padding:0, lineHeight:1}}>
                  ✕
                </button>
              </div>
            ))}

            <button onClick={() => addSet(ei)}
              style={{width:"100%", padding:"7px 0", borderRadius:8,
                border:`1px dashed ${p.color}55`, background:"none",
                color:p.color, fontSize:10, letterSpacing:"0.1em",
                textTransform:"uppercase", cursor:"pointer", marginTop:4,
                fontFamily:"'DM Sans',sans-serif", opacity:0.7}}>
              + Add set
            </button>
          </div>
        ))}

        {/* Session note */}
        <div style={{marginBottom:16}}>
          <div style={{fontSize:10, color:C.mist, letterSpacing:"0.1em",
            textTransform:"uppercase", marginBottom:6}}>Session note</div>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="How did it feel? Any PRs? What to adjust next week..."
            rows={3}
            style={{width:"100%", background:C.charcoal, border:`1px solid ${C.smoke}`,
              borderRadius:10, padding:"10px 12px", color:C.washi, fontSize:12,
              fontFamily:"'DM Sans',sans-serif", outline:"none", resize:"none",
              lineHeight:1.5}} />
        </div>

        {/* Save buttons */}
        {saved ? (
          <div style={{textAlign:"center", padding:"16px 0", color:p.color,
            fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:18, fontStyle:"italic"}}>
            Session saved ✓
          </div>
        ) : (
          <div style={{display:"flex", gap:10}}>
            <button onClick={() => save(true)}
              style={{flex:2, padding:"13px 0", borderRadius:12, border:"none",
                background:p.color, color:"#fff", fontSize:11, letterSpacing:"0.12em",
                textTransform:"uppercase", cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
              ✓ Complete Session
            </button>
            <button onClick={() => save(false)}
              style={{flex:1, padding:"13px 0", borderRadius:12,
                border:`1px solid ${C.smoke}`, background:C.ash,
                color:C.mist, fontSize:11, letterSpacing:"0.08em",
                textTransform:"uppercase", cursor:"pointer", fontFamily:"'DM Sans',sans-serif"}}>
              Save Draft
            </button>
          </div>
        )}
      </div>

      <BottomNav active="move" onNav={onNav} />
    </div>
  );
}



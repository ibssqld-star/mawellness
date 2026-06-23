import { BottomNav } from "../shared.jsx"
import { useState, useEffect, useCallback, useRef } from "react"

// ── Design tokens ─────────────────────────────────────────────────────────────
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
  indigo:    "#2D3A5A",   // deep night — sleep
  violet:    "#4A3D6B",   // meditation purple
  ice:       "#2A5568",   // cold therapy
  ember:     "#7A3520",   // heat therapy
};

const FD = "'Cormorant Garamond', Georgia, serif";
const FB = "'DM Sans', system-ui, sans-serif";

// ── Shared styles ─────────────────────────────────────────────────────────────
const ph  = { width:"100%", maxWidth:420, margin:"0 auto", background:C.sumi,
               minHeight:"100vh", fontFamily:FB, fontWeight:300, color:C.washi };
const sb  = { display:"flex", justifyContent:"space-between", padding:"16px 26px 8px",
               fontSize:12, fontWeight:500, color:C.mist };
const hdr = { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 26px 0" };
const div0 = { margin:"14px 26px 0", height:1,
               background:`linear-gradient(to right,transparent,${C.smoke} 30%,${C.smoke} 70%,transparent)` };
const sec = (pb=12) => ({ padding:`18px 26px ${pb}px`, display:"flex",
               justifyContent:"space-between", alignItems:"baseline" });
const h2s = { fontFamily:FD, fontSize:18, fontWeight:400, letterSpacing:"0.04em", color:C.washi };
const ibtn = (active, color=C.torii) => ({
  width:36, height:36, borderRadius:"50%", border:`1px solid ${active?color:C.smoke}`,
  background:active?color:C.ash, display:"flex", alignItems:"center", justifyContent:"center",
  cursor:"pointer", fontSize:15, color:active?"#fff":C.mist, flexShrink:0,
});
const card = (borderColor=C.smoke, extra={}) => ({
  background:C.charcoal, border:`1px solid ${borderColor}`,
  borderRadius:16, padding:"16px", marginBottom:12, ...extra,
});

// ── Sleep stages data (static demo) ──────────────────────────────────────────
const SLEEP_HISTORY = [
  { day:"Mon", hours:7.2, quality:82 },
  { day:"Tue", hours:6.5, quality:68 },
  { day:"Wed", hours:8.1, quality:91 },
  { day:"Thu", hours:7.8, quality:88 },
  { day:"Fri", hours:6.2, quality:62 },
  { day:"Sat", hours:8.4, quality:94 },
  { day:"今",  hours:7.2, quality:78, today:true },
];

const SLEEP_STAGES = [
  { label:"Awake",  pct:5,  color:C.mist,   kanji:"覚" },
  { label:"Light",  pct:45, color:C.indigo,  kanji:"浅" },
  { label:"Deep",   pct:22, color:"#4A6FA5", kanji:"深" },
  { label:"REM",    pct:28, color:C.violet,  kanji:"夢" },
];

// ── Mobility routines ─────────────────────────────────────────────────────────
const MOBILITY_ROUTINES = [
  {
    id:"morning", name:"Morning Awaken", kanji:"朝", duration:"12 min",
    emoji:"🌅", color:C.gold, desc:"Gentle full-body flow to wake the joints and breath before the day begins.",
    moves:[
      { name:"Cat-Cow", duration:"60 sec", notes:"Slow spinal wave. 4-count each direction." },
      { name:"Thread the Needle", duration:"45 sec each", notes:"Thoracic rotation — feel the opening." },
      { name:"Hip 90/90 Stretch", duration:"60 sec each", notes:"External & internal rotation. Breathe into the hip." },
      { name:"World's Greatest Stretch", duration:"45 sec each", notes:"Lunge + twist + reach. Full chain." },
      { name:"Doorway Chest Opener", duration:"30 sec each", notes:"Arms at 90°. Lean forward slowly." },
      { name:"Neck Rolls", duration:"60 sec", notes:"Half circles only — no full circles." },
      { name:"Standing Forward Fold", duration:"60 sec", notes:"Soft knees. Let gravity do the work." },
    ],
  },
  {
    id:"post-run", name:"Post-Run Reset", kanji:"走", duration:"15 min",
    emoji:"🏃", color:C.torii, desc:"Targeted lower-body release after any run or walk. Essential for longevity.",
    moves:[
      { name:"Standing Quad Stretch", duration:"45 sec each", notes:"Pull heel to glute. Stand tall." },
      { name:"Pigeon Pose", duration:"90 sec each", notes:"Key for runners. Don't rush." },
      { name:"Seated Hamstring Stretch", duration:"60 sec each", notes:"Flex foot. Long spine." },
      { name:"Calf Foam Roll", duration:"60 sec each", notes:"Pause on tender spots." },
      { name:"IT Band Roll", duration:"60 sec each", notes:"Side of thigh — slow passes." },
      { name:"Supine Hip Flexor", duration:"60 sec each", notes:"Lying 90/90, let hip sink." },
      { name:"Ankle Circles", duration:"30 sec each", notes:"Both directions. 10 each way." },
    ],
  },
  {
    id:"evening", name:"Evening Release", kanji:"夜", duration:"18 min",
    emoji:"🌙", color:C.violet, desc:"A slow, parasympathetic routine to signal the body that the day is ending.",
    moves:[
      { name:"Legs Up the Wall", duration:"3 min", notes:"Viparita karani. Pure restoration." },
      { name:"Supine Twist", duration:"90 sec each", notes:"Arms wide. Breathe out tension." },
      { name:"Butterfly Stretch", duration:"90 sec", notes:"Soles together. Gravity only — no forcing." },
      { name:"Child's Pose", duration:"2 min", notes:"Arms extended or at sides. Melt downward." },
      { name:"Happy Baby", duration:"60 sec", notes:"Rock gently. Release lower back." },
      { name:"Savasana Breathwork", duration:"3 min", notes:"4-7-8 breathing. Eyes closed." },
    ],
  },
  {
    id:"desk", name:"Desk Decompression", kanji:"机", duration:"8 min",
    emoji:"💻", color:C.moss, desc:"Quick office-friendly sequence for neck, shoulders and hip flexors after long sitting.",
    moves:[
      { name:"Chin Tucks", duration:"30 sec", notes:"10 reps. Retract, don't tilt." },
      { name:"Shoulder Blade Squeeze", duration:"30 sec", notes:"Hold 5 sec each squeeze. 10 reps." },
      { name:"Seated Spinal Twist", duration:"45 sec each", notes:"Hand on opposite knee." },
      { name:"Hip Flexor Lunge Stretch", duration:"45 sec each", notes:"One knee down. Tuck pelvis." },
      { name:"Wrist Circles", duration:"30 sec", notes:"Both directions. Often forgotten." },
    ],
  },
];

// ── Breathwork protocols ──────────────────────────────────────────────────────
const BREATH_PROTOCOLS = [
  {
    id:"478", name:"4-7-8 Calm", kanji:"静", color:C.violet,
    emoji:"🫁", desc:"Activates the parasympathetic nervous system. Use before sleep or in moments of stress.",
    phases:[
      { label:"Inhale",   seconds:4,  color:C.indigo },
      { label:"Hold",     seconds:7,  color:C.violet },
      { label:"Exhale",   seconds:8,  color:C.moss   },
    ],
    rounds:4,
  },
  {
    id:"box", name:"Box Breathing", kanji:"箱", color:C.ocean||"#3A6B7A",
    emoji:"⬜", desc:"Used by special forces for stress regulation. Equal-sided breathing that resets the nervous system.",
    phases:[
      { label:"Inhale",      seconds:4, color:C.indigo },
      { label:"Hold in",     seconds:4, color:C.gold   },
      { label:"Exhale",      seconds:4, color:C.moss   },
      { label:"Hold out",    seconds:4, color:C.mist   },
    ],
    rounds:5,
  },
  {
    id:"wim", name:"Energising Breath", kanji:"力", color:C.torii,
    emoji:"🔥", desc:"30 deep power breaths followed by a breath hold. Raises energy and alkalinity. Do seated.",
    phases:[
      { label:"Power breaths", seconds:30, color:C.torii },
      { label:"Hold",          seconds:30, color:C.gold  },
      { label:"Recovery",      seconds:10, color:C.moss  },
    ],
    rounds:3,
  },
  {
    id:"nadi", name:"Nadi Shodhana", kanji:"禅", color:C.moss,
    emoji:"🌿", desc:"Alternate nostril breathing. Balances left and right hemispheres. Traditional pranayama.",
    phases:[
      { label:"Inhale left",  seconds:4, color:C.moss   },
      { label:"Hold",         seconds:4, color:C.gold   },
      { label:"Exhale right", seconds:4, color:C.indigo },
      { label:"Inhale right", seconds:4, color:C.indigo },
      { label:"Hold",         seconds:4, color:C.gold   },
      { label:"Exhale left",  seconds:4, color:C.moss   },
    ],
    rounds:6,
  },
];

// ── Thermal protocols ─────────────────────────────────────────────────────────
const THERMAL = [
  {
    id:"cold", name:"Cold Immersion", kanji:"冷", emoji:"🧊", color:C.ice,
    subtitle:"Vasoconstriction · Dopamine · Alertness",
    protocols:[
      { name:"Cold Shower Finish",  duration:"30–60 sec", temp:"Cold tap",    benefit:"Daily practice. End every shower cold." },
      { name:"Progressive Cold",    duration:"2–3 min",   temp:"15–18°C",     benefit:"Build tolerance. 3× per week." },
      { name:"Full Cold Immersion", duration:"5–10 min",  temp:"10–15°C",     benefit:"Maximum benefit. 2–3× per week." },
    ],
    science:"Cold exposure increases norepinephrine by up to 300%, boosts dopamine for hours, and accelerates muscle recovery by reducing inflammation.",
    warning:"Never hyperventilate before cold water immersion. Always seated or supervised.",
  },
  {
    id:"heat", name:"Heat Therapy", kanji:"熱", emoji:"🔥", color:C.ember,
    subtitle:"Vasodilation · Growth hormone · Deep rest",
    protocols:[
      { name:"Post-Workout Sauna",  duration:"15–20 min", temp:"80–90°C",   benefit:"Growth hormone spike. 3–4× per week." },
      { name:"Finnish Protocol",    duration:"3 × 15 min", temp:"80–100°C", benefit:"Heat → cold contrast. Deep recovery." },
      { name:"Infrared Sauna",      duration:"30–45 min", temp:"50–60°C",   benefit:"Gentler. Collagen, detox, deep tissue." },
    ],
    science:"Regular sauna use (4×/week) reduces all-cause mortality risk by 40%. Heat shock proteins repair cellular damage and improve cardiovascular health.",
    warning:"Stay hydrated. Exit if dizzy. Avoid alcohol before sauna.",
  },
  {
    id:"contrast", name:"Contrast Therapy", kanji:"対", emoji:"⚡", color:C.gold,
    subtitle:"The Japanese & Nordic practice of extremes",
    protocols:[
      { name:"Shower Contrast",   duration:"10 min total", temp:"Hot→Cold cycles", benefit:"3 cycles: 3 min hot / 1 min cold." },
      { name:"Sauna + Cold Pool", duration:"45 min total", temp:"90°C → 12°C",    benefit:"3 rounds. Finish cold. Sento tradition." },
    ],
    science:"Contrast therapy amplifies the benefits of both heat and cold by maximising vascular pump effect and nervous system response.",
    warning:"Not recommended for those with heart conditions without medical clearance.",
  },
];

// ── Storage ───────────────────────────────────────────────────────────────────
const KEY = "ma-rest-state";
function load()  { try { return JSON.parse(localStorage.getItem(KEY))||null; } catch { return null; } }
function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

// ═════════════════════════════════════════════════════════════════════════════
export default function RestScreen({ onNav }) {
  const init = load() || {
    view:       "dashboard",
    sleepHours: 7.2,
    sleepQuality: 78,
    bedtime:    "22:45",
    wakeTime:   "06:00",
    thermalLog: [],        // [{id, date, protocol}]
    mobilityLog:[],        // [{id, date}]
    breathLog:  [],        // [{id, date, rounds}]
    activeRoutine: null,
    activeBreath:  null,
    activeThermal: null,
  };

  const [st, setSt] = useState(init);
  const upd = useCallback((patch) => setSt(prev => {
    const next = typeof patch==="function"?patch(prev):{...prev,...patch};
    save(next); return next;
  }), []);

  const today = new Date().toISOString().split("T")[0];

  if (st.view==="mobility")   return <MobilityView st={st} upd={upd} today={today} onNav={onNav}/>;
  if (st.view==="breathwork") return <BreathworkView st={st} upd={upd} today={today} onNav={onNav}/>;
  if (st.view==="thermal")    return <ThermalView st={st} upd={upd} today={today} onNav={onNav}/>;
  if (st.view==="routine")    return <RoutinePlayer st={st} upd={upd} today={today} onNav={onNav}/>;
  if (st.view==="breath-session") return <BreathSession st={st} upd={upd} today={today} onNav={onNav}/>;
  return <DashboardView st={st} upd={upd} today={today} onNav={onNav}/>;
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function DashboardView({ st, upd, today, onNav }) {
  const [editSleep, setEditSleep] = useState(false);
  const [sleepDraft, setSleepDraft] = useState({ hours: st.sleepHours, quality: st.sleepQuality, bed: st.bedtime, wake: st.wakeTime });

  const saveSleep = () => {
    upd({ sleepHours:+sleepDraft.hours, sleepQuality:+sleepDraft.quality, bedtime:sleepDraft.bed, wakeTime:sleepDraft.wake });
    setEditSleep(false);
  };

  const qualityColor = st.sleepQuality>=80 ? C.moss : st.sleepQuality>=60 ? C.gold : C.torii;
  const qualityWord  = st.sleepQuality>=80 ? "Restorative" : st.sleepQuality>=60 ? "Fair" : "Poor";

  const todayMobility = st.mobilityLog.filter(l=>l.date===today).length;
  const todayBreath   = st.breathLog.filter(l=>l.date===today).length;
  const todayThermal  = st.thermalLog.filter(l=>l.date===today).length;

  return (
    <div style={ph}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={{fontFamily:FD, fontSize:22, fontWeight:300, letterSpacing:"0.14em"}}>
          <span style={{color:C.indigo}}>眠</span> Rest & Recovery
        </div>
        <div style={{fontSize:11, color:C.mist, letterSpacing:"0.06em", fontStyle:"italic"}}>静寂</div>
      </div>

      {/* ── Sleep card ── */}
      <div style={{margin:"16px 26px 0", ...card(C.indigo+"66", {})}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14}}>
          <div>
            <div style={{fontSize:9, color:C.indigo, letterSpacing:"0.18em",
              textTransform:"uppercase", marginBottom:6}}>Last night · 睡眠</div>
            <div style={{display:"flex", alignItems:"baseline", gap:8}}>
              <span style={{fontFamily:FD, fontSize:42, fontWeight:300, color:C.washi, lineHeight:1}}>
                {st.sleepHours}
              </span>
              <span style={{fontSize:14, color:C.mist}}>hrs</span>
            </div>
            <div style={{display:"flex", alignItems:"center", gap:8, marginTop:4}}>
              <span style={{fontSize:12, color:qualityColor}}>{qualityWord}</span>
              <span style={{fontSize:12, color:C.mist}}>·</span>
              <span style={{fontSize:12, color:C.mist}}>{st.sleepQuality}% quality</span>
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:10, color:C.mist, marginBottom:4}}>🌙 {st.bedtime}</div>
            <div style={{fontSize:10, color:C.mist, marginBottom:10}}>🌅 {st.wakeTime}</div>
            <div style={{...ibtn(false), margin:"0 0 0 auto", fontSize:12}}
              onClick={() => setEditSleep(!editSleep)}>✎</div>
          </div>
        </div>

        {/* Sleep quality bar */}
        <div style={{marginBottom:14}}>
          <div style={{height:6, background:C.smoke, borderRadius:99, overflow:"hidden"}}>
            <div style={{height:"100%", width:`${st.sleepQuality}%`,
              background:`linear-gradient(to right,${C.indigo},${qualityColor})`,
              borderRadius:99, transition:"width 0.5s"}}/>
          </div>
        </div>

        {/* Sleep stages */}
        <div style={{display:"flex", gap:0, borderRadius:8, overflow:"hidden", height:28, marginBottom:12}}>
          {SLEEP_STAGES.map((s,i) => (
            <div key={i} style={{width:`${s.pct}%`, background:s.color,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:9, color:"rgba(255,255,255,0.7)", letterSpacing:"0.06em",
              flexShrink:0}}>
              {s.pct>8 ? s.label : ""}
            </div>
          ))}
        </div>
        <div style={{display:"flex", gap:12, flexWrap:"wrap"}}>
          {SLEEP_STAGES.map((s,i) => (
            <div key={i} style={{display:"flex", alignItems:"center", gap:5, fontSize:10}}>
              <div style={{width:8, height:8, borderRadius:"50%", background:s.color}}/>
              <span style={{color:C.mist}}>{s.label}</span>
              <span style={{color:C.washi}}>{s.pct}%</span>
              <span style={{color:s.color, opacity:0.6, fontSize:12}}>{s.kanji}</span>
            </div>
          ))}
        </div>

        {/* Inline edit */}
        {editSleep && (
          <div style={{marginTop:14, paddingTop:14, borderTop:`1px solid ${C.smoke}`}}>
            <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10}}>
              {[["Hours slept","hours","decimal"],["Quality (0-100)","quality","numeric"],
                ["Bedtime","bed","time"],["Wake time","wake","time"]].map(([l,f,t])=>(
                <div key={f}>
                  <div style={{fontSize:9,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:3}}>{l}</div>
                  <input type={t==="time"?"time":"text"} inputMode={t}
                    value={sleepDraft[f]}
                    onChange={e=>setSleepDraft({...sleepDraft,[f]:e.target.value})}
                    style={{width:"100%",background:C.ash,border:`1px solid ${C.smoke}`,borderRadius:8,
                      padding:"7px 8px",color:C.washi,fontSize:12,fontFamily:FB,outline:"none"}}/>
                </div>
              ))}
            </div>
            <button onClick={saveSleep}
              style={{width:"100%",padding:"9px",borderRadius:10,border:"none",
                background:C.indigo,color:"#fff",fontSize:11,letterSpacing:"0.1em",
                textTransform:"uppercase",cursor:"pointer",fontFamily:FB}}>
              Save Sleep Log
            </button>
          </div>
        )}
      </div>

      {/* Sleep history mini chart */}
      <div style={{padding:"0 26px"}}>
        <div style={{display:"flex", gap:6, alignItems:"flex-end", height:60, marginTop:12}}>
          {SLEEP_HISTORY.map((d,i) => {
            const h = (d.hours/10)*56;
            const col = d.today ? C.gold : d.hours>=7.5 ? C.moss : d.hours>=6.5 ? C.indigo : C.torii;
            return (
              <div key={i} style={{flex:1, display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"flex-end", gap:4}}>
                <div style={{fontSize:8, color:d.today?C.gold:C.mist}}>{d.hours}h</div>
                <div style={{width:"100%", height:h, background:col,
                  borderRadius:"3px 3px 0 0", opacity:d.today?1:0.6,
                  outline: d.today?`1px solid ${C.gold}`:""}}/>
                <div style={{fontSize:9, color:d.today?C.gold:C.mist}}>{d.day}</div>
              </div>
            );
          })}
        </div>
        <div style={{fontSize:9, color:C.mist, textAlign:"center", marginTop:6, fontStyle:"italic"}}>
          7-day sleep history · target 7.5h
        </div>
      </div>

      <div style={div0}/>

      {/* Recovery pillars */}
      <div style={sec(12)}><span style={h2s}>Recovery Pillars · 回復</span></div>
      <div style={{padding:"0 26px", display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:4}}>
        {[
          { label:"Mobility", kanji:"柔", icon:"🤸", color:C.gold,
            done:todayMobility, view:"mobility", sub:`${MOBILITY_ROUTINES.length} routines` },
          { label:"Breathwork", kanji:"息", icon:"🫁", color:C.violet,
            done:todayBreath, view:"breathwork", sub:`${BREATH_PROTOCOLS.length} protocols` },
          { label:"Thermal", kanji:"温", icon:"♨️", color:C.ember,
            done:todayThermal, view:"thermal", sub:"3 modalities" },
        ].map(p => (
          <div key={p.label} onClick={() => upd({ view:p.view })}
            style={{background:C.charcoal, border:`1px solid ${p.done?p.color+"66":C.smoke}`,
              borderTop:`3px solid ${p.color}`, borderRadius:14, padding:"14px 12px",
              cursor:"pointer", textAlign:"center"}}>
            <div style={{fontSize:22, marginBottom:6}}>{p.icon}</div>
            <div style={{fontFamily:FD, fontSize:15, color:C.washi, marginBottom:2}}>{p.label}</div>
            <div style={{fontSize:9, color:C.mist, marginBottom:8}}>{p.sub}</div>
            {p.done > 0
              ? <div style={{fontSize:9, color:p.color, letterSpacing:"0.08em"}}>✓ Done today</div>
              : <div style={{fontSize:9, color:C.mist, opacity:0.6}}>Tap to explore</div>}
          </div>
        ))}
      </div>

      <div style={div0}/>

      {/* Tonight's wind-down */}
      <div style={sec(10)}><span style={h2s}>Wind-Down · 就寝準備</span></div>
      <div style={{padding:"0 26px 100px"}}>
        <div style={{fontSize:10, color:C.mist, fontStyle:"italic", marginBottom:12, lineHeight:1.6}}>
          A sequence for the hour before sleep. Follow in order.
        </div>
        {[
          { time:"60 min before", act:"Dim all lights. Switch to warm tones only.", icon:"🕯", done:false },
          { time:"45 min before", act:"Evening mobility routine — 18 min.", icon:"🤸", done:false, action:()=>upd({view:"routine", activeRoutine:"evening"}) },
          { time:"30 min before", act:"4-7-8 breathwork — 4 rounds.", icon:"🫁", done:false, action:()=>upd({view:"breath-session", activeBreath:"478"}) },
          { time:"20 min before", act:"No screens. Journal or read paper only.", icon:"📖", done:false },
          { time:"10 min before", act:"Cold face rinse or cool shower. Lower core temp.", icon:"💧", done:false },
          { time:"Bedtime",       act:"Legs up wall — 3 min. Then sleep.", icon:"🌙", done:false },
        ].map((w,i) => (
          <div key={i} onClick={w.action}
            style={{display:"flex", alignItems:"flex-start", gap:12,
              padding:"10px 0", borderBottom:`1px solid ${C.smoke}`,
              cursor:w.action?"pointer":"default", opacity:1}}>
            <div style={{fontSize:18, lineHeight:1, flexShrink:0, paddingTop:2}}>{w.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:9, letterSpacing:"0.12em", textTransform:"uppercase",
                color:C.indigo, marginBottom:2}}>{w.time}</div>
              <div style={{fontSize:12, color:C.washi, lineHeight:1.4}}>{w.act}</div>
            </div>
            {w.action && <div style={{fontSize:12, color:C.mist, paddingTop:4}}>›</div>}
          </div>
        ))}
      </div>

      <BottomNav active="rest" onNav={onNav} />
    </div>
  );
}

// ── MOBILITY VIEW ─────────────────────────────────────────────────────────────
function MobilityView({ st, upd, today, onNav }) {
  return (
    <div style={ph}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={ibtn(false)} onClick={() => upd({ view:"dashboard" })}>←</div>
        <div style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi}}>
          <span style={{color:C.gold}}>柔</span> Mobility
        </div>
        <div style={{width:36}}/>
      </div>

      <div style={{padding:"10px 26px 4px", fontSize:11, color:C.mist, fontStyle:"italic", lineHeight:1.6}}>
        Flexibility is not a gift — it is a practice.<br/>
        <span style={{color:C.gold, opacity:0.7}}>柔よく剛を制す</span>
        <span style={{color:C.mist}}> — softness overcomes hardness.</span>
      </div>

      <div style={div0}/>

      <div style={{padding:"0 26px 100px", paddingTop:14}}>
        {MOBILITY_ROUTINES.map((r) => {
          const done = st.mobilityLog.some(l=>l.date===today && l.id===r.id);
          return (
            <div key={r.id} style={{...card(done?r.color+"66":C.smoke), position:"relative", overflow:"hidden"}}>
              <div style={{position:"absolute", top:-8, right:10,
                fontFamily:FD, fontSize:52, color:r.color, opacity:0.06, lineHeight:1}}>{r.kanji}</div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8}}>
                <div>
                  <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:3}}>
                    <span style={{fontSize:18}}>{r.emoji}</span>
                    <span style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi}}>{r.name}</span>
                    <span style={{fontSize:12, color:r.color, opacity:0.6}}>{r.kanji}</span>
                  </div>
                  <div style={{fontSize:10, color:C.mist, marginBottom:6}}>
                    ⏱ {r.duration} · {r.moves.length} movements
                  </div>
                  <div style={{fontSize:11, color:C.mist, lineHeight:1.5}}>{r.desc}</div>
                </div>
              </div>

              <div style={{display:"flex", flexDirection:"column", gap:4, margin:"10px 0"}}>
                {r.moves.slice(0,3).map((m,i) => (
                  <div key={i} style={{fontSize:10, color:C.mist, display:"flex", gap:8}}>
                    <span style={{color:r.color, flexShrink:0}}>·</span>
                    <span style={{color:C.washi}}>{m.name}</span>
                    <span style={{marginLeft:"auto", flexShrink:0}}>{m.duration}</span>
                  </div>
                ))}
                {r.moves.length > 3 && (
                  <div style={{fontSize:10, color:r.color, opacity:0.6}}>+{r.moves.length-3} more movements</div>
                )}
              </div>

              <div style={{display:"flex", gap:8, marginTop:10}}>
                <button onClick={() => upd({ view:"routine", activeRoutine:r.id })}
                  style={{flex:2, padding:"9px 0", borderRadius:10, border:"none",
                    background:done?C.ash:r.color, color:done?C.mist:"#fff",
                    fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase",
                    cursor:"pointer", fontFamily:FB}}>
                  {done ? "Do again" : "Begin Routine"}
                </button>
                {done && (
                  <div style={{display:"flex", alignItems:"center", gap:6, fontSize:11,
                    color:r.color, padding:"0 10px",
                    background:`${r.color}18`, borderRadius:10, border:`1px solid ${r.color}44`}}>
                    ✓ Done
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav active="rest" onNav={onNav} />
    </div>
  );
}

// ── ROUTINE PLAYER ────────────────────────────────────────────────────────────
function RoutinePlayer({ st, upd, today, onNav }) {
  const routine = MOBILITY_ROUTINES.find(r => r.id===st.activeRoutine);
  const [step, setStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);

  const move = routine?.moves[step];
  const durSec = move ? (parseInt(move.duration)||60) : 60;

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setTimer(t => {
        if (t >= durSec) { clearInterval(intervalRef.current); setRunning(false); return t; }
        return t + 1;
      }), 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, durSec]);

  const startTimer = () => { setTimer(0); setRunning(true); };
  const nextStep   = () => {
    if (step < routine.moves.length - 1) { setStep(step+1); setTimer(0); setRunning(false); }
    else {
      setDone(true);
      upd(prev => ({ ...prev, mobilityLog:[...prev.mobilityLog,{id:routine.id,date:today}], view:"mobility" }));
    }
  };

  if (!routine) return null;
  const pct = Math.min(100, Math.round((timer/durSec)*100));

  return (
    <div style={ph}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={ibtn(false)} onClick={() => upd({ view:"mobility" })}>←</div>
        <div style={{fontFamily:FD, fontSize:16, color:C.washi, textAlign:"center"}}>
          <div>{routine.name}</div>
          <div style={{fontSize:10, color:C.mist}}>{step+1} of {routine.moves.length}</div>
        </div>
        <div style={{width:36}}/>
      </div>

      <div style={div0}/>

      {/* Progress dots */}
      <div style={{display:"flex", gap:6, justifyContent:"center", padding:"14px 26px 0", flexWrap:"wrap"}}>
        {routine.moves.map((_,i) => (
          <div key={i} style={{width:8, height:8, borderRadius:"50%",
            background: i<step?routine.color : i===step?C.gold : C.smoke,
            transition:"all 0.3s"}}/>
        ))}
      </div>

      {/* Current move */}
      <div style={{padding:"24px 26px 0", textAlign:"center"}}>
        <div style={{fontFamily:FD, fontSize:32, fontWeight:300, color:C.washi,
          marginBottom:6, lineHeight:1.2}}>{move?.name}</div>
        <div style={{fontSize:12, color:C.mist, marginBottom:6}}>{move?.duration}</div>
        <div style={{fontSize:11, color:routine.color, fontStyle:"italic",
          lineHeight:1.6, marginBottom:28, opacity:0.85}}>{move?.notes}</div>

        {/* Timer circle */}
        <div style={{position:"relative", width:160, height:160, margin:"0 auto 24px"}}>
          <svg width="160" height="160" style={{transform:"rotate(-90deg)",
            filter:`drop-shadow(0 0 20px ${routine.color}44)`}}>
            <circle cx="80" cy="80" r="68" fill="none" stroke={C.smoke} strokeWidth="8"/>
            <circle cx="80" cy="80" r="68" fill="none"
              stroke={routine.color} strokeWidth="8" strokeLinecap="round"
              strokeDasharray="427"
              strokeDashoffset={427-(427*pct/100)}
              style={{transition:"stroke-dashoffset 0.5s"}}/>
          </svg>
          <div style={{position:"absolute", inset:0, display:"flex", flexDirection:"column",
            alignItems:"center", justifyContent:"center"}}>
            <div style={{fontFamily:FD, fontSize:38, fontWeight:300, color:C.washi, lineHeight:1}}>
              {timer}
            </div>
            <div style={{fontSize:9, color:C.mist, letterSpacing:"0.12em", textTransform:"uppercase"}}>
              / {durSec}s
            </div>
          </div>
        </div>

        <div style={{display:"flex", gap:10, justifyContent:"center"}}>
          <button onClick={startTimer}
            style={{padding:"11px 24px", borderRadius:12, border:"none",
              background:running?C.ash:routine.color, color:running?C.mist:"#fff",
              fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase",
              cursor:"pointer", fontFamily:FB}}>
            {running ? "Running…" : timer>0 ? "Restart" : "Start Timer"}
          </button>
          <button onClick={nextStep}
            style={{padding:"11px 24px", borderRadius:12, border:`1px solid ${C.smoke}`,
              background:C.ash, color:C.washi,
              fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase",
              cursor:"pointer", fontFamily:FB}}>
            {step<routine.moves.length-1 ? "Next →" : "Complete ✓"}
          </button>
        </div>
      </div>

      {/* Upcoming moves */}
      {step < routine.moves.length-1 && (
        <div style={{padding:"24px 26px 0"}}>
          <div style={{fontSize:9, color:C.mist, letterSpacing:"0.14em",
            textTransform:"uppercase", marginBottom:10}}>Up next</div>
          {routine.moves.slice(step+1, step+3).map((m,i) => (
            <div key={i} style={{display:"flex", gap:10, padding:"8px 0",
              borderBottom:`1px solid ${C.smoke}`, opacity:0.5+i*0.1}}>
              <span style={{fontSize:11, color:routine.color, flexShrink:0}}>·</span>
              <span style={{fontSize:12, color:C.washi}}>{m.name}</span>
              <span style={{marginLeft:"auto", fontSize:11, color:C.mist, flexShrink:0}}>{m.duration}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── BREATHWORK VIEW ───────────────────────────────────────────────────────────
function BreathworkView({ st, upd, today, onNav }) {
  return (
    <div style={ph}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={ibtn(false)} onClick={() => upd({ view:"dashboard" })}>←</div>
        <div style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi}}>
          <span style={{color:C.violet}}>息</span> Breathwork
        </div>
        <div style={{width:36}}/>
      </div>

      <div style={{padding:"10px 26px 4px", fontSize:11, color:C.mist, fontStyle:"italic", lineHeight:1.6}}>
        The breath is the only autonomic function you can consciously control.<br/>
        <span style={{color:C.violet, opacity:0.7}}>息を整える</span>
        <span style={{color:C.mist}}> — regulate the breath, regulate the self.</span>
      </div>

      <div style={div0}/>

      <div style={{padding:"14px 26px 100px"}}>
        {BREATH_PROTOCOLS.map((p) => {
          const done = st.breathLog.some(l=>l.date===today && l.id===p.id);
          const totalSec = p.phases.reduce((a,ph)=>a+ph.seconds,0) * p.rounds;
          const mins = Math.floor(totalSec/60);
          return (
            <div key={p.id} style={{...card(done?p.color+"55":C.smoke), position:"relative", overflow:"hidden"}}>
              <div style={{position:"absolute", top:-4, right:12,
                fontFamily:FD, fontSize:48, color:p.color, opacity:0.06, lineHeight:1}}>{p.kanji}</div>
              <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:6}}>
                <span style={{fontSize:22}}>{p.emoji}</span>
                <div>
                  <div style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi,
                    display:"flex", alignItems:"center", gap:8}}>
                    {p.name}
                    <span style={{fontSize:12, color:p.color, opacity:0.6}}>{p.kanji}</span>
                  </div>
                  <div style={{fontSize:10, color:C.mist}}>{p.rounds} rounds · ~{mins} min</div>
                </div>
              </div>
              <div style={{fontSize:11, color:C.mist, lineHeight:1.5, marginBottom:10}}>{p.desc}</div>

              {/* Phase preview */}
              <div style={{display:"flex", gap:4, marginBottom:12}}>
                {p.phases.map((ph,i) => (
                  <div key={i} style={{flex:ph.seconds, background:ph.color,
                    height:5, borderRadius:99, opacity:0.7}}/>
                ))}
              </div>
              <div style={{display:"flex", gap:8, flexWrap:"wrap", marginBottom:12}}>
                {p.phases.map((ph,i) => (
                  <div key={i} style={{display:"flex", alignItems:"center", gap:4, fontSize:10, color:C.mist}}>
                    <div style={{width:6, height:6, borderRadius:"50%", background:ph.color}}/>
                    {ph.label} {ph.seconds}s
                  </div>
                ))}
              </div>

              <button onClick={() => upd({ view:"breath-session", activeBreath:p.id })}
                style={{width:"100%", padding:"9px 0", borderRadius:10, border:"none",
                  background:done?C.ash:p.color, color:done?C.mist:"#fff",
                  fontSize:11, letterSpacing:"0.1em", textTransform:"uppercase",
                  cursor:"pointer", fontFamily:FB}}>
                {done ? "Practice again" : "Begin Session"}
              </button>
            </div>
          );
        })}
      </div>

      <BottomNav active="rest" onNav={onNav} />
    </div>
  );
}

// ── BREATH SESSION ────────────────────────────────────────────────────────────
function BreathSession({ st, upd, today, onNav }) {
  const protocol = BREATH_PROTOCOLS.find(p=>p.id===st.activeBreath);
  const [phase, setPhase]   = useState(0);
  const [round, setRound]   = useState(1);
  const [timer, setTimer]   = useState(0);
  const [active, setActive] = useState(false);
  const [done, setDone]     = useState(false);
  const ref = useRef(null);

  const ph2 = protocol?.phases[phase];
  const dur  = ph2?.seconds || 4;

  useEffect(() => {
    if (active && !done) {
      ref.current = setInterval(() => {
        setTimer(t => {
          if (t >= dur - 1) {
            // advance phase
            const nextPhase = (phase+1) % protocol.phases.length;
            if (nextPhase === 0) {
              if (round >= protocol.rounds) {
                clearInterval(ref.current);
                setActive(false);
                setDone(true);
                upd(prev=>({...prev, breathLog:[...prev.breathLog,{id:protocol.id,date:today}]}));
                return 0;
              }
              setRound(r=>r+1);
            }
            setPhase(nextPhase);
            return 0;
          }
          return t+1;
        });
      }, 1000);
    }
    return () => clearInterval(ref.current);
  }, [active, phase, round, dur, done]);

  if (!protocol) return null;
  const expand = ph2?.label?.toLowerCase().includes("inhale");
  const circleSize = active ? (expand ? 150 : 110) : 130;

  return (
    <div style={{...ph, display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"flex-start", background:C.sumi}}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={{...hdr, width:"100%", maxWidth:420}}>
        <div style={ibtn(false)} onClick={() => upd({ view:"breathwork" })}>←</div>
        <div style={{fontFamily:FD, fontSize:16, color:C.washi}}>{protocol.name}</div>
        <div style={{fontSize:11, color:C.mist}}>Rnd {round}/{protocol.rounds}</div>
      </div>

      <div style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", padding:"40px 26px", width:"100%"}}>

        {done ? (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:48, marginBottom:16}}>🫁</div>
            <div style={{fontFamily:FD, fontSize:28, fontWeight:300, color:C.washi, marginBottom:8}}>
              Session complete
            </div>
            <div style={{fontSize:12, color:C.mist, marginBottom:24, fontStyle:"italic"}}>
              {protocol.rounds} rounds · {protocol.name}
            </div>
            <button onClick={() => upd({ view:"breathwork" })}
              style={{padding:"12px 32px", borderRadius:12, border:"none",
                background:protocol.color, color:"#fff", fontSize:11,
                letterSpacing:"0.12em", textTransform:"uppercase",
                cursor:"pointer", fontFamily:FB}}>
              Return →
            </button>
          </div>
        ) : (
          <>
            {/* Breathing orb */}
            <div style={{width:200, height:200, display:"flex", alignItems:"center",
              justifyContent:"center", marginBottom:32, position:"relative"}}>
              <div style={{
                width:circleSize, height:circleSize, borderRadius:"50%",
                background:`radial-gradient(circle at 40% 35%, ${ph2?.color||C.indigo}88, ${ph2?.color||C.indigo}22)`,
                border:`1px solid ${ph2?.color||C.indigo}55`,
                boxShadow:`0 0 40px ${ph2?.color||C.indigo}33`,
                transition:"width 1s ease, height 1s ease",
                display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                <span style={{fontFamily:FD, fontSize:22, color:"rgba(255,255,255,0.6)"}}>
                  {protocol.kanji}
                </span>
              </div>
            </div>

            <div style={{textAlign:"center", marginBottom:32}}>
              <div style={{fontSize:9, letterSpacing:"0.2em", textTransform:"uppercase",
                color:ph2?.color, marginBottom:8}}>{ph2?.label}</div>
              <div style={{fontFamily:FD, fontSize:52, fontWeight:300, color:C.washi,
                lineHeight:1, marginBottom:4}}>{timer+1}</div>
              <div style={{fontSize:11, color:C.mist}}>of {dur} seconds</div>
            </div>

            {/* Phase indicator */}
            <div style={{display:"flex", gap:6, marginBottom:32}}>
              {protocol.phases.map((_,i)=>(
                <div key={i} style={{width:i===phase?20:8, height:4, borderRadius:99,
                  background:i===phase?protocol.color:C.smoke, transition:"width 0.3s"}}/>
              ))}
            </div>

            <button onClick={() => setActive(!active)}
              style={{padding:"14px 40px", borderRadius:12, border:"none",
                background:active?C.ash:protocol.color, color:active?C.mist:"#fff",
                fontSize:12, letterSpacing:"0.14em", textTransform:"uppercase",
                cursor:"pointer", fontFamily:FB, boxShadow:active?"none":`0 8px 32px ${protocol.color}44`}}>
              {active ? "Pause" : timer===0 ? "Begin" : "Resume"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── THERMAL VIEW ──────────────────────────────────────────────────────────────
function ThermalView({ st, upd, today, onNav }) {
  const [selected, setSelected] = useState(null);
  const [logged, setLogged] = useState({});

  const logThermal = (therapyId, protocolName) => {
    upd(prev=>({...prev, thermalLog:[...prev.thermalLog,{id:therapyId,date:today,protocol:protocolName}]}));
    setLogged({...logged,[therapyId+protocolName]:true});
  };

  if (selected) {
    const t = selected;
    return (
      <div style={ph}>
        <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
        <div style={hdr}>
          <div style={ibtn(false)} onClick={()=>setSelected(null)}>←</div>
          <div style={{fontFamily:FD, fontSize:16, color:C.washi}}>
            {t.emoji} {t.name}
          </div>
          <div style={{width:36}}/>
        </div>

        <div style={{padding:"18px 26px 100px"}}>
          <div style={{fontSize:9, color:t.color, letterSpacing:"0.16em",
            textTransform:"uppercase", marginBottom:6}}>{t.subtitle}</div>

          <div style={{background:`${t.color}18`, border:`1px solid ${t.color}44`,
            borderRadius:12, padding:"12px 14px", marginBottom:16,
            fontSize:11, color:C.mist, lineHeight:1.65, fontStyle:"italic"}}>
            {t.science}
          </div>

          <div style={{background:`${C.torii}10`, border:`1px solid ${C.torii}33`,
            borderRadius:10, padding:"10px 12px", marginBottom:20,
            fontSize:10, color:C.mist, display:"flex", gap:8}}>
            <span style={{flexShrink:0}}>⚠</span>
            <span>{t.warning}</span>
          </div>

          <div style={{fontFamily:FD, fontSize:17, color:C.washi, marginBottom:12}}>Protocols</div>
          {t.protocols.map((p,i)=>(
            <div key={i} style={{background:C.charcoal, border:`1px solid ${C.smoke}`,
              borderRadius:14, padding:"14px", marginBottom:10}}>
              <div style={{fontFamily:FD, fontSize:16, color:C.washi, marginBottom:4}}>{p.name}</div>
              <div style={{display:"flex", gap:16, marginBottom:8}}>
                <div>
                  <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em",
                    textTransform:"uppercase", marginBottom:2}}>Duration</div>
                  <div style={{fontSize:12, color:t.color}}>{p.duration}</div>
                </div>
                <div>
                  <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em",
                    textTransform:"uppercase", marginBottom:2}}>Temperature</div>
                  <div style={{fontSize:12, color:C.washi}}>{p.temp}</div>
                </div>
              </div>
              <div style={{fontSize:11, color:C.mist, lineHeight:1.5, marginBottom:10}}>
                {p.benefit}
              </div>
              <button onClick={()=>logThermal(t.id,p.name)}
                style={{width:"100%", padding:"9px 0", borderRadius:10, border:"none",
                  background:logged[t.id+p.name]?C.moss:t.color,
                  color:"#fff", fontSize:11, letterSpacing:"0.1em",
                  textTransform:"uppercase", cursor:"pointer", fontFamily:FB,
                  transition:"background 0.3s"}}>
                {logged[t.id+p.name] ? "✓ Logged" : "Log this session"}
              </button>
            </div>
          ))}
        </div>

        <BottomNav active="rest" onNav={onNav} />
      </div>
    );
  }

  return (
    <div style={ph}>
      <div style={sb}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={ibtn(false)} onClick={() => upd({ view:"dashboard" })}>←</div>
        <div style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi}}>
          <span style={{color:C.ember}}>温</span> Thermal Therapy
        </div>
        <div style={{width:36}}/>
      </div>

      <div style={{padding:"10px 26px 4px", fontSize:11, color:C.mist, fontStyle:"italic", lineHeight:1.6}}>
        Heat and cold are the oldest medicines.<br/>
        <span style={{color:C.ember, opacity:0.7}}>銭湯の知恵</span>
        <span style={{color:C.mist}}> — the wisdom of the Japanese bathhouse.</span>
      </div>

      <div style={div0}/>

      <div style={{padding:"14px 26px 100px"}}>
        {THERMAL.map((t) => {
          const done = st.thermalLog.some(l=>l.date===today && l.id===t.id);
          return (
            <div key={t.id} onClick={()=>setSelected(t)}
              style={{...card(done?t.color+"66":C.smoke), cursor:"pointer",
                position:"relative", overflow:"hidden",
                borderLeft:`3px solid ${t.color}`}}>
              <div style={{position:"absolute", top:-4, right:12,
                fontFamily:FD, fontSize:48, color:t.color, opacity:0.06, lineHeight:1}}>{t.kanji}</div>
              <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:6}}>
                <span style={{fontSize:26}}>{t.emoji}</span>
                <div>
                  <div style={{fontFamily:FD, fontSize:18, fontWeight:400, color:C.washi}}>
                    {t.name} <span style={{fontSize:12, color:t.color, opacity:0.6}}>{t.kanji}</span>
                  </div>
                  <div style={{fontSize:9, color:t.color, letterSpacing:"0.1em",
                    textTransform:"uppercase", opacity:0.8}}>{t.subtitle}</div>
                </div>
              </div>
              <div style={{fontSize:11, color:C.mist, lineHeight:1.5, marginBottom:10}}>
                {t.protocols.length} protocols · tap to explore
              </div>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                <div style={{display:"flex", gap:6}}>
                  {t.protocols.map((p,i)=>(
                    <div key={i} style={{background:C.ash, border:`1px solid ${C.smoke}`,
                      borderRadius:99, padding:"3px 10px", fontSize:9, color:C.mist}}>
                      {p.name.split(" ")[0]}
                    </div>
                  ))}
                </div>
                {done && <span style={{fontSize:10, color:t.color}}>✓ Logged today</span>}
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav active="rest" onNav={onNav} />
    </div>
  );
}

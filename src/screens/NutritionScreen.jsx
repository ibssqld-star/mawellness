import { BottomNav } from "../shared.jsx"
import { useState, useCallback } from "react"

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  sumi:     "#0E0E0C",
  charcoal: "#181816",
  ash:      "#242420",
  smoke:    "#2E2E2A",
  washi:    "#C8C0A8",
  mist:     "#7A7568",
  torii:    "#C0392B",
  gold:     "#B8956A",
  moss:     "#5A7D5B",
  ocean:    "#3A6B7A",
};

const FONT_DISPLAY = "'Cormorant Garamond', Georgia, serif";
const FONT_BODY    = "'DM Sans', system-ui, sans-serif";

// ── Shared styles ─────────────────────────────────────────────────────────────
const ph = {
  width:"100%", maxWidth:420, margin:"0 auto",
  background:C.sumi, minHeight:"100vh",
  fontFamily:FONT_BODY, fontWeight:300, color:C.washi,
  position:"relative",
};
const statusBar = {
  display:"flex", justifyContent:"space-between",
  padding:"16px 26px 8px", fontSize:12, fontWeight:500, color:C.mist,
};
const hdr = {
  display:"flex", justifyContent:"space-between",
  alignItems:"center", padding:"6px 26px 0",
};
const divider = {
  margin:"14px 26px 0", height:1,
  background:`linear-gradient(to right,transparent,${C.smoke} 30%,${C.smoke} 70%,transparent)`,
};
const secTitle = (pb=12) => ({
  padding:`18px 26px ${pb}px`,
  display:"flex", justifyContent:"space-between", alignItems:"baseline",
});
const h2style = {
  fontFamily:FONT_DISPLAY, fontSize:18, fontWeight:400,
  letterSpacing:"0.04em", color:C.washi,
};
const pill = (active, color=C.torii) => ({
  padding:"6px 14px", borderRadius:99, fontSize:11,
  letterSpacing:"0.06em", border:`1px solid ${active?color:C.smoke}`,
  background: active?color:C.charcoal, color: active?"#fff":C.mist,
  cursor:"pointer", flexShrink:0, whiteSpace:"nowrap",
  fontFamily:FONT_BODY,
});
const iconBtn = {
  width:36, height:36, borderRadius:"50%", border:`1px solid ${C.smoke}`,
  background:C.ash, display:"flex", alignItems:"center", justifyContent:"center",
  cursor:"pointer", fontSize:15, color:C.mist, flexShrink:0,
};
const inputStyle = {
  width:"100%", background:C.ash, border:`1px solid ${C.smoke}`,
  borderRadius:8, padding:"8px 10px", color:C.washi, fontSize:12,
  fontFamily:FONT_BODY, outline:"none",
};

// ── Nutrition goals ───────────────────────────────────────────────────────────
const GOALS = { kcal:1900, protein:110, carbs:200, fat:60, water:2.0 };

// ── Meal presets (Mediterranean + Japanese inspired) ──────────────────────────
const MEAL_PRESETS = {
  Breakfast: [
    { name:"Miso soup + rice",       kcal:280, protein:10, carbs:48, fat:4,  emoji:"🍚", culture:"🇯🇵" },
    { name:"Greek yogurt & honey",   kcal:220, protein:14, carbs:28, fat:5,  emoji:"🫙", culture:"🇬🇷" },
    { name:"Avocado toast + egg",    kcal:340, protein:16, carbs:30, fat:18, emoji:"🥑", culture:"🌍" },
    { name:"Tamago gohan",           kcal:310, protein:13, carbs:52, fat:7,  emoji:"🥚", culture:"🇯🇵" },
    { name:"Figs, walnuts & cheese", kcal:290, protein:9,  carbs:32, fat:15, emoji:"🧀", culture:"🇮🇹" },
  ],
  Lunch: [
    { name:"Soba noodle salad",      kcal:420, protein:18, carbs:62, fat:10, emoji:"🍜", culture:"🇯🇵" },
    { name:"Lentil & olive salad",   kcal:380, protein:20, carbs:42, fat:14, emoji:"🫒", culture:"🇬🇷" },
    { name:"Grilled fish + veg",     kcal:450, protein:36, carbs:22, fat:18, emoji:"🐟", culture:"🌊" },
    { name:"Caprese + focaccia",     kcal:510, protein:18, carbs:52, fat:22, emoji:"🍅", culture:"🇮🇹" },
    { name:"Onigiri × 2 + miso",    kcal:390, protein:12, carbs:70, fat:5,  emoji:"🍙", culture:"🇯🇵" },
  ],
  Dinner: [
    { name:"Salmon sashimi + rice",  kcal:520, protein:38, carbs:50, fat:14, emoji:"🍣", culture:"🇯🇵" },
    { name:"Pasta aglio e olio",     kcal:580, protein:16, carbs:78, fat:22, emoji:"🍝", culture:"🇮🇹" },
    { name:"Baked sea bass + herbs", kcal:440, protein:40, carbs:12, fat:20, emoji:"🐠", culture:"🌊" },
    { name:"Ratatouille + bread",    kcal:390, protein:10, carbs:56, fat:14, emoji:"🥘", culture:"🇫🇷" },
    { name:"Tofu hot pot",           kcal:360, protein:22, carbs:34, fat:12, emoji:"🍲", culture:"🇯🇵" },
  ],
  Snack: [
    { name:"Edamame",                kcal:120, protein:11, carbs:8,  fat:5,  emoji:"🫛", culture:"🇯🇵" },
    { name:"Handful of almonds",     kcal:160, protein:6,  carbs:6,  fat:14, emoji:"🌰", culture:"🌍" },
    { name:"Dark chocolate (2pcs)",  kcal:110, protein:2,  carbs:12, fat:7,  emoji:"🍫", culture:"🌍" },
    { name:"Hummus + crudités",      kcal:180, protein:7,  carbs:18, fat:9,  emoji:"🥕", culture:"🇬🇷" },
    { name:"Matcha latte",           kcal:90,  protein:4,  carbs:10, fat:2,  emoji:"🍵", culture:"🇯🇵" },
  ],
};

// ── Recipe inspiration ────────────────────────────────────────────────────────
const RECIPES = [
  {
    name:"Roasted Salmon Miso",  culture:"🇯🇵 Japanese",
    time:"25 min", kcal:480,   color:C.torii,
    tags:["High protein","Omega-3","Gut health"],
    desc:"White miso-glazed salmon with sesame broccolini and steamed short-grain rice.",
    ingredients:["Salmon fillet 180g","White miso 2 tbsp","Mirin 1 tbsp","Sesame oil","Broccolini","Short-grain rice 80g"],
  },
  {
    name:"Lemon Herb Branzino",  culture:"🌊 Mediterranean",
    time:"30 min", kcal:420,   color:C.ocean,
    tags:["Lean protein","Anti-inflammatory","Light"],
    desc:"Whole sea bass baked with lemon, capers, fennel and fresh herbs. Served with white beans.",
    ingredients:["Sea bass 300g","Lemon","Capers 1 tbsp","Fennel bulb","Fresh parsley & dill","White beans 100g"],
  },
  {
    name:"Zaru Soba Salad",      culture:"🇯🇵 Japanese",
    time:"15 min", kcal:360,   color:C.moss,
    tags:["Plant-based","Quick","Cooling"],
    desc:"Cold soba with julienned cucumber, nori, toasted sesame and a tsuyu dipping broth.",
    ingredients:["Soba noodles 100g","Cucumber","Nori sheets","Sesame seeds","Soy sauce","Mirin","Dashi"],
  },
  {
    name:"Pasta e Fagioli",      culture:"🇮🇹 Italian",
    time:"40 min", kcal:520,   color:C.gold,
    tags:["Gut health","Fibre","Comfort"],
    desc:"Slow-simmered cannellini beans with small pasta, rosemary, tomato and a drizzle of good olive oil.",
    ingredients:["Cannellini beans 200g","Ditalini pasta 80g","Canned tomatoes","Rosemary","Garlic 3 cloves","Extra virgin olive oil"],
  },
  {
    name:"Ikarian Longevity Bowl", culture:"🇬🇷 Greek",
    time:"20 min", kcal:440,   color:"#7A5C8A",
    tags:["Longevity","Plant-based","Seasonal"],
    desc:"Lentils, roasted beetroot, walnuts, goat's cheese, pomegranate and wild greens. Named after Ikaria — where people forget to die.",
    ingredients:["Green lentils 150g","Beetroot 2 medium","Walnuts 30g","Goat's cheese 40g","Pomegranate seeds","Wild rocket"],
  },
];

// ── Supplements ───────────────────────────────────────────────────────────────
const DEFAULT_SUPPLEMENTS = [
  { name:"Vitamin D3",    dose:"2000 IU", time:"Morning", taken:false, emoji:"☀️" },
  { name:"Omega-3",       dose:"1g",      time:"With meal",taken:false, emoji:"🐟" },
  { name:"Magnesium",     dose:"400mg",   time:"Evening", taken:false, emoji:"🌙" },
  { name:"Probiotics",    dose:"10B CFU", time:"Morning", taken:false, emoji:"🦠" },
  { name:"Vitamin B12",   dose:"1000mcg", time:"Morning", taken:false, emoji:"⚡" },
];

// ── Storage ───────────────────────────────────────────────────────────────────
const KEY = "ma-nutrition-state";
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } }
function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

// ── App ───────────────────────────────────────────────────────────────────────
export default function NutritionScreen({ onNav }) {
  const today = new Date().toISOString().split("T")[0];

  const init = load() || {
    view: "dashboard",
    loggedMeals: [],        // [{meal, mealType, date}]
    water: 0,               // glasses (250ml each)
    supplements: DEFAULT_SUPPLEMENTS,
    customMeal: { name:"", kcal:"", protein:"", carbs:"", fat:"", mealType:"Breakfast" },
    logDate: today,
  };

  const [st, setSt] = useState(init);
  const upd = useCallback((patch) => setSt(prev => {
    const next = typeof patch==="function" ? patch(prev) : {...prev,...patch};
    save(next);
    return next;
  }), []);

  const todayMeals = st.loggedMeals.filter(m => m.date === st.logDate);
  const totals = todayMeals.reduce((a,m) => ({
    kcal:   a.kcal   + (m.meal.kcal||0),
    protein:a.protein+ (m.meal.protein||0),
    carbs:  a.carbs  + (m.meal.carbs||0),
    fat:    a.fat    + (m.meal.fat||0),
  }), { kcal:0, protein:0, carbs:0, fat:0 });

  const props = { st, upd, totals, todayMeals, today, onNav };

  if (st.view==="log")     return <LogView {...props} />;
  if (st.view==="recipes") return <RecipesView {...props} />;
  return <DashboardView {...props} />;
}

// ── DASHBOARD ────────────────────────────────────────────────────────────────
function DashboardView({ st, upd, totals, todayMeals, onNav }) {
  const kcalPct  = Math.min(100, Math.round((totals.kcal / GOALS.kcal) * 100));
  const remaining = Math.max(0, GOALS.kcal - totals.kcal);
  const waterPct  = Math.min(100, Math.round((st.water * 0.25 / GOALS.water) * 100));
  const waterL    = (st.water * 0.25).toFixed(2);
  const [editingMealId, setEditingMealId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const startEdit = (m) => {
    setEditingMealId(m.id);
    setEditDraft({ name:m.meal.name, kcal:String(m.meal.kcal), protein:String(m.meal.protein||0),
      carbs:String(m.meal.carbs||0), fat:String(m.meal.fat||0), emoji:m.meal.emoji||"🍽" });
  };

  const saveEdit = () => {
    upd(prev=>({...prev,
      loggedMeals: prev.loggedMeals.map(m => m.id===editingMealId
        ? {...m, meal:{...m.meal, name:editDraft.name, kcal:+editDraft.kcal||0,
            protein:+editDraft.protein||0, carbs:+editDraft.carbs||0, fat:+editDraft.fat||0, emoji:editDraft.emoji}}
        : m)
    }));
    setEditingMealId(null);
    setEditDraft(null);
  };

  const deleteMeal = (id) => {
    upd(prev=>({...prev, loggedMeals: prev.loggedMeals.filter(m => m.id !== id)}));
    if (editingMealId === id) { setEditingMealId(null); setEditDraft(null); }
  };

  return (
    <div style={ph}>
      <div style={statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={{fontFamily:FONT_DISPLAY, fontSize:22, fontWeight:300, letterSpacing:"0.14em"}}>
          <span style={{color:C.torii}}>食</span> Nourishment
        </div>
        <div style={{...iconBtn, background:C.torii, borderColor:C.torii, color:"#fff"}}
          onClick={() => upd({view:"log"})}>＋</div>
      </div>

      {/* Calorie ring + macro summary */}
      <div style={{padding:"18px 26px 0", display:"flex", gap:16, alignItems:"center"}}>
        {/* SVG ring */}
        <div style={{position:"relative", width:110, height:110, flexShrink:0}}>
          <svg width="110" height="110" style={{transform:"rotate(-90deg)",
            filter:`drop-shadow(0 0 16px ${C.torii}44)`}}>
            <circle cx="55" cy="55" r="46" fill="none" stroke={C.smoke} strokeWidth="10"/>
            <circle cx="55" cy="55" r="46" fill="none"
              stroke={`url(#ng)`} strokeWidth="10" strokeLinecap="round"
              strokeDasharray="289"
              strokeDashoffset={289 - (289 * kcalPct / 100)}/>
            <defs>
              <linearGradient id="ng" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={C.torii}/>
                <stop offset="100%" stopColor={C.gold}/>
              </linearGradient>
            </defs>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center",textAlign:"center"}}>
            <div style={{fontFamily:FONT_DISPLAY,fontSize:26,fontWeight:300,color:C.washi,lineHeight:1}}>
              {totals.kcal}
            </div>
            <div style={{fontSize:9,color:C.mist,letterSpacing:"0.12em",textTransform:"uppercase",marginTop:3}}>
              kcal eaten
            </div>
          </div>
        </div>

        {/* Macro bars */}
        <div style={{flex:1}}>
          <div style={{fontSize:11,color:C.mist,marginBottom:10}}>
            <span style={{fontFamily:FONT_DISPLAY,fontSize:16,color:C.washi}}>{remaining}</span>
            {" "}kcal remaining
          </div>
          {[
            {label:"Protein", val:totals.protein, goal:GOALS.protein, color:C.torii},
            {label:"Carbs",   val:totals.carbs,   goal:GOALS.carbs,   color:C.gold},
            {label:"Fat",     val:totals.fat,      goal:GOALS.fat,     color:C.moss},
          ].map(m => (
            <div key={m.label} style={{marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                <span style={{fontSize:10,color:C.mist}}>{m.label}</span>
                <span style={{fontSize:10,color:C.washi}}>{m.val}g <span style={{color:C.mist}}>/ {m.goal}g</span></span>
              </div>
              <div style={{height:5,background:C.smoke,borderRadius:99,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${Math.min(100,(m.val/m.goal)*100)}%`,
                  background:m.color,borderRadius:99,transition:"width 0.4s"}}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hara hachi bu note */}
      <div style={{margin:"10px 26px 0",padding:"8px 12px",
        background:`${C.torii}10`,border:`1px solid ${C.torii}33`,
        borderRadius:10,fontSize:10,color:C.mist,fontStyle:"italic",letterSpacing:"0.04em"}}>
        腹八分目 · Eat to 80% — <span style={{color:C.washi}}>{Math.round(GOALS.kcal*0.8)} kcal</span> is your gentle ceiling.
      </div>

      <div style={divider}/>

      {/* Today's meals */}
      <div style={secTitle()}>
        <span style={h2style}>Today's Plate</span>
        <span style={{...{fontSize:10,color:C.torii,cursor:"pointer",letterSpacing:"0.1em",textTransform:"uppercase"}}}
          onClick={()=>upd({view:"log"})}>Add meal</span>
      </div>

      <div style={{padding:"0 26px"}}>
        {["Breakfast","Lunch","Dinner","Snack"].map(type => {
          const meals = todayMeals.filter(m=>m.mealType===type);
          const typeKcal = meals.reduce((a,m)=>a+m.meal.kcal,0);
          return (
            <div key={type} style={{background:C.charcoal,border:`1px solid ${C.smoke}`,
              borderRadius:14,padding:"12px 14px",marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom: meals.length?8:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:13,color:C.mist}}>
                    {type==="Breakfast"?"🌅":type==="Lunch"?"☀️":type==="Dinner"?"🌙":"🍵"}
                  </span>
                  <span style={{fontFamily:FONT_DISPLAY,fontSize:15,fontWeight:400,color:C.washi}}>{type}</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  {typeKcal > 0 && <span style={{fontSize:11,color:C.gold,fontFamily:FONT_DISPLAY}}>{typeKcal} kcal</span>}
                  <span style={{fontSize:16,color:C.mist,cursor:"pointer"}}
                    onClick={()=>upd({view:"log",customMeal:{...st.customMeal,mealType:type}})}>＋</span>
                </div>
              </div>
              {meals.length===0 && (
                <div style={{fontSize:10,color:C.smoke,fontStyle:"italic",paddingLeft:22}}>Not logged yet</div>
              )}
              {meals.map((m) => (
                editingMealId === m.id ? (
                  <div key={m.id} style={{background:C.ash, border:`1px solid ${C.torii}55`,
                    borderRadius:10, padding:"12px", marginTop:6, marginBottom:8}}>
                    <div style={{fontSize:9, color:C.torii, letterSpacing:"0.1em",
                      textTransform:"uppercase", marginBottom:8}}>Edit Meal</div>
                    {[["Name","name"],["Calories (kcal)","kcal"],["Protein (g)","protein"],
                      ["Carbs (g)","carbs"],["Fat (g)","fat"]].map(([label,field]) => (
                      <div key={field} style={{marginBottom:7}}>
                        <div style={{fontSize:8, color:C.mist, letterSpacing:"0.1em",
                          textTransform:"uppercase", marginBottom:2}}>{label}</div>
                        <input value={editDraft[field]}
                          inputMode={field==="name"?"text":"decimal"}
                          onChange={e=>setEditDraft({...editDraft,[field]:e.target.value})}
                          style={{...inputStyle, padding:"6px 9px", fontSize:11}} />
                      </div>
                    ))}
                    <div style={{display:"flex", gap:7, marginTop:8}}>
                      <button onClick={saveEdit}
                        style={{flex:1, padding:"7px 0", borderRadius:8, border:"none",
                          background:C.torii, color:"#fff", fontSize:10, letterSpacing:"0.08em",
                          textTransform:"uppercase", cursor:"pointer", fontFamily:FONT_BODY}}>
                        Save
                      </button>
                      <button onClick={()=>deleteMeal(m.id)}
                        style={{padding:"7px 12px", borderRadius:8, border:`1px solid ${C.smoke}`,
                          background:"none", color:C.mist, fontSize:10, cursor:"pointer", fontFamily:FONT_BODY}}>
                        Delete
                      </button>
                      <button onClick={()=>{setEditingMealId(null); setEditDraft(null);}}
                        style={{padding:"7px 10px", borderRadius:8, border:`1px solid ${C.smoke}`,
                          background:"none", color:C.mist, fontSize:10, cursor:"pointer", fontFamily:FONT_BODY}}>
                        ✕
                      </button>
                    </div>
                  </div>
                ) : (
                  <div key={m.id} onClick={()=>startEdit(m)} style={{display:"flex",justifyContent:"space-between",
                    alignItems:"center",paddingLeft:22,marginBottom:4,cursor:"pointer"}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span style={{fontSize:13}}>{m.meal.emoji||"🍽"}</span>
                      <span style={{fontSize:12,color:C.washi}}>{m.meal.name}</span>
                      {m.meal.culture&&<span style={{fontSize:10}}>{m.meal.culture}</span>}
                      <span style={{fontSize:10,color:C.mist,opacity:0.5}}>✎</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:11,color:C.mist}}>{m.meal.kcal} kcal</span>
                      <span style={{fontSize:12,color:C.mist,cursor:"pointer"}}
                        onClick={(e)=>{e.stopPropagation(); deleteMeal(m.id);}}>
                        ✕
                      </span>
                    </div>
                  </div>
                )
              ))}
            </div>
          );
        })}
      </div>

      <div style={divider}/>

      {/* Water tracker */}
      <div style={secTitle(10)}>
        <span style={h2style}>Water · 水</span>
        <span style={{fontSize:11,color:C.ocean,fontFamily:FONT_DISPLAY}}>{waterL}L / {GOALS.water}L</span>
      </div>
      <div style={{padding:"0 26px 0"}}>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>
          {Array.from({length:8},(_,i)=>(
            <div key={i} onClick={()=>upd({water: i<st.water ? i : i+1})}
              style={{width:36,height:36,borderRadius:10,cursor:"pointer",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:18,transition:"all 0.15s",
                background: i<st.water ? `${C.ocean}33` : C.charcoal,
                border:`1px solid ${i<st.water ? C.ocean : C.smoke}`}}>
              {i<st.water?"💧":"○"}
            </div>
          ))}
        </div>
        <div style={{height:4,background:C.smoke,borderRadius:99,overflow:"hidden",marginBottom:6}}>
          <div style={{height:"100%",width:`${waterPct}%`,
            background:`linear-gradient(to right,${C.ocean},#5BA3BC)`,borderRadius:99,transition:"width 0.4s"}}/>
        </div>
        <div style={{fontSize:10,color:C.mist,fontStyle:"italic",marginBottom:4}}>
          Each circle = 250ml · Tap to log, tap again to undo
        </div>
      </div>

      <div style={divider}/>

      {/* Supplements */}
      <div style={secTitle(10)}>
        <span style={h2style}>Supplements · 栄養</span>
        <span style={{fontSize:10,color:C.mist}}>
          {st.supplements.filter(s=>s.taken).length}/{st.supplements.length} taken
        </span>
      </div>
      <div style={{padding:"0 26px"}}>
        {st.supplements.map((sup,i)=>(
          <div key={i} onClick={()=>upd(prev=>{
            const next=[...prev.supplements];
            next[i]={...next[i],taken:!next[i].taken};
            return {...prev,supplements:next};
          })} style={{display:"flex",alignItems:"center",gap:12,
            background:C.charcoal,border:`1px solid ${sup.taken?C.moss+"66":C.smoke}`,
            borderRadius:12,padding:"10px 14px",marginBottom:8,cursor:"pointer",
            opacity:sup.taken?0.7:1,transition:"all 0.2s"}}>
            <div style={{width:28,height:28,borderRadius:"50%",flexShrink:0,
              background:sup.taken?C.moss:C.ash,border:`1px solid ${sup.taken?C.moss:C.smoke}`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:11,color:sup.taken?"#fff":C.mist,transition:"all 0.2s"}}>
              {sup.taken?"✓":sup.emoji}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:12,color:sup.taken?C.mist:C.washi,
                textDecoration:sup.taken?"line-through":"none"}}>{sup.name}</div>
              <div style={{fontSize:10,color:C.mist}}>{sup.dose} · {sup.time}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={divider}/>

      {/* Recipe inspiration teaser */}
      <div style={secTitle(10)}>
        <span style={h2style}>Cook Tonight · 料理</span>
        <span style={{fontSize:10,color:C.torii,cursor:"pointer",letterSpacing:"0.1em",textTransform:"uppercase"}}
          onClick={()=>upd({view:"recipes"})}>All recipes</span>
      </div>
      <div style={{display:"flex",gap:12,padding:"0 26px 100px",overflowX:"auto",scrollbarWidth:"none"}}>
        {RECIPES.slice(0,3).map((r,i)=>(
          <div key={i} onClick={()=>upd({view:"recipes"})}
            style={{minWidth:150,background:C.charcoal,
              border:`1px solid ${r.color}55`,borderTop:`3px solid ${r.color}`,
              borderRadius:14,padding:"14px 14px 12px",flexShrink:0,cursor:"pointer"}}>
            <div style={{fontSize:9,color:r.color,letterSpacing:"0.12em",
              textTransform:"uppercase",marginBottom:6}}>{r.culture}</div>
            <div style={{fontFamily:FONT_DISPLAY,fontSize:16,fontWeight:400,
              color:C.washi,lineHeight:1.25,marginBottom:8}}>{r.name}</div>
            <div style={{display:"flex",justifyContent:"space-between",
              fontSize:10,color:C.mist}}>
              <span>⏱ {r.time}</span>
              <span style={{color:C.gold}}>{r.kcal} kcal</span>
            </div>
          </div>
        ))}
      </div>

      <BottomNav active="nourish" onNav={onNav} />
    </div>
  );
}

// ── LOG MEAL VIEW ─────────────────────────────────────────────────────────────
function LogView({ st, upd, today, onNav }) {
  const [tab, setTab] = useState(st.customMeal?.mealType||"Breakfast");
  const [mode, setMode] = useState("quick"); // quick | custom
  const [custom, setCustom] = useState({name:"",kcal:"",protein:"",carbs:"",fat:"",emoji:"🍽"});

  const addPreset = (meal) => {
    upd(prev=>({...prev,
      loggedMeals:[...prev.loggedMeals,{id:`meal_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,meal,mealType:tab,date:today}],
      view:"dashboard"
    }));
  };

  const addCustom = () => {
    if(!custom.name||!custom.kcal) return;
    const meal={name:custom.name,kcal:+custom.kcal,protein:+custom.protein||0,
      carbs:+custom.carbs||0,fat:+custom.fat||0,emoji:custom.emoji};
    upd(prev=>({...prev,
      loggedMeals:[...prev.loggedMeals,{id:`meal_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,meal,mealType:tab,date:today}],
      view:"dashboard"
    }));
  };

  return (
    <div style={ph}>
      <div style={statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={iconBtn} onClick={()=>upd({view:"dashboard"})}>←</div>
        <div style={{fontFamily:FONT_DISPLAY,fontSize:18,fontWeight:400,color:C.washi}}>Log a Meal</div>
        <div style={{width:36}}/>
      </div>

      {/* Meal type tabs */}
      <div style={{display:"flex",gap:8,padding:"14px 26px 0",overflowX:"auto",scrollbarWidth:"none"}}>
        {["Breakfast","Lunch","Dinner","Snack"].map(t=>(
          <div key={t} style={pill(tab===t)} onClick={()=>setTab(t)}>{t}</div>
        ))}
      </div>

      {/* Mode toggle */}
      <div style={{display:"flex",gap:8,padding:"12px 26px 0"}}>
        {[["quick","⚡ Quick add"],["custom","✎ Custom"]].map(([m,l])=>(
          <div key={m} style={pill(mode===m,C.mist)} onClick={()=>setMode(m)}>{l}</div>
        ))}
      </div>

      <div style={divider}/>

      {mode==="quick" ? (
        <div style={{padding:"14px 26px 100px"}}>
          <div style={{fontSize:10,color:C.mist,fontStyle:"italic",marginBottom:12,letterSpacing:"0.04em"}}>
            Curated for your Mediterranean & Japanese lifestyle
          </div>
          {(MEAL_PRESETS[tab]||[]).map((meal,i)=>(
            <div key={i} onClick={()=>addPreset(meal)}
              style={{display:"flex",alignItems:"center",gap:12,
                background:C.charcoal,border:`1px solid ${C.smoke}`,
                borderRadius:13,padding:"12px 14px",marginBottom:9,cursor:"pointer"}}>
              <span style={{fontSize:22,flexShrink:0}}>{meal.emoji}</span>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                  <span style={{fontSize:13,color:C.washi}}>{meal.name}</span>
                  <span style={{fontSize:11}}>{meal.culture}</span>
                </div>
                <div style={{display:"flex",gap:10,fontSize:10,color:C.mist}}>
                  <span style={{color:C.gold}}>{meal.kcal} kcal</span>
                  <span>P {meal.protein}g</span>
                  <span>C {meal.carbs}g</span>
                  <span>F {meal.fat}g</span>
                </div>
              </div>
              <span style={{fontSize:18,color:C.mist}}>+</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{padding:"14px 26px 100px"}}>
          <div style={{fontSize:10,color:C.mist,fontStyle:"italic",marginBottom:14}}>
            Log anything — homemade, restaurant, or your own recipe.
          </div>
          {[
            ["Meal name","name","text","🍽"],
            ["Calories (kcal)","kcal","numeric"],
            ["Protein (g)","protein","numeric"],
            ["Carbs (g)","carbs","numeric"],
            ["Fat (g)","fat","numeric"],
            ["Emoji","emoji","text"],
          ].map(([label,field,mode,placeholder])=>(
            <div key={field} style={{marginBottom:10}}>
              <div style={{fontSize:9,color:C.mist,letterSpacing:"0.1em",
                textTransform:"uppercase",marginBottom:4}}>{label}</div>
              <input value={custom[field]} placeholder={placeholder||""}
                inputMode={mode==="numeric"?"decimal":"text"}
                onChange={e=>setCustom({...custom,[field]:e.target.value})}
                style={inputStyle}/>
            </div>
          ))}
          <button onClick={addCustom}
            style={{width:"100%",padding:"13px 0",borderRadius:12,border:"none",
              background:C.torii,color:"#fff",fontSize:11,letterSpacing:"0.12em",
              textTransform:"uppercase",cursor:"pointer",fontFamily:FONT_BODY,marginTop:4}}>
            Add to {tab}
          </button>
        </div>
      )}

      <BottomNav active="nourish" onNav={onNav} />
    </div>
  );
}

// ── RECIPES VIEW ──────────────────────────────────────────────────────────────
function RecipesView({ st, upd, onNav }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]     = useState("All");

  const cultures = ["All","🇯🇵 Japanese","🌊 Mediterranean","🇮🇹 Italian","🇬🇷 Greek"];
  const filtered  = filter==="All" ? RECIPES : RECIPES.filter(r=>r.culture===filter);

  if(selected) return <RecipeDetail recipe={selected} onBack={()=>setSelected(null)} upd={upd} />;

  return (
    <div style={ph}>
      <div style={statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={iconBtn} onClick={()=>upd({view:"dashboard"})}>←</div>
        <div style={{fontFamily:FONT_DISPLAY,fontSize:18,fontWeight:400,color:C.washi}}>
          <span style={{color:C.torii}}>料</span> Recipes
        </div>
        <div style={{width:36}}/>
      </div>

      <div style={{padding:"8px 26px 4px",fontSize:11,color:C.mist,fontStyle:"italic",lineHeight:1.6}}>
        Seasonal, cultural, nourishing. Inspired by the kitchens of Japan, the Mediterranean coast and the Italian countryside.
      </div>

      {/* Culture filter */}
      <div style={{display:"flex",gap:8,padding:"12px 26px 0",overflowX:"auto",scrollbarWidth:"none"}}>
        {cultures.map(c=>(
          <div key={c} style={pill(filter===c)} onClick={()=>setFilter(c)}>{c}</div>
        ))}
      </div>

      <div style={divider}/>

      <div style={{padding:"10px 26px 100px"}}>
        {filtered.map((r,i)=>(
          <div key={i} onClick={()=>setSelected(r)}
            style={{background:C.charcoal,border:`1px solid ${r.color}44`,
              borderLeft:`3px solid ${r.color}`,borderRadius:16,
              padding:"16px 16px 14px",marginBottom:14,cursor:"pointer"}}>
            <div style={{fontSize:9,color:r.color,letterSpacing:"0.14em",
              textTransform:"uppercase",marginBottom:6}}>{r.culture}</div>
            <div style={{fontFamily:FONT_DISPLAY,fontSize:20,fontWeight:400,
              color:C.washi,marginBottom:6,lineHeight:1.2}}>{r.name}</div>
            <div style={{fontSize:11,color:C.mist,lineHeight:1.55,marginBottom:10}}>{r.desc}</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
              {r.tags.map(t=>(
                <span key={t} style={{background:C.ash,border:`1px solid ${C.smoke}`,
                  borderRadius:99,padding:"3px 10px",fontSize:9,
                  color:C.mist,letterSpacing:"0.08em"}}>{t}</span>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",
              alignItems:"center",fontSize:11}}>
              <span style={{color:C.mist}}>⏱ {r.time}</span>
              <span style={{color:C.gold,fontFamily:FONT_DISPLAY,fontSize:14}}>{r.kcal} kcal</span>
              <span style={{color:r.color,fontSize:10,letterSpacing:"0.08em",textTransform:"uppercase"}}>
                View recipe →
              </span>
            </div>
          </div>
        ))}
      </div>

      <BottomNav active="nourish" onNav={onNav} />
    </div>
  );
}

function RecipeDetail({ recipe:r, onBack, upd }) {
  const [logged, setLogged] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ kcal:String(r.kcal), protein:"30", carbs:"40", fat:"15", mealType:"Dinner" });
  const today = new Date().toISOString().split("T")[0];

  const logRecipe = () => {
    const meal = { name:r.name, kcal:+draft.kcal||r.kcal, protein:+draft.protein||0,
      carbs:+draft.carbs||0, fat:+draft.fat||0, emoji:"🍽", culture:"" };
    upd(prev=>({...prev,
      loggedMeals:[...prev.loggedMeals,{id:`meal_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,meal,mealType:draft.mealType,date:today}]
    }));
    setLogged(true);
  };

  return (
    <div style={ph}>
      <div style={statusBar}><span>9:41</span><span style={{letterSpacing:2}}>● ● ●</span></div>
      <div style={hdr}>
        <div style={iconBtn} onClick={onBack}>←</div>
        <div style={{fontFamily:FONT_DISPLAY,fontSize:16,fontWeight:400,color:C.washi}}>Recipe</div>
        <div style={{width:36}}/>
      </div>

      <div style={{padding:"18px 26px 100px"}}>
        <div style={{fontSize:9,color:r.color,letterSpacing:"0.16em",
          textTransform:"uppercase",marginBottom:8}}>{r.culture}</div>
        <div style={{fontFamily:FONT_DISPLAY,fontSize:28,fontWeight:300,
          color:C.washi,lineHeight:1.2,marginBottom:6}}>{r.name}</div>
        <div style={{display:"flex",gap:14,marginBottom:14}}>
          <div style={{textAlign:"center"}}>
            <div style={{fontFamily:FONT_DISPLAY,fontSize:20,color:C.gold}}>{r.kcal}</div>
            <div style={{fontSize:9,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase"}}>kcal</div>
          </div>
          <div style={{textAlign:"center"}}>
            <div style={{fontFamily:FONT_DISPLAY,fontSize:20,color:C.washi}}>{r.time}</div>
            <div style={{fontSize:9,color:C.mist,letterSpacing:"0.1em",textTransform:"uppercase"}}>time</div>
          </div>
        </div>

        {/* Tags */}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
          {r.tags.map(t=>(
            <span key={t} style={{background:`${r.color}18`,border:`1px solid ${r.color}44`,
              borderRadius:99,padding:"4px 12px",fontSize:10,color:r.color}}>
              {t}
            </span>
          ))}
        </div>

        <div style={{fontSize:12,color:C.mist,lineHeight:1.7,marginBottom:18,
          fontStyle:"italic",borderLeft:`2px solid ${r.color}66`,paddingLeft:12}}>
          {r.desc}
        </div>

        {/* Ingredients */}
        <div style={{fontFamily:FONT_DISPLAY,fontSize:17,fontWeight:400,
          color:C.washi,marginBottom:10}}>Ingredients</div>
        {r.ingredients.map((ing,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,
            padding:"8px 0",borderBottom:`1px solid ${C.smoke}`,fontSize:12,color:C.mist}}>
            <div style={{width:5,height:5,borderRadius:"50%",background:r.color,flexShrink:0}}/>
            {ing}
          </div>
        ))}

        {/* Adjust before logging */}
        {!logged && (
          <div style={{marginTop:20}}>
            {!editing ? (
              <div onClick={()=>setEditing(true)}
                style={{textAlign:"center", fontSize:10, color:r.color, letterSpacing:"0.08em",
                  textTransform:"uppercase", cursor:"pointer", opacity:0.8, marginBottom:10}}>
                ✎ Adjust serving size, macros or meal slot
              </div>
            ) : (
              <div style={{background:C.charcoal, border:`1px solid ${r.color}44`,
                borderRadius:14, padding:"14px", marginBottom:10}}>
                <div style={{fontSize:10, color:r.color, letterSpacing:"0.1em",
                  textTransform:"uppercase", marginBottom:10}}>Adjust Before Logging</div>
                <div style={{marginBottom:8}}>
                  <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em",
                    textTransform:"uppercase", marginBottom:4}}>Log as</div>
                  <div style={{display:"flex", gap:6}}>
                    {["Breakfast","Lunch","Dinner","Snack"].map(t=>(
                      <div key={t} onClick={()=>setDraft({...draft,mealType:t})}
                        style={{padding:"5px 10px", borderRadius:99, fontSize:10,
                          border:`1px solid ${draft.mealType===t?r.color:C.smoke}`,
                          background:draft.mealType===t?r.color:"transparent",
                          color:draft.mealType===t?"#fff":C.mist, cursor:"pointer"}}>
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
                {[["Calories (kcal)","kcal"],["Protein (g)","protein"],["Carbs (g)","carbs"],["Fat (g)","fat"]].map(([label,field])=>(
                  <div key={field} style={{marginBottom:8}}>
                    <div style={{fontSize:9, color:C.mist, letterSpacing:"0.1em",
                      textTransform:"uppercase", marginBottom:3}}>{label}</div>
                    <input value={draft[field]} inputMode="decimal"
                      onChange={e=>setDraft({...draft,[field]:e.target.value})}
                      style={inputStyle} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Log button */}
        <button onClick={logRecipe}
          style={{width:"100%",padding:"13px 0",borderRadius:12,border:"none",
            background:logged?C.moss:r.color,color:"#fff",fontSize:11,
            letterSpacing:"0.12em",textTransform:"uppercase",cursor:"pointer",
            fontFamily:FONT_BODY,marginTop:8,transition:"background 0.3s"}}>
          {logged?"✓ Logged to today's diary":`Log as Tonight's ${draft.mealType}`}
        </button>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";

const DAILY_TARGETS = {
  calories: 2100,
  protein: 190,
  carbs: 175,
  fat: 70,
};

const MEALS = ["Breakfast", "Lunch", "Dinner", "Post-Workout", "Snack"];

const QUICK_FOODS = [
  { name: "Amylu Chicken Sausage (1 link)", calories: 43, protein: 4, carbs: 0, fat: 3, meals: ["Breakfast"] },
  { name: "Amylu Chicken Sausage (3 links)", calories: 130, protein: 12, carbs: 1, fat: 8, meals: ["Breakfast"] },
  { name: "Cottage Cheese Bagel (WMM)", calories: 180, protein: 11, carbs: 25, fat: 4, meals: ["Breakfast"] },
  { name: "Egg x1 (scrambled/fried)", calories: 90, protein: 6, carbs: 0, fat: 7, meals: ["Breakfast"] },
  { name: "Greek Yogurt (200g)", calories: 130, protein: 20, carbs: 9, fat: 0, meals: ["Breakfast", "Snack"] },
  { name: "Banana", calories: 90, protein: 1, carbs: 23, fat: 0, meals: ["Breakfast", "Snack"] },
  { name: "Chicken Breast (200g)", calories: 330, protein: 62, carbs: 0, fat: 7, meals: ["Lunch", "Dinner"] },
  { name: "Salmon (150g)", calories: 280, protein: 40, carbs: 0, fat: 13, meals: ["Lunch", "Dinner"] },
  { name: "Sweet Potato (150g)", calories: 130, protein: 3, carbs: 30, fat: 0, meals: ["Lunch", "Dinner"] },
  { name: "Brown Rice (100g cooked)", calories: 130, protein: 3, carbs: 28, fat: 1, meals: ["Lunch", "Dinner"] },
  { name: "Spinach (100g)", calories: 23, protein: 3, carbs: 4, fat: 0, meals: ["Breakfast", "Lunch", "Dinner"] },
  { name: "ON Whey Chocolate (30g)", calories: 120, protein: 24, carbs: 3, fat: 1, meals: ["Post-Workout", "Breakfast"] },
  { name: "Creatine HMB (7g)", calories: 0, protein: 0, carbs: 0, fat: 0, meals: ["Post-Workout"] },
  { name: "Almonds (30g)", calories: 173, protein: 6, carbs: 6, fat: 15, meals: ["Snack"] },
];

const WORKOUTS = [
  { day: "Mon", label: "Push", icon: "💪", exercises: ["DB Bench Press 4x8", "Incline DB Press 3x10 (30-45°)", "DB Overhead Press 3x10", "DB Lateral Raises 3x12", "DB Skull Crushers 3x12"] },
  { day: "Tue", label: "Pull", icon: "🏋️", exercises: ["DB Romanian Deadlift 4x10", "DB Bent-over Row 4x10", "Single-arm DB Row 3x12 each", "DB Reverse Fly 3x15 (rear delts)", "DB Bicep Curls 3x12"] },
  { day: "Wed", label: "Rest", icon: "🚶", exercises: ["Light walk", "Mobility work"] },
  { day: "Thu", label: "Legs/Peloton", icon: "🚴", exercises: ["Peloton 45min Zone 3-4", "OR: DB Goblet Squat 4x12", "OR: DB Romanian Deadlift 3x10", "OR: DB Reverse Lunges 3x10 each", "OR: KB Swings 4x15", "OR: DB Calf Raises 4x15"] },
  { day: "Fri", label: "Full Body", icon: "⚡", exercises: ["KB Swings 4x15", "DB Thrusters 3x12", "DB Renegade Rows 3x10", "Push-ups 3x max", "DB Farmer Carry 3x40 steps", "Plank 3x45sec"] },
  { day: "Sat", label: "Peloton", icon: "🚴", exercises: ["45min Zone 3-4 ride"] },
  { day: "Sun", label: "Rest", icon: "😴", exercises: ["Recovery", "Stretch"] },
];

const WEEKS = [
  { week: 1, target: "3–5 lbs (water weight)", date: "Jun 8" },
  { week: 2, target: "5–7 lbs total", date: "Jun 15" },
  { week: 3, target: "7–9 lbs total", date: "Jun 22" },
  { week: 4, target: "10–12 lbs total ✓", date: "Jul 1" },
];

function RadialProgress({ value, max, color, size = 80, label, unit }) {
  const pct = Math.min(value / max, 1);
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1a1a2e" strokeWidth={8} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={8}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div style={{ marginTop: -size * 0.78, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1, position: "relative" }}>
        <span style={{ fontSize: size * 0.22, fontWeight: 700, color: "#fff", fontFamily: "'Space Mono', monospace" }}>{value}</span>
        <span style={{ fontSize: size * 0.13, color: "#888", fontFamily: "'Space Mono', monospace" }}>{unit}</span>
      </div>
      <span style={{ fontSize: 11, color: "#aaa", fontFamily: "'Space Mono', monospace", letterSpacing: 1, textTransform: "uppercase", marginTop: size * 0.6 }}>{label}</span>
    </div>
  );
}

export default function FitnessTracker() {
  const todayKey = new Date().toISOString().split("T")[0];
  const [tab, setTab] = useState("macros");
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ft_entries_" + todayKey) || "[]"); } catch { return []; }
  });
  const [weight, setWeight] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ft_weights") || "{}"); } catch { return {}; }
  });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ meal: "Breakfast", name: "", calories: "", protein: "", carbs: "", fat: "" });
  const [weightInput, setWeightInput] = useState("");
  const [todayDone, setTodayDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ft_done_" + todayKey) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem("ft_entries_" + todayKey, JSON.stringify(entries)); } catch {}
  }, [entries]);
  useEffect(() => {
    try { localStorage.setItem("ft_weights", JSON.stringify(weight)); } catch {}
  }, [weight]);
  useEffect(() => {
    try { localStorage.setItem("ft_done_" + todayKey, JSON.stringify(todayDone)); } catch {}
  }, [todayDone]);

  const totals = entries.reduce((acc, e) => ({
    calories: acc.calories + (Number(e.calories) || 0),
    protein: acc.protein + (Number(e.protein) || 0),
    carbs: acc.carbs + (Number(e.carbs) || 0),
    fat: acc.fat + (Number(e.fat) || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const addEntry = () => {
    if (!form.name) return;
    setEntries([...entries, { ...form, id: Date.now() }]);
    setForm({ meal: form.meal, name: "", calories: "", protein: "", carbs: "", fat: "" });
    setModal(false);
  };

  const addQuick = (food) => {
    setEntries([...entries, { ...food, meal: form.meal, id: Date.now() }]);
  };

  const removeEntry = (id) => setEntries(entries.filter(e => e.id !== id));

  const logWeight = () => {
    if (!weightInput) return;
    setWeight({ ...weight, [todayKey]: Number(weightInput) });
    setWeightInput("");
  };

  const toggleExercise = (ex) => {
    setTodayDone(prev => prev.includes(ex) ? prev.filter(e => e !== ex) : [...prev, ex]);
  };

  const todayIdx = new Date().getDay(); // 0=Sun
  const dayMap = [6, 0, 1, 2, 3, 4, 5]; // Sun->idx6, Mon->0...
  const todayWorkout = WORKOUTS[dayMap[todayIdx]];

  const weightEntries = Object.entries(weight).sort();
  const startWeight = weightEntries[0]?.[1];
  const latestWeight = weightEntries[weightEntries.length - 1]?.[1];
  const lostSoFar = startWeight && latestWeight ? (startWeight - latestWeight).toFixed(1) : null;

  const COLORS = { calories: "#f97316", protein: "#22d3ee", carbs: "#a78bfa", fat: "#34d399" };

  const styles = {
    app: {
      minHeight: "100vh", background: "#0d0d1a",
      fontFamily: "'Space Mono', 'Courier New', monospace",
      color: "#e2e8f0", paddingBottom: 40,
    },
    header: {
      background: "linear-gradient(135deg, #0d0d1a 0%, #1a0a2e 100%)",
      borderBottom: "1px solid #1e1e3a", padding: "24px 20px 0",
    },
    title: { fontSize: 22, fontWeight: 700, letterSpacing: -1, color: "#fff", marginBottom: 2 },
    subtitle: { fontSize: 11, color: "#6366f1", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 },
    tabs: { display: "flex", gap: 0, borderBottom: "1px solid #1e1e3a" },
    tab: (active) => ({
      padding: "10px 18px", fontSize: 11, fontWeight: 700, letterSpacing: 2,
      textTransform: "uppercase", border: "none", background: "transparent",
      color: active ? "#6366f1" : "#555", cursor: "pointer",
      borderBottom: active ? "2px solid #6366f1" : "2px solid transparent",
      transition: "all 0.2s",
    }),
    section: { padding: "20px 16px" },
    card: {
      background: "#12122a", border: "1px solid #1e1e3a", borderRadius: 12,
      padding: 16, marginBottom: 14,
    },
    label: { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#6366f1", marginBottom: 8, display: "block" },
    row: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
    input: {
      background: "#0d0d1a", border: "1px solid #2a2a4a", borderRadius: 8,
      color: "#fff", padding: "8px 12px", fontSize: 13, width: "100%",
      fontFamily: "'Space Mono', monospace", outline: "none",
    },
    btn: (color = "#6366f1") => ({
      background: color, border: "none", borderRadius: 8, color: "#fff",
      padding: "10px 18px", fontSize: 11, fontWeight: 700, letterSpacing: 1,
      textTransform: "uppercase", cursor: "pointer",
    }),
    pillBtn: (active) => ({
      background: active ? "#6366f1" : "#1a1a3a",
      border: "1px solid " + (active ? "#6366f1" : "#2a2a4a"),
      borderRadius: 20, color: active ? "#fff" : "#888",
      padding: "5px 14px", fontSize: 10, letterSpacing: 1,
      textTransform: "uppercase", cursor: "pointer",
    }),
    entryRow: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 0", borderBottom: "1px solid #1a1a3a", gap: 8,
    },
    macroBar: (pct, color) => ({
      height: 6, borderRadius: 3, background: "#1a1a3a", overflow: "hidden", flex: 1,
    }),
    macroFill: (pct, color) => ({
      height: "100%", width: `${Math.min(pct, 100)}%`,
      background: color, borderRadius: 3, transition: "width 0.4s ease",
    }),
    exerciseRow: {
      display: "flex", alignItems: "center", gap: 10,
      padding: "9px 0", borderBottom: "1px solid #1a1a3a",
    },
    checkbox: (done) => ({
      width: 20, height: 20, borderRadius: 6, flexShrink: 0,
      background: done ? "#6366f1" : "transparent",
      border: "2px solid " + (done ? "#6366f1" : "#2a2a4a"),
      display: "flex", alignItems: "center", justifyContent: "center",
      cursor: "pointer", transition: "all 0.2s",
    }),
  };

  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />

      <div style={styles.header}>
        <div style={styles.title}>RECOMP</div>
        <div style={styles.subtitle}>Fat Loss + Strength · Jul 1 Goal</div>
        <div style={styles.tabs}>
          {[["macros","Macros"],["workout","Workout"],["progress","Progress"]].map(([key,label]) => (
            <button key={key} style={styles.tab(tab === key)} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>
      </div>

      {/* MACROS TAB */}
      {tab === "macros" && (
        <div style={styles.section}>
          {/* Radial rings */}
          <div style={{ ...styles.card, display: "flex", justifyContent: "space-around", padding: "24px 8px" }}>
            <RadialProgress value={totals.calories} max={DAILY_TARGETS.calories} color={COLORS.calories} size={90} label="Calories" unit="kcal" />
            <RadialProgress value={totals.protein} max={DAILY_TARGETS.protein} color={COLORS.protein} size={90} label="Protein" unit="g" />
            <RadialProgress value={totals.carbs} max={DAILY_TARGETS.carbs} color={COLORS.carbs} size={90} label="Carbs" unit="g" />
            <RadialProgress value={totals.fat} max={DAILY_TARGETS.fat} color={COLORS.fat} size={90} label="Fat" unit="g" />
          </div>

          {/* Remaining */}
          <div style={{ ...styles.card, background: "#0d0d1a" }}>
            <span style={styles.label}>Remaining Today</span>
            {[["Calories", totals.calories, DAILY_TARGETS.calories, "kcal", COLORS.calories],
              ["Protein", totals.protein, DAILY_TARGETS.protein, "g", COLORS.protein],
              ["Carbs", totals.carbs, DAILY_TARGETS.carbs, "g", COLORS.carbs],
              ["Fat", totals.fat, DAILY_TARGETS.fat, "g", COLORS.fat]].map(([name, val, max, unit, color]) => (
              <div key={name} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: "#888" }}>{name}</span>
                  <span style={{ color }}>{Math.max(0, max - val)}{unit} left</span>
                </div>
                <div style={styles.macroBar()}>
                  <div style={styles.macroFill(val / max * 100, color)} />
                </div>
              </div>
            ))}
          </div>

          {/* Quick add */}
          <div style={styles.card}>
            <span style={styles.label}>Quick Add</span>
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              {MEALS.map(m => (
                <button key={m} style={styles.pillBtn(form.meal === m)} onClick={() => setForm({...form, meal: m})}>{m}</button>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {QUICK_FOODS.filter(f => f.meals.includes(form.meal)).map(f => (
                <button key={f.name} onClick={() => addQuick(f)} style={{
                  background: "#0d0d1a", border: "1px solid #2a2a4a", borderRadius: 8,
                  color: "#ccc", padding: "6px 10px", fontSize: 10, cursor: "pointer", letterSpacing: 0.5,
                }}>+ {f.name}</button>
              ))}
            </div>
            <button style={styles.btn()} onClick={() => setModal(true)}>+ Custom Food</button>
          </div>

          {/* Log */}
          {entries.length > 0 && (
            <div style={styles.card}>
              <span style={styles.label}>Today's Log</span>
              {entries.map(e => (
                <div key={e.id} style={styles.entryRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, color: "#fff", marginBottom: 2 }}>{e.name}</div>
                    <div style={{ fontSize: 10, color: "#555" }}>{e.meal}</div>
                  </div>
                  <div style={{ display: "flex", gap: 10, fontSize: 11 }}>
                    <span style={{ color: COLORS.calories }}>{e.calories}k</span>
                    <span style={{ color: COLORS.protein }}>{e.protein}p</span>
                    <span style={{ color: COLORS.carbs }}>{e.carbs}c</span>
                    <span style={{ color: COLORS.fat }}>{e.fat}f</span>
                  </div>
                  <button onClick={() => removeEntry(e.id)} style={{ background: "none", border: "none", color: "#333", cursor: "pointer", fontSize: 16 }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WORKOUT TAB */}
      {tab === "workout" && (
        <div style={styles.section}>
          <div style={{ ...styles.card, borderColor: "#6366f1" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 28 }}>{todayWorkout.icon}</span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>Today: {todayWorkout.label}</div>
                <div style={{ fontSize: 10, color: "#6366f1", letterSpacing: 2 }}>{todayWorkout.day.toUpperCase()} · TRAINING DAY</div>
              </div>
            </div>
            {todayWorkout.exercises.map(ex => (
              <div key={ex} style={styles.exerciseRow} onClick={() => toggleExercise(ex)}>
                <div style={styles.checkbox(todayDone.includes(ex))}>
                  {todayDone.includes(ex) && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}
                </div>
                <span style={{ fontSize: 13, color: todayDone.includes(ex) ? "#555" : "#e2e8f0", textDecoration: todayDone.includes(ex) ? "line-through" : "none" }}>{ex}</span>
              </div>
            ))}
            <div style={{ marginTop: 12, fontSize: 11, color: "#6366f1" }}>
              {todayDone.length}/{todayWorkout.exercises.length} completed
            </div>
          </div>

          <div style={styles.card}>
            <span style={styles.label}>Weekly Schedule</span>
            {WORKOUTS.map((w) => (
              <div key={w.day} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #1a1a3a" }}>
                <span style={{ fontSize: 18 }}>{w.icon}</span>
                <span style={{ fontSize: 11, color: "#888", width: 28 }}>{w.day}</span>
                <span style={{ fontSize: 12, color: "#e2e8f0" }}>{w.label}</span>
              </div>
            ))}
          </div>

          <div style={{ ...styles.card, background: "#0d1a12", borderColor: "#34d399" }}>
            <span style={styles.label}>🚴 Peloton Tip</span>
            <div style={{ fontSize: 12, color: "#aaa", lineHeight: 1.7 }}>
              Target <span style={{ color: "#34d399" }}>Zone 3–4</span> effort for fat burn. 45-min rides sub for leg day. Only eat back ~50% of calories burned.
            </div>
          </div>
        </div>
      )}

      {/* PROGRESS TAB */}
      {tab === "progress" && (
        <div style={styles.section}>
          <div style={styles.card}>
            <span style={styles.label}>Log Today's Weight</span>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                style={{ ...styles.input, width: "auto", flex: 1 }}
                placeholder="e.g. 185.5"
                type="number"
                value={weightInput}
                onChange={e => setWeightInput(e.target.value)}
              />
              <button style={styles.btn()} onClick={logWeight}>Log</button>
            </div>
            {lostSoFar && (
              <div style={{ marginTop: 12, textAlign: "center" }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: "#34d399" }}>−{lostSoFar} lbs</div>
                <div style={{ fontSize: 10, color: "#888", letterSpacing: 2 }}>LOST SINCE START</div>
              </div>
            )}
          </div>

          <div style={styles.card}>
            <span style={styles.label}>Jul 1 Milestones</span>
            {WEEKS.map((w) => (
              <div key={w.week} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1a1a3a" }}>
                <div>
                  <div style={{ fontSize: 12, color: "#e2e8f0" }}>Week {w.week} · {w.date}</div>
                  <div style={{ fontSize: 11, color: "#6366f1" }}>{w.target}</div>
                </div>
                <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#1a1a3a", border: "2px solid #2a2a4a" }} />
              </div>
            ))}
          </div>

          {weightEntries.length > 0 && (
            <div style={styles.card}>
              <span style={styles.label}>Weight History</span>
              {weightEntries.slice(-7).reverse().map(([date, w]) => (
                <div key={date} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a1a3a", fontSize: 12 }}>
                  <span style={{ color: "#888" }}>{date}</span>
                  <span style={{ color: "#fff" }}>{w} lbs</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ ...styles.card, background: "#0d0d1a", borderColor: "#f97316" }}>
            <span style={styles.label}>Daily Non-Negotiables</span>
            {["180–200g protein hit", "10,000 steps", "2L+ water", "Weekly weigh-in (same morning conditions)"].map(item => (
              <div key={item} style={{ display: "flex", gap: 8, padding: "7px 0", borderBottom: "1px solid #1a1a3a", fontSize: 12, color: "#aaa" }}>
                <span style={{ color: "#f97316" }}>→</span> {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Custom food modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "flex-end", zIndex: 100 }}>
          <div style={{ background: "#12122a", border: "1px solid #2a2a4a", borderRadius: "16px 16px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 16, letterSpacing: -0.5 }}>Add Custom Food</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {MEALS.map(m => (
                <button key={m} style={styles.pillBtn(form.meal === m)} onClick={() => setForm({...form, meal: m})}>{m}</button>
              ))}
            </div>
            {[["name","Food name","text"],["calories","Calories (kcal)","number"],["protein","Protein (g)","number"],["carbs","Carbs (g)","number"],["fat","Fat (g)","number"]].map(([field, ph, type]) => (
              <input key={field} style={{ ...styles.input, marginBottom: 8 }} type={type} placeholder={ph}
                value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} />
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button style={{ ...styles.btn("#1a1a3a"), flex: 1, border: "1px solid #2a2a4a" }} onClick={() => setModal(false)}>Cancel</button>
              <button style={{ ...styles.btn(), flex: 2 }} onClick={addEntry}>Add to Log</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

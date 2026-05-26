"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import BottomNav from "@/components/BottomNav";
import {
  getLogs,
  getUser,
  getWeightHistory,
  saveWeight,
  saveUser,
  computeStreak,
} from "@/lib/storage";
import { calculateBMI, getBMICategory } from "@/lib/nutrition";
import type { Achievement, User } from "@/types";

/* ── Helpers ─────────────────────────────────────────────── */

/** Cân nặng lý tưởng để đạt mục tiêu (dựa trên BMI chuẩn châu Á) */
function getGoalWeight(heightCm: number, goal: string): number {
  const h = heightCm / 100;
  if (goal === "lose")     return Math.round(22.9 * h * h * 10) / 10; // BMI 23 — upper healthy
  if (goal === "gain")     return Math.round(18.5 * h * h * 10) / 10; // BMI 18.5 — lower healthy
  return Math.round(21.0 * h * h * 10) / 10;                          // BMI 21 — maintain ideal
}

/** Next-goal message sau khi đạt target */
function getNextGoalHint(goal: string): { title: string; desc: string } {
  if (goal === "lose")
    return {
      title: "Chuyển sang Duy trì cân nặng 🎯",
      desc: "Bạn đã đạt cân nặng lý tưởng! Hãy tiếp tục theo dõi để giữ vững thành quả.",
    };
  if (goal === "gain")
    return {
      title: "Chuyển sang Tăng cơ & Duy trì 💪",
      desc: "Cân nặng đã đạt mục tiêu! Bước tiếp theo là tập luyện để chuyển hóa thành cơ.",
    };
  return {
    title: "Duy trì xuất sắc! ⭐",
    desc: "Bạn đang trong vùng cân nặng lý tưởng. Tiếp tục lối sống lành mạnh nhé!",
  };
}

const ACHIEVEMENT_DEFS: Omit<Achievement, "earned">[] = [
  { code: "first_log",    name: "Khởi đầu",        description: "Ghi bữa ăn đầu tiên",              icon: "🌱" },
  { code: "streak_3",     name: "3 ngày liên tiếp", description: "Hoàn thành mục tiêu 3 ngày liền",  icon: "🥉" },
  { code: "protein_goal", name: "Vua Protein",      description: "Đạt mục tiêu protein hôm nay",      icon: "💪" },
  { code: "streak_7",     name: "7 ngày bền bỉ",    description: "Theo dõi liên tục 7 ngày",          icon: "🏆" },
  { code: "weight_log",   name: "Đều đặn",           description: "Cập nhật cân nặng ít nhất 1 lần",  icon: "⚖️" },
  { code: "weight_goal",  name: "Đạt mục tiêu cân",  description: "Chạm cân nặng mục tiêu",           icon: "🏅" },
];

function buildWeeklyData(targetCalories: number) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const logs = getLogs(dateStr);
    const actual = logs.reduce((s, l) => s + l.calories, 0);
    const label = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d.getDay()];
    days.push({ day: label, actual, target: targetCalories });
  }
  return days;
}

function buildMacroAvg(user: User) {
  const allLogs = getLogs();
  if (allLogs.length === 0) return { protein: 0, carb: 0, fat: 0 };
  const days = new Set(allLogs.map((l) => l.loggedAt.slice(0, 10))).size || 1;
  const totals = allLogs.reduce(
    (a, l) => ({ protein: a.protein + l.protein_g, carb: a.carb + l.carb_g, fat: a.fat + l.fat_g }),
    { protein: 0, carb: 0, fat: 0 }
  );
  return {
    protein: Math.round(totals.protein / days),
    carb: Math.round(totals.carb / days),
    fat: Math.round(totals.fat / days),
  };
}

function buildAchievements(
  user: User,
  streak: number,
  weightHistory: { date: string; weight: number }[],
  weightGoalReached: boolean
): Achievement[] {
  const allLogs = getLogs();
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLogs = allLogs.filter((l) => l.loggedAt.startsWith(todayStr));
  const todayProtein = todayLogs.reduce((s, l) => s + l.protein_g, 0);

  return ACHIEVEMENT_DEFS.map((def) => {
    let earned = false;
    switch (def.code) {
      case "first_log":    earned = allLogs.length > 0; break;
      case "streak_3":     earned = streak >= 3; break;
      case "streak_7":     earned = streak >= 7; break;
      case "protein_goal": earned = todayProtein >= user.targetMacros.protein_g; break;
      case "weight_log":   earned = weightHistory.length > 0; break;
      case "weight_goal":  earned = weightGoalReached; break;
    }
    return { ...def, earned };
  });
}

/* ── Component ───────────────────────────────────────────── */

export default function ProgressPage() {
  const router = useRouter();
  const [user, setUser]               = useState<User | null>(null);
  const [weeklyData, setWeeklyData]   = useState<{ day: string; actual: number; target: number }[]>([]);
  const [macroAvg, setMacroAvg]       = useState({ protein: 0, carb: 0, fat: 0 });
  const [weightHistory, setWeightHistory] = useState<{ date: string; weight: number }[]>([]);
  const [achievements, setAchievements]   = useState<Achievement[]>([]);
  const [streak, setStreak]           = useState(0);
  const [newWeight, setNewWeight]     = useState("");
  const [goalReached, setGoalReached] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) { router.replace("/onboarding"); return; }
    const wh = getWeightHistory();
    const s  = computeStreak();
    const gw = getGoalWeight(u.heightCm, u.goal);
    const latestW = wh.length > 0 ? wh[wh.length - 1].weight : u.weightKg;
    const reached = checkGoalReached(latestW, gw, u.goal);
    setUser(u);
    setWeeklyData(buildWeeklyData(u.targetCalories));
    setMacroAvg(buildMacroAvg(u));
    setWeightHistory(wh);
    setStreak(s);
    setGoalReached(reached);
    setAchievements(buildAchievements(u, s, wh, reached));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddWeight = () => {
    if (!user) return;
    const w = parseFloat(newWeight);
    if (!w || w < 20 || w > 300) return;

    const today = new Date().toISOString().slice(0, 10);

    // 1. Save weight history
    saveWeight({ date: today, weight: w });
    const updated = getWeightHistory();
    setWeightHistory(updated);

    // 2. Update user.weightKg + user.bmi in storage
    const newBMI = calculateBMI(w, user.heightCm);
    const updatedUser: User = { ...user, weightKg: w, bmi: newBMI };
    saveUser(updatedUser);
    setUser(updatedUser);

    // 3. Check target reached
    const gw = getGoalWeight(user.heightCm, user.goal);
    const reached = checkGoalReached(w, gw, user.goal);
    if (reached && !goalReached) {
      setGoalReached(true);
      setShowCongrats(true);
    }

    setAchievements(buildAchievements(updatedUser, streak, updated, reached));
    setNewWeight("");
  };

  if (!user) return null;

  const weightChartData = weightHistory.map((e) => ({
    week: e.date.slice(5),
    weight: e.weight,
  }));

  const currentWeight = weightHistory.length > 0
    ? weightHistory[weightHistory.length - 1].weight
    : user.weightKg;
  const currentBMI  = calculateBMI(currentWeight, user.heightCm);
  const bmiCat      = getBMICategory(currentBMI);
  const goalWeight  = getGoalWeight(user.heightCm, user.goal);
  const initialWeight = user.weightKg; // weight at onboarding

  // Progress toward goal weight (0–100%)
  const weightProgress = calcWeightProgress(initialWeight, currentWeight, goalWeight, user.goal);
  const nextHint = getNextGoalHint(user.goal);

  return (
    <main className="min-h-dvh pb-28">
      <header className="px-5 pt-6">
        <h1 className="text-xl font-extrabold text-ink">Tiến trình của bạn</h1>
        {streak > 0 && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-accent">
            🔥 {streak} ngày liên tiếp!
          </div>
        )}
      </header>

      {/* ── BMI & Weight Control ───────────────────────────── */}
      <section className="mx-5 mt-5 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-ink">📊 Kiểm soát cân nặng &amp; BMI</h2>

        {/* Stats row */}
        <div className="mb-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-blue-50 px-2 py-2.5">
            <p className="text-[11px] text-muted">Chiều cao</p>
            <p className="text-base font-extrabold text-ink">{user.heightCm}<span className="text-xs font-normal"> cm</span></p>
          </div>
          <div className="rounded-xl bg-green-50 px-2 py-2.5">
            <p className="text-[11px] text-muted">Cân nặng</p>
            <p className="text-base font-extrabold text-primary">{currentWeight}<span className="text-xs font-normal"> kg</span></p>
          </div>
          <div className="rounded-xl px-2 py-2.5" style={{ backgroundColor: bmiCat.color + "18" }}>
            <p className="text-[11px] text-muted">BMI</p>
            <p className="text-base font-extrabold" style={{ color: bmiCat.color }}>{currentBMI}</p>
            <p className="text-[10px] font-semibold" style={{ color: bmiCat.color }}>{bmiCat.label}</p>
          </div>
        </div>

        {/* BMI gauge */}
        <BMIGauge bmi={currentBMI} />

        {/* Goal weight progress */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-muted">
              {user.goal === "lose" ? "Giảm từ" : user.goal === "gain" ? "Tăng từ" : "Duy trì từ"}{" "}
              <strong className="text-ink">{initialWeight} kg</strong>
            </span>
            <span className="text-muted">
              Mục tiêu <strong className="text-ink">{goalWeight} kg</strong>
              {user.goal === "lose" ? ` (BMI 23)` : user.goal === "gain" ? ` (BMI 18.5)` : ` (BMI 21)`}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, weightProgress)}%`,
                backgroundColor: goalReached ? "#2ECC71" : bmiCat.color,
              }}
            />
          </div>
          <p className="mt-1 text-right text-[11px] text-muted">
            {goalReached ? "✅ Đã đạt mục tiêu!" : `${Math.round(weightProgress)}% hoàn thành`}
          </p>
        </div>

        {/* Congratulation banner */}
        {showCongrats && (
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 p-4 text-white shadow-md">
            <p className="text-lg font-extrabold">🎉 Chúc mừng!</p>
            <p className="mt-0.5 text-sm font-semibold opacity-95">
              Bạn đã đạt cân nặng mục tiêu{" "}
              <strong>{goalWeight} kg</strong>!
            </p>
            <div className="mt-3 rounded-xl bg-white/20 p-3 backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-wide opacity-80">Mục tiêu tiếp theo</p>
              <p className="mt-0.5 text-sm font-bold">{nextHint.title}</p>
              <p className="mt-0.5 text-xs opacity-90">{nextHint.desc}</p>
            </div>
            <button
              onClick={() => setShowCongrats(false)}
              className="mt-3 w-full rounded-xl bg-white/20 py-2 text-xs font-bold active:scale-95"
            >
              Tiếp tục theo dõi
            </button>
          </div>
        )}

        {/* Re-show congrats if already reached but dismissed */}
        {goalReached && !showCongrats && (
          <div className="mt-3 rounded-xl bg-green-50 px-3 py-2.5">
            <p className="text-xs font-bold text-primary">🏅 {nextHint.title}</p>
            <p className="mt-0.5 text-[11px] text-muted">{nextHint.desc}</p>
          </div>
        )}

        {/* Weight input */}
        <div className="mt-4 flex gap-2">
          <input
            type="number"
            placeholder="Cân nặng hôm nay (kg)"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary"
            step="0.1"
            min="20"
            max="300"
          />
          <button
            onClick={handleAddWeight}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white active:scale-95"
          >
            Ghi
          </button>
        </div>

        {/* Weight trend chart */}
        {weightChartData.length >= 2 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-muted">Biểu đồ cân nặng</p>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={weightChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip formatter={(v) => [`${v} kg`, "Cân nặng"]} />
                <ReferenceLine
                  y={goalWeight}
                  stroke="#2ECC71"
                  strokeDasharray="4 4"
                  label={{ value: `🎯 ${goalWeight}kg`, position: "insideTopRight", fontSize: 10, fill: "#2ECC71" }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#3498DB"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#3498DB" }}
                  activeDot={{ r: 6 }}
                  name="Cân nặng"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {weightChartData.length < 2 && (
          <p className="mt-3 text-center text-[11px] text-muted">
            Cần ít nhất 2 lần ghi cân để hiện biểu đồ.
          </p>
        )}
      </section>

      {/* ── Calo theo ngày ────────────────────────────────── */}
      <section className="mx-5 mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-ink">Calo 7 ngày qua</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis hide domain={[0, Math.max(user.targetCalories * 1.3, 1000)]} />
            <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} />
            <ReferenceLine y={user.targetCalories} stroke="#F39C12" strokeDasharray="4 4" />
            <Bar dataKey="actual" fill="#2ECC71" radius={[6, 6, 0, 0]} name="Thực tế" />
          </BarChart>
        </ResponsiveContainer>
        <p className="mt-1 text-center text-[11px] text-muted">
          Đường cam = mục tiêu {user.targetCalories} kcal
        </p>
      </section>

      {/* ── Macro trung bình ──────────────────────────────── */}
      <section className="mx-5 mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-ink">Macro trung bình / ngày</h2>
        <MacroRow label="Protein" value={macroAvg.protein} target={user.targetMacros.protein_g} color="#9B59B6" />
        <MacroRow label="Carb"    value={macroAvg.carb}    target={user.targetMacros.carb_g}    color="#F39C12" />
        <MacroRow label="Fat"     value={macroAvg.fat}     target={user.targetMacros.fat_g}     color="#F1C40F" />
      </section>

      {/* ── Thành tích ────────────────────────────────────── */}
      <section className="mx-5 mt-4">
        <h2 className="mb-3 text-base font-bold text-ink">Thành tích</h2>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((a) => (
            <div
              key={a.code}
              className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center shadow-sm ${
                a.earned ? "bg-white" : "bg-gray-100 opacity-50"
              }`}
            >
              <span className="text-3xl">{a.earned ? a.icon : "🔒"}</span>
              <span className="text-[11px] font-bold text-ink">{a.name}</span>
            </div>
          ))}
        </div>
      </section>

      <BottomNav />
    </main>
  );
}

/* ── BMI Gauge ────────────────────────────────────────────── */
function BMIGauge({ bmi }: { bmi: number }) {
  // Display range: BMI 13 → 37 (24 units wide)
  const MIN = 13, MAX = 37;
  const pct = Math.min(100, Math.max(0, ((bmi - MIN) / (MAX - MIN)) * 100));

  const zones = [
    { label: "Thiếu cân",  end: 18.5, color: "#3498DB" },
    { label: "Bình thường",end: 23.0, color: "#2ECC71" },
    { label: "Thừa cân",   end: 27.5, color: "#E67E22" },
    { label: "Béo phì",    end: MAX,  color: "#E74C3C" },
  ];

  return (
    <div>
      {/* Segmented bar */}
      <div className="relative flex h-4 w-full overflow-hidden rounded-full">
        {zones.map((z, i) => {
          const start = i === 0 ? MIN : zones[i - 1].end;
          const width = ((z.end - start) / (MAX - MIN)) * 100;
          return (
            <div key={z.label} style={{ width: `${width}%`, backgroundColor: z.color }} />
          );
        })}
        {/* Marker */}
        <div
          className="absolute top-0 h-full w-1 -translate-x-1/2 rounded-full bg-white shadow-md"
          style={{ left: `${pct}%`, boxShadow: "0 0 0 2px rgba(0,0,0,0.25)" }}
        />
      </div>
      {/* Labels */}
      <div className="mt-1.5 flex justify-between text-[10px] text-muted">
        {zones.map((z) => (
          <span key={z.label} style={{ color: z.color }} className="font-semibold">{z.label}</span>
        ))}
      </div>
      <p className="mt-1 text-center text-xs font-bold" style={{ color: getBMICategory(bmi).color }}>
        BMI của bạn: {bmi} — {getBMICategory(bmi).label}
      </p>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────── */
function checkGoalReached(current: number, goal: number, goalType: string): boolean {
  if (goalType === "lose")     return current <= goal + 0.4;
  if (goalType === "gain")     return current >= goal - 0.4;
  // maintain: within ±1 kg of ideal
  return Math.abs(current - goal) <= 1;
}

function calcWeightProgress(initial: number, current: number, goal: number, goalType: string): number {
  if (goalType === "lose") {
    const total = initial - goal;
    if (total <= 0) return 100;
    return Math.max(0, ((initial - current) / total) * 100);
  }
  if (goalType === "gain") {
    const total = goal - initial;
    if (total <= 0) return 100;
    return Math.max(0, ((current - initial) / total) * 100);
  }
  // maintain: 100% if within ±2 kg
  return Math.abs(current - goal) <= 2 ? 100 : Math.max(0, 100 - Math.abs(current - goal) * 20);
}

/* ── MacroRow ────────────────────────────────────────────── */
function MacroRow({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  const pct = Math.min(100, target > 0 ? (value / target) * 100 : 0);
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-semibold text-muted">{label}</span>
        <span className="font-bold text-ink">{value}g / {target}g</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

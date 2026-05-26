"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, Mic, Pencil, Plus, Trash2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import CalorieRing from "@/components/CalorieRing";
import MacroBar from "@/components/MacroBar";
import CelebrationOverlay from "@/components/CelebrationOverlay";
import {
  getUser,
  getLogs,
  deleteLog,
  hasCelebratedToday,
  markCelebratedToday,
  computeStreak,
} from "@/lib/storage";
import { MEAL_LABELS } from "@/lib/constants";
import { formatVietnameseDate } from "@/lib/utils";
import type { MealLog, MealType, User } from "@/types";

const MEAL_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];
const TODAY = new Date().toISOString().slice(0, 10);

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const [streak, setStreak] = useState(0);
  const today = formatVietnameseDate(new Date());

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/onboarding");
      return;
    }
    const todayLogs = getLogs(TODAY);
    setUser(u);
    setLogs(todayLogs);
    setStreak(computeStreak());
  // router is stable in Next.js App Router — omit from deps to avoid re-render loop
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totals = useMemo(
    () =>
      logs.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein_g,
          carb: acc.carb + m.carb_g,
          fat: acc.fat + m.fat_g,
        }),
        { calories: 0, protein: 0, carb: 0, fat: 0 }
      ),
    [logs]
  );

  // Trigger celebration once per day when ≥95% of goal is reached
  useEffect(() => {
    if (!user) return;
    if (totals.calories >= user.targetCalories * 0.95 && !hasCelebratedToday(TODAY)) {
      markCelebratedToday(TODAY);
      setCelebrate(true);
    }
  }, [totals.calories, user]);

  if (!user) return null;

  const removeLog = (id: string) => {
    deleteLog(id);
    setLogs(getLogs(TODAY));
  };

  const logsByMeal = (type: MealType) => logs.filter((m) => m.mealType === type);

  // Tính mức vượt calo
  const overBy = Math.max(0, totals.calories - user.targetCalories);
  const isOverWarning = overBy > 0 && overBy <= 300;
  const isOverDanger  = overBy > 300;

  const heroBg = isOverDanger
    ? "bg-gradient-to-br from-red-500 to-red-700"
    : isOverWarning
    ? "bg-gradient-to-br from-amber-400 to-orange-500"
    : "bg-gradient-to-br from-primary to-primary-dark";

  return (
    <main className="min-h-dvh pb-24">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <p className="text-sm text-muted">{today} 🌤️</p>
          <h1 className="text-xl font-extrabold text-ink">
            Xin chào, {user.nickname}! 👋
          </h1>
        </div>
        {streak >= 3 && (
          <div className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-sm font-bold text-accent">
            🔥 {streak} ngày
          </div>
        )}
      </header>

      {/* Calorie hero */}
      <section className={`mx-5 mt-4 flex flex-col items-center rounded-3xl p-6 shadow-lg transition-colors duration-500 ${heroBg}`}>
        <p className="mb-3 self-start text-sm font-semibold text-white/90">Calo hôm nay</p>
        <CalorieRing consumed={totals.calories} target={user.targetCalories} />

        {/* Warning banner */}
        {isOverDanger && (
          <div className="mt-4 w-full rounded-2xl bg-red-600/40 px-4 py-2.5 text-center text-sm font-bold text-white backdrop-blur-sm">
            ⚠️ Vượt {overBy.toLocaleString("vi-VN")} kcal so với mục tiêu!<br />
            <span className="text-xs font-normal opacity-90">Hãy tăng vận động hoặc giảm bữa kế tiếp.</span>
          </div>
        )}
        {isOverWarning && (
          <div className="mt-4 w-full rounded-2xl bg-amber-500/30 px-4 py-2.5 text-center text-sm font-bold text-white backdrop-blur-sm">
            ⚡ Vượt {overBy.toLocaleString("vi-VN")} kcal — gần đạt giới hạn!<br />
            <span className="text-xs font-normal opacity-90">Chú ý khẩu phần bữa tiếp theo nhé.</span>
          </div>
        )}
      </section>

      {/* Macro row */}
      <section className="mx-5 mt-4 flex gap-3">
        <MacroBar label="Protein" current={totals.protein} target={user.targetMacros.protein_g} color="#9B59B6" />
        <MacroBar label="Carb" current={totals.carb} target={user.targetMacros.carb_g} color="#F39C12" />
        <MacroBar label="Fat" current={totals.fat} target={user.targetMacros.fat_g} color="#F1C40F" />
      </section>

      {/* Quick log */}
      <section className="mx-5 mt-5 grid grid-cols-3 gap-3">
        <QuickButton href="/log?mode=photo" icon={<Camera size={24} />} label="Chụp ảnh" />
        <QuickButton href="/log?mode=voice" icon={<Mic size={24} />} label="Giọng nói" />
        <QuickButton href="/log?mode=manual" icon={<Pencil size={24} />} label="Nhập tay" />
      </section>

      {/* Meals */}
      <section className="mx-5 mt-6">
        <h2 className="mb-3 text-base font-bold text-ink">Bữa ăn hôm nay</h2>
        <div className="space-y-3">
          {MEAL_ORDER.map((type) => {
            const mealLogs = logsByMeal(type);
            const meta = MEAL_LABELS[type];
            const sum = mealLogs.reduce((s, l) => s + l.calories, 0);
            return (
              <div key={type} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">
                    {meta.emoji} {meta.label}
                  </span>
                  {sum > 0 ? (
                    <span className="text-sm font-bold text-primary">{sum} kcal</span>
                  ) : (
                    <Link
                      href={`/log?meal=${type}`}
                      className="flex items-center gap-1 text-sm font-semibold text-primary"
                    >
                      <Plus size={16} /> Thêm
                    </Link>
                  )}
                </div>
                {mealLogs.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {mealLogs.map((l) => (
                      <li key={l.id} className="flex items-center justify-between gap-2">
                        <span className="flex-1 text-sm text-muted">
                          • {l.foodName}{" "}
                          <span className="text-xs text-gray-400">({l.calories} kcal)</span>
                        </span>
                        <button
                          onClick={() => removeLog(l.id)}
                          className="shrink-0 rounded-lg p-1 text-gray-300 transition-colors hover:bg-red-50 hover:text-danger active:scale-90"
                          aria-label="Xóa món"
                        >
                          <Trash2 size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-gray-400">Chưa có món nào</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <CelebrationOverlay
        show={celebrate}
        onClose={() => setCelebrate(false)}
        name={user.nickname}
        streakCount={streak}
      />
      <BottomNav />
    </main>
  );
}

function QuickButton({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1.5 rounded-2xl bg-white py-4 text-primary shadow-sm active:scale-95"
    >
      {icon}
      <span className="text-xs font-semibold text-ink">{label}</span>
    </Link>
  );
}

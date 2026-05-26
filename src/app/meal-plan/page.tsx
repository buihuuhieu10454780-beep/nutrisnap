"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, RefreshCw, Check, Loader2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { getUser, saveLog } from "@/lib/storage";
import { MEAL_LABELS, DISCLAIMER, GOAL_LABELS } from "@/lib/constants";
import type { MealLog, MealPlanItem, MealType, User } from "@/types";

function newLogId() {
  return `mp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function MealPlanPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [plan, setPlan] = useState<MealPlanItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [swappingMeal, setSwappingMeal] = useState<MealType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<MealType>>(new Set());

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/onboarding");
      return;
    }
    setUser(u);
    generate(u);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [planSource, setPlanSource] = useState<"ai" | "local" | null>(null);

  const generate = async (u: User) => {
    setLoading(true);
    setError(null);
    setSavedIds(new Set());
    setPlanSource(null);
    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: u, seed: Date.now() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lỗi tạo thực đơn");
      const items = Array.isArray(data) ? data : (data.plan ?? []);
      setPlan(items);
      setPlanSource(data.source ?? "local");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  };

  /** Swap only one meal without touching the others */
  const swapMeal = async (mealType: MealType) => {
    if (!user || swappingMeal) return;
    setSwappingMeal(mealType);
    // Remove saved state for this meal so user can re-save the new one
    setSavedIds((prev) => {
      const next = new Set(prev);
      next.delete(mealType);
      return next;
    });
    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, mealType, seed: Date.now() }),
      });
      const data = await res.json();
      if (!res.ok) return;
      const items: MealPlanItem[] = Array.isArray(data) ? data : (data.plan ?? []);
      const newItem = items.find((m) => m.mealType === mealType);
      if (newItem) {
        setPlan((prev) => prev.map((m) => (m.mealType === mealType ? newItem : m)));
      }
    } finally {
      setSwappingMeal(null);
    }
  };

  const logMeal = (item: MealPlanItem) => {
    const log: MealLog = {
      id: newLogId(),
      loggedAt: new Date().toISOString(),
      mealType: item.mealType,
      foodName: item.name,
      quantityG: 0,
      calories: item.calories,
      protein_g: item.protein_g,
      carb_g: item.carb_g,
      fat_g: item.fat_g,
      logMethod: "mealplan",
      notes: item.description,
    };
    saveLog(log);
    setSavedIds((prev) => new Set(prev).add(item.mealType));
  };

  const logAll = () => {
    plan.forEach(logMeal);
    router.push("/");
  };

  const total = plan.reduce((s, m) => s + m.calories, 0);

  if (!user) return null;

  return (
    <main className="min-h-dvh pb-28">
      <header className="px-5 pt-6">
        <h1 className="text-xl font-extrabold text-ink">Thực đơn gợi ý</h1>
        <p className="text-sm text-muted">Cá nhân hóa theo mục tiêu của bạn</p>
      </header>

      {/* User summary bar */}
      <div className="mx-5 mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-primary">
          🎯 {GOAL_LABELS[user.goal]?.label}
        </span>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-info">
          📊 BMI {user.bmi}
        </span>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-accent">
          🔥 {user.targetCalories} kcal/ngày
        </span>
        {planSource && (
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
            planSource === "ai"
              ? "bg-purple-100 text-purple-700"
              : "bg-gray-100 text-gray-600"
          }`}>
            {planSource === "ai" ? "🤖 AI cá nhân hóa" : "📋 Thực đơn mẫu"}
          </span>
        )}
      </div>

      {total > 0 && (
        <div className="mx-5 mt-3 rounded-2xl bg-green-50 p-3 text-center text-sm font-bold text-primary">
          Tổng: {total} / {user.targetCalories} kcal
          {Math.abs(total - user.targetCalories) <= 100 && (
            <span className="ml-2 text-xs font-normal">✅ Đạt mục tiêu</span>
          )}
        </div>
      )}

      {loading && (
        <div className="mt-10 flex flex-col items-center gap-3 text-primary">
          <Loader2 className="animate-spin" size={40} />
          <p className="font-semibold">AI đang tạo thực đơn cá nhân hóa…</p>
        </div>
      )}

      {error && (
        <div className="mx-5 mt-4 rounded-2xl bg-red-50 p-4 text-sm text-danger">
          {error}
          <button
            onClick={() => user && generate(user)}
            className="mt-2 block font-bold text-danger underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && plan.length > 0 && (
        <>
          <section className="mx-5 mt-4 space-y-3">
            {plan.map((m) => (
              <div key={m.mealType} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-muted">
                      {MEAL_LABELS[m.mealType]?.emoji} {MEAL_LABELS[m.mealType]?.label}
                    </p>
                    <h3 className="font-bold text-ink">{m.name}</h3>
                  </div>
                  <span className="text-sm font-bold text-primary">{m.calories} kcal</span>
                </div>
                <p className="mt-1 text-sm text-muted">{m.description}</p>
                <div className="mt-2 flex gap-3 text-xs text-muted">
                  <span>P {m.protein_g}g</span>
                  <span>C {m.carb_g}g</span>
                  <span>F {m.fat_g}g</span>
                  <span className="flex items-center gap-0.5">
                    <Clock size={12} /> {m.prepTimeMin}&apos;
                  </span>
                </div>
                <p className="mt-2 rounded-lg bg-canvas p-2 text-[11px] text-muted">
                  💡 {m.reason}
                </p>
                <div className="mt-3 flex gap-2">
                  {savedIds.has(m.mealType) ? (
                    <div className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-green-100 py-2 text-sm font-bold text-primary">
                      <Check size={16} /> Đã ghi
                    </div>
                  ) : (
                    <button
                      onClick={() => logMeal(m)}
                      className="flex-1 rounded-xl bg-primary py-2 text-sm font-bold text-white active:scale-95"
                    >
                      Ghi ngay
                    </button>
                  )}
                  <button
                    onClick={() => swapMeal(m.mealType)}
                    disabled={swappingMeal === m.mealType}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-2 text-sm font-bold text-muted active:scale-95 disabled:opacity-60"
                  >
                    {swappingMeal === m.mealType ? (
                      <><Loader2 size={14} className="animate-spin" /> Đang đổi…</>
                    ) : (
                      <><RefreshCw size={14} /> Đổi món</>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </section>

          <p className="mx-5 mt-4 text-center text-[11px] text-gray-400">⚠️ {DISCLAIMER}</p>

          <button
            onClick={logAll}
            className="mx-5 mt-4 w-[calc(100%-2.5rem)] rounded-2xl bg-primary py-3.5 font-bold text-white active:scale-95"
          >
            Thêm tất cả vào hôm nay ✅
          </button>
        </>
      )}

      <button
        onClick={() => user && generate(user)}
        disabled={loading}
        className="mx-5 mt-3 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 font-bold text-white active:scale-95 disabled:opacity-60"
      >
        <RefreshCw size={18} /> Tạo lại thực đơn mới 🤖
      </button>

      <BottomNav />
    </main>
  );
}

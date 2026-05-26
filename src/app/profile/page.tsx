"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Info, LogOut, RefreshCw, Scale } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { clearAll, getUser } from "@/lib/storage";
import { getBMICategory } from "@/lib/nutrition";
import { GOAL_LABELS, ACTIVITY_LABELS, DISCLAIMER } from "@/lib/constants";
import type { User } from "@/types";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) { router.replace("/onboarding"); return; }
    setUser(u);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = () => {
    if (!confirm("Xóa toàn bộ dữ liệu và bắt đầu lại?")) return;
    clearAll();
    router.replace("/onboarding");
  };

  if (!user) return null;

  const nickname    = user.nickname ?? "Bạn";
  const bmi         = user.bmi && !isNaN(user.bmi) ? user.bmi : 0;
  const bmiCat      = getBMICategory(bmi);
  const age         = user.birthYear ? new Date().getFullYear() - user.birthYear : 0;
  const goalLabel   = GOAL_LABELS[user.goal];
  const actLabel    = ACTIVITY_LABELS[user.activityLevel];
  const allergies   = user.allergies ?? [];
  const disliked    = user.dislikedFoods ?? [];

  return (
    <main className="min-h-dvh pb-28">
      <header className="px-5 pt-6">
        <h1 className="text-xl font-extrabold text-ink">Hồ sơ</h1>
      </header>

      {/* Avatar + name */}
      <section className="mx-5 mt-4 flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-extrabold text-white">
          {nickname.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-ink">{nickname}</h2>
          <p className="text-sm text-muted">{age} tuổi · {user.heightCm} cm · {user.weightKg} kg</p>
          <p className="text-sm font-semibold" style={{ color: bmiCat.color }}>
            {bmi > 0 ? `BMI ${bmi} — ${bmiCat.label}` : "BMI chưa tính"}
          </p>
        </div>
      </section>

      {/* Macro targets */}
      <section className="mx-5 mt-4 grid grid-cols-3 gap-3 text-center">
        <Stat label="Protein" value={`${user.targetMacros.protein_g}g`} />
        <Stat label="Carb" value={`${user.targetMacros.carb_g}g`} />
        <Stat label="Fat" value={`${user.targetMacros.fat_g}g`} />
      </section>

      {/* Calorie target */}
      <section className="mx-5 mt-3 flex items-center justify-between rounded-2xl bg-gradient-to-br from-primary to-primary-dark p-4 text-white shadow-sm">
        <div>
          <p className="text-xs opacity-80">Mục tiêu calo / ngày</p>
          <p className="text-2xl font-extrabold">{user.targetCalories.toLocaleString("vi-VN")} kcal</p>
        </div>
        <div className="text-right text-xs opacity-80">
          <p>{goalLabel?.emoji} {goalLabel?.label}</p>
          <p>{actLabel?.label}</p>
        </div>
      </section>

      {/* Info rows */}
      <section className="mx-5 mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
        {allergies.length > 0 && (
          <InfoRow
            icon="🚫"
            label="Dị ứng / kiêng"
            value={allergies.join(", ")}
          />
        )}
        {disliked.length > 0 && (
          <InfoRow
            icon="😕"
            label="Không thích"
            value={disliked.join(", ")}
          />
        )}
        <button
          onClick={() => setShowAbout((p) => !p)}
          className="flex w-full items-center justify-between border-t border-gray-50 px-4 py-4 active:bg-gray-50"
        >
          <span className="flex items-center gap-3 font-semibold text-ink">
            <Info size={20} className="text-primary" /> Về NutriSnap
          </span>
          <ChevronRight size={18} className="text-gray-300" />
        </button>
        {showAbout && (
          <div className="border-t border-gray-50 px-4 pb-4 pt-2 text-xs text-muted">
            <p>NutriSnap MVP — theo dõi calo & dinh dưỡng với AI.</p>
            <p className="mt-1">⚠️ {DISCLAIMER}</p>
            <p className="mt-1">App không thay thế tư vấn y tế hoặc dinh dưỡng chuyên nghiệp.</p>
          </div>
        )}
      </section>

      {/* Actions */}
      <button
        onClick={() => router.push("/onboarding")}
        className="mx-5 mt-4 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-2xl border border-primary py-3 font-bold text-primary active:scale-95"
      >
        <RefreshCw size={18} /> Cập nhật thông tin
      </button>

      <button
        onClick={handleReset}
        className="mx-5 mt-3 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-2xl border border-gray-200 py-3 font-bold text-muted active:scale-95"
      >
        <LogOut size={18} /> Xóa dữ liệu & bắt đầu lại
      </button>

      <p className="mx-5 mt-5 text-center text-[11px] text-gray-400">
        <Scale size={12} className="mr-1 inline" />
        Dữ liệu lưu trên thiết bị này. Xóa cache trình duyệt sẽ xóa toàn bộ dữ liệu.
      </p>

      <BottomNav />
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      <p className="text-lg font-extrabold text-ink">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-gray-50 px-4 py-3">
      <span className="text-lg">{icon}</span>
      <div>
        <p className="text-xs font-semibold text-muted">{label}</p>
        <p className="text-sm text-ink">{value}</p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  COMMON_ALLERGIES,
  DISCLAIMER,
  SAFETY_NOTE_MINOR,
} from "@/lib/constants";
import { saveUser } from "@/lib/storage";
import {
  calculateBMI,
  getBMICategory,
  calculateBMR,
  calculateTDEE,
  calculateTargetCalories,
  calculateMacros,
  getAge,
} from "@/lib/nutrition";
import type { ActivityLevel, Gender, Goal } from "@/types";

const TOTAL = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [birthYear, setBirthYear] = useState(2000);
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(65);
  const [goal, setGoal] = useState<Goal>("maintain");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [disliked, setDisliked] = useState("");

  const next = () => setStep((s) => Math.min(TOTAL, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  // Tính toán kết quả
  const age = getAge(birthYear);
  const bmi = calculateBMI(weightKg, heightCm);
  const bmiCat = getBMICategory(bmi);
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  const tdee = calculateTDEE(bmr, activity);
  const targetCal = calculateTargetCalories(tdee, goal, gender);
  const macros = calculateMacros(targetCal, goal);
  const isMinor = age < 18;

  const toggleAllergy = (a: string) =>
    setAllergies((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const finish = () => {
    saveUser({
      id: Date.now().toString(),
      nickname: nickname || "Bạn",
      gender,
      birthYear,
      heightCm,
      weightKg,
      goal,
      activityLevel: activity,
      allergies,
      dislikedFoods: disliked
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      bmi,
      targetCalories: targetCal,
      targetMacros: macros,
    });
    router.push("/");
  };

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8 pt-6">
      {/* Header + progress */}
      <div className="flex items-center gap-3">
        {step > 1 && (
          <button onClick={back} className="text-muted">
            <ChevronLeft size={24} />
          </button>
        )}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${(step / TOTAL) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold text-muted">
          {step}/{TOTAL}
        </span>
      </div>

      <div className="mt-8 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
          >
            {step === 1 && (
              <Step title="Chào bạn! 👋" subtitle="Mình nên gọi bạn là gì?">
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Nhập tên hoặc nickname"
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3.5 outline-none focus:border-primary"
                />
              </Step>
            )}

            {step === 2 && (
              <Step title="Thông tin cá nhân" subtitle="Giúp tính chỉ số chính xác hơn">
                <p className="mb-2 text-sm font-semibold text-muted">Giới tính</p>
                <div className="mb-5 flex gap-2">
                  {(["male", "female", "other"] as Gender[]).map((g) => (
                    <Choice
                      key={g}
                      active={gender === g}
                      onClick={() => setGender(g)}
                      label={g === "male" ? "Nam" : g === "female" ? "Nữ" : "Khác"}
                    />
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-muted">Năm sinh: {birthYear} ({age} tuổi)</p>
                <input
                  type="range"
                  min={1950}
                  max={2015}
                  value={birthYear}
                  onChange={(e) => setBirthYear(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </Step>
            )}

            {step === 3 && (
              <Step title="Cơ thể của bạn" subtitle="Chiều cao và cân nặng hiện tại">
                <p className="mb-2 text-sm font-semibold text-muted">Chiều cao: {heightCm} cm</p>
                <input
                  type="range"
                  min={140}
                  max={200}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mb-6 w-full accent-primary"
                />
                <p className="mb-2 text-sm font-semibold text-muted">Cân nặng: {weightKg} kg</p>
                <input
                  type="range"
                  min={35}
                  max={150}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </Step>
            )}

            {step === 4 && (
              <Step title="Mục tiêu của bạn" subtitle="Bạn muốn điều gì?">
                <div className="mb-5 space-y-2">
                  {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGoal(g)}
                      className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                        goal === g ? "border-primary bg-green-50" : "border-gray-200"
                      }`}
                    >
                      <span className="text-2xl">{GOAL_LABELS[g].emoji}</span>
                      <span className="font-bold text-ink">{GOAL_LABELS[g].label}</span>
                    </button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-muted">Mức vận động</p>
                <div className="space-y-2">
                  {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((a) => (
                    <button
                      key={a}
                      onClick={() => setActivity(a)}
                      className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-2.5 text-left transition-colors ${
                        activity === a ? "border-primary bg-green-50" : "border-gray-200"
                      }`}
                    >
                      <span className="text-sm font-bold text-ink">{ACTIVITY_LABELS[a].label}</span>
                      <span className="text-[11px] text-muted">{ACTIVITY_LABELS[a].desc}</span>
                    </button>
                  ))}
                </div>
              </Step>
            )}

            {step === 5 && (
              <Step title="Thói quen ăn uống" subtitle="Để gợi ý món phù hợp (có thể bỏ qua)">
                <p className="mb-2 text-sm font-semibold text-muted">Dị ứng / cần tránh</p>
                <div className="mb-5 flex flex-wrap gap-2">
                  {COMMON_ALLERGIES.map((a) => (
                    <button
                      key={a}
                      onClick={() => toggleAllergy(a)}
                      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                        allergies.includes(a)
                          ? "bg-primary text-white"
                          : "bg-white text-muted shadow-sm"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <p className="mb-2 text-sm font-semibold text-muted">Món không thích</p>
                <input
                  value={disliked}
                  onChange={(e) => setDisliked(e.target.value)}
                  placeholder="vd: nội tạng, mướp đắng…"
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </Step>
            )}

            {step === 6 && (
              <Step title={`Xin chào, ${nickname || "Bạn"}! 🎉`} subtitle="Đây là kết quả của bạn">
                <div className="mb-4 rounded-3xl bg-white p-5 text-center shadow-sm">
                  <p className="text-sm text-muted">BMI của bạn</p>
                  <p className="text-4xl font-extrabold" style={{ color: bmiCat.color }}>
                    {bmi}
                  </p>
                  <p className="font-bold" style={{ color: bmiCat.color }}>
                    {bmiCat.label}
                  </p>
                </div>
                <div className="mb-4 rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-5 text-center text-white shadow-sm">
                  <p className="text-sm opacity-90">Mục tiêu calo / ngày</p>
                  <p className="text-4xl font-extrabold">{targetCal.toLocaleString("vi-VN")}</p>
                  <p className="text-sm opacity-90">kcal — {GOAL_LABELS[goal].label}</p>
                  <div className="mt-3 flex justify-around border-t border-white/30 pt-3 text-sm">
                    <span>P {macros.protein_g}g</span>
                    <span>C {macros.carb_g}g</span>
                    <span>F {macros.fat_g}g</span>
                  </div>
                </div>
                {isMinor && (
                  <p className="mb-3 rounded-xl bg-blue-50 p-3 text-xs text-info">ℹ️ {SAFETY_NOTE_MINOR}</p>
                )}
                <p className="text-[11px] text-gray-400">⚠️ {DISCLAIMER} Tham khảo chuyên gia để có kế hoạch tốt nhất.</p>
              </Step>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        onClick={step === TOTAL ? finish : next}
        className="mt-6 w-full rounded-2xl bg-primary py-4 text-lg font-bold text-white active:scale-[0.98]"
      >
        {step === TOTAL ? "Bắt Đầu Hành Trình 🚀" : "Tiếp tục"}
      </button>
    </main>
  );
}

function Step({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
      <p className="mb-6 mt-1 text-muted">{subtitle}</p>
      {children}
    </div>
  );
}

function Choice({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-xl border-2 py-3 font-bold transition-colors ${
        active ? "border-primary bg-green-50 text-primary" : "border-gray-200 text-muted"
      }`}
    >
      {label}
    </button>
  );
}

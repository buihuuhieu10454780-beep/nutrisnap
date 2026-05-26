import type { ActivityLevel, Gender, Goal, Macros } from "@/types";
import { ACTIVITY_MULTIPLIERS, MIN_CALORIES } from "./constants";

/** BMI theo chuẩn WHO. Trả về 1 chữ số thập phân. */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  if (heightM <= 0) return 0;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** Phân loại BMI theo chuẩn WHO Asia-Pacific (phù hợp người châu Á). */
export function getBMICategory(bmi: number): {
  label: string;
  color: string;
} {
  if (bmi < 18.5) return { label: "Thiếu cân", color: "#3498DB" };
  if (bmi < 23.0) return { label: "Bình thường", color: "#2ECC71" };
  if (bmi < 27.5) return { label: "Thừa cân", color: "#E67E22" };
  return { label: "Béo phì", color: "#E74C3C" };
}

/** BMR theo công thức Mifflin-St Jeor. */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  // "other" — lấy trung bình hai công thức
  return Math.round(base - 78);
}

/** TDEE = BMR x hệ số vận động. */
export function calculateTDEE(bmr: number, activity: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activity]);
}

/** Calo mục tiêu theo goal, có chặn ngưỡng an toàn tối thiểu. */
export function calculateTargetCalories(
  tdee: number,
  goal: Goal,
  gender: Gender
): number {
  let target = tdee;
  if (goal === "lose") target = tdee - 500; // ~0.5kg/tuần
  if (goal === "gain") target = tdee + 300;

  const floor = gender === "female" ? MIN_CALORIES.female : MIN_CALORIES.male;
  return Math.max(floor, Math.round(target));
}

/** Phân bổ macro (gram) theo goal. */
export function calculateMacros(targetCalories: number, goal: Goal): Macros {
  let pRatio: number, cRatio: number, fRatio: number;
  switch (goal) {
    case "lose":
      pRatio = 0.3;
      fRatio = 0.3;
      cRatio = 0.4;
      break;
    case "gain":
      pRatio = 0.25;
      cRatio = 0.5;
      fRatio = 0.25;
      break;
    default:
      pRatio = 0.25;
      cRatio = 0.5;
      fRatio = 0.25;
  }
  return {
    protein_g: Math.round((targetCalories * pRatio) / 4),
    carb_g: Math.round((targetCalories * cRatio) / 4),
    fat_g: Math.round((targetCalories * fRatio) / 9),
  };
}

/** Tính dinh dưỡng cho 1 khẩu phần từ giá trị per-100g. */
export function scaleNutrition(per100g: number, quantityG: number): number {
  return Math.round((per100g * quantityG) / 100);
}

export function getAge(birthYear: number): number {
  return new Date().getFullYear() - birthYear;
}

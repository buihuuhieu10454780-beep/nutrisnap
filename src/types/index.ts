export type Gender = "male" | "female" | "other";
export type Goal = "lose" | "maintain" | "gain";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type LogMethod = "photo" | "voice" | "manual" | "mealplan";

export interface Macros {
  protein_g: number;
  carb_g: number;
  fat_g: number;
}

export interface User {
  id: string;
  nickname: string;
  gender: Gender;
  birthYear: number;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  activityLevel: ActivityLevel;
  allergies: string[];
  dislikedFoods: string[];
  targetCalories: number;
  targetMacros: Macros;
  bmi: number;
}

export interface Food {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbPer100g: number;
  fatPer100g: number;
}

export interface MealLog {
  id: string;
  loggedAt: string; // ISO date
  mealType: MealType;
  foodName: string;
  quantityG: number;
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  logMethod: LogMethod;
  aiConfidence?: number;
  notes?: string;
}

export interface DailySummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarb: number;
  totalFat: number;
  goalMet: boolean;
}

export interface MealPlanItem {
  mealType: MealType;
  name: string;
  description: string;
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  reason: string;
  prepTimeMin: number;
}

export interface Achievement {
  code: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
}

export interface NutritionResult {
  food_name: string;
  estimated_weight_g: number;
  calories: number;
  protein_g: number;
  carb_g: number;
  fat_g: number;
  confidence: number;
  ingredients: string[];
  notes: string;
  disclaimer: string;
  low_confidence?: boolean;
}

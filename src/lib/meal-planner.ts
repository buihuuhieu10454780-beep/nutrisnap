/**
 * Local algorithmic meal planner — no AI required.
 * Generates a 4-meal daily plan based on:
 *  • user.goal        (lose / maintain / gain)
 *  • user.bmi         (underweight / normal / overweight / obese)
 *  • user.allergies   (filter out unsafe foods)
 *  • user.dislikedFoods (filter out unwanted foods)
 *  • user.targetCalories
 *  • user.targetMacros
 */

import { FOODS, FoodWithMeta } from "@/lib/seed-foods";
import type { MealPlanItem, MealType, User } from "@/types";

/* ── Meal calorie splits by goal ─────────────────────────────── */
const SPLITS: Record<string, Record<MealType, number>> = {
  lose:     { breakfast: 0.22, lunch: 0.38, dinner: 0.28, snack: 0.12 },
  maintain: { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 },
  gain:     { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 },
};

/* ── Template: food IDs + metadata for each meal scenario ────── */
interface Template {
  name: string;
  description: string;
  primary: string;    // main food ID
  side?: string;      // optional side food ID
  prep: number;       // minutes
  reason: string;
  forGoals?: string[];
}

const BREAKFAST_TEMPLATES: Template[] = [
  {
    name: "Phở bò buổi sáng",
    description: "Tô phở bò nóng, nước dùng trong, thịt bò mềm",
    primary: "v01",
    prep: 5,
    reason: "Phở bò cân bằng protein-carb, dễ tiêu hóa, khởi động năng lượng cả ngày",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Phở gà nhẹ nhàng",
    description: "Phở gà ít mỡ, thanh đạm, ấm bụng",
    primary: "v02",
    prep: 5,
    reason: "Ít chất béo hơn phở bò, phù hợp giảm cân hoặc duy trì",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Cháo gà bổ dưỡng",
    description: "Cháo gà nấu sệt, thêm hành và tiêu",
    primary: "v18",
    prep: 5,
    reason: "Cháo dễ tiêu, ít calo, giữ no lâu — lý tưởng khi giảm cân",
    forGoals: ["lose"],
  },
  {
    name: "Yến mạch + Trứng luộc",
    description: "Yến mạch nấu sữa, kèm 1-2 trứng luộc",
    primary: "r16",
    side: "m17",
    prep: 10,
    reason: "Chất xơ yến mạch giữ no lâu, trứng bổ sung protein hoàn chỉnh",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Sữa chua Hy Lạp + Trái cây",
    description: "Hũ sữa chua Hy Lạp kèm chuối hoặc táo",
    primary: "d04",
    side: "f01",
    prep: 2,
    reason: "Protein cao, probiotic tốt cho tiêu hóa, bữa sáng nhanh gọn",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Bánh mì trứng",
    description: "Bánh mì ổ nhỏ kẹp trứng ốp la, rau tươi",
    primary: "v09",
    prep: 5,
    reason: "Tiện lợi, đủ carb và protein để duy trì năng lượng buổi sáng",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Xôi gà phú nông",
    description: "Xôi nếp dẻo kèm gà xé, đậu xanh",
    primary: "v21",
    prep: 5,
    reason: "Xôi cung cấp carb hấp thu chậm, gà bổ sung protein — tốt để tăng cơ",
    forGoals: ["gain"],
  },
  {
    name: "Bánh mì thịt đầy đặn",
    description: "Bánh mì ổ kẹp thịt nguội, pâté, rau",
    primary: "v08",
    prep: 3,
    reason: "Calo cao, nhiều protein, phù hợp người cần tăng cân hoặc vận động nhiều",
    forGoals: ["gain", "maintain"],
  },
  {
    name: "Cơm trắng + Ức gà luộc",
    description: "Cơm nóng kèm ức gà hấp, chấm muối tiêu chanh",
    primary: "r01",
    side: "m01",
    prep: 10,
    reason: "Bữa sáng giàu protein, ít chất béo — tối ưu cho mục tiêu tập luyện",
    forGoals: ["maintain", "gain"],
  },
];

const LUNCH_TEMPLATES: Template[] = [
  {
    name: "Cơm tấm sườn bì chả",
    description: "Cơm tấm đặc trưng Sài Gòn, sườn nướng thơm lừng",
    primary: "r02",
    prep: 5,
    reason: "Cân bằng protein từ sườn và carb từ cơm, đủ năng lượng cho buổi chiều",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Cơm gà Hải Nam",
    description: "Cơm trắng dẻo, gà luộc mềm, nước chấm gừng",
    primary: "r03",
    prep: 5,
    reason: "Protein nạc từ gà, ít chất béo, phù hợp mọi mục tiêu",
    forGoals: ["lose", "maintain", "gain"],
  },
  {
    name: "Bún bò Huế",
    description: "Bún sợi to, nước dùng đậm đà vị sả",
    primary: "v03",
    prep: 5,
    reason: "Protein cao, carb vừa phải — bữa trưa no lâu, ít mỡ thừa",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Bún thịt nướng",
    description: "Bún tươi, thịt lợn nướng thơm, rau sống, đồ chua",
    primary: "v14",
    prep: 5,
    reason: "Thịt nướng ít dầu mỡ hơn chiên, bún cung cấp carb phù hợp",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Cơm lứt ức gà nướng",
    description: "Cơm gạo lứt kèm ức gà nướng thảo mộc",
    primary: "r04",
    side: "m02",
    prep: 15,
    reason: "Cơm lứt giàu chất xơ, ức gà nạc — lý tưởng cho giảm cân và kiểm soát đường huyết",
    forGoals: ["lose"],
  },
  {
    name: "Mì Quảng đặc sản",
    description: "Mì vàng nghệ, nước nhân sền sệt, tôm thịt",
    primary: "v06",
    prep: 5,
    reason: "Đặc sản miền Trung, cân bằng dinh dưỡng, đổi vị bữa trưa",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Hủ tiếu Nam Vang",
    description: "Hủ tiếu sợi dai, nước trong, thịt bằm tôm",
    primary: "v05",
    prep: 5,
    reason: "Nhẹ nhàng nhưng đủ chất, phù hợp người ăn uống điều độ",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Cá hồi áp chảo + Cơm lứt",
    description: "Phi lê cá hồi áp chảo vàng, kèm cơm gạo lứt và rau luộc",
    primary: "m10",
    side: "r04",
    prep: 15,
    reason: "Omega-3 từ cá hồi tốt cho tim mạch, cơm lứt kiểm soát đường huyết",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Cơm chiên hải sản",
    description: "Cơm rang tôm mực trứng, thơm ngon",
    primary: "r06",
    prep: 5,
    reason: "Hải sản giàu protein, cung cấp đủ năng lượng cho buổi chiều năng động",
    forGoals: ["maintain", "gain"],
  },
];

const DINNER_TEMPLATES: Template[] = [
  {
    name: "Canh chua cá + Cơm trắng",
    description: "Canh chua miền Nam, cá tươi, cà chua, dứa — kèm cơm",
    primary: "v22",
    side: "r01",
    prep: 15,
    reason: "Canh chua ít calo, giàu vitamin C; bữa tối nhẹ nhàng tốt cho giảm cân",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Ức gà nướng + Rau xào",
    description: "Ức gà nướng thảo mộc, kèm rau muống hoặc cải xào tỏi",
    primary: "m02",
    side: "g01",
    prep: 20,
    reason: "Protein nạc, rau xanh nhiều chất xơ — bữa tối lý tưởng để tái tạo cơ sau tập",
    forGoals: ["lose", "maintain", "gain"],
  },
  {
    name: "Cháo gà đêm",
    description: "Cháo gà loãng nhẹ, hành lá, tiêu",
    primary: "v18",
    prep: 5,
    reason: "Dễ tiêu trước khi ngủ, không tạo gánh nặng cho dạ dày",
    forGoals: ["lose"],
  },
  {
    name: "Bông cải hấp + Tôm luộc",
    description: "Bông cải xanh hấp chín, tôm biển luộc",
    primary: "g03",
    side: "m13",
    prep: 15,
    reason: "Rất ít calo, protein cao, vitamin phong phú — lý tưởng cho bữa tối giảm cân",
    forGoals: ["lose"],
  },
  {
    name: "Cơm trắng + Thịt kho trứng",
    description: "Thịt heo kho tiêu, trứng thấm gia vị — cơm nóng",
    primary: "r01",
    side: "m08",
    prep: 10,
    reason: "Bữa tối truyền thống Việt Nam, đủ protein và carb để phục hồi sau ngày dài",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Gỏi cuốn + Cháo trắng",
    description: "Gỏi cuốn tôm thịt tươi, kèm cháo trắng nhẹ",
    primary: "v12",
    side: "v17",
    prep: 10,
    reason: "Bữa tối nhẹ nhàng, ít dầu mỡ, tốt cho hệ tiêu hóa và giấc ngủ",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Gà luộc + Rau củ",
    description: "Gà ta luộc, chấm muối chanh — kèm rau luộc hoặc salad",
    primary: "m04",
    side: "g15",
    prep: 5,
    reason: "Protein dồi dào, chất béo vừa phải từ da gà, rau bổ sung chất xơ",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Cá ngừ xào cà chua",
    description: "Cá ngừ xào sốt cà chua tươi, ăn kèm cơm lứt",
    primary: "gym06",
    side: "r04",
    prep: 15,
    reason: "Cá ngừ đóng hộp giàu protein, chất béo thấp — nhanh nấu, tiện lợi",
    forGoals: ["lose", "maintain"],
  },
];

const SNACK_TEMPLATES: Template[] = [
  {
    name: "Chuối tươi",
    description: "1-2 quả chuối chín ngọt",
    primary: "f01",
    prep: 0,
    reason: "Carb tự nhiên tức thì, kali tốt cho cơ bắp, dễ mang theo",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Táo xanh",
    description: "1 quả táo xanh giòn",
    primary: "f02",
    prep: 0,
    reason: "Chất xơ pectin kiểm soát đường huyết, rất ít calo — snack lý tưởng giảm cân",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Sữa chua Hy Lạp",
    description: "Hũ sữa chua Hy Lạp không đường",
    primary: "d04",
    prep: 0,
    reason: "Protein cao (~9g/100g), probiotic tốt cho đường ruột",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Hạt điều rang",
    description: "Một nắm nhỏ hạt điều rang không muối",
    primary: "s11",
    prep: 0,
    reason: "Chất béo tốt, protein, magie — snack bổ dưỡng cho người tập gym",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Sữa đậu nành",
    description: "1 hộp sữa đậu nành không đường",
    primary: "d07",
    prep: 0,
    reason: "Protein thực vật, isoflavone tốt cho sức khỏe tổng thể",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Dưa hấu mát lạnh",
    description: "Một miếng dưa hấu tươi mát",
    primary: "f05",
    prep: 2,
    reason: "90% nước, rất ít calo, giúp thanh nhiệt và bổ sung nước cho cơ thể",
    forGoals: ["lose"],
  },
  {
    name: "Protein Bar",
    description: "1 thanh protein bar",
    primary: "gym02",
    prep: 0,
    reason: "Tiện lợi, 30g protein/thanh, lý tưởng sau tập hoặc bữa phụ tăng cân",
    forGoals: ["gain", "maintain"],
  },
  {
    name: "Chuối + Sữa chua",
    description: "Chuối tươi kèm hũ sữa chua không đường",
    primary: "f01",
    side: "d03",
    prep: 0,
    reason: "Carb từ chuối + protein từ sữa chua — combo phục hồi tốt sau vận động",
    forGoals: ["maintain", "gain"],
  },
  {
    name: "Cam tươi",
    description: "1-2 quả cam ngọt",
    primary: "f03",
    prep: 2,
    reason: "Vitamin C dồi dào, đường tự nhiên nhẹ, bổ sung nước trái cây tự nhiên",
    forGoals: ["lose", "maintain"],
  },
  {
    name: "Hạnh nhân rang",
    description: "Một nắm hạnh nhân rang không muối (~30g)",
    primary: "gym10",
    prep: 0,
    reason: "Vitamin E, chất béo đơn không bão hòa tốt cho tim — snack chất lượng cao",
    forGoals: ["maintain", "gain"],
  },
];

/* ── Helpers ──────────────────────────────────────────────────── */
function getFoodById(id: string): FoodWithMeta | undefined {
  return FOODS.find((f) => f.id === id);
}

/** Deterministic shuffle based on a seed so plan differs per user but is stable per call */
function seededPick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

/** Check if a food name contains any of the avoid terms */
function isBlocked(food: FoodWithMeta, avoidTerms: string[]): boolean {
  const nameL = food.name.toLowerCase();
  const nameEnL = (food.nameEn ?? "").toLowerCase();
  return avoidTerms.some((t) => nameL.includes(t) || nameEnL.includes(t));
}

/** Filter templates whose primary food is blocked */
function filterTemplates(templates: Template[], avoidTerms: string[]): Template[] {
  return templates.filter((t) => {
    const pf = getFoodById(t.primary);
    const sf = t.side ? getFoodById(t.side) : undefined;
    if (!pf) return false;
    if (isBlocked(pf, avoidTerms)) return false;
    if (sf && isBlocked(sf, avoidTerms)) return false; // drop template if side is blocked
    return true;
  });
}

/** Scale serving size to hit target calories, clamped to reasonable range */
function calcServing(food: FoodWithMeta, targetCal: number): number {
  const raw = (targetCal / food.caloriesPer100g) * 100;
  // Round to nearest 25g, clamp between 50g and 600g
  return Math.min(600, Math.max(50, Math.round(raw / 25) * 25));
}

/** Scale per-100g nutrient to a given serving */
function scale(per100g: number, grams: number): number {
  return Math.round((per100g * grams) / 100);
}

/* ── Main export ─────────────────────────────────────────────── */
/**
 * @param refreshSeed  Pass a different number each call to get a different plan.
 *                     Defaults to Date.now() so every call is unique.
 */
export function generateLocalMealPlan(user: User, refreshSeed?: number): MealPlanItem[] {
  const goal = user.goal ?? "maintain";
  const targetCal = user.targetCalories ?? 2000;
  const bmi = user.bmi ?? 22;

  const splits = SPLITS[goal] ?? SPLITS.maintain;

  // Build avoid list from allergies + disliked foods
  const avoidTerms = [
    ...(user.allergies ?? []),
    ...(user.dislikedFoods ?? []),
  ]
    .flatMap((s) => s.split(/[,\s]+/))
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // Combine a time-varying seed with a user-specific offset so
  // each call gets a different plan while different users still vary.
  const userOffset = (user.id ? user.id.charCodeAt(0) : 0) + (user.birthYear ?? 2000);
  const seed = (refreshSeed ?? Date.now()) + userOffset;

  const mealTypes: MealType[] = ["breakfast", "lunch", "dinner", "snack"];
  const pools: Record<MealType, Template[]> = {
    breakfast: BREAKFAST_TEMPLATES,
    lunch: LUNCH_TEMPLATES,
    dinner: DINNER_TEMPLATES,
    snack: SNACK_TEMPLATES,
  };

  return mealTypes.map((mealType, idx) => {
    const mealTargetCal = Math.round(targetCal * splits[mealType]);
    const pool = pools[mealType];

    // Filter by goal preference, then by allergens
    let candidates = pool.filter(
      (t) => !t.forGoals || t.forGoals.includes(goal)
    );
    candidates = filterTemplates(candidates, avoidTerms);

    // Fallback: if no candidates after filtering, use all templates for that meal
    if (candidates.length === 0) {
      candidates = filterTemplates(pool, avoidTerms);
    }
    if (candidates.length === 0) candidates = pool; // last resort, ignore allergens

    const template = seededPick(candidates, seed + idx * 7);
    const primaryFood = getFoodById(template.primary)!;
    const sideFood = template.side ? getFoodById(template.side) : undefined;

    // Decide how to split calories between primary and side
    const sideFraction = sideFood ? 0.35 : 0; // side gets ~35% of meal calories
    const primaryTargetCal = Math.round(mealTargetCal * (1 - sideFraction));
    const sideTargetCal = Math.round(mealTargetCal * sideFraction);

    const primaryG = calcServing(primaryFood, primaryTargetCal);
    const sideG = sideFood ? calcServing(sideFood, sideTargetCal) : 0;

    const totalCal =
      scale(primaryFood.caloriesPer100g, primaryG) +
      (sideFood ? scale(sideFood.caloriesPer100g, sideG) : 0);
    const totalP =
      scale(primaryFood.proteinPer100g, primaryG) +
      (sideFood ? scale(sideFood.proteinPer100g, sideG) : 0);
    const totalC =
      scale(primaryFood.carbPer100g, primaryG) +
      (sideFood ? scale(sideFood.carbPer100g, sideG) : 0);
    const totalF =
      scale(primaryFood.fatPer100g, primaryG) +
      (sideFood ? scale(sideFood.fatPer100g, sideG) : 0);

    // Personalise reason with BMI context
    let bmiNote = "";
    if (bmi < 18.5 && goal === "gain")
      bmiNote = " Với BMI thấp, ưu tiên tăng khẩu phần này.";
    else if (bmi >= 25 && goal === "lose")
      bmiNote = " Phù hợp giảm mỡ và kiểm soát cân nặng.";
    else if (bmi >= 30)
      bmiNote = " Khẩu phần kiểm soát giúp cải thiện BMI dần dần.";

    // Serving note in description
    const servingNote = sideFood
      ? `${primaryG}g ${primaryFood.name} + ${sideG}g ${sideFood.name}`
      : `Khẩu phần ~${primaryG}g`;

    return {
      mealType,
      name: template.name,
      description: `${template.description} (${servingNote})`,
      calories: totalCal,
      protein_g: totalP,
      carb_g: totalC,
      fat_g: totalF,
      reason: template.reason + bmiNote,
      prepTimeMin: template.prep,
    } satisfies MealPlanItem;
  });
}

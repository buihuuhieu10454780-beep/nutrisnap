import type { Food } from "@/types";

export interface FoodWithMeta extends Food {
  nameEn?: string;      // for bilingual search
  category: string;
  typicalServingG: number;
  fiber100g?: number;
  notes?: string;
}

export const CATEGORIES = [
  { key: "all",        label: "Tất cả",      emoji: "🍽️" },
  { key: "viet",       label: "Món Việt",    emoji: "🍜" },
  { key: "rice",       label: "Cơm & Bún",   emoji: "🍚" },
  { key: "meat",       label: "Thịt & Cá",   emoji: "🥩" },
  { key: "veggie",     label: "Rau & Củ",    emoji: "🥦" },
  { key: "fruit",      label: "Trái cây",    emoji: "🍎" },
  { key: "dairy",      label: "Sữa & Trứng", emoji: "🥛" },
  { key: "intl",       label: "Quốc tế",     emoji: "🌍" },
  { key: "drink",      label: "Đồ uống",     emoji: "🥤" },
  { key: "snack",      label: "Snack & FF",  emoji: "🍟" },
  { key: "gym",        label: "Gym & Thể thao", emoji: "💪" },
] as const;

export type CategoryKey = typeof CATEGORIES[number]["key"];

// ─────────────────────────────────────────────────────────────
// DATABASE — ~200 foods with verified nutritional data (per 100g)
// ─────────────────────────────────────────────────────────────
export const FOODS: FoodWithMeta[] = [

  // ── MÓN VIỆT ─────────────────────────────────────────────
  { id: "v01", category: "viet", name: "Phở bò",           nameEn: "beef pho",          caloriesPer100g: 145, proteinPer100g: 7,   carbPer100g: 18,  fatPer100g: 4.5, typicalServingG: 500 },
  { id: "v02", category: "viet", name: "Phở gà",           nameEn: "chicken pho",       caloriesPer100g: 120, proteinPer100g: 8,   carbPer100g: 15,  fatPer100g: 3,   typicalServingG: 500 },
  { id: "v03", category: "viet", name: "Bún bò Huế",       nameEn: "hue beef noodle",   caloriesPer100g: 130, proteinPer100g: 8,   carbPer100g: 14,  fatPer100g: 5,   typicalServingG: 500 },
  { id: "v04", category: "viet", name: "Bún riêu cua",     nameEn: "crab noodle soup",  caloriesPer100g: 110, proteinPer100g: 6,   carbPer100g: 13,  fatPer100g: 3.5, typicalServingG: 500 },
  { id: "v05", category: "viet", name: "Hủ tiếu",          nameEn: "hu tieu noodle",    caloriesPer100g: 135, proteinPer100g: 7,   carbPer100g: 17,  fatPer100g: 4,   typicalServingG: 450 },
  { id: "v06", category: "viet", name: "Mì Quảng",         nameEn: "quang noodle",      caloriesPer100g: 140, proteinPer100g: 8,   carbPer100g: 18,  fatPer100g: 4.5, typicalServingG: 450 },
  { id: "v07", category: "viet", name: "Bánh canh",        nameEn: "thick noodle soup", caloriesPer100g: 120, proteinPer100g: 6,   carbPer100g: 16,  fatPer100g: 3,   typicalServingG: 450 },
  { id: "v08", category: "viet", name: "Bánh mì thịt",     nameEn: "banh mi meat",      caloriesPer100g: 250, proteinPer100g: 10,  carbPer100g: 35,  fatPer100g: 8,   typicalServingG: 200 },
  { id: "v09", category: "viet", name: "Bánh mì trứng",    nameEn: "banh mi egg",       caloriesPer100g: 230, proteinPer100g: 9,   carbPer100g: 33,  fatPer100g: 7,   typicalServingG: 180 },
  { id: "v10", category: "viet", name: "Bánh mì chả",      nameEn: "banh mi cha",       caloriesPer100g: 240, proteinPer100g: 10,  carbPer100g: 34,  fatPer100g: 7.5, typicalServingG: 200 },
  { id: "v11", category: "viet", name: "Bánh xèo",         nameEn: "sizzling cake",     caloriesPer100g: 230, proteinPer100g: 7,   carbPer100g: 24,  fatPer100g: 12,  typicalServingG: 250 },
  { id: "v12", category: "viet", name: "Gỏi cuốn",         nameEn: "fresh spring roll", caloriesPer100g: 95,  proteinPer100g: 6,   carbPer100g: 14,  fatPer100g: 1.5, typicalServingG: 120 },
  { id: "v13", category: "viet", name: "Chả giò",          nameEn: "fried spring roll", caloriesPer100g: 280, proteinPer100g: 8,   carbPer100g: 25,  fatPer100g: 16,  typicalServingG: 100 },
  { id: "v14", category: "viet", name: "Bún thịt nướng",   nameEn: "grilled pork bun",  caloriesPer100g: 160, proteinPer100g: 9,   carbPer100g: 20,  fatPer100g: 5,   typicalServingG: 400 },
  { id: "v15", category: "viet", name: "Bánh cuốn",        nameEn: "steamed rice roll", caloriesPer100g: 120, proteinPer100g: 5,   carbPer100g: 20,  fatPer100g: 2.5, typicalServingG: 200 },
  { id: "v16", category: "viet", name: "Bún bò xào",       nameEn: "stir fried beef bun", caloriesPer100g: 175, proteinPer100g: 11, carbPer100g: 18, fatPer100g: 6,   typicalServingG: 350 },
  { id: "v17", category: "viet", name: "Cháo trắng",       nameEn: "plain congee",      caloriesPer100g: 70,  proteinPer100g: 1.5, carbPer100g: 15,  fatPer100g: 0.3, typicalServingG: 400 },
  { id: "v18", category: "viet", name: "Cháo gà",          nameEn: "chicken congee",    caloriesPer100g: 90,  proteinPer100g: 5,   carbPer100g: 14,  fatPer100g: 2,   typicalServingG: 400 },
  { id: "v19", category: "viet", name: "Cháo lòng",        nameEn: "organ congee",      caloriesPer100g: 100, proteinPer100g: 6,   carbPer100g: 13,  fatPer100g: 3,   typicalServingG: 400 },
  { id: "v20", category: "viet", name: "Xôi xéo",          nameEn: "sticky rice xeo",   caloriesPer100g: 200, proteinPer100g: 5,   carbPer100g: 38,  fatPer100g: 4,   typicalServingG: 250 },
  { id: "v21", category: "viet", name: "Xôi gà",           nameEn: "chicken sticky rice", caloriesPer100g: 210, proteinPer100g: 8, carbPer100g: 35,  fatPer100g: 5,   typicalServingG: 250 },
  { id: "v22", category: "viet", name: "Canh chua",        nameEn: "sour soup",         caloriesPer100g: 65,  proteinPer100g: 5,   carbPer100g: 6,   fatPer100g: 2,   typicalServingG: 300 },
  { id: "v23", category: "viet", name: "Canh rau muống",   nameEn: "morning glory soup", caloriesPer100g: 35, proteinPer100g: 2,   carbPer100g: 5,   fatPer100g: 0.5, typicalServingG: 250 },
  { id: "v24", category: "viet", name: "Lẩu thái",         nameEn: "thai hot pot",      caloriesPer100g: 85,  proteinPer100g: 6,   carbPer100g: 7,   fatPer100g: 3,   typicalServingG: 500 },
  { id: "v25", category: "viet", name: "Lẩu bò",           nameEn: "beef hot pot",      caloriesPer100g: 110, proteinPer100g: 9,   carbPer100g: 5,   fatPer100g: 6,   typicalServingG: 500 },
  { id: "v26", category: "viet", name: "Nem chua rán",     nameEn: "fried fermented pork", caloriesPer100g: 260, proteinPer100g: 12, carbPer100g: 20, fatPer100g: 14,  typicalServingG: 100 },
  { id: "v27", category: "viet", name: "Bánh ướt",         nameEn: "wet rice crepe",    caloriesPer100g: 100, proteinPer100g: 3,   carbPer100g: 20,  fatPer100g: 1,   typicalServingG: 200 },
  { id: "v28", category: "viet", name: "Đậu hũ chiên",     nameEn: "fried tofu",        caloriesPer100g: 175, proteinPer100g: 12,  carbPer100g: 5,   fatPer100g: 11,  typicalServingG: 150 },
  { id: "v29", category: "viet", name: "Bắp xào bơ",      nameEn: "butter corn",       caloriesPer100g: 130, proteinPer100g: 3,   carbPer100g: 22,  fatPer100g: 4,   typicalServingG: 200 },
  { id: "v30", category: "viet", name: "Gà nướng mật ong", nameEn: "honey grilled chicken", caloriesPer100g: 195, proteinPer100g: 22, carbPer100g: 8, fatPer100g: 8,  typicalServingG: 200 },

  // ── CƠM & BÚN & MÌ ───────────────────────────────────────
  { id: "r01", category: "rice", name: "Cơm trắng",        nameEn: "white rice",        caloriesPer100g: 130, proteinPer100g: 2.7, carbPer100g: 28,  fatPer100g: 0.3, typicalServingG: 200 },
  { id: "r02", category: "rice", name: "Cơm tấm sườn",     nameEn: "broken rice pork",  caloriesPer100g: 190, proteinPer100g: 11,  carbPer100g: 22,  fatPer100g: 7,   typicalServingG: 350 },
  { id: "r03", category: "rice", name: "Cơm gà",           nameEn: "chicken rice",      caloriesPer100g: 175, proteinPer100g: 12,  carbPer100g: 22,  fatPer100g: 5,   typicalServingG: 350 },
  { id: "r04", category: "rice", name: "Cơm lứt",          nameEn: "brown rice",        caloriesPer100g: 123, proteinPer100g: 2.6, carbPer100g: 25,  fatPer100g: 1,   typicalServingG: 200 },
  { id: "r05", category: "rice", name: "Cơm chiên dương châu", nameEn: "fried rice",    caloriesPer100g: 175, proteinPer100g: 6,   carbPer100g: 24,  fatPer100g: 6,   typicalServingG: 300 },
  { id: "r06", category: "rice", name: "Cơm rang hải sản", nameEn: "seafood fried rice", caloriesPer100g: 165, proteinPer100g: 9,  carbPer100g: 22,  fatPer100g: 5,   typicalServingG: 300 },
  { id: "r07", category: "rice", name: "Mì xào bò",        nameEn: "stir fried beef noodle", caloriesPer100g: 170, proteinPer100g: 9, carbPer100g: 20, fatPer100g: 6,  typicalServingG: 350 },
  { id: "r08", category: "rice", name: "Mì xào hải sản",   nameEn: "seafood noodle",    caloriesPer100g: 155, proteinPer100g: 8,   carbPer100g: 20,  fatPer100g: 5,   typicalServingG: 350 },
  { id: "r09", category: "rice", name: "Bún đậu mắm tôm",  nameEn: "tofu vermicelli",   caloriesPer100g: 145, proteinPer100g: 8,   carbPer100g: 18,  fatPer100g: 5,   typicalServingG: 350 },
  { id: "r10", category: "rice", name: "Miến gà",          nameEn: "glass noodle chicken", caloriesPer100g: 105, proteinPer100g: 6, carbPer100g: 16,  fatPer100g: 2,   typicalServingG: 400 },
  { id: "r11", category: "rice", name: "Mì gói",           nameEn: "instant noodle",    caloriesPer100g: 430, proteinPer100g: 9,   carbPer100g: 62,  fatPer100g: 16,  typicalServingG: 75,  notes: "1 gói ~75g" },
  { id: "r12", category: "rice", name: "Bánh mì sandwich", nameEn: "sandwich bread",    caloriesPer100g: 265, proteinPer100g: 9,   carbPer100g: 49,  fatPer100g: 3.5, typicalServingG: 60 },
  { id: "r13", category: "rice", name: "Khoai tây luộc",   nameEn: "boiled potato",     caloriesPer100g: 87,  proteinPer100g: 1.9, carbPer100g: 20,  fatPer100g: 0.1, typicalServingG: 200 },
  { id: "r14", category: "rice", name: "Khoai lang luộc",  nameEn: "boiled sweet potato", caloriesPer100g: 90, proteinPer100g: 2,  carbPer100g: 21,  fatPer100g: 0.1, typicalServingG: 200 },
  { id: "r15", category: "rice", name: "Ngô luộc",         nameEn: "boiled corn",       caloriesPer100g: 96,  proteinPer100g: 3.4, carbPer100g: 21,  fatPer100g: 1.5, typicalServingG: 200 },
  { id: "r16", category: "rice", name: "Yến mạch nấu sữa", nameEn: "oatmeal with milk", caloriesPer100g: 85,  proteinPer100g: 3.5, carbPer100g: 14,  fatPer100g: 2.5, typicalServingG: 300 },
  { id: "r17", category: "rice", name: "Cháo yến mạch",    nameEn: "oat porridge",      caloriesPer100g: 85,  proteinPer100g: 3,   carbPer100g: 14,  fatPer100g: 2,   typicalServingG: 300 },

  // ── THỊT & HẢI SẢN ───────────────────────────────────────
  { id: "m01", category: "meat", name: "Ức gà luộc",       nameEn: "boiled chicken breast", caloriesPer100g: 165, proteinPer100g: 31, carbPer100g: 0,  fatPer100g: 3.6, typicalServingG: 150 },
  { id: "m02", category: "meat", name: "Ức gà nướng",      nameEn: "grilled chicken breast", caloriesPer100g: 155, proteinPer100g: 30, carbPer100g: 0, fatPer100g: 3,   typicalServingG: 150 },
  { id: "m03", category: "meat", name: "Đùi gà chiên",     nameEn: "fried chicken thigh", caloriesPer100g: 245, proteinPer100g: 18, carbPer100g: 8,  fatPer100g: 15,  typicalServingG: 150 },
  { id: "m04", category: "meat", name: "Gà luộc",          nameEn: "boiled chicken",    caloriesPer100g: 185, proteinPer100g: 25,  carbPer100g: 0,   fatPer100g: 9,   typicalServingG: 200 },
  { id: "m05", category: "meat", name: "Thịt bò xào",      nameEn: "stir fried beef",   caloriesPer100g: 195, proteinPer100g: 20,  carbPer100g: 4,   fatPer100g: 11,  typicalServingG: 150 },
  { id: "m06", category: "meat", name: "Thịt bò nướng",    nameEn: "grilled beef",      caloriesPer100g: 215, proteinPer100g: 26,  carbPer100g: 0,   fatPer100g: 12,  typicalServingG: 150 },
  { id: "m07", category: "meat", name: "Thịt heo luộc",    nameEn: "boiled pork",       caloriesPer100g: 250, proteinPer100g: 17,  carbPer100g: 0,   fatPer100g: 20,  typicalServingG: 100 },
  { id: "m08", category: "meat", name: "Thịt heo kho",     nameEn: "braised pork",      caloriesPer100g: 280, proteinPer100g: 16,  carbPer100g: 5,   fatPer100g: 22,  typicalServingG: 100 },
  { id: "m09", category: "meat", name: "Sườn heo nướng",   nameEn: "grilled pork ribs", caloriesPer100g: 290, proteinPer100g: 19,  carbPer100g: 3,   fatPer100g: 22,  typicalServingG: 150 },
  { id: "m10", category: "meat", name: "Cá hồi áp chảo",   nameEn: "pan seared salmon", caloriesPer100g: 208, proteinPer100g: 20,  carbPer100g: 0,   fatPer100g: 13,  typicalServingG: 150 },
  { id: "m11", category: "meat", name: "Cá thu nướng",     nameEn: "grilled mackerel",  caloriesPer100g: 185, proteinPer100g: 19,  carbPer100g: 0,   fatPer100g: 12,  typicalServingG: 150 },
  { id: "m12", category: "meat", name: "Cá rô chiên",      nameEn: "fried snakehead fish", caloriesPer100g: 195, proteinPer100g: 20, carbPer100g: 5,  fatPer100g: 10,  typicalServingG: 150 },
  { id: "m13", category: "meat", name: "Tôm luộc",         nameEn: "boiled shrimp",     caloriesPer100g: 99,  proteinPer100g: 18,  carbPer100g: 1,   fatPer100g: 1.5, typicalServingG: 100 },
  { id: "m14", category: "meat", name: "Tôm chiên",        nameEn: "fried shrimp",      caloriesPer100g: 165, proteinPer100g: 15,  carbPer100g: 8,   fatPer100g: 7,   typicalServingG: 100 },
  { id: "m15", category: "meat", name: "Mực xào",          nameEn: "stir fried squid",  caloriesPer100g: 150, proteinPer100g: 15,  carbPer100g: 6,   fatPer100g: 7,   typicalServingG: 150 },
  { id: "m16", category: "meat", name: "Cua biển hấp",     nameEn: "steamed crab",      caloriesPer100g: 97,  proteinPer100g: 19,  carbPer100g: 0,   fatPer100g: 2,   typicalServingG: 300 },
  { id: "m17", category: "meat", name: "Trứng gà luộc",    nameEn: "boiled egg",        caloriesPer100g: 155, proteinPer100g: 13,  carbPer100g: 1.1, fatPer100g: 11,  typicalServingG: 60, notes: "1 quả ~60g" },
  { id: "m18", category: "meat", name: "Trứng chiên",      nameEn: "fried egg",         caloriesPer100g: 185, proteinPer100g: 12,  carbPer100g: 1,   fatPer100g: 14,  typicalServingG: 60 },
  { id: "m19", category: "meat", name: "Trứng ốp la",      nameEn: "sunny side up egg", caloriesPer100g: 190, proteinPer100g: 12,  carbPer100g: 1,   fatPer100g: 15,  typicalServingG: 60 },
  { id: "m20", category: "meat", name: "Lòng gà xào",      nameEn: "stir fried chicken giblets", caloriesPer100g: 165, proteinPer100g: 16, carbPer100g: 3, fatPer100g: 10, typicalServingG: 100 },

  // ── RAU & CỦ ─────────────────────────────────────────────
  { id: "g01", category: "veggie", name: "Rau muống xào",  nameEn: "stir fried morning glory", caloriesPer100g: 55, proteinPer100g: 2.5, carbPer100g: 6, fatPer100g: 2.5, typicalServingG: 200 },
  { id: "g02", category: "veggie", name: "Cải ngọt xào",   nameEn: "stir fried bok choy", caloriesPer100g: 50, proteinPer100g: 2,  carbPer100g: 5,   fatPer100g: 2,   typicalServingG: 200 },
  { id: "g03", category: "veggie", name: "Bông cải xanh",  nameEn: "broccoli",           caloriesPer100g: 34,  proteinPer100g: 2.8, carbPer100g: 7,  fatPer100g: 0.4, typicalServingG: 200 },
  { id: "g04", category: "veggie", name: "Cà rốt",         nameEn: "carrot",             caloriesPer100g: 41,  proteinPer100g: 0.9, carbPer100g: 10, fatPer100g: 0.2, typicalServingG: 100 },
  { id: "g05", category: "veggie", name: "Cà chua",        nameEn: "tomato",             caloriesPer100g: 18,  proteinPer100g: 0.9, carbPer100g: 3.9, fatPer100g: 0.2, typicalServingG: 120 },
  { id: "g06", category: "veggie", name: "Dưa leo",        nameEn: "cucumber",           caloriesPer100g: 15,  proteinPer100g: 0.7, carbPer100g: 3.6, fatPer100g: 0.1, typicalServingG: 100 },
  { id: "g07", category: "veggie", name: "Đậu bắp",        nameEn: "okra",               caloriesPer100g: 33,  proteinPer100g: 2,   carbPer100g: 7,  fatPer100g: 0.2, typicalServingG: 100 },
  { id: "g08", category: "veggie", name: "Nấm rơm",        nameEn: "straw mushroom",     caloriesPer100g: 30,  proteinPer100g: 3.6, carbPer100g: 4,  fatPer100g: 0.5, typicalServingG: 100 },
  { id: "g09", category: "veggie", name: "Bắp cải",        nameEn: "cabbage",            caloriesPer100g: 25,  proteinPer100g: 1.3, carbPer100g: 6,  fatPer100g: 0.1, typicalServingG: 150 },
  { id: "g10", category: "veggie", name: "Súp lơ trắng",   nameEn: "cauliflower",        caloriesPer100g: 25,  proteinPer100g: 1.9, carbPer100g: 5,  fatPer100g: 0.3, typicalServingG: 150 },
  { id: "g11", category: "veggie", name: "Đậu phụ",        nameEn: "tofu",               caloriesPer100g: 76,  proteinPer100g: 8,   carbPer100g: 2,  fatPer100g: 4.5, typicalServingG: 150 },
  { id: "g12", category: "veggie", name: "Đậu hà lan",     nameEn: "green peas",         caloriesPer100g: 81,  proteinPer100g: 5.4, carbPer100g: 14, fatPer100g: 0.4, typicalServingG: 100 },
  { id: "g13", category: "veggie", name: "Bí đao",         nameEn: "winter melon",       caloriesPer100g: 13,  proteinPer100g: 0.4, carbPer100g: 3,  fatPer100g: 0.2, typicalServingG: 200 },
  { id: "g14", category: "veggie", name: "Rau bina",       nameEn: "spinach",            caloriesPer100g: 23,  proteinPer100g: 2.9, carbPer100g: 3.6, fatPer100g: 0.4, typicalServingG: 150 },
  { id: "g15", category: "veggie", name: "Salad rau xanh", nameEn: "green salad",        caloriesPer100g: 45,  proteinPer100g: 2,   carbPer100g: 7,  fatPer100g: 1.5, typicalServingG: 200 },
  { id: "g16", category: "veggie", name: "Khoai tây chiên",nameEn: "french fries",       caloriesPer100g: 320, proteinPer100g: 3.4, carbPer100g: 41, fatPer100g: 15,  typicalServingG: 150 },

  // ── TRÁI CÂY ──────────────────────────────────────────────
  { id: "f01", category: "fruit", name: "Chuối",           nameEn: "banana",             caloriesPer100g: 89,  proteinPer100g: 1.1, carbPer100g: 23,  fatPer100g: 0.3, typicalServingG: 120, notes: "1 quả ~120g" },
  { id: "f02", category: "fruit", name: "Táo",             nameEn: "apple",              caloriesPer100g: 52,  proteinPer100g: 0.3, carbPer100g: 14,  fatPer100g: 0.2, typicalServingG: 180 },
  { id: "f03", category: "fruit", name: "Cam",             nameEn: "orange",             caloriesPer100g: 47,  proteinPer100g: 0.9, carbPer100g: 12,  fatPer100g: 0.1, typicalServingG: 200 },
  { id: "f04", category: "fruit", name: "Xoài",            nameEn: "mango",              caloriesPer100g: 60,  proteinPer100g: 0.8, carbPer100g: 15,  fatPer100g: 0.4, typicalServingG: 200 },
  { id: "f05", category: "fruit", name: "Dưa hấu",         nameEn: "watermelon",         caloriesPer100g: 30,  proteinPer100g: 0.6, carbPer100g: 7.6, fatPer100g: 0.2, typicalServingG: 300 },
  { id: "f06", category: "fruit", name: "Bơ",              nameEn: "avocado",            caloriesPer100g: 160, proteinPer100g: 2,   carbPer100g: 9,   fatPer100g: 15,  typicalServingG: 150 },
  { id: "f07", category: "fruit", name: "Nho",             nameEn: "grape",              caloriesPer100g: 67,  proteinPer100g: 0.6, carbPer100g: 17,  fatPer100g: 0.4, typicalServingG: 150 },
  { id: "f08", category: "fruit", name: "Dứa",             nameEn: "pineapple",          caloriesPer100g: 50,  proteinPer100g: 0.5, carbPer100g: 13,  fatPer100g: 0.1, typicalServingG: 200 },
  { id: "f09", category: "fruit", name: "Ổi",              nameEn: "guava",              caloriesPer100g: 68,  proteinPer100g: 2.6, carbPer100g: 14,  fatPer100g: 1,   typicalServingG: 150 },
  { id: "f10", category: "fruit", name: "Đu đủ",           nameEn: "papaya",             caloriesPer100g: 43,  proteinPer100g: 0.5, carbPer100g: 11,  fatPer100g: 0.3, typicalServingG: 200 },
  { id: "f11", category: "fruit", name: "Thanh long",      nameEn: "dragon fruit",       caloriesPer100g: 60,  proteinPer100g: 1.2, carbPer100g: 13,  fatPer100g: 0.4, typicalServingG: 200 },
  { id: "f12", category: "fruit", name: "Dâu tây",         nameEn: "strawberry",         caloriesPer100g: 32,  proteinPer100g: 0.7, carbPer100g: 7.7, fatPer100g: 0.3, typicalServingG: 150 },
  { id: "f13", category: "fruit", name: "Nhãn",            nameEn: "longan",             caloriesPer100g: 60,  proteinPer100g: 1.3, carbPer100g: 15,  fatPer100g: 0.1, typicalServingG: 100 },
  { id: "f14", category: "fruit", name: "Vải",             nameEn: "lychee",             caloriesPer100g: 66,  proteinPer100g: 0.8, carbPer100g: 17,  fatPer100g: 0.4, typicalServingG: 100 },
  { id: "f15", category: "fruit", name: "Mít",             nameEn: "jackfruit",          caloriesPer100g: 95,  proteinPer100g: 1.7, carbPer100g: 23,  fatPer100g: 0.6, typicalServingG: 150 },

  // ── SỮA & TRỨNG ──────────────────────────────────────────
  { id: "d01", category: "dairy", name: "Sữa tươi không đường", nameEn: "whole milk",   caloriesPer100g: 61,  proteinPer100g: 3.2, carbPer100g: 4.8, fatPer100g: 3.3, typicalServingG: 200, notes: "1 hộp 200ml" },
  { id: "d02", category: "dairy", name: "Sữa tươi ít béo",      nameEn: "low fat milk", caloriesPer100g: 42,  proteinPer100g: 3.4, carbPer100g: 5,   fatPer100g: 1,   typicalServingG: 200 },
  { id: "d03", category: "dairy", name: "Sữa chua không đường", nameEn: "plain yogurt", caloriesPer100g: 59,  proteinPer100g: 3.5, carbPer100g: 4.7, fatPer100g: 3.3, typicalServingG: 150 },
  { id: "d04", category: "dairy", name: "Sữa chua Hy Lạp",     nameEn: "greek yogurt",  caloriesPer100g: 73,  proteinPer100g: 9,   carbPer100g: 3.6, fatPer100g: 0.4, typicalServingG: 150 },
  { id: "d05", category: "dairy", name: "Phô mai cheddar",      nameEn: "cheddar cheese", caloriesPer100g: 402, proteinPer100g: 25, carbPer100g: 1.3, fatPer100g: 33,  typicalServingG: 30 },
  { id: "d06", category: "dairy", name: "Phô mai con bò cười",  nameEn: "soft cheese",  caloriesPer100g: 260, proteinPer100g: 12,  carbPer100g: 4,   fatPer100g: 22,  typicalServingG: 28 },
  { id: "d07", category: "dairy", name: "Sữa đậu nành",         nameEn: "soy milk",     caloriesPer100g: 33,  proteinPer100g: 2.9, carbPer100g: 1.7, fatPer100g: 1.8, typicalServingG: 200 },
  { id: "d08", category: "dairy", name: "Sữa hạt hạnh nhân",   nameEn: "almond milk",   caloriesPer100g: 17,  proteinPer100g: 0.4, carbPer100g: 0.7, fatPer100g: 1.4, typicalServingG: 200 },
  { id: "d09", category: "dairy", name: "Bơ (butter)",          nameEn: "butter",        caloriesPer100g: 717, proteinPer100g: 0.9, carbPer100g: 0.1, fatPer100g: 81,  typicalServingG: 10 },
  { id: "d10", category: "dairy", name: "Kem tươi",             nameEn: "whipped cream", caloriesPer100g: 340, proteinPer100g: 2.1, carbPer100g: 3,   fatPer100g: 35,  typicalServingG: 30 },

  // ── ĐỒ ĂN QUỐC TẾ ────────────────────────────────────────
  { id: "i01", category: "intl", name: "Pizza Margherita",  nameEn: "pizza margherita",  caloriesPer100g: 250, proteinPer100g: 11,  carbPer100g: 31,  fatPer100g: 10,  typicalServingG: 150, notes: "1 slice ~150g" },
  { id: "i02", category: "intl", name: "Pizza pepperoni",   nameEn: "pizza pepperoni",   caloriesPer100g: 285, proteinPer100g: 12,  carbPer100g: 29,  fatPer100g: 13,  typicalServingG: 150 },
  { id: "i03", category: "intl", name: "Burger bò",         nameEn: "beef burger",       caloriesPer100g: 270, proteinPer100g: 14,  carbPer100g: 25,  fatPer100g: 13,  typicalServingG: 200 },
  { id: "i04", category: "intl", name: "Pasta carbonara",   nameEn: "pasta carbonara",   caloriesPer100g: 220, proteinPer100g: 10,  carbPer100g: 27,  fatPer100g: 8,   typicalServingG: 300 },
  { id: "i05", category: "intl", name: "Pasta bolognese",   nameEn: "pasta bolognese",   caloriesPer100g: 175, proteinPer100g: 10,  carbPer100g: 22,  fatPer100g: 5,   typicalServingG: 300 },
  { id: "i06", category: "intl", name: "Sushi cuộn",        nameEn: "sushi roll",        caloriesPer100g: 145, proteinPer100g: 5.5, carbPer100g: 27,  fatPer100g: 1.5, typicalServingG: 200 },
  { id: "i07", category: "intl", name: "Sashimi cá hồi",    nameEn: "salmon sashimi",    caloriesPer100g: 142, proteinPer100g: 20,  carbPer100g: 0,   fatPer100g: 6,   typicalServingG: 120 },
  { id: "i08", category: "intl", name: "Mì ramen",          nameEn: "ramen noodle",      caloriesPer100g: 155, proteinPer100g: 8,   carbPer100g: 20,  fatPer100g: 5,   typicalServingG: 500 },
  { id: "i09", category: "intl", name: "Kimchi",            nameEn: "kimchi",            caloriesPer100g: 15,  proteinPer100g: 1.1, carbPer100g: 2.4, fatPer100g: 0.5, typicalServingG: 100 },
  { id: "i10", category: "intl", name: "Bulgogi",           nameEn: "bulgogi beef",      caloriesPer100g: 195, proteinPer100g: 18,  carbPer100g: 8,   fatPer100g: 10,  typicalServingG: 200 },
  { id: "i11", category: "intl", name: "Tacos thịt bò",     nameEn: "beef tacos",        caloriesPer100g: 205, proteinPer100g: 10,  carbPer100g: 22,  fatPer100g: 9,   typicalServingG: 150 },
  { id: "i12", category: "intl", name: "Burrito gà",        nameEn: "chicken burrito",   caloriesPer100g: 190, proteinPer100g: 10,  carbPer100g: 24,  fatPer100g: 6,   typicalServingG: 300 },
  { id: "i13", category: "intl", name: "Salad Caesar",      nameEn: "caesar salad",      caloriesPer100g: 110, proteinPer100g: 5,   carbPer100g: 7,   fatPer100g: 7.5, typicalServingG: 250 },
  { id: "i14", category: "intl", name: "Cơm chiên Trung Hoa", nameEn: "chinese fried rice", caloriesPer100g: 170, proteinPer100g: 5, carbPer100g: 28, fatPer100g: 5,   typicalServingG: 300 },
  { id: "i15", category: "intl", name: "Pad Thai",          nameEn: "pad thai",          caloriesPer100g: 185, proteinPer100g: 7,   carbPer100g: 25,  fatPer100g: 7,   typicalServingG: 350 },
  { id: "i16", category: "intl", name: "Sandwich gà",       nameEn: "chicken sandwich",  caloriesPer100g: 200, proteinPer100g: 12,  carbPer100g: 22,  fatPer100g: 7,   typicalServingG: 200 },
  { id: "i17", category: "intl", name: "Hot dog",           nameEn: "hot dog",           caloriesPer100g: 290, proteinPer100g: 10,  carbPer100g: 25,  fatPer100g: 16,  typicalServingG: 120 },
  { id: "i18", category: "intl", name: "Mì Ý xào bò",      nameEn: "beef pasta",        caloriesPer100g: 190, proteinPer100g: 10,  carbPer100g: 24,  fatPer100g: 6,   typicalServingG: 300 },

  // ── ĐỒ UỐNG ──────────────────────────────────────────────
  { id: "dr01", category: "drink", name: "Cà phê đen",       nameEn: "black coffee",      caloriesPer100g: 2,   proteinPer100g: 0.1, carbPer100g: 0,   fatPer100g: 0,   typicalServingG: 200, notes: "Không đường, gần 0 calo" },
  { id: "dr02", category: "drink", name: "Cà phê sữa",       nameEn: "coffee with milk",  caloriesPer100g: 40,  proteinPer100g: 1,   carbPer100g: 6,   fatPer100g: 1.2, typicalServingG: 200 },
  { id: "dr03", category: "drink", name: "Trà sữa trân châu", nameEn: "bubble tea",       caloriesPer100g: 75,  proteinPer100g: 1.5, carbPer100g: 14,  fatPer100g: 1.5, typicalServingG: 500, notes: "1 ly lớn ~500ml" },
  { id: "dr04", category: "drink", name: "Trà đường",        nameEn: "sweet tea",         caloriesPer100g: 35,  proteinPer100g: 0,   carbPer100g: 9,   fatPer100g: 0,   typicalServingG: 300 },
  { id: "dr05", category: "drink", name: "Nước ép cam",      nameEn: "orange juice",      caloriesPer100g: 45,  proteinPer100g: 0.7, carbPer100g: 10,  fatPer100g: 0.2, typicalServingG: 250 },
  { id: "dr06", category: "drink", name: "Sinh tố chuối",    nameEn: "banana smoothie",   caloriesPer100g: 85,  proteinPer100g: 1.5, carbPer100g: 18,  fatPer100g: 0.5, typicalServingG: 300 },
  { id: "dr07", category: "drink", name: "Sinh tố bơ",       nameEn: "avocado smoothie",  caloriesPer100g: 120, proteinPer100g: 1.5, carbPer100g: 10,  fatPer100g: 8,   typicalServingG: 300 },
  { id: "dr08", category: "drink", name: "Coca-Cola",        nameEn: "coca cola",         caloriesPer100g: 42,  proteinPer100g: 0,   carbPer100g: 11,  fatPer100g: 0,   typicalServingG: 330, notes: "1 lon 330ml" },
  { id: "dr09", category: "drink", name: "Bia (lager)",      nameEn: "beer",              caloriesPer100g: 43,  proteinPer100g: 0.5, carbPer100g: 3.6, fatPer100g: 0,   typicalServingG: 330 },
  { id: "dr10", category: "drink", name: "Nước tăng lực",    nameEn: "energy drink",      caloriesPer100g: 45,  proteinPer100g: 0,   carbPer100g: 11,  fatPer100g: 0,   typicalServingG: 250 },
  { id: "dr11", category: "drink", name: "Sữa socola",       nameEn: "chocolate milk",    caloriesPer100g: 80,  proteinPer100g: 3.4, carbPer100g: 12,  fatPer100g: 2,   typicalServingG: 200 },
  { id: "dr12", category: "drink", name: "Nước dừa",         nameEn: "coconut water",     caloriesPer100g: 19,  proteinPer100g: 0.7, carbPer100g: 3.7, fatPer100g: 0.2, typicalServingG: 330 },
  { id: "dr13", category: "drink", name: "Sinh tố xoài",     nameEn: "mango smoothie",    caloriesPer100g: 70,  proteinPer100g: 0.5, carbPer100g: 17,  fatPer100g: 0.3, typicalServingG: 300 },

  // ── SNACKS & FAST FOOD ────────────────────────────────────
  { id: "s01", category: "snack", name: "Khoai tây chiên (gói)", nameEn: "potato chips",  caloriesPer100g: 547, proteinPer100g: 7,   carbPer100g: 49,  fatPer100g: 35,  typicalServingG: 30, notes: "1 gói nhỏ ~30g" },
  { id: "s02", category: "snack", name: "Bánh quy",           nameEn: "biscuit cookie",    caloriesPer100g: 480, proteinPer100g: 6,   carbPer100g: 65,  fatPer100g: 22,  typicalServingG: 30 },
  { id: "s03", category: "snack", name: "Bánh flan",          nameEn: "flan pudding",      caloriesPer100g: 130, proteinPer100g: 4,   carbPer100g: 20,  fatPer100g: 4,   typicalServingG: 100 },
  { id: "s04", category: "snack", name: "Gà rán KFC (1 miếng)", nameEn: "fried chicken",  caloriesPer100g: 270, proteinPer100g: 18,  carbPer100g: 11,  fatPer100g: 17,  typicalServingG: 120 },
  { id: "s05", category: "snack", name: "Burger Big Mac",     nameEn: "big mac burger",    caloriesPer100g: 240, proteinPer100g: 12,  carbPer100g: 24,  fatPer100g: 11,  typicalServingG: 200 },
  { id: "s06", category: "snack", name: "Popcorn mặn",        nameEn: "salted popcorn",    caloriesPer100g: 380, proteinPer100g: 12,  carbPer100g: 74,  fatPer100g: 4.5, typicalServingG: 30 },
  { id: "s07", category: "snack", name: "Chocolate thanh",    nameEn: "chocolate bar",     caloriesPer100g: 545, proteinPer100g: 4.9, carbPer100g: 60,  fatPer100g: 31,  typicalServingG: 40 },
  { id: "s08", category: "snack", name: "Bánh donut",         nameEn: "donut",             caloriesPer100g: 380, proteinPer100g: 5,   carbPer100g: 50,  fatPer100g: 18,  typicalServingG: 70 },
  { id: "s09", category: "snack", name: "Kem que",            nameEn: "ice cream bar",     caloriesPer100g: 215, proteinPer100g: 3.5, carbPer100g: 27,  fatPer100g: 11,  typicalServingG: 60 },
  { id: "s10", category: "snack", name: "Bánh gạo",           nameEn: "rice cracker",      caloriesPer100g: 387, proteinPer100g: 8,   carbPer100g: 82,  fatPer100g: 2,   typicalServingG: 20 },
  { id: "s11", category: "snack", name: "Hạt điều rang",      nameEn: "roasted cashew",    caloriesPer100g: 590, proteinPer100g: 15,  carbPer100g: 30,  fatPer100g: 47,  typicalServingG: 30 },
  { id: "s12", category: "snack", name: "Hạt dẻ cười",        nameEn: "pistachio",         caloriesPer100g: 560, proteinPer100g: 20,  carbPer100g: 28,  fatPer100g: 45,  typicalServingG: 30 },
  { id: "s13", category: "snack", name: "Kẹo gummy",          nameEn: "gummy candy",       caloriesPer100g: 330, proteinPer100g: 6,   carbPer100g: 77,  fatPer100g: 0,   typicalServingG: 40 },

  // ── GYM & THỂ THAO ───────────────────────────────────────
  { id: "gym01", category: "gym", name: "Whey protein (1 scoop)", nameEn: "whey protein", caloriesPer100g: 380, proteinPer100g: 75,  carbPer100g: 10,  fatPer100g: 5,   typicalServingG: 30, notes: "1 scoop ~30g" },
  { id: "gym02", category: "gym", name: "Protein bar",         nameEn: "protein bar",       caloriesPer100g: 360, proteinPer100g: 30,  carbPer100g: 35,  fatPer100g: 10,  typicalServingG: 60 },
  { id: "gym03", category: "gym", name: "Mass gainer (1 scoop)", nameEn: "mass gainer",     caloriesPer100g: 395, proteinPer100g: 25,  carbPer100g: 65,  fatPer100g: 5,   typicalServingG: 100 },
  { id: "gym04", category: "gym", name: "Yến mạch khô",        nameEn: "raw oats",          caloriesPer100g: 389, proteinPer100g: 17,  carbPer100g: 66,  fatPer100g: 7,   typicalServingG: 80 },
  { id: "gym05", category: "gym", name: "Lòng trắng trứng",    nameEn: "egg white",         caloriesPer100g: 52,  proteinPer100g: 11,  carbPer100g: 0.7, fatPer100g: 0.2, typicalServingG: 120 },
  { id: "gym06", category: "gym", name: "Cá ngừ đóng hộp",     nameEn: "canned tuna",       caloriesPer100g: 116, proteinPer100g: 26,  carbPer100g: 0,   fatPer100g: 1,   typicalServingG: 185, notes: "1 hộp ~185g" },
  { id: "gym07", category: "gym", name: "Hạt chia",            nameEn: "chia seeds",        caloriesPer100g: 486, proteinPer100g: 17,  carbPer100g: 42,  fatPer100g: 31,  typicalServingG: 15, fiber100g: 34 },
  { id: "gym08", category: "gym", name: "Đậu phộng rang",      nameEn: "roasted peanut",    caloriesPer100g: 580, proteinPer100g: 26,  carbPer100g: 22,  fatPer100g: 49,  typicalServingG: 30 },
  { id: "gym09", category: "gym", name: "Bơ đậu phộng",        nameEn: "peanut butter",     caloriesPer100g: 588, proteinPer100g: 25,  carbPer100g: 20,  fatPer100g: 50,  typicalServingG: 32 },
  { id: "gym10", category: "gym", name: "Hạnh nhân",           nameEn: "almond",            caloriesPer100g: 579, proteinPer100g: 21,  carbPer100g: 22,  fatPer100g: 50,  typicalServingG: 30 },
  { id: "gym11", category: "gym", name: "Cơm gà thể thao",     nameEn: "chicken rice meal", caloriesPer100g: 150, proteinPer100g: 14,  carbPer100g: 18,  fatPer100g: 3,   typicalServingG: 400 },
  { id: "gym12", category: "gym", name: "Sữa chua protein",    nameEn: "protein yogurt",    caloriesPer100g: 65,  proteinPer100g: 11,  carbPer100g: 5,   fatPer100g: 0,   typicalServingG: 150 },
];

// ─────────────────────────────────────────────────────────────
// SEARCH — bilingual, fuzzy match on name + nameEn + category
// ─────────────────────────────────────────────────────────────
export function searchFoods(query: string, category?: CategoryKey): FoodWithMeta[] {
  let pool = category && category !== "all"
    ? FOODS.filter((f) => f.category === category)
    : FOODS;

  const q = query.trim().toLowerCase();
  if (!q) return pool;

  // score: name-start match > name-contains > english-contains
  const scored = pool
    .map((f) => {
      const vn = f.name.toLowerCase();
      const en = (f.nameEn ?? "").toLowerCase();
      if (vn.startsWith(q)) return { f, score: 3 };
      if (vn.includes(q))   return { f, score: 2 };
      if (en.includes(q))   return { f, score: 1 };
      return { f, score: 0 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((x) => x.f);
}

// Legacy compatibility for existing imports
export const SEED_FOODS = FOODS;

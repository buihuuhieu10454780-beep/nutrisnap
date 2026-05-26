import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { generateLocalMealPlan } from "@/lib/meal-planner";
import { GOAL_LABELS } from "@/lib/constants";
import type { MealPlanItem, User } from "@/types";

/** Try AI; on any failure return null so caller can fall back to local */
async function tryAI(user: User, apiKey: string): Promise<MealPlanItem[] | null> {
  const goalLabel = GOAL_LABELS[user.goal]?.label ?? user.goal;
  const age = user.birthYear ? new Date().getFullYear() - user.birthYear : 25;
  const bmiLevel =
    user.bmi < 18.5 ? "Thiếu cân"
    : user.bmi < 23  ? "Bình thường"
    : user.bmi < 25  ? "Thừa cân nhẹ"
    : "Béo phì / thừa cân nặng";

  const allergyNote = user.allergies?.length
    ? `TUYỆT ĐỐI KHÔNG dùng: ${user.allergies.join(", ")}.`
    : "";
  const dislikedNote = user.dislikedFoods?.length
    ? `Người dùng không thích: ${user.dislikedFoods.join(", ")}.`
    : "";

  const systemPrompt = `Bạn là chuyên gia dinh dưỡng người Việt, am hiểu ẩm thực Việt Nam.
Tạo thực đơn 1 ngày 4 bữa (sáng/trưa/tối/phụ) phù hợp văn hóa ăn uống Việt Nam.
Chỉ trả về JSON array, KHÔNG markdown, KHÔNG giải thích thêm.`;

  const userPrompt = `Thông tin khách hàng:
- Tuổi: ${age}, Giới tính: ${user.gender === "male" ? "Nam" : user.gender === "female" ? "Nữ" : "Khác"}
- Chiều cao: ${user.heightCm}cm, Cân nặng: ${user.weightKg}kg
- BMI: ${user.bmi} (${bmiLevel})
- Mục tiêu: ${goalLabel}
- Calo mục tiêu/ngày: ${user.targetCalories} kcal
- Macro: Protein ${user.targetMacros.protein_g}g · Carb ${user.targetMacros.carb_g}g · Fat ${user.targetMacros.fat_g}g
${allergyNote}
${dislikedNote}

Tạo thực đơn 4 bữa. Tổng calo 4 bữa sấp xỉ ${user.targetCalories} kcal.
Ưu tiên món Việt Nam quen thuộc, dễ mua hoặc dễ nấu.
${user.bmi >= 25 ? "BMI cao → ưu tiên rau, protein nạc, hạn chế chất béo và tinh bột tinh chế." : ""}
${user.bmi < 18.5 ? "BMI thấp → tăng khẩu phần carb và protein lành mạnh." : ""}

Trả về JSON array đúng 4 phần tử theo thứ tự: breakfast, lunch, dinner, snack:
[
  {
    "mealType": "breakfast",
    "name": "Tên món",
    "description": "Mô tả ngắn + khẩu phần ước tính",
    "calories": 500,
    "protein_g": 25,
    "carb_g": 60,
    "fat_g": 15,
    "reason": "Lý do phù hợp với mục tiêu và BMI của người dùng",
    "prepTimeMin": 10
  },
  ...
]`;

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    const match = raw.match(/\[[\s\S]*\]/);
    if (!match) return null;

    const plan = JSON.parse(match[0]) as MealPlanItem[];
    if (!Array.isArray(plan) || plan.length !== 4) return null;
    return plan;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let body: { user: User; seed?: number; mealType?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body không hợp lệ" }, { status: 400 });
  }

  const user = body.user;
  if (!user) {
    return NextResponse.json({ error: "Thiếu thông tin người dùng" }, { status: 400 });
  }

  // Use provided seed (from client) or generate one so every call is different
  const seed = body.seed ?? Date.now();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const hasRealKey = apiKey && !apiKey.includes("xxxx") && apiKey.startsWith("sk-ant-");

  // 1️⃣ Try AI if real key is present (AI is already non-deterministic)
  if (hasRealKey) {
    const aiPlan = await tryAI(user, apiKey);
    if (aiPlan) {
      // If caller only wants a single meal, filter down
      if (body.mealType) {
        const single = aiPlan.filter((m) => m.mealType === body.mealType);
        return NextResponse.json({ plan: single, source: "ai" });
      }
      return NextResponse.json({ plan: aiPlan, source: "ai" });
    }
  }

  // 2️⃣ Fall back to local algorithmic planner — pass seed so result varies
  const localPlan = generateLocalMealPlan(user, seed);

  // If caller only wants a single meal type, return just that one
  if (body.mealType) {
    const single = localPlan.filter((m) => m.mealType === body.mealType);
    return NextResponse.json({ plan: single, source: "local" });
  }

  return NextResponse.json({ plan: localPlan, source: "local" });
}

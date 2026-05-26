import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export interface FoodLookupResult {
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carb_per_100g: number;
  fat_per_100g: number;
  typical_serving_g: number;
  fiber_per_100g: number;
  notes: string;
  source: "ai";
}

const SYSTEM_PROMPT = `Bạn là chuyên gia dinh dưỡng với kiến thức bách khoa về tất cả các món ăn, thực phẩm và nguyên liệu trên toàn thế giới.

Khi được hỏi về bất kỳ loại thực phẩm nào (Việt Nam, quốc tế, nguyên liệu thô, đồ ăn chế biến sẵn, thức uống, v.v.), hãy trả về thông tin dinh dưỡng chính xác.

CHỈ trả về JSON hợp lệ (không markdown, không giải thích), định dạng:
{
  "name": string (tên chuẩn, dùng tiếng Việt nếu là món Việt, ngôn ngữ gốc nếu là món quốc tế),
  "calories_per_100g": number,
  "protein_per_100g": number,
  "carb_per_100g": number,
  "fat_per_100g": number,
  "fiber_per_100g": number,
  "typical_serving_g": number (khẩu phần điển hình tính bằng gram),
  "notes": string (ghi chú ngắn: loại thực phẩm, cách tính, lưu ý)
}

Ví dụ các loại thực phẩm bạn phải biết: mọi món Việt Nam, pizza, sushi, tacos, burger, salad, các loại thịt sống/nấu chín, rau củ, trái cây, ngũ cốc, sữa và chế phẩm, đồ uống, protein shake, thanh protein, đồ ăn nhanh, đồ ăn Nhật/Hàn/Trung/Ý/Pháp, v.v.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Chưa cấu hình ANTHROPIC_API_KEY" }, { status: 500 });
  }

  let body: { name: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body không hợp lệ" }, { status: 400 });
  }

  const { name } = body;
  if (!name?.trim()) {
    return NextResponse.json({ error: "Thiếu tên món ăn" }, { status: 400 });
  }

  const client = new Anthropic({ apiKey });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Tra cứu thông tin dinh dưỡng cho: "${name.trim()}"`,
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("AI không trả về JSON hợp lệ");

    const data = JSON.parse(match[0]) as FoodLookupResult;
    return NextResponse.json({ ...data, source: "ai" });
  } catch (err) {
    console.error("lookup-food error:", err);
    return NextResponse.json(
      { error: "Không tra cứu được. Vui lòng thử lại hoặc nhập thủ công." },
      { status: 502 }
    );
  }
}

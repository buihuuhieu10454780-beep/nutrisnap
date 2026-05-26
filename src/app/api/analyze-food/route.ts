import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { DISCLAIMER } from "@/lib/constants";

const SYSTEM_PROMPT = `Bạn là chuyên gia dinh dưỡng bách khoa, am hiểu tất cả ẩm thực thế giới: Việt Nam, Nhật, Hàn, Trung, Ý, Pháp, Mỹ, Ấn Độ, Thái, v.v. Bạn cũng biết nguyên liệu thô (thịt, cá, rau, củ, quả, ngũ cốc), đồ uống, thực phẩm đóng gói, protein shake, đồ ăn nhanh, v.v.

Phân tích ảnh hoặc mô tả món ăn và CHỈ trả về một object JSON hợp lệ (không markdown, không giải thích thêm):
{
  "food_name": string (tên đầy đủ, dùng tiếng Việt nếu là món Việt, tên gốc nếu là món quốc tế),
  "estimated_weight_g": number (tổng khối lượng khẩu phần ước tính),
  "calories": number (tổng calo cho khẩu phần đó),
  "protein_g": number,
  "carb_g": number,
  "fat_g": number,
  "confidence": number (0.0 đến 1.0 — độ chắc chắn nhận diện),
  "ingredients": string[] (3-6 nguyên liệu chính),
  "notes": string (ghi chú ngắn về cách tính hoặc lưu ý dinh dưỡng)
}

Nguyên tắc ước tính:
- Nếu là ảnh: ước tính kích thước dựa trên đồ vật tham chiếu trong ảnh (bát, đĩa, tay, v.v.)
- Nếu là text: phân tích từng món được đề cập, cộng tổng nếu có nhiều món
- Ưu tiên chính xác hơn là thận trọng — hãy đưa ra con số cụ thể thay vì 0
- Với món quốc tế: dùng chuẩn khẩu phần của nước đó (vd: pizza Ý 1 slice ~150g, burger Mỹ ~200g)`;

function extractJson(text: string): Record<string, unknown> {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Không tìm thấy JSON trong phản hồi AI");
  return JSON.parse(match[0]);
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chưa cấu hình ANTHROPIC_API_KEY trong .env.local" },
      { status: 500 }
    );
  }

  let body: { image?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body không hợp lệ" }, { status: 400 });
  }

  const { image, text } = body;
  if (!image && !text) {
    return NextResponse.json(
      { error: "Cần cung cấp 'image' (base64) hoặc 'text'" },
      { status: 400 }
    );
  }

  const client = new Anthropic({ apiKey });

  try {
    const content: Anthropic.MessageParam["content"] = [];

    if (image) {
      // image dạng data URL: "data:image/jpeg;base64,...."
      const base64 = image.includes(",") ? image.split(",")[1] : image;
      const mediaType = image.startsWith("data:image/png")
        ? "image/png"
        : "image/jpeg";
      content.push({
        type: "image",
        source: { type: "base64", media_type: mediaType, data: base64 },
      });
      content.push({ type: "text", text: "Phân tích món ăn trong ảnh này." });
    } else {
      content.push({
        type: "text",
        text: `Phân tích mô tả bữa ăn sau: "${text}"`,
      });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    const data = extractJson(raw);

    const confidence = Number(data.confidence ?? 0);
    return NextResponse.json({
      ...data,
      disclaimer: DISCLAIMER,
      low_confidence: confidence < 0.5,
    });
  } catch (err) {
    console.error("analyze-food error:", err);
    return NextResponse.json(
      { error: "Không phân tích được món ăn. Vui lòng thử lại." },
      { status: 502 }
    );
  }
}

"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, Mic, Pencil, Upload, Check, X, Loader2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { searchFoods, CATEGORIES, type FoodWithMeta, type CategoryKey } from "@/lib/seed-foods";
import { scaleNutrition } from "@/lib/nutrition";
import { saveLog } from "@/lib/storage";
import { MEAL_LABELS, DISCLAIMER } from "@/lib/constants";
import type { MealLog, MealType, NutritionResult } from "@/types";

type Mode = "photo" | "voice" | "manual";

function newLogId() {
  return `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function LogContent() {
  const params = useSearchParams();
  const router = useRouter();
  const initialMode = (params.get("mode") as Mode) || "photo";
  const initialMeal = (params.get("meal") as MealType) || "lunch";
  const [mode, setMode] = useState<Mode>(initialMode);
  const [mealType, setMealType] = useState<MealType>(initialMeal);

  const handleSaved = () => router.push("/");

  return (
    <main className="min-h-dvh pb-28">
      <header className="px-5 pt-6">
        <h1 className="text-xl font-extrabold text-ink">Ghi bữa ăn</h1>
      </header>

      {/* Tabs */}
      <div className="mx-5 mt-4 flex rounded-2xl bg-gray-100 p-1">
        <TabBtn active={mode === "photo"} onClick={() => setMode("photo")} icon={<Camera size={18} />} label="Ảnh" />
        <TabBtn active={mode === "voice"} onClick={() => setMode("voice")} icon={<Mic size={18} />} label="Giọng nói" />
        <TabBtn active={mode === "manual"} onClick={() => setMode("manual")} icon={<Pencil size={18} />} label="Nhập tay" />
      </div>

      {/* Meal type selector */}
      <div className="mx-5 mt-4 flex gap-2">
        {(Object.keys(MEAL_LABELS) as MealType[]).map((t) => (
          <button
            key={t}
            onClick={() => setMealType(t)}
            className={`flex-1 rounded-xl py-2 text-xs font-bold transition-colors ${
              mealType === t ? "bg-primary text-white" : "bg-white text-muted"
            }`}
          >
            {MEAL_LABELS[t].emoji} {MEAL_LABELS[t].label}
          </button>
        ))}
      </div>

      <div className="mx-5 mt-5">
        {mode === "photo" && <PhotoTab mealType={mealType} onSaved={handleSaved} />}
        {mode === "voice" && <VoiceTab mealType={mealType} onSaved={handleSaved} />}
        {mode === "manual" && <ManualTab mealType={mealType} onSaved={handleSaved} />}
      </div>

      <BottomNav />
    </main>
  );
}

export default function LogPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted">Đang tải…</div>}>
      <LogContent />
    </Suspense>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-colors ${
        active ? "bg-white text-primary shadow-sm" : "text-muted"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

/* ---------------- PHOTO TAB ---------------- */
function PhotoTab({ mealType, onSaved }: { mealType: MealType; onSaved: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onPick = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      analyze(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async (dataUrl: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lỗi phân tích");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
      />

      {!preview && (
        <button
          onClick={() => fileRef.current?.click()}
          className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-primary/40 bg-white text-primary active:scale-[0.98]"
        >
          <Camera size={48} />
          <span className="font-bold">Chụp / chọn ảnh món ăn</span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Upload size={14} /> Hỗ trợ camera & thư viện
          </span>
        </button>
      )}

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="món ăn" className="mb-4 w-full rounded-2xl object-cover" />
      )}

      <p className="mt-3 rounded-xl bg-blue-50 p-3 text-xs text-info">
        💡 Mẹo: chụp từ trên xuống, đủ ánh sáng để AI nhận diện chính xác hơn.
      </p>

      {loading && <LoadingBox />}
      {error && <ErrorBox message={error} />}
      {result && (
        <ResultCard
          result={result}
          mealType={mealType}
          onRetake={() => { setPreview(null); setResult(null); }}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}

/* ---------------- VOICE TAB ---------------- */
function VoiceTab({ mealType, onSaved }: { mealType: MealType; onSaved: () => void }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<any>(null);

  useEffect(() => {
    const SR =
      (typeof window !== "undefined" &&
        ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) ||
      null;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "vi-VN";
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      const text = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join("");
      setTranscript(text);
    };
    rec.onend = () => setRecording(false);
    recRef.current = rec;
  }, []);

  const toggle = () => {
    if (!recRef.current) {
      setError("Trình duyệt không hỗ trợ nhập giọng nói. Hãy dùng Chrome/Safari mới.");
      return;
    }
    if (recording) {
      recRef.current.stop();
    } else {
      setTranscript("");
      setResult(null);
      setError(null);
      recRef.current.start();
      setRecording(true);
    }
  };

  const analyze = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: transcript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lỗi phân tích");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={toggle}
        className={`flex h-32 w-32 items-center justify-center rounded-full text-white transition-all ${
          recording ? "animate-pulse bg-danger" : "bg-primary"
        } active:scale-95`}
      >
        <Mic size={48} />
      </button>
      <p className="mt-4 text-sm font-semibold text-muted">
        {recording ? "Đang nghe… nhấn để dừng" : "Nhấn để nói"}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Ví dụ: &ldquo;Tôi ăn một tô phở bò và một ly sữa&rdquo;
      </p>

      {transcript && (
        <div className="mt-5 w-full rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm text-ink">&ldquo;{transcript}&rdquo;</p>
          <button
            onClick={analyze}
            disabled={loading}
            className="mt-3 w-full rounded-xl bg-primary py-2.5 font-bold text-white active:scale-95 disabled:opacity-60"
          >
            {loading ? "Đang phân tích…" : "Phân tích món ăn 🤖"}
          </button>
        </div>
      )}

      {loading && <LoadingBox />}
      {error && <ErrorBox message={error} />}
      {result && (
        <div className="mt-4 w-full">
          <ResultCard
            result={result}
            mealType={mealType}
            onRetake={() => setResult(null)}
            onSaved={onSaved}
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- MANUAL TAB ---------------- */
interface UnifiedFood {
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbPer100g: number;
  fatPer100g: number;
  typicalServingG: number;
  notes?: string;
  source: "seed" | "ai";
}

function fromSeed(f: FoodWithMeta): UnifiedFood {
  return {
    name: f.name,
    caloriesPer100g: f.caloriesPer100g,
    proteinPer100g: f.proteinPer100g,
    carbPer100g: f.carbPer100g,
    fatPer100g: f.fatPer100g,
    typicalServingG: f.typicalServingG ?? 200,
    notes: f.notes,
    source: "seed",
  };
}

function ManualTab({ mealType, onSaved }: { mealType: MealType; onSaved: () => void }) {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<CategoryKey>("all");
  const [selected, setSelected] = useState<UnifiedFood | null>(null);
  const [grams, setGrams] = useState(200);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<UnifiedFood | null>(null);

  const seedResults = searchFoods(query, activeCat).slice(0, 10);
  const showAiButton = query.trim().length >= 2;

  const lookupAI = async () => {
    const q = query.trim();
    if (!q) return;
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);
    try {
      const res = await fetch("/api/lookup-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lỗi tra cứu AI");
      setAiResult({
        name: data.name,
        caloriesPer100g: data.calories_per_100g,
        proteinPer100g: data.protein_per_100g,
        carbPer100g: data.carb_per_100g,
        fatPer100g: data.fat_per_100g,
        typicalServingG: data.typical_serving_g ?? 200,
        notes: data.notes,
        source: "ai",
      });
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Lỗi không xác định");
    } finally {
      setAiLoading(false);
    }
  };

  // ── Detail view ──────────────────────────────────────────────
  if (selected) {
    const cal = scaleNutrition(selected.caloriesPer100g, grams);
    const p = scaleNutrition(selected.proteinPer100g, grams);
    const c = scaleNutrition(selected.carbPer100g, grams);
    const f = scaleNutrition(selected.fatPer100g, grams);
    return (
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-ink">{selected.name}</h3>
            {selected.source === "ai" && (
              <span className="text-xs font-semibold text-primary">🤖 AI tra cứu</span>
            )}
          </div>
          <button onClick={() => setSelected(null)} className="ml-2 text-muted">
            <X size={20} />
          </button>
        </div>

        {selected.notes && (
          <p className="mt-2 rounded-lg bg-canvas p-2 text-[11px] text-muted">
            💡 {selected.notes}
          </p>
        )}

        <label className="mt-4 block text-sm font-semibold text-muted">
          Khẩu phần: {grams}g
        </label>
        <input
          type="range"
          min={10}
          max={800}
          step={5}
          value={grams}
          onChange={(e) => setGrams(Number(e.target.value))}
          className="mt-2 w-full accent-primary"
        />
        {/* Quick portion presets */}
        <div className="mt-2 flex gap-2">
          {[selected.typicalServingG, Math.round(selected.typicalServingG / 2), selected.typicalServingG * 2]
            .filter((v, i, arr) => arr.indexOf(v) === i && v >= 10 && v <= 800)
            .slice(0, 3)
            .map((preset) => (
              <button
                key={preset}
                onClick={() => setGrams(preset)}
                className={`flex-1 rounded-xl border py-1.5 text-xs font-bold transition-colors ${
                  grams === preset ? "border-primary bg-green-50 text-primary" : "border-gray-200 text-muted"
                }`}
              >
                {preset}g
              </button>
            ))}
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          <Stat label="Calo" value={cal} />
          <Stat label="P" value={p} />
          <Stat label="C" value={c} />
          <Stat label="F" value={f} />
        </div>
        <p className="mt-2 text-center text-[11px] text-gray-400">
          {selected.caloriesPer100g} kcal / 100g
        </p>

        <button
          onClick={() => {
            const log: MealLog = {
              id: newLogId(),
              loggedAt: new Date().toISOString(),
              mealType,
              foodName: selected.name,
              quantityG: grams,
              calories: cal,
              protein_g: p,
              carb_g: c,
              fat_g: f,
              logMethod: "manual",
            };
            saveLog(log);
            onSaved();
          }}
          className="mt-5 w-full rounded-xl bg-primary py-3 font-bold text-white active:scale-95"
        >
          Lưu món ăn
        </button>
      </div>
    );
  }

  // ── Search view ──────────────────────────────────────────────
  return (
    <div>
      {/* Search input */}
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setAiResult(null);
          setAiError(null);
        }}
        placeholder="Tìm món ăn… (phở, pizza, salmon, oatmeal…)"
        className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-ink outline-none focus:border-primary"
      />

      {/* Category filter chips */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => {
              setActiveCat(cat.key as CategoryKey);
              setAiResult(null);
              setAiError(null);
            }}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              activeCat === cat.key
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-muted shadow-sm"
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      <ul className="mt-3 space-y-2">
        {/* Seed results */}
        {seedResults.map((f) => (
          <li key={f.id}>
            <button
              onClick={() => {
                const uf = fromSeed(f);
                setGrams(uf.typicalServingG);
                setSelected(uf);
              }}
              className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{f.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  P {f.proteinPer100g}g · C {f.carbPer100g}g · F {f.fatPer100g}g · khẩu phần ~{f.typicalServingG}g
                </p>
              </div>
              <span className="ml-3 shrink-0 text-sm font-bold text-primary">
                {f.caloriesPer100g}<span className="text-[10px] font-normal text-muted"> kcal</span>
              </span>
            </button>
          </li>
        ))}

        {/* AI lookup result */}
        {aiResult && (
          <li>
            <button
              onClick={() => { setGrams(aiResult.typicalServingG); setSelected(aiResult); }}
              className="flex w-full items-center justify-between rounded-2xl border-2 border-primary/30 bg-green-50 p-4 text-left shadow-sm active:scale-[0.98]"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{aiResult.name}</p>
                <p className="mt-0.5 text-[11px] text-primary">
                  🤖 AI · P {aiResult.proteinPer100g}g · C {aiResult.carbPer100g}g · F {aiResult.fatPer100g}g
                </p>
                <p className="text-[11px] text-muted">Khẩu phần gợi ý: {aiResult.typicalServingG}g</p>
              </div>
              <span className="ml-3 shrink-0 text-sm font-bold text-primary">
                {aiResult.caloriesPer100g}<span className="text-[10px] font-normal text-muted"> kcal</span>
              </span>
            </button>
          </li>
        )}

        {/* AI search button — shown when no seed results OR user typed something */}
        {showAiButton && !aiResult && (
          <li>
            <button
              onClick={lookupAI}
              disabled={aiLoading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-white p-4 font-semibold text-primary active:scale-[0.98] disabled:opacity-60"
            >
              {aiLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  AI đang tra cứu &ldquo;{query}&rdquo;…
                </>
              ) : (
                <>
                  <span className="text-lg">🤖</span>
                  Không tìm thấy? Hỏi AI về &ldquo;{query}&rdquo;
                </>
              )}
            </button>
          </li>
        )}

        {aiError && (
          <li>
            <div className="rounded-2xl bg-red-50 p-3 text-sm text-danger">{aiError}</div>
          </li>
        )}

        {/* Empty state when no query + showing all in category */}
        {seedResults.length === 0 && !query && (
          <p className="py-6 text-center text-sm text-muted">
            Chưa có món trong danh mục này. Gõ để tìm kiếm.
          </p>
        )}

        {/* Empty state when query has no results */}
        {seedResults.length === 0 && query && !showAiButton && (
          <p className="py-6 text-center text-sm text-muted">
            Không tìm thấy &ldquo;{query}&rdquo; trong cơ sở dữ liệu.
          </p>
        )}
      </ul>

      <p className="mt-4 text-center text-[11px] text-gray-400">
        200+ món ăn · nhấn 🤖 để tìm bất kỳ món nào trên thế giới
      </p>
    </div>
  );
}

/* ---------------- SHARED ---------------- */
function ResultCard({
  result,
  mealType,
  onRetake,
  onSaved,
}: {
  result: NutritionResult;
  mealType: MealType;
  onRetake: () => void;
  onSaved: () => void;
}) {
  const handleSave = () => {
    const log: MealLog = {
      id: newLogId(),
      loggedAt: new Date().toISOString(),
      mealType,
      foodName: result.food_name,
      quantityG: result.estimated_weight_g,
      calories: result.calories,
      protein_g: result.protein_g,
      carb_g: result.carb_g,
      fat_g: result.fat_g,
      logMethod: "photo",
      aiConfidence: result.confidence,
      notes: result.notes,
    };
    saveLog(log);
    onSaved();
  };

  return (
    <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-sm">🤖 AI nhận diện:</span>
        {result.low_confidence ? (
          <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-bold text-warn">
            Độ tin cậy thấp
          </span>
        ) : (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-primary">
            {Math.round((result.confidence ?? 0) * 100)}%
          </span>
        )}
      </div>
      <h3 className="mt-1 text-lg font-extrabold text-ink">{result.food_name}</h3>
      <p className="text-xs text-muted">Khẩu phần ~{result.estimated_weight_g}g</p>

      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        <Stat label="Calo" value={result.calories} />
        <Stat label="P" value={result.protein_g} />
        <Stat label="C" value={result.carb_g} />
        <Stat label="F" value={result.fat_g} />
      </div>

      {result.low_confidence && (
        <p className="mt-3 rounded-xl bg-yellow-50 p-2.5 text-xs text-warn">
          AI không chắc chắn, hãy kiểm tra lại trước khi lưu.
        </p>
      )}
      <p className="mt-3 text-[11px] text-gray-400">⚠️ {result.disclaimer || DISCLAIMER}</p>

      <div className="mt-4 flex gap-3">
        <button
          onClick={onRetake}
          className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-gray-300 py-3 font-bold text-muted active:scale-95"
        >
          <X size={18} /> Chụp lại
        </button>
        <button
          onClick={handleSave}
          className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-primary py-3 font-bold text-white active:scale-95"
        >
          <Check size={18} /> Lưu món
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-canvas py-2">
      <p className="text-base font-extrabold text-ink">{value}</p>
      <p className="text-[10px] text-muted">{label}</p>
    </div>
  );
}

function LoadingBox() {
  return (
    <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-white p-6 text-primary shadow-sm">
      <Loader2 className="animate-spin" size={20} />
      <span className="font-semibold">🤖 AI đang phân tích…</span>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-danger">{message}</div>
  );
}

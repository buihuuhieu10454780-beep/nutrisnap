"use client";

interface Props {
  consumed: number;
  target: number;
  size?: number;
}

export default function CalorieRing({ consumed, target, size = 160 }: Props) {
  const over = consumed - target;
  const isOverWarning = over > 0 && over <= 300; // vàng nhẹ
  const isOverDanger  = over > 300;              // đỏ

  // Khi vượt, fill tròn 100% và đổi màu; bình thường dùng % thực tế
  const pct = isOverWarning || isOverDanger
    ? 100
    : Math.min(100, Math.round((consumed / target) * 100));
  const remaining = Math.max(0, target - consumed);

  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  // Màu ring & track theo trạng thái
  const ringColor  = isOverDanger  ? "#F87171"
                   : isOverWarning ? "#FCD34D"
                   : "white";
  const trackColor = isOverDanger  ? "rgba(248,113,113,0.3)"
                   : isOverWarning ? "rgba(252,211,77,0.3)"
                   : "rgba(255,255,255,0.3)";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.4s ease" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-3xl font-extrabold leading-none">
          {consumed.toLocaleString("vi-VN")}
        </span>
        <span className="text-xs opacity-90">/ {target.toLocaleString("vi-VN")} kcal</span>

        {isOverDanger ? (
          <span className="mt-1 text-[11px] font-bold text-red-300">
            +{over.toLocaleString("vi-VN")} kcal ❗
          </span>
        ) : isOverWarning ? (
          <span className="mt-1 text-[11px] font-bold text-yellow-200">
            +{over.toLocaleString("vi-VN")} kcal ⚡
          </span>
        ) : (
          <span className="mt-1 text-[11px] font-semibold opacity-90">
            Còn {remaining.toLocaleString("vi-VN")} kcal
          </span>
        )}
      </div>
    </div>
  );
}

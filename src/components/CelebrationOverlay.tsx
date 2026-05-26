"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

interface Props {
  show: boolean;
  onClose: () => void;
  name?: string;
  streakCount?: number;
}

export default function CelebrationOverlay({
  show,
  onClose,
  name = "bạn",
  streakCount = 0,
}: Props) {
  useEffect(() => {
    if (!show) return;
    const burst = () => {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.4 },
        colors: ["#2ECC71", "#F39C12", "#3498DB", "#F1C40F"],
      });
    };
    burst();
    const t = setTimeout(burst, 400);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl"
            initial={{ scale: 0.7, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 text-6xl">🏆</div>
            <h2 className="mb-2 text-xl font-extrabold text-ink">
              Tuyệt vời!
            </h2>
            <p className="mb-4 text-ink/80">
              {name} đã hoàn thành mục tiêu hôm nay! 💪
            </p>
            {streakCount > 0 && (
              <div className="mb-5 inline-flex items-center gap-1 rounded-full bg-orange-50 px-4 py-1.5 text-sm font-bold text-accent">
                🔥 Streak: {streakCount} ngày
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => console.log("TODO: share streak")}
                className="flex-1 rounded-xl border border-primary py-3 font-bold text-primary active:scale-95"
              >
                Chia sẻ 📤
              </button>
              <button
                onClick={onClose}
                className="flex-1 rounded-xl bg-primary py-3 font-bold text-white active:scale-95"
              >
                Đóng
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Trophy, RotateCcw, Compass, Flame, CheckCircle, XCircle } from "lucide-react";
import { GameStats } from "@/types/gk";
import { sound } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface GameOverModalProps {
  stats: GameStats;
  onPlayAgain: () => void;
  onSwitchToExplore: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onPlayAgain,
  onSwitchToExplore,
}) => {
  useEffect(() => {
    sound.playGameOver();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    const timeout = setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
      });
    }, 400);

    return () => clearTimeout(timeout);
  }, []);

  const totalAnswered = stats.correctAnswers + stats.wrongAnswers;
  const accuracy = totalAnswered > 0 ? Math.round((stats.correctAnswers / totalAnswered) * 100) : 0;

  let titleBadge = "राजस्थान का जिज्ञासु (Curious Explorer)";
  if (stats.score >= 120) {
    titleBadge = "👑 राजपूताना सम्राट (Rajasthan GK Emperor)";
  } else if (stats.score >= 80) {
    titleBadge = "⚔️ राजस्थान दुर्ग विजेता (Fort Conqueror)";
  } else if (stats.score >= 40) {
    titleBadge = "🧭 मरुधरा यात्री (Marudhara Traveler)";
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[2000] flex items-center justify-center p-4">
      <Card className="relative w-full max-w-md bg-slate-900 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-100 text-center animate-in fade-in zoom-in-95 duration-200">
        {/* Trophy icon */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30">
          <Trophy className="w-9 h-9" />
        </div>

        <Badge variant="default" className="text-xs uppercase tracking-wider mb-2">
          समय समाप्त (Time&apos;s Up)
        </Badge>

        <h2 className="text-2xl font-black text-white tracking-wide">स्पीड क्विज़ पूरा हुआ!</h2>
        <div className="mt-1 text-sm font-semibold text-amber-400">{titleBadge}</div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 my-6">
          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-xs text-slate-400 font-medium">कुल अंक (Score)</div>
            <div className="text-2xl font-black text-amber-400 mt-0.5">{stats.score}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-xs text-slate-400 font-medium">सटीकता (Accuracy)</div>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">{accuracy}%</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <div className="text-left">
              <div className="text-[11px] text-slate-400">सही उत्तर</div>
              <div className="text-base font-bold text-slate-100">{stats.correctAnswers}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center gap-2">
            <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <div className="text-left">
              <div className="text-[11px] text-slate-400">गलत उत्तर</div>
              <div className="text-base font-bold text-slate-100">{stats.wrongAnswers}</div>
            </div>
          </div>
        </div>

        {/* Best Streak */}
        {stats.maxStreak > 1 && (
          <div className="mb-6 py-2 px-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs font-semibold flex items-center justify-center gap-1.5">
            <Flame className="w-4 h-4 fill-orange-400" />
            <span>अधिकतम स्ट्रीक: {stats.maxStreak} लगातार सही उत्तर!</span>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={onPlayAgain}
            className="w-full h-12 text-sm font-black gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>पुनः खेलें (Play Again)</span>
          </Button>

          <Button
            variant="outline"
            onClick={onSwitchToExplore}
            className="w-full h-11 text-sm font-semibold gap-2"
          >
            <Compass className="w-4 h-4 text-amber-400" />
            <span>मानचित्र अध्ययन मोड (Explore Districts)</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};

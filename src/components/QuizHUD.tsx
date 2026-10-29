"use client";

import React, { useState } from "react";
import { QuizQuestion } from "@/types/gk";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Timer,
  Flame,
  Lightbulb,
  SkipForward,
  Award,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
} from "lucide-react";

interface QuizHUDProps {
  currentQuestion: QuizQuestion | null;
  timeLeft: number;
  score: number;
  streak: number;
  questionNumber: number;
  totalQuestions: number;
  showHoverHints: boolean;
  onToggleHoverHints: () => void;
  onSkipQuestion: () => void;
  onOpenCategoryPicker: () => void;
  currentCategoryTitle: string;
  lastFeedback: { type: "correct" | "wrong"; points: number } | null;
}

export const QuizHUD: React.FC<QuizHUDProps> = ({
  currentQuestion,
  timeLeft,
  score,
  streak,
  questionNumber,
  totalQuestions,
  showHoverHints,
  onToggleHoverHints,
  onSkipQuestion,
  onOpenCategoryPicker,
  currentCategoryTitle,
  lastFeedback,
}) => {
  const [hintOpen, setHintOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  if (!currentQuestion) return null;

  const isUrgent = timeLeft <= 15;
  const progressPercent = (timeLeft / 60) * 100;

  return (
    <div className="absolute top-2 sm:top-4 left-1/2 -translate-x-1/2 w-[96%] max-w-2xl z-[1000] pointer-events-none transition-all duration-300">
      <Card className="pointer-events-auto p-2.5 sm:p-4 border-amber-500/30 bg-slate-900/95 shadow-2xl backdrop-blur-xl">
        {/* Status Bar */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Timer & Category Button */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Badge
              variant={isUrgent ? "destructive" : "default"}
              className={`flex items-center gap-1 px-2.5 py-1 font-mono font-bold text-xs sm:text-sm ${
                isUrgent ? "animate-pulse" : ""
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </Badge>

            {/* Category Switcher Pill using shadcn Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenCategoryPicker}
              className="h-8 gap-1.5 px-2.5 bg-slate-800/90 hover:bg-slate-700 text-amber-300 border-slate-700 text-[11px] sm:text-xs font-semibold max-w-[130px] sm:max-w-[200px]"
            >
              <LayoutGrid className="w-3 h-3 flex-shrink-0 text-amber-400" />
              <span className="truncate">{currentCategoryTitle}</span>
            </Button>

            {/* Streak */}
            {streak > 1 && (
              <Badge
                variant="default"
                className="hidden xs:flex items-center gap-1 bg-orange-500/20 text-orange-400 border-orange-500/50 animate-bounce"
              >
                <Flame className="w-3 h-3 fill-orange-400" />
                <span>{streak}x</span>
              </Badge>
            )}
          </div>

          {/* Right Controls: Score & Minimize Toggle */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Score Badge */}
            <div className="relative">
              <Badge
                variant="default"
                className="flex items-center gap-1 px-2.5 py-1 text-xs sm:text-sm bg-amber-500/10 border-amber-500/40 text-amber-300 font-bold"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>{score}</span>
              </Badge>

              {lastFeedback && (
                <span
                  key={Date.now()}
                  className={`absolute -bottom-6 right-0 font-extrabold text-xs px-1.5 py-0.5 rounded shadow-lg animate-fade-up ${
                    lastFeedback.type === "correct"
                      ? "text-emerald-400 bg-emerald-950/90 border border-emerald-500/40"
                      : "text-rose-400 bg-rose-950/90 border border-rose-500/40"
                  }`}
                >
                  {lastFeedback.points > 0 ? `+${lastFeedback.points}` : `${lastFeedback.points}`}
                </span>
              )}
            </div>

            {/* Tooltip on Hover Toggle */}
            <Button
              variant={showHoverHints ? "amberOutline" : "outline"}
              size="icon"
              onClick={onToggleHoverHints}
              title={showHoverHints ? "Hide hints on map (Hard Mode)" : "Show hints on map (Easy Mode)"}
              className="h-8 w-8"
            >
              {showHoverHints ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </Button>

            {/* Minimize / Expand Button to keep map completely free! */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsMinimized(!isMinimized)}
              title={isMinimized ? "Expand Question Card" : "Minimize HUD to free map"}
              className="h-8 w-8"
            >
              {isMinimized ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </Button>
          </div>
        </div>

        {/* Question Prompt (Hidden when Minimized) */}
        {!isMinimized && (
          <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-2 animate-in fade-in duration-200">
            {/* Countdown progress bar */}
            <Progress value={progressPercent} className="h-1 bg-slate-800" />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <Badge variant="secondary" className="text-[10px] text-amber-400 bg-slate-800/80">
                {currentQuestion.category_label || currentCategoryTitle}
              </Badge>
              <span>
                Q {questionNumber}/{totalQuestions}
              </span>
            </div>

            <h2 className="text-sm sm:text-base font-semibold text-white leading-snug tracking-wide">
              {currentQuestion.question}
            </h2>

            {/* Hint Drawer */}
            {hintOpen && (
              <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-600/30 text-amber-200 text-xs flex items-start gap-1.5 animate-in fade-in">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-300 font-medium">इशारा (Hint): </strong>
                  {currentQuestion.hint}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-0.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHintOpen(!hintOpen)}
                className="h-7 px-2 text-[11px] sm:text-xs text-amber-400 hover:text-amber-300"
              >
                <Lightbulb className="w-3 h-3 mr-1" />
                <span>{hintOpen ? "इशारा छुपाएँ" : "इशारा देखें"}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={onSkipQuestion}
                className="h-7 px-2 text-[11px] sm:text-xs text-slate-400 hover:text-slate-200"
              >
                <span>छोड़ें (Skip)</span>
                <SkipForward className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

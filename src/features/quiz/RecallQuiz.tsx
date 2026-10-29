'use client';

import React, { useEffect } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { DISTRICTS_BY_SLUG } from '@/data/districts41';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, X, Trophy, MapPin } from 'lucide-react';

export default function RecallQuiz() {
  const activeMode = useMapStore((s) => s.activeMode);
  const locationQuiz = useMapStore((s) => s.locationQuiz);
  const nextLocationQuizQuestion = useMapStore((s) => s.nextLocationQuizQuestion);
  const endLocationQuiz = useMapStore((s) => s.endLocationQuiz);
  const startLocationQuiz = useMapStore((s) => s.startLocationQuiz);
  const setSelectedDistrict = useMapStore((s) => s.setSelectedDistrict);
  const setViewport = useMapStore((s) => s.setViewport);

  const {
    status,
    targetDistrict,
    questionIndex,
    totalQuestions,
    score,
    missedDistrictSlugs,
    feedback
  } = locationQuiz;

  // Auto advance on correct answer after 1.2s
  useEffect(() => {
    if (feedback?.isCorrect) {
      const timer = setTimeout(() => {
        nextLocationQuizQuestion();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [feedback, nextLocationQuizQuestion]);

  if (activeMode !== 'quiz' || status === 'idle') return null;

  // Completed State Modal
  if (status === 'completed') {
    const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const missedDistricts = missedDistrictSlugs
      .map((slug) => DISTRICTS_BY_SLUG[slug])
      .filter(Boolean);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
        <div className="relative w-full max-w-lg bg-[#101A29] border border-[#34445A] rounded-3xl p-6 shadow-2xl text-[#F8FAFC] space-y-5">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 flex items-center justify-center mx-auto text-[#F59E0B]">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              अभ्यास पूर्ण! (Practice Complete)
            </h2>
            <p className="text-xs text-[#A9B8CB]">
              राजस्थान 41 जिला स्थिति परीक्षण
            </p>
          </div>

          {/* Score Card */}
          <div className="grid grid-cols-2 gap-3 bg-[#172235]/70 p-4 rounded-2xl border border-[#34445A]">
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-[#A9B8CB] block">अंक (Score)</span>
              <span className="text-2xl font-black text-[#F59E0B]">
                {score} / {totalQuestions}
              </span>
            </div>
            <div className="text-center border-l border-[#34445A]">
              <span className="text-[10px] uppercase font-bold text-[#A9B8CB] block">सटीकता (Accuracy)</span>
              <span className={`text-2xl font-black ${accuracy >= 80 ? 'text-[#22C55E]' : accuracy >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                {accuracy}%
              </span>
            </div>
          </div>

          {/* Missed Districts List */}
          {missedDistricts.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#A9B8CB]">
                <span>पुनरावलोकन आवश्यक जिले ({missedDistricts.length}):</span>
                <span className="text-[10px] text-slate-500">क्लिक करके स्थिति देखें</span>
              </div>
              <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1.5 p-2 bg-[#080D16] rounded-xl border border-[#34445A]">
                {missedDistricts.map((d) => (
                  <button
                    key={d.slug}
                    onClick={() => {
                      endLocationQuiz();
                      setSelectedDistrict(d);
                      setViewport({ center: d.center, zoom: 8.5 });
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#172235] hover:bg-[#1E2E44] border border-[#34445A] text-xs text-slate-200 transition-colors"
                  >
                    <MapPin className="w-3 h-3 text-[#F59E0B]" />
                    <span>{d.nameHindi}</span>
                    <span className="text-[10px] text-slate-400">({d.name})</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-[#22C55E]/15 border border-[#22C55E]/30 rounded-xl text-center text-xs font-bold text-[#22C55E]">
              🌟 शानदार प्रदर्शन! आपने सभी 41 जिलों की स्थिति सटीक पहचानी है!
            </div>
          )}

          {/* Action CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            {missedDistricts.length > 0 && (
              <button
                onClick={() => startLocationQuiz({ onlyMissed: true })}
                className="flex-1 py-3 px-4 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>छूटे हुए जिलों का पुनः अभ्यास</span>
              </button>
            )}

            <button
              onClick={() => startLocationQuiz()}
              className="flex-1 py-3 px-4 rounded-xl bg-[#172235] hover:bg-[#1E2E44] text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-[#34445A] transition-colors"
            >
              <span>सभी 41 जिले फिर से खेलें</span>
            </button>

            <button
              onClick={endLocationQuiz}
              className="py-3 px-4 rounded-xl bg-[#080D16] hover:bg-[#101A29] text-[#A9B8CB] hover:text-white font-medium text-xs border border-[#34445A] transition-colors"
            >
              समाप्त (Exit)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz Floating Banner
  return (
    <div className="fixed top-16 sm:top-20 inset-x-0 z-40 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-top-3 duration-200">
      <div className="pointer-events-auto w-full max-w-xl bg-[#101A29]/95 backdrop-blur-xl border border-[#34445A] rounded-2xl shadow-2xl p-4 text-[#F8FAFC] space-y-3">
        {/* Progress and Score Bar */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30 font-bold text-[11px]">
              प्रश्न {questionIndex} / {totalQuestions}
            </span>
            <span className="text-[#A9B8CB] text-[11px]">
              अंक: <strong className="text-white font-mono">{score}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={nextLocationQuizQuestion}
              className="px-2 py-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#172235] text-[11px] flex items-center gap-1 transition-colors"
            >
              <span>छोड़ें (Skip)</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              onClick={endLocationQuiz}
              title="क्विज बंद करें"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#172235] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target Prompt */}
        {targetDistrict && (
          <div className="flex items-center justify-between bg-[#172235]/60 p-3 rounded-xl border border-[#34445A]">
            <div>
              <div className="text-[11px] text-[#A9B8CB] font-medium">
                मानचित्र पर क्लिक करें (Click on map):
              </div>
              <div className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-baseline gap-2 mt-0.5">
                <span className="text-[#F59E0B]">{targetDistrict.nameHindi}</span>
                <span className="text-sm text-slate-300 font-normal">({targetDistrict.name})</span>
              </div>
            </div>

            <span className="text-[11px] font-medium text-[#A9B8CB] px-2.5 py-1 rounded-lg bg-[#101A29] border border-[#34445A]">
              {targetDistrict.division} संभाग
            </span>
          </div>
        )}

        {/* Immediate Interactive Feedback */}
        {feedback && (
          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between text-xs animate-in fade-in zoom-in-95 duration-150 ${
              feedback.isCorrect
                ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                : 'bg-[#EF4444]/15 border-[#EF4444]/40 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />
              )}
              <span>
                {feedback.isCorrect
                  ? `शाबाश! सही उत्तर: ${feedback.targetNameHindi} (${feedback.targetName})`
                  : `गलत! आपने "${feedback.clickedNameHindi}" चुना। फिर से खोजें!`
                }
              </span>
            </div>

            {feedback.isCorrect && (
              <button
                onClick={nextLocationQuizQuestion}
                className="px-2.5 py-1 rounded-lg bg-[#22C55E] text-slate-950 font-bold text-[11px] flex items-center gap-1 shadow-sm"
              >
                <span>अगला</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

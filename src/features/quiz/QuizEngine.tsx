'use client';

import React, { useEffect, useState } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { QuizDifficulty } from '@/types/gis';
import { 
  Trophy, 
  RotateCcw, 
  X, 
  Flame, 
  Clock, 
  Play, 
  MapPin, 
  Shield, 
  Mountain, 
  Droplet,
  Compass,
  ArrowRight
} from 'lucide-react';
import { playVictorySound } from '@/lib/audio';

const QUIZ_TOPICS = [
  {
    id: 'districts',
    title: '41 Districts (जिले)',
    titleHindi: 'राजस्थान के 41 प्रशासनिक जिले',
    desc: 'Pinpoint every district on the official 41-district boundary map',
    url: '/data/rajasthan/districts.geojson',
    icon: MapPin,
    color: 'amber'
  },
  {
    id: 'divisions',
    title: 'Divisions (संभाग)',
    titleHindi: 'प्रशासनिक संभाग (Divisions)',
    desc: 'Identify the 9 administrative division clusters',
    url: '/data/rajasthan/divisions.geojson',
    icon: Compass,
    color: 'sky'
  },
  {
    id: 'forts',
    title: 'Historic Forts (दुर्ग व किले)',
    titleHindi: 'चित्तौड़गढ़, कुम्भलगढ़, आमेर, मेहरानगढ़...',
    desc: 'UNESCO World Heritage hill forts and Rajput strongholds',
    url: '/data/rajasthan/forts.geojson',
    icon: Shield,
    color: 'rose'
  },
  {
    id: 'peaks',
    title: 'Aravali Peaks (पर्वत शिखर)',
    titleHindi: 'गुरु शिखर, सेर, दिलवाड़ा, जरगा...',
    desc: 'Locate highest peaks of the ancient Aravali Range',
    url: '/data/rajasthan/peaks.geojson',
    icon: Mountain,
    color: 'orange'
  },
  {
    id: 'dams',
    title: 'Major Dams (प्रमुख बाँध)',
    titleHindi: 'राणाप्रताप सागर, बीसलपुर, माही बजाज...',
    desc: 'Test your knowledge on major dams, rivers & hydel projects',
    url: '/data/rajasthan/dams.geojson',
    icon: Droplet,
    color: 'cyan'
  },
  {
    id: 'saints',
    title: 'Saints & Shrines (संत एवं सम्प्रदाय)',
    titleHindi: 'प्रमुख संत, प्रधान पीठ व जन्मस्थली',
    desc: 'Pinpoint every sacred shrine, samadhi, seat & birthplace across Rajasthan',
    url: '/data/rajasthan/history/saints.geojson',
    icon: Flame,
    color: 'amber'
  }
];

export default function QuizEngine() {
  const mapMode = useMapStore((s) => s.mapMode);
  const setMapMode = useMapStore((s) => s.setMapMode);
  const quiz = useMapStore((s) => s.quiz);
  const endQuiz = useMapStore((s) => s.endQuiz);
  const startQuiz = useMapStore((s) => s.startQuiz);

  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState('districts');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty>('medium');
  const [isLoading, setIsLoading] = useState(false);

  // Timer effect
  useEffect(() => {
    if (!quiz.isActive || quiz.completed) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [quiz.isActive, quiz.completed]);

  // Reset timer on quiz restart
  useEffect(() => {
    if (quiz.isActive && quiz.currentQuestionIndex === 0) {
      setTimerSeconds(0);
    }
  }, [quiz.isActive, quiz.currentQuestionIndex]);

  // Victory sound on completion
  useEffect(() => {
    if (quiz.completed) {
      try {
        playVictorySound();
      } catch {
        // audio optional
      }
    }
  }, [quiz.completed]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const handleLaunchQuiz = async (topicId?: string, diff?: QuizDifficulty) => {
    const targetTopicId = topicId || selectedTopic;
    const targetDiff = diff || selectedDifficulty;
    const topicMeta = QUIZ_TOPICS.find((t) => t.id === targetTopicId) || QUIZ_TOPICS[0];

    setIsLoading(true);
    try {
      const res = await fetch(topicMeta.url);
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        startQuiz(targetTopicId, targetDiff, data.features);
      }
    } catch (err) {
      console.error('[QuizEngine] Error launching quiz:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = async () => {
    await handleLaunchQuiz(quiz.topic, quiz.difficulty);
  };

  // If map mode is not QUIZ, render nothing
  if (mapMode !== 'QUIZ') return null;

  // Case 1: Quiz Mode is open, but quiz has not started yet -> Show Setup Modal
  if (!quiz.isActive && !quiz.completed) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <div className="w-full max-w-xl bg-slate-900/95 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-slate-100 animate-in fade-in zoom-in duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-amber-400">
                Seterra-Style GIS Challenge
              </div>
              <h2 className="text-xl font-black text-white mt-0.5">
                Rajasthan Geography Challenge (मानचित्र क्विज)
              </h2>
            </div>
            <button
              onClick={() => {
                setMapMode('EXPLORE');
                endQuiz();
              }}
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 my-5">
            {/* Topic Picker */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                1. Select Topic (विषय चुनें)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUIZ_TOPICS.map((topic) => {
                  const Icon = topic.icon;
                  const isSelected = selectedTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedTopic(topic.id)}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 text-white shadow-md shadow-amber-500/10'
                          : 'bg-slate-800/50 border-slate-700/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className={`p-2 rounded-xl ${isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-700/60 text-slate-300'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold leading-tight truncate">{topic.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">{topic.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                2. Difficulty Level (कठिनाई स्तर)
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'easy', label: 'Easy (सरल)', desc: 'Labels visible on map' },
                  { id: 'medium', label: 'Medium (मध्यम)', desc: 'Blind map + hover tips' },
                  { id: 'hard', label: 'Hard (कठिन)', desc: 'Strict competitive mode' }
                ].map((diff) => (
                  <button
                    key={diff.id}
                    onClick={() => setSelectedDifficulty(diff.id as QuizDifficulty)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      selectedDifficulty === diff.id
                        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-md'
                        : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-bold text-xs">{diff.label}</div>
                    <div className="text-[9px] opacity-80 mt-0.5 leading-none">{diff.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => handleLaunchQuiz()}
              disabled={isLoading}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Start Geography Challenge (क्विज शुरू करें)
                </>
              )}
            </button>
            <button
              onClick={() => {
                setMapMode('EXPLORE');
                endQuiz();
              }}
              className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
            >
              Explore Mode
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = quiz.questions[quiz.currentQuestionIndex];
  const totalQuestions = quiz.questions.length;
  const progressPercent = totalQuestions > 0 ? ((quiz.currentQuestionIndex) / totalQuestions) * 100 : 0;

  return (
    <>
      {/* Top Seterra-Style Floating Question Bar (Section 37) */}
      {!quiz.completed && currentQ && (
        <div className="absolute top-16 sm:top-4 left-1/2 -translate-x-1/2 z-30 w-full max-w-xl px-3 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-3xl p-3.5 shadow-2xl flex items-center justify-between gap-3 text-slate-100">
            {/* Target Question */}
            <div className="flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Click on the map / मानचित्र पर क्लिक करें:
              </div>
              <div className="text-lg sm:text-xl font-black text-white tracking-tight flex items-baseline gap-2">
                <span>{currentQ.nameHindi}</span>
                <span className="text-xs font-semibold text-slate-400">({currentQ.name})</span>
              </div>
            </div>

            {/* Score & Streak Counters */}
            <div className="flex items-center gap-3 bg-slate-950/70 px-3.5 py-1.5 rounded-2xl border border-slate-800 text-xs">
              <div className="text-center">
                <div className="text-[9px] uppercase font-bold text-slate-400">Score</div>
                <div className="font-extrabold text-amber-400">{quiz.score}</div>
              </div>

              <div className="w-px h-6 bg-slate-800" />

              <div className="text-center flex flex-col items-center">
                <div className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-0.5">
                  <Flame className="w-2.5 h-2.5 text-orange-500" />
                  Streak
                </div>
                <div className="font-extrabold text-orange-400">{quiz.streak}</div>
              </div>

              <div className="w-px h-6 bg-slate-800" />

              <div className="text-center flex flex-col items-center">
                <div className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5 text-sky-400" />
                  Time
                </div>
                <div className="font-bold text-sky-300">{formatTime(timerSeconds)}</div>
              </div>
            </div>

            {/* Exit Quiz Button */}
            <button
              onClick={() => {
                setMapMode('EXPLORE');
                endQuiz();
              }}
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Exit Quiz"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800/80 h-1.5 rounded-full mt-2 overflow-hidden border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 px-1 mt-0.5">
            <span>Question {quiz.currentQuestionIndex + 1} of {totalQuestions}</span>
            <span>{Math.round(progressPercent)}% Completed</span>
          </div>
        </div>
      )}

      {/* Completion Scorecard Modal */}
      {quiz.completed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl text-center text-slate-100 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-amber-500/20 text-amber-400 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
              <Trophy className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black text-white">Quiz Completed!</h2>
            <p className="text-xs text-slate-400 mt-1">
              Outstanding work mastering Rajasthan Geography.
            </p>

            <div className="grid grid-cols-3 gap-2 my-6">
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Final Score</div>
                <div className="text-xl font-black text-amber-400 mt-0.5">{quiz.score}</div>
              </div>
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Highest Streak</div>
                <div className="text-xl font-black text-orange-400 mt-0.5">{quiz.highestStreak}</div>
              </div>
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Time Elapsed</div>
                <div className="text-xl font-black text-sky-400 mt-0.5">{formatTime(timerSeconds)}</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleRestart}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>

              <button
                onClick={() => {
                  setMapMode('EXPLORE');
                  endQuiz();
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors border border-slate-700"
              >
                Explore Map
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { 
  ALL_SAINTS_QUESTIONS, 
  SAINTS_QUIZ_CATEGORIES, 
  SaintQuizQuestion, 
  getRandomQuestions 
} from '@/data/saintsQuizData';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  Compass, 
  Award, 
  Flame, 
  BookOpen, 
  Shuffle, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  MapPin, 
  Sparkles,
  Layers,
  HelpCircle,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { playCorrectSound, playWrongSound, playVictorySound } from '@/lib/audio';

type ActiveTab = 'mcq' | 'shrines' | 'map_challenge';

interface ShrineFeature {
  id: string;
  properties: {
    id: string;
    name: string;
    nameHindi: string;
    saint: string;
    sect: string;
    type: string;
    district: string;
    location: string;
    examFacts: string[];
  };
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export default function SaintsQuizModal() {
  const saintsQuizOpen = useMapStore((s) => s.saintsQuizOpen);
  const setSaintsQuizOpen = useMapStore((s) => s.setSaintsQuizOpen);
  const setViewport = useMapStore((s) => s.setViewport);
  const setSelectedFeature = useMapStore((s) => s.setSelectedFeature);

  // Modal Layout state
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('mcq');

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // MCQ Quiz state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [highestStreak, setHighestStreak] = useState(0);
  const [showMatrix, setShowMatrix] = useState(false);
  const [shuffledPool, setShuffledPool] = useState<SaintQuizQuestion[]>([]);

  // Shrines Directory state
  const [shrines, setShrines] = useState<ShrineFeature[]>([]);
  const [shrineSearch, setShrineSearch] = useState('');

  // Load GeoJSON shrines once on mount
  useEffect(() => {
    fetch('/data/rajasthan/history/saints.geojson')
      .then((res) => res.json())
      .then((data) => {
        if (data.features) {
          setShrines(data.features as ShrineFeature[]);
        }
      })
      .catch((err) => console.error('Error fetching shrines:', err));
  }, []);

  // Filter questions based on category and search
  const filteredQuestions = useMemo(() => {
    let pool = ALL_SAINTS_QUESTIONS;
    if (selectedCategory !== 'ALL') {
      pool = pool.filter((q) => q.category === selectedCategory);
    }
    if (searchQuery.trim().length > 0) {
      const qLower = searchQuery.toLowerCase();
      pool = pool.filter(
        (q) =>
          q.question.toLowerCase().includes(qLower) ||
          q.saint.toLowerCase().includes(qLower) ||
          q.sect.toLowerCase().includes(qLower) ||
          q.location.toLowerCase().includes(qLower) ||
          q.target_district.toLowerCase().includes(qLower)
      );
    }
    return pool;
  }, [selectedCategory, searchQuery]);

  // Active question set (shuffled or ordered)
  const activeQuestions = shuffledPool.length > 0 ? shuffledPool : filteredQuestions;
  const currentQ: SaintQuizQuestion | undefined = activeQuestions[currentIndex] || activeQuestions[0];

  // Reset or handle question change
  const handleSelectOption = (optIndex: number) => {
    if (!currentQ) return;
    if (userAnswers[currentQ.id] !== undefined) return; // already answered

    const isCorrect = optIndex === currentQ.answer;
    setUserAnswers((prev) => ({ ...prev, [currentQ.id]: optIndex }));

    if (isCorrect) {
      setScore((s) => s + 1);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > highestStreak) setHighestStreak(newStreak);
      playCorrectSound();
    } else {
      setStreak(0);
      playWrongSound();
    }
  };

  const handleNext = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleShuffle = () => {
    const shuffled = [...filteredQuestions].sort(() => 0.5 - Math.random());
    setShuffledPool(shuffled);
    setCurrentIndex(0);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setScore(0);
    setStreak(0);
    setCurrentIndex(0);
    setShuffledPool([]);
  };

  // Fly to location on map
  const handleFlyToMap = (coords: [number, number], nameHindi: string, properties?: Record<string, unknown>) => {
    setViewport({
      center: coords,
      zoom: 11.5,
      pitch: 35
    });

    if (properties) {
      const featId = String(properties.id || nameHindi);
      setSelectedFeature({
        type: 'Feature',
        id: featId,
        properties: {
          id: featId,
          name: String(properties.name || nameHindi),
          nameHindi: nameHindi,
          type: 'saint_shrine',
          center: coords,
          ...properties
        },
        geometry: {
          type: 'Point',
          coordinates: coords
        }
      });
    }

    // Optional minimize so user sees the map
    setIsMinimized(true);
  };

  if (!saintsQuizOpen) return null;

  // Filter shrines for explorer
  const filteredShrines = shrines.filter((s) => {
    if (!shrineSearch.trim()) return true;
    const sTerm = shrineSearch.toLowerCase();
    const p = s.properties;
    return (
      p.nameHindi.toLowerCase().includes(sTerm) ||
      p.saint.toLowerCase().includes(sTerm) ||
      p.sect.toLowerCase().includes(sTerm) ||
      p.district.toLowerCase().includes(sTerm) ||
      p.location.toLowerCase().includes(sTerm)
    );
  });

  return (
    <div
      className={`fixed z-40 transition-all duration-300 ease-out ${
        isMinimized
          ? 'bottom-6 right-6 w-96 max-w-[90vw] shadow-2xl rounded-2xl overflow-hidden border border-amber-500/40 bg-slate-950/95 backdrop-blur-xl'
          : 'inset-2 sm:inset-4 md:inset-8 lg:inset-10 rounded-3xl shadow-2xl overflow-hidden border border-amber-500/30 bg-slate-950/95 backdrop-blur-2xl flex flex-col'
      }`}
    >
      {/* Modal Top Header */}
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-amber-500/20 bg-gradient-to-r from-amber-950/30 via-slate-900/60 to-amber-950/20 text-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-amber-500/20">
            🚩
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                संत एवं सम्प्रदाय महाक्विज
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold hidden sm:inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  385 प्रश्न व तीर्थ स्थल
                </span>
              </h1>
            </div>
            <p className="text-xs text-amber-200/70 hidden sm:block">
              सम्पूर्ण राजस्थान एवं भारत के भक्ति आंदोलन का पूर्ण प्रमाणिक परीक्षा संग्रह
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          {/* Score Pills (When in MCQ mode) */}
          {activeTab === 'mcq' && (
            <div className="flex items-center gap-2 mr-2">
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-300">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>अंक: {score}</span>
              </div>
              {streak > 1 && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-950/80 border border-orange-500/40 text-xs font-bold text-orange-400 animate-pulse">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{streak} Streak!</span>
                </div>
              )}
            </div>
          )}

          {/* Minimize / Maximize */}
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? 'Expand Quiz' : 'Minimize to View Map'}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all border border-slate-800"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>

          {/* Close Modal */}
          <button
            onClick={() => setSaintsQuizOpen(false)}
            title="Close Quiz"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-all border border-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Minimized View Banner */}
      {isMinimized ? (
        <div className="p-4 flex items-center justify-between text-xs text-slate-300 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>क्विज चालू है ({currentIndex + 1}/{activeQuestions.length})</span>
          </div>
          <button
            onClick={() => setIsMinimized(false)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all"
          >
            वापस खोलें
          </button>
        </div>
      ) : (
        /* Full Content Body */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Navigation Bar (Tabs & Chapter Selector) */}
          <div className="px-4 py-3 sm:px-6 border-b border-slate-800/80 bg-slate-900/70 flex flex-wrap items-center justify-between gap-3">
            {/* Mode Tabs */}
            <div className="flex items-center bg-slate-950/80 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setActiveTab('mcq')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'mcq'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>परीक्षा क्विज ({activeQuestions.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('shrines')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'shrines'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>तीर्थ व पीठ दर्शन ({shrines.length})</span>
              </button>
            </div>

            {/* Filter by Chapter / Topic */}
            {activeTab === 'mcq' && (
              <div className="flex items-center gap-2 flex-1 max-w-lg">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentIndex(0);
                    setShuffledPool([]);
                  }}
                  className="w-full bg-slate-950/90 text-amber-300 text-xs border border-amber-500/30 rounded-xl px-3 py-2 outline-none focus:border-amber-400 cursor-pointer font-medium"
                >
                  <option value="ALL">सभी अध्याय (385 प्रश्न सम्पूर्ण)</option>
                  {SAINTS_QUIZ_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.count} प्रश्न)
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleShuffle}
                  title="प्रश्न यादृच्छिक करें (Shuffle)"
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors border border-slate-700/60 shrink-0"
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                <button
                  onClick={handleResetQuiz}
                  title="क्विज पुनः आरंभ करें (Reset)"
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-rose-400 transition-colors border border-slate-700/60 shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: MCQ PRACTICE MODE */}
          {activeTab === 'mcq' && currentQ && (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Question & Answer Primary Card */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      प्रश्न {currentIndex + 1} / {activeQuestions.length}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {currentQ.saint}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800/60 text-slate-400 hidden sm:inline-block">
                      {currentQ.sect}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleFlyToMap(currentQ.coordinates, currentQ.location, {
                          saint: currentQ.saint,
                          sect: currentQ.sect,
                          district: currentQ.target_district,
                          examFacts: [currentQ.explanation]
                        })
                      }
                      className="px-3 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-amber-300 hover:text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition-all border border-amber-500/20 hover:border-amber-400/50"
                    >
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>मानचित्र पर देखें ({currentQ.target_district})</span>
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-inner">
                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-white leading-relaxed tracking-wide">
                    {currentQ.question}
                  </h2>
                </div>

                {/* 4 Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {currentQ.options.map((optText, idx) => {
                    const isAnswered = userAnswers[currentQ.id] !== undefined;
                    const isSelected = userAnswers[currentQ.id] === idx;
                    const isCorrect = currentQ.answer === idx;

                    let btnStyle = 'bg-slate-900/80 hover:bg-slate-800/90 border-slate-800 text-slate-200 hover:border-amber-500/40';

                    if (isAnswered) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-semibold shadow-lg shadow-emerald-500/10';
                      } else if (isSelected) {
                        btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200 font-semibold shadow-lg shadow-rose-500/10';
                      } else {
                        btnStyle = 'bg-slate-900/40 border-slate-800/40 text-slate-500 opacity-60';
                      }
                    }

                    const optLabel = ['(A)', '(B)', '(C)', '(D)'][idx];

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        disabled={isAnswered}
                        className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all duration-200 ${btnStyle} group`}
                      >
                        <span className="font-bold text-xs px-2 py-1 rounded-lg bg-slate-950/80 text-amber-400 border border-slate-700/60 shrink-0">
                          {optLabel}
                        </span>
                        <span className="text-xs sm:text-sm font-medium leading-relaxed flex-1 mt-0.5">
                          {optText}
                        </span>
                        {isAnswered && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Card (Reveals after answer) */}
                {userAnswers[currentQ.id] !== undefined && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/30 to-slate-900/60 border border-amber-500/30 space-y-2 animate-fadeIn">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>प्रमाणिक व्याख्या व ऐतिहासिक तथ्य:</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                      {currentQ.explanation}
                    </p>
                    {currentQ.hint && (
                      <div className="text-xs text-amber-300/80 italic pt-1 border-t border-amber-500/10 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>परीक्षा टिप: {currentQ.hint}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar Matrix / Question Drawer */}
              <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-950/60 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      प्रश्न सूची तालिका
                    </span>
                    <span className="text-xs text-slate-500">
                      हल: {Object.keys(userAnswers).length} / {activeQuestions.length}
                    </span>
                  </div>

                  {/* Question Grid */}
                  <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-5 gap-1.5 max-h-48 md:max-h-[50vh] overflow-y-auto p-1">
                    {activeQuestions.map((q, idx) => {
                      const ans = userAnswers[q.id];
                      const isCurrent = idx === currentIndex;
                      let badgeColor = 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600';

                      if (ans !== undefined) {
                        badgeColor =
                          ans === q.answer
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-600/70 font-bold'
                            : 'bg-rose-950 text-rose-300 border-rose-600/70 font-bold';
                      }
                      if (isCurrent) {
                        badgeColor = 'bg-amber-500 text-slate-950 font-black border-white ring-2 ring-amber-400/50';
                      }

                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-8 rounded-lg text-xs font-semibold flex items-center justify-center border transition-all ${badgeColor}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Navigation Buttons */}
                <div className="pt-4 border-t border-slate-800 flex items-center gap-2 mt-4">
                  <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-200 text-xs font-bold flex items-center justify-center gap-1 transition-colors border border-slate-700"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>पिछला</span>
                  </button>

                  <button
                    onClick={handleNext}
                    disabled={currentIndex === activeQuestions.length - 1}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-30 disabled:pointer-events-none text-slate-950 text-xs font-black flex items-center justify-center gap-1 transition-all shadow-md shadow-amber-500/20"
                  >
                    <span>अगला</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHIRNES ATLAS DIRECTORY */}
          {activeTab === 'shrines' && (
            <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-hidden">
              {/* Search Bar */}
              <div className="mb-4 flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={shrineSearch}
                    onChange={(e) => setShrineSearch(e.target.value)}
                    placeholder="संत का नाम, संप्रदाय, प्रधान पीठ, मंदिर या जिला खोजें..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder-slate-500 outline-none focus:border-amber-400 transition-colors"
                  />
                </div>
                <div className="text-xs text-slate-400 shrink-0 font-medium hidden sm:block">
                  कुल {filteredShrines.length} ऐतिहासिक पीठें
                </div>
              </div>

              {/* Shrines Grid */}
              <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 p-1">
                {filteredShrines.map((shrine) => {
                  const p = shrine.properties;
                  const coords = shrine.geometry.coordinates;

                  return (
                    <div
                      key={shrine.id}
                      className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-amber-500/40 hover:bg-slate-900 transition-all flex flex-col justify-between group shadow-lg"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {p.sect}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                            {p.district}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                          {p.nameHindi}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          संत: <strong className="text-slate-200">{p.saint}</strong>
                        </p>

                        {/* Exam Facts snippet */}
                        {p.examFacts && p.examFacts.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-800/60 text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                            • {p.examFacts[0]}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono">
                          [{coords[0].toFixed(2)}, {coords[1].toFixed(2)}]
                        </span>

                        <button
                          onClick={() => handleFlyToMap(coords, p.nameHindi, p)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all border border-amber-500/30"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>मानचित्र पर उड़ान भरें</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

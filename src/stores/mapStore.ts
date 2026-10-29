import { create } from 'zustand';
import { GeographicFeature, FocusRegion, MapMode, QuizState, QuizDifficulty } from '@/types/gis';

export interface CameraPreset {
  center: [number, number];
  zoom: number;
  pitch?: number;
  bearing?: number;
}

export const RAJASTHAN_CAMERA_PRESETS: Record<FocusRegion, CameraPreset> = {
  Overview: {
    center: [74.2179, 26.5786],
    zoom: 6.5,
    pitch: 0,
    bearing: 0
  },
  North: {
    center: [74.5, 29.2],
    zoom: 7.6,
    pitch: 0,
    bearing: 0
  },
  West: {
    center: [71.6, 26.8],
    zoom: 7.2,
    pitch: 0,
    bearing: 0
  },
  Central: {
    center: [74.6, 26.4],
    zoom: 7.6,
    pitch: 0,
    bearing: 0
  },
  East: {
    center: [76.9, 26.8],
    zoom: 7.6,
    pitch: 0,
    bearing: 0
  },
  South: {
    center: [74.1, 24.2],
    zoom: 7.6,
    pitch: 0,
    bearing: 0
  }
};

import { DistrictInfo, RAJASTHAN_41_DISTRICTS, DISTRICTS_BY_SLUG } from '@/data/districts41';

export interface LocationQuizState {
  status: 'idle' | 'in_progress' | 'completed';
  targetDistrict: DistrictInfo | null;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  wrongAttempts: number;
  missedDistrictSlugs: string[];
  remainingDistricts: DistrictInfo[];
  feedback: {
    isCorrect: boolean;
    clickedName: string;
    clickedNameHindi: string;
    targetName: string;
    targetNameHindi: string;
  } | null;
}

export interface MapStoreState {
  // Core Region & Modes (Strictly Rajasthan 41-District Model)
  activeRegion: 'rajasthan';
  mapMode: MapMode;
  activeMode: 'explore' | 'quiz';
  focusMode: FocusRegion;

  // Viewport Coordinates
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;

  // Layer & Label Visibility
  labelsVisible: boolean;
  activeLayers: string[];
  selectedDistrictSlug: string | null;
  selectedDistrict: DistrictInfo | null;
  hoveredDistrictSlug: string | null;
  selectedDivision: string | null;

  // Selection & Interactions
  selectedFeature: GeographicFeature | null;
  hoveredFeature: GeographicFeature | null;
  searchQuery: string;

  // UI Panels
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  mobileSheetOpen: boolean;
  saintsQuizOpen: boolean;
  livestockExplorerOpen: boolean;
  livestockFilter: string;
  activeTopic: string;

  // Dedicated District Location Recall Quiz State
  locationQuiz: LocationQuizState;

  // Legacy Quiz Engine State (for backwards compatibility)
  quiz: QuizState;

  // Actions
  setActiveRegion: (region: 'rajasthan') => void;
  setMapMode: (mode: MapMode) => void;
  setActiveMode: (mode: 'explore' | 'quiz') => void;
  setFocusMode: (region: FocusRegion) => void;
  setViewport: (viewport: { center?: [number, number]; zoom?: number; bearing?: number; pitch?: number }) => void;
  setLabelsVisible: (visible: boolean) => void;
  toggleLabels: () => void;
  toggleLayer: (layerId: string) => void;
  setLayers: (layers: string[]) => void;
  setSelectedDistrictSlug: (slug: string | null) => void;
  setSelectedDistrict: (district: DistrictInfo | null) => void;
  setHoveredDistrictSlug: (slug: string | null) => void;
  setSelectedDivision: (division: string | null) => void;
  setSelectedFeature: (feature: GeographicFeature | null) => void;
  setHoveredFeature: (feature: GeographicFeature | null) => void;
  setSearchQuery: (query: string) => void;
  setLeftPanelOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  setMobileSheetOpen: (open: boolean) => void;
  setSaintsQuizOpen: (open: boolean) => void;
  setLivestockExplorerOpen: (open: boolean) => void;
  setLivestockFilter: (filter: string) => void;
  setActiveTopic: (topic: string) => void;
  
  // District Model & Resolution
  districtResolution: 'high' | 'medium' | 'low';
  setDistrictResolution: (res: 'high' | 'medium' | 'low') => void;
  districtCountModel: '41' | '33';
  setDistrictCountModel: (model: '41' | '33') => void;

  // District Location Quiz Actions
  startLocationQuiz: (options?: { onlyMissed?: boolean; targetSlug?: string }) => void;
  submitLocationQuizAnswer: (clickedSlug: string) => boolean;
  nextLocationQuizQuestion: () => void;
  endLocationQuiz: () => void;

  // Legacy Quiz Actions
  startQuiz: (topic: string, difficulty: QuizDifficulty, features: GeographicFeature[]) => void;
  submitQuizAnswer: (featureId: string) => boolean;
  nextQuestion: () => void;
  endQuiz: () => void;
  resetMapToOverview: () => void;
}

const initialQuizState: QuizState = {
  isActive: false,
  topic: 'districts',
  difficulty: 'medium',
  currentQuestionIndex: 0,
  questions: [],
  score: 0,
  wrongAttempts: 0,
  streak: 0,
  highestStreak: 0,
  startTime: null,
  elapsedSeconds: 0,
  completed: false,
  answers: {}
};

const initialLocationQuizState: LocationQuizState = {
  status: 'idle',
  targetDistrict: null,
  questionIndex: 0,
  totalQuestions: 0,
  score: 0,
  wrongAttempts: 0,
  missedDistrictSlugs: [],
  remainingDistricts: [],
  feedback: null,
};

export const useMapStore = create<MapStoreState>((set, get) => ({
  activeRegion: 'rajasthan',
  mapMode: 'EXPLORE',
  activeMode: 'explore',
  focusMode: 'Overview',

  center: [74.2179, 26.5786],
  zoom: 6.5,
  bearing: 0,
  pitch: 0,

  labelsVisible: true,
  activeLayers: ['districts', 'divisions'],
  selectedDistrictSlug: null,
  selectedDistrict: null,
  hoveredDistrictSlug: null,
  selectedDivision: null,

  districtResolution: 'high',
  setDistrictResolution: (res) => set({ districtResolution: res }),
  districtCountModel: '41',
  setDistrictCountModel: (model) => set({ districtCountModel: model }),

  selectedFeature: null,
  hoveredFeature: null,
  searchQuery: '',

  leftPanelOpen: true,
  rightPanelOpen: false,
  mobileSheetOpen: false,
  saintsQuizOpen: false,
  livestockExplorerOpen: false,
  livestockFilter: 'all',
  activeTopic: 'districts',

  locationQuiz: initialLocationQuizState,
  quiz: initialQuizState,

  setActiveRegion: (region) => set({ activeRegion: region }),
  setActiveMode: (mode) => set({
    activeMode: mode,
    mapMode: mode === 'quiz' ? 'QUIZ' : 'EXPLORE',
    selectedDistrict: mode === 'quiz' ? null : get().selectedDistrict,
    selectedDistrictSlug: mode === 'quiz' ? null : get().selectedDistrictSlug
  }),
  
  setMapMode: (mode) => set({
    mapMode: mode,
    activeMode: mode === 'QUIZ' ? 'quiz' : 'explore',
    leftPanelOpen: mode === 'QUIZ' ? false : get().leftPanelOpen,
    rightPanelOpen: mode === 'QUIZ' ? false : get().rightPanelOpen
  }),

  setLabelsVisible: (visible) => set({ labelsVisible: visible }),
  toggleLabels: () => set((state) => ({ labelsVisible: !state.labelsVisible })),

  setSelectedDistrict: (district) => set({
    selectedDistrict: district,
    selectedDistrictSlug: district ? district.slug : null,
    mobileSheetOpen: Boolean(district)
  }),

  setHoveredDistrictSlug: (slug) => set({ hoveredDistrictSlug: slug }),

  startLocationQuiz: (options) => {
    let pool: DistrictInfo[] = [];
    if (options?.onlyMissed) {
      const missed = get().locationQuiz.missedDistrictSlugs;
      pool = missed.map((slug) => DISTRICTS_BY_SLUG[slug]).filter(Boolean) as DistrictInfo[];
      if (pool.length === 0) {
        pool = [...RAJASTHAN_41_DISTRICTS];
      }
    } else if (options?.targetSlug && DISTRICTS_BY_SLUG[options.targetSlug]) {
      const target = DISTRICTS_BY_SLUG[options.targetSlug]!;
      const others = RAJASTHAN_41_DISTRICTS.filter((d) => d.slug !== options.targetSlug);
      pool = [target, ...others.sort(() => 0.5 - Math.random())];
    } else {
      pool = [...RAJASTHAN_41_DISTRICTS].sort(() => 0.5 - Math.random());
    }

    set({
      activeMode: 'quiz',
      mapMode: 'QUIZ',
      selectedDistrict: null,
      selectedDistrictSlug: null,
      leftPanelOpen: false,
      rightPanelOpen: false,
      mobileSheetOpen: false,
      locationQuiz: {
        status: 'in_progress',
        targetDistrict: pool[0] || null,
        questionIndex: 1,
        totalQuestions: pool.length,
        score: 0,
        wrongAttempts: 0,
        missedDistrictSlugs: [],
        remainingDistricts: pool.slice(1),
        feedback: null
      }
    });
  },

  submitLocationQuizAnswer: (clickedSlug: string) => {
    const { locationQuiz } = get();
    if (locationQuiz.status !== 'in_progress' || !locationQuiz.targetDistrict) return false;

    const target = locationQuiz.targetDistrict;
    const clickedDistrict = DISTRICTS_BY_SLUG[clickedSlug];
    const isCorrect = clickedSlug === target.slug || clickedSlug === target.id;

    const clickedName = clickedDistrict ? clickedDistrict.name : clickedSlug;
    const clickedNameHindi = clickedDistrict ? clickedDistrict.nameHindi : clickedSlug;

    if (isCorrect) {
      set((state) => ({
        locationQuiz: {
          ...state.locationQuiz,
          score: state.locationQuiz.score + 1,
          feedback: {
            isCorrect: true,
            clickedName,
            clickedNameHindi,
            targetName: target.name,
            targetNameHindi: target.nameHindi
          }
        }
      }));
      return true;
    } else {
      const missed = locationQuiz.missedDistrictSlugs.includes(target.slug)
        ? locationQuiz.missedDistrictSlugs
        : [...locationQuiz.missedDistrictSlugs, target.slug];
      set((state) => ({
        locationQuiz: {
          ...state.locationQuiz,
          wrongAttempts: state.locationQuiz.wrongAttempts + 1,
          missedDistrictSlugs: missed,
          feedback: {
            isCorrect: false,
            clickedName,
            clickedNameHindi,
            targetName: target.name,
            targetNameHindi: target.nameHindi
          }
        }
      }));
      return false;
    }
  },

  nextLocationQuizQuestion: () => {
    const { locationQuiz } = get();
    if (locationQuiz.remainingDistricts.length > 0) {
      const nextDistrict = locationQuiz.remainingDistricts[0];
      set((state) => ({
        locationQuiz: {
          ...state.locationQuiz,
          targetDistrict: nextDistrict,
          questionIndex: state.locationQuiz.questionIndex + 1,
          remainingDistricts: state.locationQuiz.remainingDistricts.slice(1),
          feedback: null
        }
      }));
    } else {
      set((state) => ({
        locationQuiz: {
          ...state.locationQuiz,
          status: 'completed',
          targetDistrict: null,
          feedback: null
        }
      }));
    }
  },

  endLocationQuiz: () => {
    set({
      activeMode: 'explore',
      mapMode: 'EXPLORE',
      locationQuiz: initialLocationQuizState
    });
  },

  setFocusMode: (region) => {
    const preset = RAJASTHAN_CAMERA_PRESETS[region] || RAJASTHAN_CAMERA_PRESETS.Overview;
    set({
      focusMode: region,
      center: preset.center,
      zoom: preset.zoom,
      bearing: preset.bearing ?? 0,
      pitch: preset.pitch ?? 0
    });
  },

  setViewport: (viewport) => set((state) => ({
    center: viewport.center ?? state.center,
    zoom: viewport.zoom ?? state.zoom,
    bearing: viewport.bearing ?? state.bearing,
    pitch: viewport.pitch ?? state.pitch
  })),

  toggleLayer: (layerId) => set((state) => {
    const exists = state.activeLayers.includes(layerId);
    return {
      activeLayers: exists
        ? state.activeLayers.filter((id) => id !== layerId)
        : [...state.activeLayers, layerId]
    };
  }),

  setLayers: (layers) => set({ activeLayers: layers }),

  setSelectedDistrictSlug: (slug) => set({ selectedDistrictSlug: slug }),
  setSelectedDivision: (division) => set({ selectedDivision: division }),

  setSelectedFeature: (feature) => set({
    selectedFeature: feature,
    rightPanelOpen: Boolean(feature),
    mobileSheetOpen: Boolean(feature)
  }),

  setHoveredFeature: (feature) => set({ hoveredFeature: feature }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setLeftPanelOpen: (open) => set({ leftPanelOpen: open }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setMobileSheetOpen: (open) => set({ mobileSheetOpen: open }),
  setSaintsQuizOpen: (open) => set({ saintsQuizOpen: open }),
  setLivestockExplorerOpen: (open) => set({ livestockExplorerOpen: open }),
  setLivestockFilter: (filter) => set({ livestockFilter: filter }),
  setActiveTopic: (topic) => set({ activeTopic: topic }),

  startQuiz: (topic, difficulty, features) => {
    const shuffled = [...features].sort(() => 0.5 - Math.random());
    const questions = shuffled.map((f, index) => {
      const name = f.properties.name || `District ${index + 1}`;
      return {
        id: String(f.id || f.properties.id || name),
        featureId: String(f.id || f.properties.id || name),
        name: name,
        nameHindi: String(f.properties.nameHindi || name),
        category: 'district',
        properties: f.properties
      };
    });

    set({
      mapMode: 'QUIZ',
      leftPanelOpen: false,
      rightPanelOpen: false,
      mobileSheetOpen: false,
      selectedFeature: null,
      quiz: {
        isActive: true,
        topic,
        difficulty,
        currentQuestionIndex: 0,
        questions,
        score: 0,
        wrongAttempts: 0,
        streak: 0,
        highestStreak: 0,
        startTime: Date.now(),
        elapsedSeconds: 0,
        completed: false,
        answers: {}
      }
    });
  },

  submitQuizAnswer: (featureId) => {
    const { quiz } = get();
    if (!quiz.isActive || quiz.completed) return false;

    const currentQ = quiz.questions[quiz.currentQuestionIndex];
    if (!currentQ) return false;

    const target = currentQ.name.toLowerCase().trim();
    const guessed = featureId.toLowerCase().trim();
    const isCorrect = currentQ.featureId === featureId || target === guessed || guessed.includes(target) || target.includes(guessed);

    const existingAnswer = quiz.answers[currentQ.featureId] || { correct: false, attempts: 0 };
    const updatedAttempts = existingAnswer.attempts + 1;

    if (isCorrect) {
      const newScore = quiz.score + (updatedAttempts === 1 ? 10 : updatedAttempts === 2 ? 5 : 2);
      const newStreak = quiz.streak + 1;
      const highestStreak = Math.max(quiz.highestStreak, newStreak);
      const isLast = quiz.currentQuestionIndex >= quiz.questions.length - 1;

      set((state) => ({
        quiz: {
          ...state.quiz,
          score: newScore,
          streak: newStreak,
          highestStreak,
          completed: isLast,
          currentQuestionIndex: isLast ? state.quiz.currentQuestionIndex : state.quiz.currentQuestionIndex + 1,
          answers: {
            ...state.quiz.answers,
            [currentQ.featureId]: { correct: true, attempts: updatedAttempts }
          }
        }
      }));
      return true;
    } else {
      set((state) => ({
        quiz: {
          ...state.quiz,
          wrongAttempts: state.quiz.wrongAttempts + 1,
          streak: 0,
          answers: {
            ...state.quiz.answers,
            [currentQ.featureId]: { correct: false, attempts: updatedAttempts }
          }
        }
      }));
      return false;
    }
  },

  nextQuestion: () => set((state) => {
    const isLast = state.quiz.currentQuestionIndex >= state.quiz.questions.length - 1;
    return {
      quiz: {
        ...state.quiz,
        currentQuestionIndex: isLast ? state.quiz.currentQuestionIndex : state.quiz.currentQuestionIndex + 1,
        completed: isLast
      }
    };
  }),

  endQuiz: () => set({
    mapMode: 'EXPLORE',
    quiz: initialQuizState
  }),

  resetMapToOverview: () => set({
    focusMode: 'Overview',
    center: RAJASTHAN_CAMERA_PRESETS.Overview.center,
    zoom: RAJASTHAN_CAMERA_PRESETS.Overview.zoom,
    bearing: 0,
    pitch: 0,
    selectedFeature: null,
    selectedDistrictSlug: null,
    selectedDivision: null
  })
}));

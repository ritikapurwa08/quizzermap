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

export interface MapStoreState {
  // Core Region & Modes (Strictly Rajasthan Only)
  activeRegion: 'rajasthan';
  mapMode: MapMode;
  focusMode: FocusRegion;

  // Viewport Coordinates
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;

  // Layer Visibility
  activeLayers: string[];
  selectedDistrictSlug: string | null;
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

  // Quiz Engine State
  quiz: QuizState;

  // Actions
  setActiveRegion: (region: 'rajasthan') => void;
  setMapMode: (mode: MapMode) => void;
  setFocusMode: (region: FocusRegion) => void;
  setViewport: (viewport: { center?: [number, number]; zoom?: number; bearing?: number; pitch?: number }) => void;
  toggleLayer: (layerId: string) => void;
  setLayers: (layers: string[]) => void;
  setSelectedDistrictSlug: (slug: string | null) => void;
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

  // Quiz Actions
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

export const useMapStore = create<MapStoreState>((set, get) => ({
  activeRegion: 'rajasthan',
  mapMode: 'EXPLORE',
  focusMode: 'Overview',

  center: [74.2179, 26.5786],
  zoom: 6.5,
  bearing: 0,
  pitch: 0,

  activeLayers: ['districts', 'divisions', 'rivers', 'dams', 'peaks', 'forts', 'saints', 'livestock'],
  selectedDistrictSlug: null,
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

  quiz: initialQuizState,

  setActiveRegion: (region) => set({ activeRegion: region }),
  
  setMapMode: (mode) => set({
    mapMode: mode,
    leftPanelOpen: mode === 'QUIZ' ? false : get().leftPanelOpen,
    rightPanelOpen: mode === 'QUIZ' ? false : get().rightPanelOpen
  }),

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

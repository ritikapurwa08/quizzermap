export type GeometryType = 'Point' | 'MultiPoint' | 'LineString' | 'MultiLineString' | 'Polygon' | 'MultiPolygon';

export type MapMode = 'EXPLORE' | 'QUIZ' | 'COMPARE' | 'LEARN' | 'SEARCH';

export type FocusRegion = 'Overview' | 'North' | 'West' | 'Central' | 'East' | 'South';

export interface GeographicFeatureProperties {
  id: string;
  name: string;
  nameHindi?: string;
  type: string;
  state?: string;
  division?: string;
  headquarters?: string;
  areaSqKm?: number;
  perimeterKm?: number;
  center?: [number, number];
  bbox?: [number, number, number, number];
  source?: string;
  sourceUrl?: string;
  lastVerified?: string;
  confidence?: 'verified' | 'unverified' | 'disputed';
  precision?: string;
  vintage?: string;
  examFacts?: string[];
  historicalImportance?: string;
  physicalFeatures?: string[];
  altitudeM?: number;
  totalLengthKm?: number;
  rajasthanLengthKm?: number;
  origin?: string;
  confluence?: string;
  drainageSystem?: string;
  districtsCrossed?: string[];
  [key: string]: unknown;
}

export interface GeographicFeature {
  type: 'Feature';
  id: string;
  geometry: Record<string, unknown>;
  properties: GeographicFeatureProperties;
}

export type LayerCategory =
  | 'Administrative'
  | 'Hydrology'
  | 'Physical'
  | 'Environment'
  | 'History'
  | 'Economy'
  | 'Transport';

export interface LayerStyle {
  fillColor?: string;
  fillOpacity?: number;
  strokeColor?: string;
  strokeWidth?: number;
  strokeDasharray?: number[];
  circleRadius?: number;
  circleColor?: string;
  circleStrokeColor?: string;
  circleStrokeWidth?: number;
  labelField?: string;
  labelSize?: number;
  labelColor?: string;
  labelHaloColor?: string;
  labelHaloWidth?: number;
}

export interface LegendItem {
  label: string;
  color: string;
  type: 'fill' | 'line' | 'point' | 'dashed';
}

export interface MapLayerConfig {
  id: string;
  name: string;
  nameHindi?: string;
  category: LayerCategory;
  sourceUrl: string;
  geometryType: GeometryType;
  visible: boolean;
  minZoom?: number;
  maxZoom?: number;
  style: LayerStyle;
  legend: LegendItem[];
  interactive: boolean;
  quizSupport: boolean;
}

export interface QuizQuestion {
  id: string;
  featureId: string;
  name: string;
  nameHindi: string;
  hint?: string;
  category: string;
  properties?: GeographicFeatureProperties;
}

export type QuizDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface QuizState {
  isActive: boolean;
  topic: string;
  difficulty: QuizDifficulty;
  currentQuestionIndex: number;
  questions: QuizQuestion[];
  score: number;
  wrongAttempts: number;
  streak: number;
  highestStreak: number;
  startTime: number | null;
  elapsedSeconds: number;
  completed: boolean;
  answers: Record<string, { correct: boolean; attempts: number }>;
}

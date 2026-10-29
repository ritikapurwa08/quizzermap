export interface DistrictDetails {
  temples: string[];
  forts: string[];
  rivers_lakes: string[];
  culture_facts: string[];
}

export type QuizTopic =
  | "all"
  | "nadiyo_udgam"
  | "phadiya"
  | "kile"
  | "mandir"
  | "mahal"
  | "bawdiya"
  | "mele_tyohar"
  | "itihas";

export interface CategoryMeta {
  id: QuizTopic;
  title: string;
  count: number;
  icon: string;
  desc: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  target_district: string;
  category: QuizTopic | string;
  category_label?: string;
  hint: string;
}

export interface GKDatabase {
  categories: CategoryMeta[];
  districts: Record<string, DistrictDetails>;
  quiz_questions: QuizQuestion[];
  metadata?: {
    total_districts: number;
    total_questions: number;
    edition: string;
  };
}

export interface DistrictMapFeature {
  name: string;
  center: [number, number]; // [x, y]
  bbox: [number, number, number, number];
  path: string;
  pointCount: number;
}

export interface RajasthanMapData {
  width: number;
  height: number;
  districtCount: number;
  districts: Record<string, DistrictMapFeature>;
}

export interface LandmarkMarker {
  id: string;
  name: string;
  hindi_name?: string;
  district: string;
  type: "fort" | "temple" | "lake" | "culture";
  coordinates: [number, number];
  description: string;
  highlight: string;
}

export type GameMode = "quiz" | "explore" | "video";

export interface GameStats {
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  streak: number;
  maxStreak: number;
}

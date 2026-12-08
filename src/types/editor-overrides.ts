export type FillDirection =
  | "full" | "north" | "south" | "east" | "west"
  | "nw" | "ne" | "sw" | "se" | "center";

export interface TypographyConfig {
  fontFamily: string;           // e.g., "'Noto Sans Devanagari', 'Mukta', sans-serif"
  districtFontSize: number;     // default 10 (range 6 - 18)
  districtFontWeight: number;   // 400 | 500 | 600 | 700
  districtHaloWidth: number;    // white stroke behind district text (0 - 4)
  showDistrictNames: boolean;
  showDistrictBorders?: boolean;
  calloutTitleSize: number;     // default 11 (range 8 - 20)
  calloutSubtitleSize: number;  // default 9.5 (range 7 - 16)
  calloutMaxWidth: number;      // default 210px (range 120 - 320)
  legendFontSize: number;       // default 10
  titleFontSize: number;        // default 18
}

export interface DistrictOverride {
  districtId: string;
  fill?: string;
  fillPercent?: number;         // 10 to 100
  fillDirection?: FillDirection;
  hatch?: boolean;
  hatchColor?: string;
  hidden?: boolean;
}

export interface CustomPinOverride {
  id: string;
  title: string;
  subtitle?: string;
  x: number;                    // SVG map coordinate X
  y: number;                    // SVG map coordinate Y
  color: string;
  dotRadius?: number;
  side: "left" | "right";
  labelX?: number;              // manual drag override
  labelY?: number;              // manual drag override
  lineStyle?: "elbow" | "straight";
}

export interface CustomPathOverride {
  id: string;
  name: string;
  type: "river" | "circuit" | "fault" | "isobar" | "arrow";
  points: { x: number; y: number }[];
  color: string;
  strokeWidth: number;
  dashed?: boolean;
  showOriginDot?: boolean;
  showFlowArrows?: boolean;
  smoothCurve?: boolean;
}

export interface MapStateOverride {
  stateId: string;
  updatedAt: string;
  typography: TypographyConfig;
  palette: string[];            // locked custom color swatches for consistency
  canvasPadding: { top: number; right: number; bottom: number; left: number };
  legendPosition: "bottom-left" | "bottom-right" | "top-left" | "top-right" | "hidden";
  districts: Record<string, DistrictOverride>;
  pins: CustomPinOverride[];
  paths: CustomPathOverride[];
  deletedPinIds?: string[];
  deletedPathIds?: string[];
}

export const DEVANAGARI_FONT_OPTIONS: Array<{ label: string; value: string }> = [
  {
    label: "Noto Sans Devanagari",
    value: "'Noto Sans Devanagari', 'Nirmala UI', 'Segoe UI', sans-serif",
  },
  {
    label: "Mukta (Devanagari)",
    value: "'Mukta', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
  },
  {
    label: "Anek Devanagari",
    value: "'Anek Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
  },
  {
    label: "Hind (Devanagari)",
    value: "'Hind', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
  },
  {
    label: "System Clean Sans",
    value: "'Segoe UI', 'Nirmala UI', 'Mangal', system-ui, sans-serif",
  },
];

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  fontFamily: DEVANAGARI_FONT_OPTIONS[0].value,
  districtFontSize: 9.5,
  districtFontWeight: 600,
  districtHaloWidth: 2.6,
  showDistrictNames: true,
  showDistrictBorders: true,
  calloutTitleSize: 10.5,
  calloutSubtitleSize: 9,
  calloutMaxWidth: 240,
  legendFontSize: 9.5,
  titleFontSize: 15,
};

export const DEFAULT_PALETTE: string[] = [
  "#F59E0B",
  "#0EA5E9",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
  "#D97706",
  "#0284C7",
  "#334155",
];

export const DEFAULT_CANVAS_PADDING = {
  top: 24,
  right: 40,
  bottom: 24,
  left: 40,
};

export function createDefaultMapStateOverride(stateId: string): MapStateOverride {
  return {
    stateId,
    updatedAt: new Date().toISOString(),
    typography: { ...DEFAULT_TYPOGRAPHY },
    palette: [...DEFAULT_PALETTE],
    canvasPadding: { ...DEFAULT_CANVAS_PADDING },
    legendPosition: "bottom-left",
    districts: {},
    pins: [],
    paths: [],
    deletedPinIds: [],
    deletedPathIds: [],
  };
}

export function normalizeMapStateOverride(
  stateId: string,
  partial?: Partial<MapStateOverride> | null
): MapStateOverride {
  const base = createDefaultMapStateOverride(stateId);
  if (!partial) return base;
  return {
    ...base,
    ...partial,
    stateId,
    typography: {
      ...base.typography,
      ...(partial.typography ?? {}),
    },
    palette:
      Array.isArray(partial.palette) && partial.palette.length > 0
        ? partial.palette
        : base.palette,
    canvasPadding: {
      ...base.canvasPadding,
      ...(partial.canvasPadding ?? {}),
    },
    districts: { ...(partial.districts ?? {}) },
    pins: Array.isArray(partial.pins) ? partial.pins : [],
    paths: Array.isArray(partial.paths) ? partial.paths : [],
    deletedPinIds: Array.isArray(partial.deletedPinIds) ? partial.deletedPinIds : [],
    deletedPathIds: Array.isArray(partial.deletedPathIds) ? partial.deletedPathIds : [],
  };
}

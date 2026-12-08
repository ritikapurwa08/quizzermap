export type SubjectId = 'geography' | 'history' | 'art-culture' | 'polity';

export type DistrictSlug =
  | 'ajmer'
  | 'alwar'
  | 'balotra'
  | 'banswara'
  | 'baran'
  | 'barmer'
  | 'beawar'
  | 'bharatpur'
  | 'bhilwara'
  | 'bikaner'
  | 'bundi'
  | 'chittorgarh'
  | 'churu'
  | 'dausa'
  | 'deeg'
  | 'dholpur'
  | 'didwana-kuchaman'
  | 'dungarpur'
  | 'hanumangarh'
  | 'jaipur'
  | 'jaisalmer'
  | 'jalore'
  | 'jhalawar'
  | 'jhunjhunu'
  | 'jodhpur'
  | 'karauli'
  | 'khairthal-tijara'
  | 'kota'
  | 'kotputli-behror'
  | 'nagaur'
  | 'pali'
  | 'phalodi'
  | 'pratapgarh'
  | 'rajsamand'
  | 'salumber'
  | 'sawai-madhopur'
  | 'sikar'
  | 'sirohi'
  | 'sri-ganganagar'
  | 'tonk'
  | 'udaipur';

export type FillDirection =
  | 'full'
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'nw'
  | 'ne'
  | 'sw'
  | 'se'
  | 'center';

export type FillPatternType = 'solid' | 'diagonal-hatch' | 'cross-hatch' | 'split-dual';

export interface DistrictStyleRule {
  slug: DistrictSlug;
  color: string;
  secondaryColor?: string;
  /** 10 to 100 (default 100) */
  fillPercent?: number;
  direction?: FillDirection;
  pattern?: FillPatternType;
  fillOpacity?: number;
  strokeColor?: string;
}

export interface DistrictHighlightGroup {
  id: string;
  label: string;
  color: string;
  secondaryColor?: string;
  fillPercent?: number;
  direction?: FillDirection;
  pattern?: FillPatternType;
  fillOpacity?: number;
  strokeColor?: string;
  districts: DistrictSlug[];
}

export type MapPinIcon =
  | 'peak'
  | 'dam'
  | 'lake'
  | 'fort'
  | 'temple'
  | 'site'
  | 'dot';

export type MapShape =
  | {
      id: string;
      type: 'polygon';
      label?: string;
      /** GeoJSON polygon rings in [lng, lat] WGS84 */
      coordinates: [number, number][][];
      fillColor: string;
      fillOpacity?: number;
      strokeColor?: string;
      strokeWidth?: number;
      dashed?: boolean;
      note?: string;
    }
  | {
      id: string;
      type: 'line';
      label?: string;
      /** LineString coordinates in [lng, lat] WGS84 */
      coordinates: [number, number][];
      color: string;
      width?: number;
      /** Dash pattern in SVG px, e.g. [6, 3] */
      dashed?: number[];
      /** Smooth Catmull-Rom Bezier curve (for Isobars / Isotherms / Isohyets) */
      smooth?: boolean;
      /** Render a crisp inline badge along the line */
      showLabelBadge?: boolean;
      labelAt?: 'start' | 'mid' | 'end';
      glow?: boolean;
      note?: string;
    }
  | {
      id: string;
      type: 'pin';
      label: string;
      labelHindi?: string;
      coordinates: [number, number];
      icon?: MapPinIcon;
      color: string;
      size?: 'sm' | 'md' | 'lg';
      labelPosition?: 'top' | 'bottom' | 'left' | 'right';
      note?: string;
    };

export interface MapCalloutLabel {
  id: string;
  text: string;
  subtext?: string;
  coordinates: [number, number];
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  rotate?: number;
}

export interface ExternalCallout {
  id: string;
  /** Anchor coordinate inside Rajasthan map [lng, lat] */
  anchor: [number, number];
  labelHi: string;
  labelEn?: string;
  color?: string;
  side?: 'auto' | 'left' | 'right' | 'top' | 'bottom';
  /** Manual SVG coordinate override when dragged by user */
  labelPos?: { x: number; y: number };
  /** Exact SVG anchor override when custom pin has direct SVG coordinates */
  svgAnchor?: { x: number; y: number };
  lineStyle?: 'elbow' | 'straight';
  districtSlug?: DistrictSlug;
}

export interface DistanceArrow {
  id: string;
  from: [number, number];
  /** Outward SVG offset in pixels */
  dx: number;
  dy: number;
  title: string;
  distance: string;
  color?: string;
}

export interface RiverFlowPath {
  id: string;
  name: string;
  nameHindi: string;
  color: string;
  origin: [number, number];
  waypoints: [number, number][];
  width?: number;
  /** Hide default "उद्गम:" prefix for monsoon / wind currents */
  hideOriginBadge?: boolean;
  originLabel?: string;
}

export interface CircuitStop {
  id: string;
  label: string;
  coordinates: [number, number];
  districtSlug?: DistrictSlug;
}

export interface CircuitRoute {
  id: string;
  name: string;
  color: string;
  dashed?: boolean;
  stops: CircuitStop[];
}

export type DistrictIconSymbol =
  | 'barchan'
  | 'transverse'
  | 'longitudinal'
  | 'star'
  | 'peak'
  | 'fort'
  | 'temple'
  | 'lake'
  | 'dam'
  | 'mineral'
  | 'crop'
  | 'dot';

export interface DistrictIconItem {
  id: string;
  districtSlug: DistrictSlug;
  symbol: DistrictIconSymbol;
  label: string;
  color: string;
  /** Optional custom SVG offset inside district (auto-grid if omitted) */
  offset?: { dx: number; dy: number };
}

export interface LegendItem {
  label: string;
  color: string;
  symbol: 'fill' | 'line' | 'dashed-line' | 'pin' | 'hatch';
  /** Optional structured detail line (e.g. Rainfall, Vegetation, Soil, Rep City) */
  meta?: string;
}

export interface MapStateLayerToggle {
  id: string;
  label: string;
  mode: 'radio' | 'checkbox';
  group?: string;
  defaultActive?: boolean;
  districtGroups?: DistrictHighlightGroup[];
  districtOverrides?: DistrictStyleRule[];
  shapes?: MapShape[];
  labels?: MapCalloutLabel[];
  externalCallouts?: ExternalCallout[];
  rivers?: RiverFlowPath[];
  legend?: LegendItem[];
}

export interface StudyNoteSection {
  heading: string;
  bullets: string[];
}

export interface StudyTrick {
  title: string;
  trick: string;
  breakdown?: string[];
}

export interface MapState {
  id: string;
  slug: string;
  subject: SubjectId;
  topic: string;
  order: number;
  title: string;
  titleHindi: string;
  subtitle?: string;

  /** Optional camera focus */
  focus?: {
    center: [number, number];
    zoom: number;
  };
  /** Show 41-district names on the map (default: true) */
  showDistrictLabels?: boolean;
  /** Dim non-highlighted districts so highlighted areas pop */
  dimOtherDistricts?: boolean;

  /** Visual layers */
  districtGroups?: DistrictHighlightGroup[];
  districtOverrides?: DistrictStyleRule[];
  districtNotes?: Partial<Record<DistrictSlug, string>>;
  shapes?: MapShape[];
  labels?: MapCalloutLabel[];
  externalCallouts?: ExternalCallout[];
  distanceArrows?: DistanceArrow[];
  rivers?: RiverFlowPath[];
  circuits?: CircuitRoute[];
  districtIcons?: DistrictIconItem[];
  legend: LegendItem[];

  /** Optional interactive view/layer toggles (e.g. Köppen/Trewartha, Isohyets, Isobars) */
  viewOptions?: MapStateLayerToggle[];

  /** Right-side Knowledge & Tricks panel */
  summary: string;
  notes: StudyNoteSection[];
  keyFacts?: string[];
  tricks?: StudyTrick[];
  tags?: string[];
}

export interface TopicConfig {
  id: string;
  slug: string;
  subject: SubjectId;
  title: string;
  titleHindi: string;
  description?: string;
  states: MapState[];
}

export interface SubjectConfig {
  id: SubjectId;
  slug: SubjectId;
  title: string;
  titleHindi: string;
  description: string;
  topics: TopicConfig[];
}

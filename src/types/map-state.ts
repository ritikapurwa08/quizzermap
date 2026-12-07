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

export interface DistrictHighlightGroup {
  id: string;
  label: string;
  color: string;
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
      /** Dash pattern in line widths, e.g. [6, 3] */
      dashed?: number[];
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

export interface LegendItem {
  label: string;
  color: string;
  symbol: 'fill' | 'line' | 'dashed-line' | 'pin';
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

  /** Optional camera focus when entering this state */
  focus?: {
    center: [number, number];
    zoom: number;
  };
  /** Show 41-district names on the map (default: true) */
  showDistrictLabels?: boolean;
  /** Dim non-highlighted districts so highlighted areas pop (default: true when districtGroups exist) */
  dimOtherDistricts?: boolean;

  /** Map visuals */
  districtGroups?: DistrictHighlightGroup[];
  districtNotes?: Partial<Record<DistrictSlug, string>>;
  shapes?: MapShape[];
  labels?: MapCalloutLabel[];
  legend: LegendItem[];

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

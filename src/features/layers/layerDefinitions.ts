import { MapLayerConfig } from '@/types/gis';

export const RAJASTHAN_LAYERS: MapLayerConfig[] = [
  {
    id: 'districts',
    name: '41 Districts (जिले)',
    nameHindi: 'प्रशासनिक जिले (41)',
    category: 'Administrative',
    sourceUrl: '/data/rajasthan/districts.geojson',
    geometryType: 'Polygon',
    visible: true,
    minZoom: 5,
    maxZoom: 16,
    style: {
      fillColor: '#1e293b',
      fillOpacity: 0.75,
      strokeColor: '#64748b',
      strokeWidth: 1.5,
      labelField: 'nameHindi',
      labelSize: 11,
      labelColor: '#f8fafc',
      labelHaloColor: '#090d16',
      labelHaloWidth: 2
    },
    legend: [
      { label: 'District Boundary (जिला सीमा)', color: '#64748b', type: 'line' },
      { label: 'Selected District (चयनित जिला)', color: '#f59e0b', type: 'fill' }
    ],
    interactive: true,
    quizSupport: true
  },
  {
    id: 'divisions',
    name: 'Divisions (संभाग)',
    nameHindi: 'प्रशासनिक संभाग (10)',
    category: 'Administrative',
    sourceUrl: '/data/rajasthan/administrative/divisions.geojson',
    geometryType: 'Polygon',
    visible: true,
    minZoom: 4.5,
    maxZoom: 14,
    style: {
      fillColor: 'transparent',
      fillOpacity: 0,
      strokeColor: '#f59e0b',
      strokeWidth: 2.5,
      strokeDasharray: [3, 2],
      labelField: 'nameHindi',
      labelSize: 13,
      labelColor: '#fbbf24',
      labelHaloColor: '#090d16',
      labelHaloWidth: 2.5
    },
    legend: [
      { label: 'Division Boundary (संभाग सीमा)', color: '#f59e0b', type: 'dashed' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'blocks',
    name: '348 Blocks / Tehsils (ब्लॉक)',
    nameHindi: 'पंचायत समितियां व ब्लॉक (348)',
    category: 'Administrative',
    sourceUrl: '/data/rajasthan/blocks.geojson',
    geometryType: 'Polygon',
    visible: false,
    minZoom: 7.5,
    maxZoom: 16,
    style: {
      fillColor: 'transparent',
      fillOpacity: 0.1,
      strokeColor: '#38bdf8',
      strokeWidth: 1.0,
      labelField: 'block_name',
      labelSize: 10,
      labelColor: '#7dd3fc',
      labelHaloColor: '#0c4a6e',
      labelHaloWidth: 1.5
    },
    legend: [
      { label: 'Block / Tehsil Boundary', color: '#38bdf8', type: 'line' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'panchayats',
    name: 'Gram Panchayats (ग्राम पंचायतें)',
    nameHindi: 'ग्राम पंचायतें (17,244)',
    category: 'Administrative',
    sourceUrl: '/data/rajasthan/panchayats',
    geometryType: 'Polygon',
    visible: false,
    minZoom: 9.0,
    maxZoom: 17,
    style: {
      fillColor: '#10b981',
      fillOpacity: 0.2,
      strokeColor: '#10b981',
      strokeWidth: 0.8,
      labelField: 'gp_name',
      labelSize: 9,
      labelColor: '#6ee7b7',
      labelHaloColor: '#064e3b',
      labelHaloWidth: 1.5
    },
    legend: [
      { label: 'Gram Panchayat Boundary', color: '#10b981', type: 'line' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'villages',
    name: 'Villages (राजस्व गांव)',
    nameHindi: 'राजस्व ग्राम / बस्तियां (40,102)',
    category: 'Administrative',
    sourceUrl: '/data/rajasthan/villages',
    geometryType: 'Polygon',
    visible: false,
    minZoom: 10.5,
    maxZoom: 18,
    style: {
      fillColor: '#8b5cf6',
      fillOpacity: 0.25,
      strokeColor: '#a78bfa',
      strokeWidth: 0.6,
      labelField: 'village_name',
      labelSize: 8,
      labelColor: '#ddd6fe',
      labelHaloColor: '#4c1d95',
      labelHaloWidth: 1.2
    },
    legend: [
      { label: 'Village Cadastral Boundary', color: '#a78bfa', type: 'line' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'rivers',
    name: 'Major Rivers (प्रमुख नदियां)',
    nameHindi: 'प्रमुख नदियां (चम्बल, बनास, लूनी...)',
    category: 'Hydrology',
    sourceUrl: '/data/rajasthan/hydrology/rivers.geojson',
    geometryType: 'LineString',
    visible: true,
    minZoom: 5.5,
    maxZoom: 17,
    style: {
      strokeColor: '#38bdf8',
      strokeWidth: 3.0,
      labelField: 'nameHindi',
      labelSize: 11,
      labelColor: '#7dd3fc',
      labelHaloColor: '#0369a1',
      labelHaloWidth: 2
    },
    legend: [
      { label: 'River Course (नदी प्रवाह)', color: '#38bdf8', type: 'line' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'dams',
    name: 'Major Dams (प्रमुख बांध)',
    nameHindi: 'प्रमुख बांध व जलाशय (राणाप्रताप, बीसलपुर...)',
    category: 'Hydrology',
    sourceUrl: '/data/rajasthan/hydrology/dams.geojson',
    geometryType: 'Point',
    visible: true,
    minZoom: 6.0,
    maxZoom: 18,
    style: {
      circleRadius: 7,
      circleColor: '#06b6d4',
      circleStrokeColor: '#ffffff',
      circleStrokeWidth: 2,
      labelField: 'nameHindi',
      labelSize: 10,
      labelColor: '#a5f3fc',
      labelHaloColor: '#0e7490',
      labelHaloWidth: 1.8
    },
    legend: [
      { label: 'Dam Reservoir (प्रमुख बाँध)', color: '#06b6d4', type: 'point' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'peaks',
    name: 'Aravali Peaks (पर्वत चोटियां)',
    nameHindi: 'अरावली पर्वत शिखर (गुरु शिखर, सेर...)',
    category: 'Physical',
    sourceUrl: '/data/rajasthan/physical/peaks.geojson',
    geometryType: 'Point',
    visible: true,
    minZoom: 6.0,
    maxZoom: 18,
    style: {
      circleRadius: 7,
      circleColor: '#f97316',
      circleStrokeColor: '#451a03',
      circleStrokeWidth: 2,
      labelField: 'nameHindi',
      labelSize: 10,
      labelColor: '#fed7aa',
      labelHaloColor: '#9a3412',
      labelHaloWidth: 1.8
    },
    legend: [
      { label: 'Mountain Peak (पर्वत शिखर)', color: '#f97316', type: 'point' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'forts',
    name: 'Historic Forts (ऐतिहासिक दुर्ग)',
    nameHindi: 'ऐतिहासिक दुर्ग व किले (चित्तौड़गढ़, कुम्भलगढ़...)',
    category: 'History',
    sourceUrl: '/data/rajasthan/history/forts.geojson',
    geometryType: 'Point',
    visible: true,
    minZoom: 6.0,
    maxZoom: 18,
    style: {
      circleRadius: 7,
      circleColor: '#ef4444',
      circleStrokeColor: '#ffffff',
      circleStrokeWidth: 2,
      labelField: 'nameHindi',
      labelSize: 10,
      labelColor: '#fecaca',
      labelHaloColor: '#991b1b',
      labelHaloWidth: 1.8
    },
    legend: [
      { label: 'Hill / Historic Fort (ऐतिहासिक दुर्ग)', color: '#ef4444', type: 'point' }
    ],
    interactive: true,
    quizSupport: false
  },
  {
    id: 'saints',
    name: 'Saints & Shrines (संत एवं सम्प्रदाय)',
    nameHindi: 'संत एवं सम्प्रदाय (प्रधान पीठ व जन्मस्थली)',
    category: 'History',
    sourceUrl: '/data/rajasthan/history/saints.geojson',
    geometryType: 'Point',
    visible: true,
    minZoom: 5.5,
    maxZoom: 18,
    style: {
      circleRadius: 8,
      circleColor: '#f59e0b',
      circleStrokeColor: '#ffffff',
      circleStrokeWidth: 2,
      labelField: 'nameHindi',
      labelSize: 11,
      labelColor: '#fef08a',
      labelHaloColor: '#78350f',
      labelHaloWidth: 2
    },
    legend: [
      { label: 'संत पीठ / तीर्थ स्थल', color: '#f59e0b', type: 'point' }
    ],
    interactive: true,
    quizSupport: true
  },
  {
    id: 'livestock',
    name: 'Livestock & Husbandry (पशु संपदा)',
    nameHindi: 'पशु संपदा, अनुसंधान व प्रजनन केंद्र',
    category: 'Economy',
    sourceUrl: '/data/rajasthan/economy/livestock_institutes.geojson',
    geometryType: 'Point',
    visible: true,
    minZoom: 5.0,
    maxZoom: 18,
    style: {
      circleRadius: 8.5,
      circleColor: '#10b981',
      circleStrokeColor: '#ffffff',
      circleStrokeWidth: 2,
      labelField: 'nameHindi',
      labelSize: 11,
      labelColor: '#a7f3d0',
      labelHaloColor: '#064e3b',
      labelHaloWidth: 2
    },
    legend: [
      { label: 'केंद्रीय अनुसंधान संस्थान (CSWRI, NRCC आदि)', color: '#f59e0b', type: 'point' },
      { label: 'नस्लवार प्रजनन फार्म (चांदन, नोहर, डग आदि)', color: '#ec4899', type: 'point' },
      { label: 'प्रमुख डेयरी संयंत्र (पद्मा, उरमूल, सरस)', color: '#38bdf8', type: 'point' },
      { label: 'वीर्य बैंक व आनुवंशिक केंद्र (बस्सी)', color: '#14b8a6', type: 'point' },
      { label: 'पशुधन धरोहर व विशिष्ट स्थल (वरुण, पथमेड़ा)', color: '#84cc16', type: 'point' }
    ],
    interactive: true,
    quizSupport: true
  }
];


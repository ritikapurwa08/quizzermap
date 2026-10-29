export interface DamInfo {
  name: string;
  district: string;
  details: string;
  coords: [number, number];
}

export interface TriveniSangamInfo {
  name: string;
  rivers: string[];
  district: string;
  coords: [number, number];
}

export interface CatchmentAreaInfo {
  sqKm: number;
  percentage: number;
  rank: number;
  details: string;
}

export interface TributariesInfo {
  names: string[];
  mnemonic?: string;
}

export interface RiverData {
  id: string;
  name: string;
  hindiName: string;
  system: 'bengal' | 'arabian' | 'inland';
  systemHindi: string;
  lengthTotal: number;
  lengthRajasthan: number;
  catchmentArea: CatchmentAreaInfo;
  tributaries: TributariesInfo;
  narrationScript: string;
  origin: {
    name: string;
    hill: string;
    district: string;
    state: string;
    coords: [number, number];
  };
  confluence: {
    name: string;
    destination: string;
    coords: [number, number];
  };
  route: string[];
  dams: DamInfo[];
  triveniSangam?: TriveniSangamInfo[];
  examBoosterNotes: string[];
  pathSvg: string;
}

export interface SoilData {
  id: string;
  name: string;
  hindiName: string;
  scientificName: string;
  climate: string;
  formation: string;
  color: string;
  borderColor: string;
  districts: string[];
  narrationScript: string;
  composition: {
    richIn: string[];
    deficientIn: string[];
  };
  crops: string[];
  problemsAndRemedies: {
    problem: string;
    area: string;
    remedy: string;
  }[];
  examBoosterNotes: string[];
}

export interface PeakData {
  id: string;
  name: string;
  hindiName: string;
  rank: number;
  height: number;
  district: string;
  range: string;
  coords: [number, number];
  trickWord?: string;
  notes?: string;
  examNotes?: string[];
}

export interface PlateauData {
  id: string;
  name: string;
  hindiName: string;
  coords: [number, number];
  altitudeM: number;
  height: number;
  district: string;
  details: string;
}

export const RIVERS_DATA: RiverData[] = [
  {
    id: 'chambal',
    name: 'Chambal',
    hindiName: 'चम्बल नदी (कामधेनु)',
    system: 'bengal',
    systemHindi: 'बंगाल की खाड़ी अपवाह तंत्र',
    lengthTotal: 1024,
    lengthRajasthan: 135,
    catchmentArea: {
      sqKm: 72032,
      percentage: 20.9,
      rank: 2,
      details: 'राज्य का दूसरा सबसे बड़ा अपवाह बेसिन क्षेत्र'
    },
    tributaries: {
      names: ['Banas', 'Kali Sindh', 'Parbati', 'Mej', 'Brahmani', 'Alaniya', 'Kunu'],
      mnemonic: 'काली पार्वती बनेगी मेज पर बामनी'
    },
    narrationScript: 'चम्बल नदी मध्य प्रदेश के जानापाव पहाड़ियों से निकलकर राजस्थान में चौरासीगढ़ चित्तौड़गढ़ से प्रवेश करती है। यह राज्य की एकमात्र बारहमासी नदी है।',
    origin: {
      name: 'Janapav Hills',
      hill: 'Vindhya Range',
      district: 'Indore',
      state: 'Madhya Pradesh',
      coords: [550, 680]
    },
    confluence: {
      name: 'Muradganj (Etawah)',
      destination: 'Yamuna River (Uttar Pradesh)',
      coords: [820, 310]
    },
    route: ['Chittorgarh', 'Kota', 'Bundi', 'Sawai Madhopur', 'Karauli', 'Dholpur'],
    dams: [
      { name: 'Gandhi Sagar', district: 'Mandsaur (MP)', details: '115 MW power, first dam in Chambal system', coords: [560, 630] },
      { name: 'Rana Pratap Sagar', district: 'Chittorgarh (Rawatbhata)', details: '172 MW, largest storage capacity dam in Raj', coords: [565, 570] },
      { name: 'Jawahar Sagar', district: 'Kota/Bundi', details: '99 MW pickup dam', coords: [590, 520] },
      { name: 'Kota Barrage', district: 'Kota', details: 'Exclusive irrigation canals, highest catchment command', coords: [610, 480] }
    ],
    examBoosterNotes: [
      'Only perennial (सदानीरा) river of Rajasthan with maximum water volume capacity.',
      'Enters Rajasthan at Chaurasigarh (Chittorgarh) and forms Chulia Waterfall (18 m).',
      'Famous for badland topography / Chambal ravines (उत्खात भूमि / बीहड़).'
    ],
    pathSvg: 'M 550,680 Q 560,610 565,570 T 610,480 T 700,420 T 820,310'
  },
  {
    id: 'banas',
    name: 'Banas',
    hindiName: 'बनास नदी (वन की आशा)',
    system: 'bengal',
    systemHindi: 'बंगाल की खाड़ी अपवाह तंत्र',
    lengthTotal: 512,
    lengthRajasthan: 512,
    catchmentArea: {
      sqKm: 45833,
      percentage: 27.5,
      rank: 1,
      details: 'राजस्थान में सर्वाधिक जल ग्रहण क्षेत्र वाली नदी'
    },
    tributaries: {
      names: ['Berach', 'Menal', 'Kothari', 'Khari', 'Dai', 'Dheel', 'Morel'],
      mnemonic: 'बेड़ा में खाक को मोरे बन्ना'
    },
    narrationScript: 'बनास नदी राजसमंद के खमनोर पहाड़ियों से निकलकर 512 किमी की दूरी तय कर रामेश्वरम घाट पर चम्बल में विलीन हो जाती है। यह पूर्णतः राजस्थान में बहने वाली सबसे लम्बी नदी है।',
    origin: {
      name: 'Khamnor Hills',
      hill: 'Aravali Range',
      district: 'Rajsamand',
      state: 'Rajasthan',
      coords: [370, 520]
    },
    confluence: {
      name: 'Rameshwar Ghat',
      destination: 'Chambal River (Sawai Madhopur)',
      coords: [710, 420]
    },
    route: ['Rajsamand', 'Chittorgarh', 'Bhilwara', 'Tonk', 'Sawai Madhopur'],
    dams: [
      { name: 'Bisalpur Dam', district: 'Tonk (Todaraisingh)', details: 'Largest drinking water gravity dam in Raj', coords: [540, 440] },
      { name: 'Isarda Dam', district: 'Sawai Madhopur', details: 'Supplies drinking water to Dausa and Jaipur', coords: [630, 410] }
    ],
    triveniSangam: [
      { name: 'Bigod Triveni', rivers: ['Banas', 'Berach', 'Menal'], district: 'Bhilwara', coords: [480, 480] },
      { name: 'Rajmahal Triveni', rivers: ['Banas', 'Dai', 'Khari'], district: 'Tonk', coords: [545, 435] },
      { name: 'Rameshwar Ghat', rivers: ['Banas', 'Chambal', 'Seep'], district: 'Sawai Madhopur', coords: [710, 420] }
    ],
    examBoosterNotes: [
      'Longest river entirely flowing within Rajasthan (512 km).',
      'Major catchment drainage in Mewar and Malpura-Karauli plains.'
    ],
    pathSvg: 'M 370,520 Q 420,500 480,480 T 540,440 T 710,420'
  },
  {
    id: 'luni',
    name: 'Luni',
    hindiName: 'लूणी नदी (लवणवती / आधी मीठी आधी खारी)',
    system: 'arabian',
    systemHindi: 'अरब सागर अपवाह तंत्र',
    lengthTotal: 495,
    lengthRajasthan: 330,
    catchmentArea: {
      sqKm: 37363,
      percentage: 10.4,
      rank: 3,
      details: 'पश्चिमी राजस्थान का प्रमुख अपवाह क्षेत्र'
    },
    tributaries: {
      names: ['Jojari', 'Bandi', 'Sukri', 'Jawai', 'Guhiya', 'Lilabdi', 'Sagi'],
      mnemonic: 'जोजड़ी बांडी सूकड़ी जवाई गुहिया के साथ'
    },
    narrationScript: 'लूणी नदी अजमेर के नाग पहाड़ से साबरमती के रूप में निकलती है। बालोतरा तक इसका पानी मीठा और उसके बाद लवणीय हो जाता है।',
    origin: {
      name: 'Nag Pahar',
      hill: 'Aravali Range',
      district: 'Ajmer',
      state: 'Rajasthan',
      coords: [420, 380]
    },
    confluence: {
      name: 'Rann of Kutch',
      destination: 'Arabian Sea Basin (Gujarat)',
      coords: [150, 680]
    },
    route: ['Ajmer', 'Nagaur', 'Pali', 'Jodhpur', 'Balotra', 'Barmer', 'Jalore'],
    dams: [
      { name: 'Jaswant Sagar (Pichiyak)', district: 'Jodhpur (Bilara)', details: 'Built by Maharaja Jaswant Singh II in 1892', coords: [360, 410] }
    ],
    examBoosterNotes: [
      'Major river of Thar Desert.',
      'Water remains sweet up to Balotra, then turns saline due to sodium-rich desert soil.',
      'Jojari is the only tributary that joins Luni from the right bank (Nagaur).'
    ],
    pathSvg: 'M 420,380 Q 360,410 300,460 T 210,560 T 150,680'
  },
  {
    id: 'mahi',
    name: 'Mahi',
    hindiName: 'माही नदी (कांठल की गंगा / वागड़ की गंगा)',
    system: 'arabian',
    systemHindi: 'अरब सागर अपवाह तंत्र',
    lengthTotal: 580,
    lengthRajasthan: 171,
    catchmentArea: {
      sqKm: 16551,
      percentage: 4.8,
      rank: 4,
      details: 'दक्षिणी राजस्थान का प्रमुख नदी तंत्र'
    },
    tributaries: {
      names: ['Som', 'Jakham', 'Anas', 'Chhap', 'Moran'],
      mnemonic: 'सोम जाखम अनास चाप'
    },
    narrationScript: 'माही नदी मध्य प्रदेश के धार जिले से निकलकर राजस्थान में खांदू गांव बांसवाड़ा से प्रवेश करती है। यह कर्क रेखा को दो बार काटती है।',
    origin: {
      name: 'Amjhera (Mehad Lake)',
      hill: 'Vindhyan Hills',
      district: 'Dhar',
      state: 'Madhya Pradesh',
      coords: [490, 780]
    },
    confluence: {
      name: 'Gulf of Khambhat',
      destination: 'Arabian Sea (Gujarat)',
      coords: [330, 850]
    },
    route: ['Banswara', 'Pratapgarh', 'Dungarpur'],
    dams: [
      { name: 'Mahi Bajaj Sagar Dam', district: 'Banswara (Borkheda)', details: 'Longest dam in Raj (3,109 m)', coords: [440, 720] },
      { name: 'Kagdi Pickup', district: 'Banswara', details: 'Feeder canal regulator for Banswara', coords: [435, 730] }
    ],
    triveniSangam: [
      { name: 'Beneshwar Dham', rivers: ['Mahi', 'Som', 'Jakham'], district: 'Dungarpur', coords: [390, 690] }
    ],
    examBoosterNotes: [
      'Crosses the Tropic of Cancer (23.5° N) twice in an inverted U-shape.',
      'Region between Banswara and Pratapgarh is known as "Chappan ka Maidan".',
      'Beneshwar fair held on Magh Purnima is celebrated as the Kumbh of Tribals.'
    ],
    pathSvg: 'M 490,780 Q 450,710 420,680 T 360,740 T 330,850'
  }
];

export const SOILS_DATA: SoilData[] = [
  {
    id: 'arid-desert',
    name: 'Arid Desert Soil',
    hindiName: 'मरुस्थलीय / रेतीली मृदा (Aridisols)',
    scientificName: 'Aridisols & Entisols',
    climate: 'शुष्क व अर्द्ध-शुष्क जलवायु (Arid Climate)',
    formation: 'भौतिक अपक्षय एवं वायु अपरदन द्वारा बालूका स्तूपों का निक्षेपण',
    color: '#d97706',
    borderColor: '#f59e0b',
    districts: ['Jaisalmer', 'Barmer', 'Bikaner', 'Jodhpur', 'Nagaur', 'Churu', 'Phalodi', 'Balotra'],
    narrationScript: 'रेतीली मरुस्थलीय मृदा राजस्थान के सबसे बड़े भूभाग पर विस्तृत है। इसमें नाइट्रोजन की कमी तथा फास्फेट की प्रचुरता पाई जाती है।',
    composition: {
      richIn: ['Calcium (कैल्शियम)', 'Phosphates (फॉस्फेट)', 'Salts (लवण)'],
      deficientIn: ['Nitrogen (नाइट्रोजन)', 'Humus (ह्यूमस / जैव पदार्थ)']
    },
    crops: ['बाजरा (Pearl Millet)', 'मूंग व मोठ (Pulses)', 'ग्वार (Guar)', 'तिल (Sesame)'],
    problemsAndRemedies: [
      {
        problem: 'वायु अपरदन (Wind Erosion - रेंगती मृत्यु)',
        area: 'जैसलमेर, बाड़मेर, बीकानेर',
        remedy: 'पवन अवरोधक वृक्ष पट्टिका (Shelterbelts) एवं CAZRI की स्टिप क्रॉपिंग'
      },
      {
        problem: 'मृदा क्षारीयता (Salinity / रेह / कल्लर)',
        area: 'गंगानगर, अनूपगढ़, लूनी बेसिन',
        remedy: 'जिप्सम (Gypsum) एवं हरी खाद (ढैंचा / Sesbania) का उपयोग'
      }
    ],
    examBoosterNotes: [
      'Covers the largest geographical area of Rajasthan (Western Rajasthan).',
      'Highest moisture permeability, lowest water retention capacity.'
    ]
  },
  {
    id: 'black-cotton',
    name: 'Medium Black Soil',
    hindiName: 'काली / रेगुर मृदा (Vertisols)',
    scientificName: 'Vertisols',
    climate: 'आर्द्र एवं अति-आर्द्र जलवायु (Humid / Hadoti Plateau)',
    formation: 'दक्कन ट्रैप के बेसाल्टिक लावा के विखंडन से',
    color: '#334155',
    borderColor: '#475569',
    districts: ['Kota', 'Baran', 'Bundi', 'Jhalawar'],
    narrationScript: 'काली मिट्टी हाड़ौती के पठार कोटा संभाग में पाई जाती है। यह कपास, सोयाबीन और धनिए के लिए सर्वोत्तम है।',
    composition: {
      richIn: ['Iron (लौह तत्व)', 'Potash (पोटाश)', 'Magnesium (मैग्नीशियम)', 'Aluminium'],
      deficientIn: ['Nitrogen (नाइट्रोजन)', 'Phosphorus (फॉस्फोरस)', 'Organic matter']
    },
    crops: ['सोयाबीन (Soybean)', 'कपास (Cotton)', 'धनिया (Coriander)', 'संतरा (Citrus)', 'अफीम (Opium)'],
    problemsAndRemedies: [
      {
        problem: 'जलभराव एवं दरारें (Self-ploughing cracks during summer)',
        area: 'कोटा, झालावाड़, बारां, बूंदी',
        remedy: 'उचित जल निकासी व्यवस्था एवं गहरी जुताई'
      }
    ],
    examBoosterNotes: [
      'Self-ploughing soil (स्वतः जुताई वाली मिट्टी) due to montmorillonite clay expansion.',
      'Highest water retention capacity among all soils of Rajasthan.'
    ]
  },
  {
    id: 'alluvial',
    name: 'Alluvial Soil',
    hindiName: 'जलोढ़ / कछारी / दोमट मृदा (Alfisols)',
    scientificName: 'Alfisols',
    climate: 'उपोष्ण / आर्द्र पूर्वी मैदान (Semi-humid Eastern Plains)',
    formation: 'बनास, बाणगंगा व चम्बल नदियों के कांप निक्षेपों द्वारा',
    color: '#ca8a04',
    borderColor: '#eab308',
    districts: ['Jaipur', 'Alwar', 'Bharatpur', 'Dholpur', 'Dausa', 'Tonk'],
    narrationScript: 'जलोढ़ कछारी मृदा पूर्वी मैदान में पाई जाने वाली राज्य की सर्वाधिक उपजाऊ मिट्टी है। यह गेहूं और सरसों के लिए विख्यात है।',
    composition: {
      richIn: ['Potash (पोटाश)', 'Phosphoric Acid', 'Lime (चूना)'],
      deficientIn: ['Nitrogen (नाइट्रोजन)', 'Humus (ह्यूमस)']
    },
    crops: ['गेहूँ (Wheat)', 'सरसों (Mustard - Yellow Revolution)', 'चना (Gram)', 'जौ (Barley)'],
    problemsAndRemedies: [
      {
        problem: 'जल स्तर में गिरावट एवं बीहड़ अपरदन',
        area: 'अलवर, भरतपुर, जयपुर, दौसा',
        remedy: 'फव्वारा/ड्रिप सिंचाई एवं चेकडैम निर्माण'
      }
    ],
    examBoosterNotes: [
      'Most fertile soil of Rajasthan (राज्य की सर्वाधिक उपजाऊ मृदा).',
      'Primary hub of mustard and wheat granary in Eastern Rajasthan.'
    ]
  }
];

export const TOP_30_PEAKS: PeakData[] = [
  { id: 'peak-1', name: 'Guru Shikhar', hindiName: 'गुरु शिखर', rank: 1, height: 1722, district: 'Sirohi', range: 'दक्षिणी अरावली', coords: [240, 620], trickWord: 'गुरु', notes: 'Highest peak of Aravali; Col. Tod named it Saints Pinnacle', examNotes: ['Highest peak of Aravali; Col. Tod named it Saints Pinnacle'] },
  { id: 'peak-2', name: 'Ser', hindiName: 'सेर', rank: 2, height: 1597, district: 'Sirohi', range: 'दक्षिणी अरावली', coords: [245, 625], trickWord: 'से', notes: 'Second highest peak of Rajasthan' },
  { id: 'peak-3', name: 'Dilwara', hindiName: 'दिलवाड़ा', rank: 3, height: 1442, district: 'Sirohi', range: 'दक्षिणी अरावली', coords: [242, 622], trickWord: 'दिल', notes: 'Third highest peak of Rajasthan' },
  { id: 'peak-4', name: 'Jarga', hindiName: 'जरगा', rank: 4, height: 1431, district: 'Udaipur', range: 'दक्षिणी अरावली', coords: [320, 580], trickWord: 'जरा', notes: 'Highest peak of Udaipur; Desh-haro area', examNotes: ['Highest peak of Udaipur; Desh-haro area'] },
  { id: 'peak-5', name: 'Achalgarh', hindiName: 'अचलगढ़', rank: 5, height: 1380, district: 'Sirohi', range: 'दक्षिणी अरावली', coords: [248, 626], trickWord: 'अचल', notes: 'Historic fort site renovated by Kumbha' },
  { id: 'peak-6', name: 'Kumbhalgarh', hindiName: 'कुम्भलगढ़', rank: 6, height: 1224, district: 'Rajsamand', range: 'दक्षिणी अरावली', coords: [350, 540], trickWord: 'कुम्भा', notes: 'Site of Kumbhalgarh Fort and Katargarh' },
  { id: 'peak-7', name: 'Raghunathgarh', hindiName: 'रघुनाथगढ़', rank: 7, height: 1055, district: 'Sikar', range: 'उत्तरी अरावली', coords: [510, 240], trickWord: 'रघुनाथ', notes: 'Highest peak of Northern Aravali', examNotes: ['Highest peak of Northern Aravali'] },
  { id: 'peak-8', name: 'Rishikesh', hindiName: 'ऋषिकेश', rank: 8, height: 1017, district: 'Sirohi', range: 'दक्षिणी अरावली', coords: [250, 630], trickWord: 'ऋषि', notes: 'Scenic peak in Abu block' },
  { id: 'peak-9', name: 'Kamalnath', hindiName: 'कमलनाथ', rank: 9, height: 1001, district: 'Udaipur', range: 'दक्षिणी अरावली', coords: [330, 600], trickWord: 'कमल', notes: 'South Udaipur Aravali peak' },
  { id: 'peak-10', name: 'Sajjangarh', hindiName: 'सज्जनगढ़', rank: 10, height: 938, district: 'Udaipur', range: 'दक्षिणी अरावली', coords: [340, 620], trickWord: 'सज्जन', notes: 'Monsoon palace site overlooking Udaipur lakes' },
  { id: 'peak-11', name: 'Taragarh', hindiName: 'तारागढ़', rank: 11, height: 870, district: 'Ajmer', range: 'मध्य अरावली', coords: [440, 390], trickWord: 'तारा', notes: 'Famous peak of Central Aravali; Goramji is 934m', examNotes: ['Famous peak of Central Aravali; Goramji is 934m'] }
];

export const CENTRAL_ARAVALI_PEAKS: PeakData[] = [
  { id: 'peak-goramji', name: 'Goramji (Moramji)', hindiName: 'गोरमजी / मोरमजी', rank: 12, height: 934, district: 'Ajmer', range: 'मध्य अरावली', coords: [425, 410], trickWord: 'गोरम', notes: 'Highest peak of Central Aravali', examNotes: ['Highest peak of Central Aravali'] },
  { id: 'peak-taragarh-c', name: 'Taragarh Ajmer', hindiName: 'तारागढ़ अजमेर', rank: 13, height: 870, district: 'Ajmer', range: 'मध्य अरावली', coords: [440, 390], trickWord: 'तारागढ़', notes: 'Overlooking Ajmer town' },
  { id: 'peak-nag-pahar', name: 'Nag Pahar', hindiName: 'नाग पहाड़', rank: 14, height: 795, district: 'Ajmer', range: 'मध्य अरावली', coords: [430, 385], trickWord: 'नाग', notes: 'Origin point of Luni river', examNotes: ['Origin point of Luni river'] }
];

export const MAJOR_PLATEAUS: PlateauData[] = [
  { id: 'plat-oriya', name: 'Oriya Plateau', hindiName: 'उड़िया पठार', coords: [242, 618], altitudeM: 1360, height: 1360, district: 'Sirohi', details: 'Highest plateau of Rajasthan (1,360 m), situated directly below Guru Shikhar.' },
  { id: 'plat-abu', name: 'Abu Plateau', hindiName: 'आबू पठार', coords: [245, 624], altitudeM: 1200, height: 1200, district: 'Sirohi', details: 'Second highest plateau, granite batholith landform.' },
  { id: 'plat-bhorat', name: 'Bhorat Plateau', hindiName: 'भोराट का पठार', coords: [335, 560], altitudeM: 1225, height: 1225, district: 'Udaipur - Rajsamand', details: 'Extends between Kumbhalgarh and Gogunda; acts as water divide between Bay of Bengal and Arabian Sea.' },
  { id: 'plat-mesa', name: 'Mesa Plateau', hindiName: 'मेसा का पठार', coords: [420, 560], altitudeM: 620, height: 620, district: 'Chittorgarh', details: 'Chittorgarh Fort is situated atop this flat tableland plateau at confluence of Berach and Gambhiri.' },
  { id: 'plat-lasadiya', name: 'Lasadiya Plateau', hindiName: 'लसाड़िया का पठार', coords: [400, 630], altitudeM: 360, height: 360, district: 'Salumber (Udaipur)', details: 'Highly dissected, rugged plateau lying east of Jaisamand Lake.' }
];

export const MASTER_TRICK_STORY = "गुरु से दिल जरा अचलगढ़ रखो, कुम्भा रघुनाथ ऋषि का सज्जन तारा। (Guru Shikhar > Ser > Dilwara > Jarga > Achalgarh > Kumbhalgarh > Raghunathgarh > Rishikesh > Kamalnath > Sajjangarh > Taragarh)";

import type { MapState } from '@/types/map-state';

export const easternPlainsBasinsState: MapState = {
  id: 'geo-phys-eastern-plains',
  slug: 'eastern-plains-basins',
  subject: 'geography',
  topic: 'physical-divisions',
  order: 8,
  title: 'Eastern Plains: 4 River Basins',
  titleHindi: 'पूर्वी मैदानी प्रदेश के 4 नदी बेसिन (23% क्षेत्र • 39% जनसंख्या)',
  subtitle: 'पृष्ठ 33 मानचित्र आधारित • माही (छप्पन/काँठल), बनास (पीडमांट/मालखेराड़), बाणगंगा (रोही) व चंबल (बीहड़/डांग)',
  focus: {
    center: [75.8, 25.8],
    zoom: 6.3,
  },
  showDistrictLabels: true,
  dimOtherDistricts: true,
  districtGroups: [
    {
      id: 'basin-mahi',
      label: '1. माही / छप्पन बेसिन (दक्षिणी मैदान — ढाल पश्चिम/SW)',
      color: '#22C55E',
      fillOpacity: 0.6,
      strokeColor: '#15803D',
      districts: ['banswara', 'dungarpur', 'pratapgarh'],
    },
    {
      id: 'basin-banas',
      label: '2. बनास बेसिन (मेवाड़ + मालपुरा-करौली / तृतीय पेनीप्लेन)',
      color: '#F59E0B',
      fillOpacity: 0.56,
      strokeColor: '#B45309',
      districts: ['rajsamand', 'udaipur', 'salumber', 'bhilwara', 'chittorgarh', 'ajmer', 'tonk'],
    },
    {
      id: 'basin-banganga',
      label: '3. बाणगंगा बेसिन / रोही का मैदान (सर्वाधिक उपजाऊ जलोढ़)',
      color: '#38BDF8',
      fillOpacity: 0.58,
      strokeColor: '#0284C7',
      districts: ['jaipur', 'kotputli-behror', 'dausa', 'deeg', 'bharatpur'],
    },
    {
      id: 'basin-chambal',
      label: '4. चंबल बेसिन / बीहड़ / डांग क्षेत्र (काली-जलोढ़ मृदा)',
      color: '#EF4444',
      fillOpacity: 0.54,
      strokeColor: '#991B1B',
      districts: ['kota', 'bundi', 'sawai-madhopur', 'karauli', 'dholpur'],
    },
  ],
  districtNotes: {
    pratapgarh: 'माही नदी का तटवर्ती मैदानी क्षेत्र "काँठल का मैदान" कहलाता है।',
    banswara: 'बांसवाड़ा से प्रतापगढ़ के मध्य 56 गाँवों/नालों का समूह = "छप्पन का मैदान" (मक्का व चावल — माही कंचन, माही सुगंधा)।',
    bhilwara: 'देवगढ़ (राजसमंद) से भीलवाड़ा = पीडमांट का मैदान; जहाजपुर क्षेत्र = खेराड़; मालपुरा (टोंक) से जहाजपुर = मालखेराड़।',
    bharatpur: 'बाणगंगा व यमुना के मध्य "रोही का मैदान"; केवलादेव राष्ट्रीय उद्यान व बंध बारैठा पक्षी जैव-विविधता।',
    kota: 'चंबल अवनालिका अपरदन (बीहड़) से सर्वाधिक प्रभावित क्षेत्रफल (1,32,600 हेक्टेयर)।',
    karauli: 'सर्वाधिक डांग भूमि होने के कारण करौली को "डांग की रानी" कहा जाता है।',
    dholpur: 'बीहड़ का सर्वाधिक प्रतिशत धौलपुर में; इसे "डांग का राजा" कहा जाता है।',
  },
  shapes: [
    {
      id: 'chambal-beehad-path',
      type: 'line',
      label: 'चंबल नदी व बीहड़ / डांग पट्टी (अवनालिका अपरदन)',
      coordinates: [
        [75.56, 24.9],  // Chittor / Rawatbhata
        [75.85, 25.18], // Kota
        [76.35, 25.65], // Bundi / Sawai Madhopur edge
        [76.85, 26.2],  // Karauli
        [77.89, 26.68], // Dholpur
      ],
      color: '#DC2626',
      width: 4,
      glow: true,
      note: 'राजस्थान में लगभग 2,800 km² क्षेत्र में बीहड़ भूमि (Gully Erosion)। सर्वाधिक क्षेत्रफल कोटा में, सर्वाधिक % धौलपुर में।',
    },
    {
      id: 'banas-flow-axis',
      type: 'line',
      label: 'बनास बेसिन अक्ष (मेवाड़ → पीडमांट → मालपुरा–करौली)',
      coordinates: [
        [73.75, 25.05], // Khamnor / Rajsamand
        [74.5, 25.25],  // Bhilwara
        [75.78, 26.15], // Tonk / Malpura
        [76.6, 26.25],  // Sawai Madhopur / Karauli edge
      ],
      color: '#D97706',
      width: 3,
      dashed: [5, 3],
      note: 'सामान्य ढाल पूर्व की ओर (280–500 मी ऊँचाई), भूरी व जलोढ़ मिट्टी।',
    },
    {
      id: 'pin-chhappan-maidan',
      type: 'pin',
      label: 'Chhappan Plain & Kanthal',
      labelHindi: '1. छप्पन का मैदान व काँठल (BW–PG)',
      coordinates: [74.55, 23.75],
      icon: 'lake',
      color: '#15803D',
      note: 'लाल-चिकनी (लेटेराइट/लाल-लोमी) मृदा; माही कंचन/धवल (मक्का), माही सुगंधा (चावल)। पूर्वी मैदान के बाकी भागों के विपरीत इसका ढाल पश्चिम/दक्षिण-पश्चिम की ओर है!',
    },
    {
      id: 'pin-kherad-piedmont',
      type: 'pin',
      label: 'Piedmont & Kherad/Malkherad',
      labelHindi: '2. पीडमांट • खेराड़ • मालखेराड़ (तृतीय पेनीप्लेन)',
      coordinates: [75.3, 25.75],
      icon: 'site',
      color: '#B45309',
      note: 'जहाजपुर (भीलवाड़ा) = खेराड़; मालपुरा (टोंक)–जहाजपुर = मालखेराड़; मालपुरा–करौली मैदान को ए. एम. हेरॉन ने "तृतीय पेनीप्लेन" कहा।',
    },
    {
      id: 'pin-rohi-plain',
      type: 'pin',
      label: 'Rohi Plain (Banganga–Yamuna)',
      labelHindi: '3. रोही का मैदान (बाणगंगा–यमुना)',
      coordinates: [77.1, 27.2],
      icon: 'site',
      color: '#0284C7',
      note: 'जयपुर, कोटपूतली-बहरोड़, दौसा, डीग व भरतपुर में सर्वाधिक उपजाऊ जलोढ़ मृदा व उच्च जनघनत्व।',
    },
    {
      id: 'pin-dang-rani-raja',
      type: 'pin',
      label: 'Dang Queen (Karauli) & King (Dholpur)',
      labelHindi: '4. डांग की रानी (करौली) • डांग का राजा (धौलपुर)',
      coordinates: [77.35, 26.55],
      icon: 'fort',
      color: '#991B1B',
      note: 'चंबल के आसपास ऊँची-नीची पथरीली उत्खात भूमि = डांग। सर्वाधिक डांग = करौली (रानी), सर्वाधिक बीहड़ % = धौलपुर (राजा)।',
    },
  ],
  labels: [
    {
      id: 'lbl-slope-east',
      text: 'सामान्य ढाल: पश्चिम ───▶ पूर्व',
      coordinates: [75.9, 26.75],
      color: '#0369A1',
      size: 'sm',
    },
    {
      id: 'lbl-slope-mahi',
      text: 'माही ढाल ↙ पश्चिम/SW',
      coordinates: [73.95, 23.45],
      color: '#15803D',
      size: 'sm',
    },
  ],
  rivers: [
    {
      id: 'river-chambal-plain',
      name: 'Chambal',
      nameHindi: 'चंबल (जनापाव)',
      color: '#0369A1',
      origin: [75.56, 24.75], // Chaurasigarh entry (Chittor)
      waypoints: [
        [75.65, 24.98], // Rawatbhata
        [75.85, 25.18], // Kota
        [76.35, 25.65], // Bundi / Sawai Madhopur
        [76.85, 26.2],  // Karauli
        [77.89, 26.68], // Dholpur
      ],
      width: 3.4,
    },
    {
      id: 'river-banas-plain',
      name: 'Banas',
      nameHindi: 'बनास (खमनौर)',
      color: '#B45309',
      origin: [73.75, 25.05], // Khamnor Hills, Rajsamand
      waypoints: [
        [74.4, 25.18],  // Chittor/Bhilwara
        [75.46, 25.92], // Bisalpur / Tonk
        [76.1, 26.18],  // Sawai Madhopur
        [76.62, 26.1],  // Rameshwaram confluence
      ],
      width: 3,
    },
    {
      id: 'river-mahi-plain',
      name: 'Mahi (Inverted-U)',
      nameHindi: 'माही (मेहद झील)',
      color: '#15803D',
      origin: [74.65, 23.38], // Khandu entry, Banswara
      waypoints: [
        [74.54, 23.62], // Mahi Bajaj Sagar
        [74.22, 23.81], // Beneshwar (Dungarpur-Banswara)
        [73.92, 23.52], // Turns South-West -> Gujarat
      ],
      width: 3,
    },
  ],
  legend: [
    { label: '1. माही / छप्पन बेसिन (BW, DU, PG)', color: '#22C55E', symbol: 'fill' },
    { label: '2. बनास बेसिन (मेवाड़–मालपुरा–करौली)', color: '#F59E0B', symbol: 'fill' },
    { label: '3. बाणगंगा / रोही का मैदान', color: '#38BDF8', symbol: 'fill' },
    { label: '4. चंबल / बीहड़ / डांग क्षेत्र', color: '#EF4444', symbol: 'fill' },
    { label: 'चंबल बीहड़ अपरदन मार्ग (~2,800 km²)', color: '#DC2626', symbol: 'line' },
  ],
  summary:
    'अरावली और हाड़ौती के मध्य 23% क्षेत्रफल पर फैला पूर्वी मैदानी प्रदेश राज्य की 39% जनसंख्या (सर्वाधिक जनघनत्व) वाला "राजस्थान का खाद्यान्न कटोरा" है। वर्षा 60–80 cm, आर्द्र जलवायु व जलोढ़/दोमट मृदा।',
  notes: [
    {
      heading: '1. चार प्रमुख नदी बेसिन',
      bullets: [
        'माही बेसिन (दक्षिणी मैदान): बांसवाड़ा–डूंगरपुर–प्रतापगढ़। काँठल (प्रतापगढ़) व छप्पन का मैदान (बांसवाड़ा–प्रतापगढ़ के 56 गाँव/नाले)।',
        'बनास बेसिन: मेवाड़ मैदान (मक्का), पीडमांट (देवगढ़–भीलवाड़ा), मालपुरा–करौली (तृतीय पेनीप्लेन), खेराड़ व मालखेराड़।',
        'बाणगंगा (रोही का मैदान): जयपुर, कोटपूतली-बहरोड़, दौसा, डीग, भरतपुर — सर्वाधिक उपजाऊ जलोढ़ व पक्षी जैव-विविधता (केवलादेव, बंध बारैठा)।',
        'चंबल बेसिन: अवनालिका अपरदन से बीहड़ (2,800 km²; स्थानीय नाम खादर) व डांग क्षेत्र।',
      ],
    },
  ],
  keyFacts: [
    'बीहड़ (Ravines): सर्वाधिक क्षेत्रफल = कोटा (1,32,600 हे.) व सवाई माधोपुर | सर्वाधिक % = धौलपुर',
    'डांग की रानी = करौली | डांग का राजा = धौलपुर',
    'ध्यान दें: पूर्वी मैदान का सामान्य ढाल पूर्व की ओर है, लेकिन माही मैदान का ढाल पश्चिम/दक्षिण-पश्चिम की ओर है!',
  ],
  tricks: [
    {
      title: 'पूर्वी मैदान के 4 बेसिन व खास नाम',
      trick: 'माँ ब-बा च (माही=छप्पन/काँठल, बनास=खेराड़/तृतीय पेनीप्लेन, बाणगंगा=रोही, चंबल=बीहड़/डांग)',
      breakdown: [
        'बीहड़ क्षेत्रफल = कोटा (बड़ा नाम) | बीहड़ % = धौलपुर (डांग का राजा) | डांग की रानी = करौली',
        'छप्पन पहाड़ियाँ = बालोतरा vs छप्पन का मैदान = बांसवाड़ा–प्रतापगढ़',
      ],
    },
  ],
  tags: ['पूर्वी मैदान', 'माही छप्पन', 'बनास खेराड़', 'बाणगंगा रोही', 'चंबल बीहड़', 'डांग'],
};

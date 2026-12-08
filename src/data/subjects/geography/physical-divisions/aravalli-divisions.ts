import type { MapState } from '@/types/map-state';

export const aravalliDivisionsState: MapState = {
  id: 'geo-phys-aravalli-divisions',
  slug: 'aravalli-divisions',
  subject: 'geography',
  topic: 'physical-divisions',
  order: 5,
  title: 'Aravalli Range: 3 Divisions & Extent (550 km)',
  titleHindi: 'अरावली पर्वतमाला: विस्तार (550 km), 3 भाग व दिशा',
  subtitle: 'पालनपुर→दिल्ली 692 km (राजस्थान में खेड़ब्रह्मा→खेतड़ी 550 km ≈ 80%) • औसत ऊँचाई 930 m • SW → NE',
  focus: {
    center: [74.5, 26.2],
    zoom: 6.3,
  },
  showDistrictLabels: true,
  dimOtherDistricts: true,
  districtGroups: [
    {
      id: 'aravalli-north',
      label: '1. उत्तरी अरावली (सिंघाना → सांभर • औसत 450 m)',
      color: '#38BDF8',
      fillOpacity: 0.58,
      strokeColor: '#0284C7',
      districts: ['jhunjhunu', 'sikar', 'kotputli-behror', 'khairthal-tijara', 'alwar', 'jaipur', 'dausa'],
    },
    {
      id: 'aravalli-central',
      label: '2. मध्य अरावली (सांभर → देवगढ़ • औसत 700 m • सर्वाधिक गैप)',
      color: '#F59E0B',
      fillOpacity: 0.65,
      strokeColor: '#B45309',
      districts: ['ajmer', 'beawar', 'tonk', 'didwana-kuchaman'],
    },
    {
      id: 'aravalli-south',
      label: '3. दक्षिणी अरावली (देवगढ़ → खेड़ब्रह्मा • औसत 1,000 m)',
      color: '#10B981',
      fillOpacity: 0.62,
      strokeColor: '#047857',
      districts: ['rajsamand', 'udaipur', 'salumber', 'sirohi', 'dungarpur', 'pali', 'chittorgarh', 'bhilwara'],
    },
  ],
  districtNotes: {
    sirohi: 'अरावली की सर्वाधिक ऊँचाई सिरोही में (गुरुशिखर 1722 m) व खेड़ब्रह्मा (गुजरात सीमा) से राजस्थान में प्रवेश।',
    udaipur: 'अरावली का सर्वाधिक विस्तार उदयपुर जिले में; स्थानीय नाम "आड़ा-वटा"।',
    ajmer: 'अरावली का न्यूनतम विस्तार व सबसे संकरी चौड़ाई अजमेर में; पुष्कर घाटी = न्यूनतम ऊँचाई बिंदु; सर्वाधिक अंतराल (Gap)।',
    jaipur: 'अरावली की न्यूनतम ऊँचाई जयपुर जिले में (मुख्य चोटियाँ: खो, जयगढ़, नाहरगढ़)।',
    jhunjhunu: 'खेतड़ी/सिंघाना (झुंझुनूं) राजस्थान में अरावली का उत्तर-पूर्वी अंतिम छोर।',
    bundi: 'बूंदी में अरावली को स्थानीय भाषा में "आडावली / आडावाला" कहते हैं।',
  },
  shapes: [
    {
      id: 'aravalli-spine-axis',
      type: 'line',
      label: 'अरावली अक्ष (खेड़ब्रह्मा, सिरोही → खेतड़ी, झुंझुनूं • 550 km)',
      coordinates: [
        [72.85, 24.42], // Khedbrahma / Abu edge (Sirohi)
        [73.5, 24.95],  // Udaipur / Rajsamand
        [74.05, 25.65], // Deogarh / Beawar
        [74.6, 26.45],  // Ajmer / Pushkar
        [75.15, 27.1],  // Sambhar edge
        [75.45, 27.6],  // Sikar
        [75.78, 28.02], // Khetri / Singhana (Jhunjhunu)
      ],
      color: '#B45309',
      width: 4.5,
      glow: true,
      note: 'विश्व की प्राचीनतम वलित (Pre-Cambrian) व वर्तमान में अवशिष्ट पर्वतमाला। SW से NE की ओर जाने पर चौड़ाई व ऊँचाई दोनों घटती हैं!',
    },
    {
      id: 'sambhar-ajmer-gap',
      type: 'polygon',
      label: 'सांभर–अजमेर अंतराल (Gap Zone)',
      coordinates: [
        [
          [74.35, 26.35],
          [75.15, 26.85],
          [74.95, 27.05],
          [74.2, 26.55],
          [74.35, 26.35],
        ],
      ],
      fillColor: '#DC2626',
      fillOpacity: 0.16,
      strokeColor: '#DC2626',
      strokeWidth: 2,
      dashed: true,
      note: 'उत्तरी व मध्य अरावली के मध्य (सांभर–अजमेर क्षेत्र में) सर्वाधिक अंतराल (Gap) विद्यमान है।',
    },
    {
      id: 'pin-khedbrahma',
      type: 'pin',
      label: 'Khedbrahma (Start in RJ)',
      labelHindi: 'खेड़ब्रह्मा (सिरोही — SW प्रारंभ)',
      coordinates: [72.85, 24.42],
      icon: 'peak',
      color: '#047857',
      note: 'राजस्थान में अरावली का प्रवेश बिंदु (सिरोही/गुजरात सीमा) — सर्वाधिक ऊँचाई यहीं।',
    },
    {
      id: 'pin-khetri',
      type: 'pin',
      label: 'Khetri / Singhana (End in RJ)',
      labelHindi: 'खेतड़ी / सिंघाना (झुंझुनूं — NE छोर)',
      coordinates: [75.79, 28.0],
      icon: 'peak',
      color: '#0284C7',
      note: 'राजस्थान में अरावली का उत्तर-पूर्वी अंतिम छोर (इसके आगे रायसीना हिल्स, दिल्ली तक 692 km)।',
    },
    {
      id: 'pin-pushkar-gap',
      type: 'pin',
      label: 'Pushkar Valley (Min Height Pt)',
      labelHindi: 'पुष्कर घाटी (न्यूनतम ऊँचाई बिंदु)',
      coordinates: [74.55, 26.49],
      icon: 'dot',
      color: '#DC2626',
      note: 'अरावली का सबसे संकरा भाग व न्यूनतम ऊँचाई बिंदु (अजमेर)।',
    },
  ],
  labels: [
    {
      id: 'lbl-arabian-father',
      text: 'अरावली का पिता = अरब सागर (मिनिकाय द्वीप)',
      coordinates: [72.4, 24.05],
      color: '#047857',
      size: 'sm',
    },
    {
      id: 'lbl-gradient',
      text: 'SW (चौड़ी/ऊँची) ─── 550 km ───▶ NE (संकरी/नीची)',
      coordinates: [73.9, 25.8],
      color: '#78350F',
      size: 'sm',
      rotate: -48,
    },
    {
      id: 'lbl-gap',
      text: 'सांभर–अजमेर गैप',
      coordinates: [74.7, 26.82],
      color: '#991B1B',
      size: 'sm',
    },
  ],
  legend: [
    { label: 'उत्तरी अरावली (औसत 450 m)', color: '#38BDF8', symbol: 'fill' },
    { label: 'मध्य अरावली (औसत 700 m)', color: '#F59E0B', symbol: 'fill' },
    { label: 'दक्षिणी अरावली (औसत 1,000 m)', color: '#10B981', symbol: 'fill' },
    { label: 'अरावली मुख्य अक्ष (550 km)', color: '#B45309', symbol: 'line' },
    { label: 'सांभर–अजमेर अंतराल (Gap)', color: '#DC2626', symbol: 'dashed-line' },
  ],
  summary:
    'प्री-कैंब्रियन युग में इंडो-ऑस्ट्रेलियन व यूरेशियन प्लेट की हलचल से निर्मित विश्व की प्राचीनतम वलित एवं अवशिष्ट पर्वतमाला। ए. एम. हेरॉन के अनुसार देहली महासमूह (अजबगढ़, अलवर, रायलो) की चट्टानों से निर्मित।',
  notes: [
    {
      heading: '1. विस्तार, दिशा व तुलनाएँ',
      bullets: [
        'कुल लंबाई (पालनपुर, गुजरात → रायसीना हिल्स, दिल्ली): 692 km | राजस्थान में: 550 km (79.48% / ~80%)।',
        'विस्तार: सर्वाधिक उदयपुर | न्यूनतम अजमेर। ऊँचाई: सर्वाधिक सिरोही | न्यूनतम जयपुर (बिंदु: पुष्कर घाटी)।',
        'तुलनाएँ: भारत का अप्लेशियन (समकालीन), अंग = कान (कर्णवत्), वाद्य = तानपुरा/तंदूरा, अबुल फजल = "ऊँट की गर्दन", विष्णु पुराण = परिपत्र, भौगोलिक नाम = मेरु (राजस्थान की रीढ़)।',
      ],
    },
    {
      heading: '2. अरावली के 6 प्रमुख महत्व व विकास कार्यक्रम',
      bullets: [
        'महान जल विभाजक रेखा, मरुस्थलीकरण रोकथाम, नदियों का उद्गम, खनिजों का अजायबघर (धारवाड़), जनजातियों की शरणस्थली व योजना प्रदेश।',
        'कार्यक्रम: अरावली विकास (1974–75, 16 जिले), वृक्षारोपण (1992–2000, जापान OECF, 10 जिले), मगरा क्षेत्र विकास (2005–06, 5 जिले: AJ, PL, RJ, CT, BHW)।',
      ],
    },
  ],
  keyFacts: [
    'देहली महासमूह के 3 शैल समूह (हेरॉन): 1. अजबगढ़, 2. अलवर, 3. रायलो समूह',
    'क्षेत्रीय नाम: उदयपुर = आड़ा-वटा | बूंदी = आडावली/आडावाला | सिरोही = आबू-गुलाब',
    'अरावली के 3 भाग: उत्तरी (सिंघाना→सांभर, 450 m), मध्य (सांभर→देवगढ़, 700 m), दक्षिणी (देवगढ़→खेड़ब्रह्मा, 1000 m)',
  ],
  tricks: [
    {
      title: 'ऊँचाई–विस्तार व 3 विकास कार्यक्रम वर्ष',
      trick: 'विस्तार U-A (उदयपुर Max, अजमेर Min) • ऊँचाई S-J (सिरोही Max, जयपुर Min)',
      breakdown: [
        'विस्तार: U (उदयपुर सर्वाधिक) → A (अजमेर न्यूनतम)',
        'ऊँचाई: S (सिरोही सर्वाधिक) → J (जयपुर न्यूनतम) • बिंदु: पुष्कर घाटी',
        'कार्यक्रम: 1974 (अरावली विकास 16) → 1992 (वृक्षारोपण OECF 10) → 2005 (मगरा 5)',
      ],
    },
  ],
  tags: ['अरावली 550 km', 'देहली महासमूह', 'हेरॉन', 'उत्तरी-मध्य-दक्षिणी', 'सांभर गैप'],
};

import type { MapState } from '@/types/map-state';

export const bangarSubregionsState: MapState = {
  id: 'geo-phys-bangar',
  slug: 'bangar-subregions',
  subject: 'geography',
  topic: 'physical-divisions',
  order: 4,
  title: 'Semi-Arid Rajasthan Bangar (4 Sub-Regions)',
  titleHindi: 'अर्द्ध-शुष्क मरुस्थल (राजस्थान बांगर) के 4 उप-प्रदेश',
  subtitle: '75,000 km² (25–50 cm वर्षा) • घग्घर, शेखावाटी, नागौरी उच्च भूमि (कूबड़ पट्टी) व लूनी बेसिन',
  focus: {
    center: [73.4, 27.1],
    zoom: 6.2,
  },
  showDistrictLabels: true,
  dimOtherDistricts: true,
  districtGroups: [
    {
      id: 'bangar-ghaggar',
      label: '1. घग्घर बेसिन (हरित घाटी / नाली-पाट / सेम)',
      color: '#22C55E',
      fillOpacity: 0.6,
      strokeColor: '#15803D',
      districts: ['sri-ganganagar', 'hanumangarh'],
    },
    {
      id: 'bangar-shekhawati',
      label: '2. शेखावाटी अंतःप्रवाह (तोरावाटी / जोहड़ / बीड़)',
      color: '#F59E0B',
      fillOpacity: 0.58,
      strokeColor: '#B45309',
      districts: ['churu', 'jhunjhunu', 'sikar'],
    },
    {
      id: 'bangar-nagauri',
      label: '3. नागौरी उच्च भूमि (कूबड़ पट्टी / खारी झीलें)',
      color: '#EF4444',
      fillOpacity: 0.56,
      strokeColor: '#991B1B',
      districts: ['nagaur', 'didwana-kuchaman', 'ajmer'],
    },
    {
      id: 'bangar-luni',
      label: '4. लूनी बेसिन / गोड़वाड़ (रोही, छप्पन पहाड़ियाँ, नेहड़ रन)',
      color: '#38BDF8',
      fillOpacity: 0.58,
      strokeColor: '#0284C7',
      districts: ['jodhpur', 'pali', 'beawar', 'balotra', 'barmer', 'jalore'],
    },
  ],
  districtNotes: {
    hanumangarh: 'घग्घर के बहाव क्षेत्र (पाट) को स्थानीय भाषा में "नाली" कहते हैं; सेम (जलबहराव) की समस्या।',
    'sri-ganganagar': 'घग्घर द्वारा लाई उपजाऊ चिकनी मिट्टी = काठी / बग्गी (हरित घाटी प्रदेश)।',
    jhunjhunu: 'कांतली अपवाह क्षेत्र "तोरावाटी" (सीकर–झुंझुनूं); बगड़ बीड़ चारागाह; जोहड़।',
    nagaur: 'जायल (नागौर) से पुष्कर तक फ्लोराइड युक्त "कूबड़ / बांका / हॉच पट्टी" व गोट मांगलोद (जिप्सम)।',
    'didwana-kuchaman': 'डीडवाना, कुचामन, नावा खारे पानी की झीलें + मकराना (विश्व प्रसिद्ध सफेद मार्बल)।',
    balotra: 'मोकलसर से गढ़ सिवाणा तक 56 गोलाकार पहाड़ियाँ ("छप्पन की पहाड़ियाँ"), नाकोड़ा पर्वत (मेवानगर) व पीपलूद (लघु माउंट आबू)।',
    jalore: 'नेहड़ रन (सांचौर–जालौर–बाड़मेर कच्छ से लगा लवणीय दलदल) + ग्रेनाइट/मालानी आग्नेय शैल।',
    beawar: 'सेंदड़ा (ब्यावर) में विशिष्ट सर्पाकार चट्टानें पाई जाती हैं।',
  },
  shapes: [
    {
      id: 'hump-belt-line',
      type: 'line',
      label: 'कूबड़ / बांका / हॉच पट्टी (जायल → पुष्कर)',
      coordinates: [
        [74.18, 27.22], // Jayal (Nagaur)
        [74.38, 26.85],
        [74.55, 26.49], // Pushkar (Ajmer)
      ],
      color: '#DC2626',
      width: 4,
      dashed: [5, 3],
      glow: true,
      note: 'भूमिगत जल में फ्लोराइड की अधिकता से फ्लोरोसिस रोग (दाँत पीले, हड्डियाँ टेढ़ी, कूबड़ निकलना) — जायल से पुष्कर तक।',
    },
    {
      id: 'pin-chhappan-hills',
      type: 'pin',
      label: 'Chhappan Hills & Piplud',
      labelHindi: 'छप्पन की पहाड़ियाँ, नाकोड़ा व पीपलूद',
      coordinates: [72.42, 25.63],
      icon: 'peak',
      color: '#0284C7',
      note: 'मोकलसर से गढ़ सिवाणा (बालोतरा) तक 11 km में 56 गोलाकार ग्रेनाइट पहाड़ियाँ; नाकोड़ा (मेवानगर) व पीपलूद (रेगिस्तान का माउंट आबू)।',
    },
    {
      id: 'pin-nehad-rann',
      type: 'pin',
      label: 'Nehad Rann',
      labelHindi: 'नेहड़ रन (लवणीय दलदल)',
      coordinates: [71.75, 24.78],
      icon: 'lake',
      color: '#0369A1',
      note: 'जालौर व बाड़मेर (सांचौर) क्षेत्र में लूनी मुहाने पर कच्छ के रण से लगा लवणीय दलदली मैदान।',
    },
    {
      id: 'pin-sendra-rocks',
      type: 'pin',
      label: 'Sendra Serpentine Rocks',
      labelHindi: 'सेंदड़ा की सर्पाकार चट्टानें (ब्यावर)',
      coordinates: [74.19, 26.07],
      icon: 'site',
      color: '#7C3AED',
      note: 'ब्यावर जिले के सेंदड़ा में विशिष्ट सर्पाकार आकृति की चट्टानें।',
    },
    {
      id: 'pin-saline-lakes',
      type: 'pin',
      label: 'Saline Lakes Cluster',
      labelHindi: 'सांभर–डीडवाना–कुचामन–नावा–डेगाना',
      coordinates: [74.75, 27.2],
      icon: 'lake',
      color: '#991B1B',
      note: 'नागौरी उच्च भूमि (औसत ऊँचाई 300–500 मी) बालूका स्तूपों से मुक्त है व सर्वाधिक खारे पानी की झीलें यहीं हैं।',
    },
  ],
  labels: [
    {
      id: 'lbl-ghaggar-sub',
      text: '1. घग्घर (काठी / नाली / सेम)',
      coordinates: [73.95, 29.55],
      color: '#15803D',
      size: 'sm',
    },
    {
      id: 'lbl-shekhawati-sub',
      text: '2. शेखावाटी (तोरावाटी / जोहड़)',
      coordinates: [75.15, 28.05],
      color: '#92400E',
      size: 'sm',
    },
    {
      id: 'lbl-hump-sub',
      text: 'कूबड़ पट्टी (फ्लोराइड)',
      coordinates: [74.75, 26.85],
      color: '#991B1B',
      size: 'sm',
      rotate: -52,
    },
  ],
  rivers: [
    {
      id: 'river-luni',
      name: 'Luni River',
      nameHindi: 'लूनी (नाग पहाड़)',
      color: '#0284C7',
      origin: [74.58, 26.46], // Nag Pahar, Ajmer
      waypoints: [
        [74.2, 26.2],   // Beawar/Ajmer border
        [73.55, 25.98], // Pali
        [72.6, 25.88],  // Jodhpur/Balotra
        [72.18, 25.75], // Balotra (turns saline after here)
        [71.65, 25.15], // Barmer
        [71.6, 24.65],  // Sanchore/Jalore -> Rann
      ],
      width: 3.2,
    },
    {
      id: 'river-ghaggar',
      name: 'Ghaggar River',
      nameHindi: 'घग्घर (नाली)',
      color: '#15803D',
      origin: [74.55, 29.48], // Tibbi / Hanumangarh entry
      waypoints: [
        [74.25, 29.55], // Hanumangarh
        [73.8, 29.32],  // Suratgarh (SG)
        [73.22, 29.18], // Anupgarh
      ],
      width: 3,
    },
  ],
  legend: [
    { label: '1. घग्घर बेसिन (SG, HG)', color: '#22C55E', symbol: 'fill' },
    { label: '2. शेखावाटी प्रदेश (CH, JJ, SK)', color: '#F59E0B', symbol: 'fill' },
    { label: '3. नागौरी उच्च भूमि (NG, DK, AJ)', color: '#EF4444', symbol: 'fill' },
    { label: '4. लूनी बेसिन / गोड़वाड़ (35,000 km²)', color: '#38BDF8', symbol: 'fill' },
    { label: 'कूबड़ / बांका पट्टी (जायल → पुष्कर)', color: '#DC2626', symbol: 'dashed-line' },
  ],
  summary:
    '25 cm और 50 cm समवर्षा रेखा के मध्य 75,000 km² क्षेत्रफल वाला भू-भाग राजस्थान बांगर (प्राचीन अनुपजाऊ जलोढ़ मिट्टी) कहलाता है, जिसे उत्तर से दक्षिण 4 उप-प्रदेशों में बाँटा गया है।',
  notes: [
    {
      heading: '1. घग्घर व शेखावाटी की स्थानीय शब्दावली',
      bullets: [
        'घग्घर: नाली/पाट (बहाव क्षेत्र), काठी/बग्गी (उपजाऊ चिकनी मिट्टी), सेम (नहरी जलबहराव)।',
        'शेखावाटी (चूने की परत से आंतरिक प्रवाह, ~450 m): तोरावाटी (कांतली क्षेत्र), जोहड़ (कच्चे कुएँ), नाडा (पक्के कुएँ), सर (मानसूनी तालाब — सालासर, जसवंतसर), बीड़ (चारागाह — बगड़, फतेहपुर)।',
      ],
    },
    {
      heading: '2. नागौरी उच्च भूमि की 3 श्रेणियाँ व लूनी स्थलाकृतियाँ',
      bullets: [
        'जायल श्रेणी (फ्लोराइड जल — कूबड़ पट्टी) | मकराना श्रेणी (सफेद मार्बल) | गोट मांगलोद श्रेणी (जिप्सम)।',
        'लूनी बेसिन: रोही मैदान (लूनी–अरावली के मध्य उपजाऊ क्षेत्र), काला-भूरा डूंगर (पूर्वी सीमा पाली), इन्सेलबर्ग (द्वीपीय पर्वत — जालौर/बाड़मेर), बजादा/जलोढ़ पंख।',
      ],
    },
  ],
  keyFacts: [
    'अंतर स्पष्ट रखें: "छप्पन की पहाड़ियाँ" = बालोतरा (मोकलसर–सिवाणा), जबकि "छप्पन का मैदान" = बांसवाड़ा–प्रतापगढ़!',
    'जालौर में ग्रेनाइट उद्योग: मालानी आग्नेय शैल समूह (रायोलाइट्स व ग्रेनाइट) की प्रचुरता के कारण।',
  ],
  tricks: [
    {
      title: 'बांगर के 4 उप-भाग (उत्तर → दक्षिण) व नागौर की 3 श्रेणियाँ',
      trick: 'घ-शे-ना-लू | नागौर में ज-म-गो (फ्लोराइड-मार्बल-जिप्सम)',
      breakdown: [
        'घ: घग्घर (SG, HG) → शे: शेखावाटी (CH, JJ, SK) → ना: नागौरी (NG, DK) → लू: लूनी/गोड़वाड़',
        'ज-म-गो: जायल (फ्लोराइड), मकराना (मार्बल), गोट मांगलोद (जिप्सम)',
      ],
    },
  ],
  tags: ['बांगर', 'घग्घर', 'शेखावाटी', 'कूबड़ पट्टी', 'लूनी गोड़वाड़', 'छप्पन पहाड़ियाँ'],
};

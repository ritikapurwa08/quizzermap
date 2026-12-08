import type { MapState } from '@/types/map-state';

export const greatBoundaryFaultState: MapState = {
  id: 'geo-phys-gbf',
  slug: 'great-boundary-fault',
  subject: 'geography',
  topic: 'physical-divisions',
  order: 10,
  title: 'Great Boundary Fault (GBF)',
  titleHindi: 'महान सीमांत भ्रंश (GBF)',
  subtitle: 'पृष्ठ 36 मानचित्र आधारित • अरावली व विंध्याचल का संधि स्थल • विश्व धरोहर भू-वैज्ञानिक स्थल',
  focus: {
    center: [76.1, 25.7],
    zoom: 7.1,
  },
  showDistrictLabels: true,
  dimOtherDistricts: true,
  districtGroups: [
    {
      id: 'gbf-belt',
      label: 'महान सीमांत भ्रंश (GBF) विस्तार के 7 जिले',
      color: '#F59E0B',
      fillOpacity: 0.64,
      strokeColor: '#B45309',
      districts: [
        'chittorgarh',
        'bhilwara',
        'bundi',
        'kota',
        'sawai-madhopur',
        'karauli',
        'dholpur',
      ],
    },
    {
      id: 'vindhyan-hadoti',
      label: 'दक्षिण-पूर्वी हाड़ौती / विंध्यन विस्तार (BR, JW)',
      color: '#8B5CF6',
      fillOpacity: 0.44,
      strokeColor: '#6D28D9',
      districts: ['baran', 'jhalawar'],
    },
  ],
  districtNotes: {
    chittorgarh: 'बेगूँ (चित्तौड़गढ़) से महान सीमांत भ्रंश का दक्षिण-पश्चिमी प्रारंभ।',
    bhilwara: 'भीलवाड़ा–बूंदी सीमा के सहारे अरावली/भीलवाड़ा क्रेटन व विंध्यन क्रम का संधि स्थल।',
    bundi: 'सतूर (बूंदी) के पास GBF का सर्वाधिक स्पष्ट भू-आकृतिक प्रमाण मिलता है।',
    kota: 'उत्तरी कोटा से गुजरती भ्रंश पट्टी।',
    'sawai-madhopur': 'अरावली व विंध्याचल पर्वतमालाओं का मिलन बिंदु (रणथंभौर क्षेत्र)।',
    karauli: 'सपोटरा (करौली) क्षेत्र में विंध्यन बलुआ पत्थर कगार।',
    dholpur: 'GBF का उत्तर-पूर्वी छोर (धौलपुर रेड स्टोन क्षेत्र)।',
  },
  shapes: [
    {
      id: 'gbf-fault-axis',
      type: 'line',
      label: 'महान सीमांत भ्रंश रेखा (GBF — बेगूँ → धौलपुर)',
      coordinates: [
        [74.78, 24.92], // Begun (Chittorgarh)
        [75.25, 25.18], // Bhilwara edge
        [75.78, 25.52], // Satur (Bundi) / N. Kota
        [76.35, 25.98], // Sawai Madhopur
        [76.92, 26.35], // Sapotra (Karauli)
        [77.82, 26.68], // Dholpur
      ],
      color: '#DC2626',
      width: 4.5,
      dashed: [8, 4],
      glow: true,
      note: 'प्राचीन वलित अरावली व विंध्याचल पर्वतमालाओं के मिलन / संधि स्थल पर स्थित यह भ्रंश विश्व धरोहर भू-वैज्ञानिक स्थल में शामिल किया गया है।',
    },
    {
      id: 'pin-begun-start',
      type: 'pin',
      label: 'Begun (Chittorgarh)',
      labelHindi: 'बेगूँ (चित्तौड़गढ़ — SW प्रारंभ)',
      coordinates: [74.98, 24.98],
      icon: 'site',
      color: '#B45309',
      note: 'चित्तौड़गढ़ (बेगूँ) व भीलवाड़ा क्षेत्र से GBF का विस्तार।',
    },
    {
      id: 'pin-satur-bundi',
      type: 'pin',
      label: 'Satur (Bundi) / N. Kota',
      labelHindi: 'सतूर (बूंदी) व उत्तरी कोटा',
      coordinates: [75.85, 25.55],
      icon: 'peak',
      color: '#DC2626',
      note: 'बूंदी (सतूर) व उत्तरी कोटा में GBF का मुख्य कगार क्षेत्र।',
    },
    {
      id: 'pin-ranthambore',
      type: 'pin',
      label: 'Ranthambore & Sapotra',
      labelHindi: 'रणथंभौर (SM) व सपोटरा (KL)',
      coordinates: [76.55, 26.15],
      icon: 'fort',
      color: '#B45309',
      note: 'सवाई माधोपुर (रणथंभौर) व करौली (सपोटरा) होते हुए धौलपुर तक।',
    },
  ],
  labels: [
    {
      id: 'lbl-gbf-axis',
      text: 'महान सीमांत भ्रंश (GBF)',
      subtext: 'अरावली ✕ विंध्याचल संधि',
      coordinates: [76.1, 25.95],
      color: '#991B1B',
      size: 'md',
      rotate: -34,
    },
    {
      id: 'lbl-aravalli-side',
      text: '← अरावली पूर्व (प्राचीन वलित)',
      coordinates: [74.85, 25.8],
      color: '#334155',
      size: 'sm',
    },
    {
      id: 'lbl-vindhyan-side',
      text: 'हाड़ौती उत्तर-पश्चिम (विंध्यन) →',
      coordinates: [76.55, 24.95],
      color: '#5B21B6',
      size: 'sm',
    },
  ],
  legend: [
    { label: 'GBF के 7 जिले (बेगूँ से धौलपुर)', color: '#F59E0B', symbol: 'fill' },
    { label: 'संलग्न हाड़ौती पठार (BR, JW)', color: '#8B5CF6', symbol: 'fill' },
    { label: 'महान सीमांत भ्रंश रेखा (Fault Line)', color: '#DC2626', symbol: 'dashed-line' },
    { label: 'प्रमुख संधि बिंदु', color: '#B45309', symbol: 'pin' },
  ],
  summary:
    'जहाँ प्राचीन वलित पर्वतमाला अरावली तथा विंध्याचल पर्वत आपस में मिलते हैं, उस संधि स्थल (भ्रंश क्षेत्र) को महान सीमांत भ्रंश (GBF) कहा जाता है। यह अरावली के पूर्व व हाड़ौती के उत्तर-पश्चिम में स्थित है।',
  notes: [
    {
      heading: '1. विस्तार क्षेत्र (7 जिले — SW से NE)',
      bullets: [
        'चित्तौड़गढ़ (बेगूँ) → भीलवाड़ा → बूंदी (सतूर) → कोटा (उत्तरी कोटा) → सवाई माधोपुर → करौली (सपोटरा) → धौलपुर।',
        'भू-वैज्ञानिक महत्व के कारण इसे विश्व धरोहर स्थल (Geo-heritage) में शामिल किया गया है।',
      ],
    },
  ],
  keyFacts: [
    'स्थिति: अरावली के पूर्व में तथा हाड़ौती पठार के उत्तर-पश्चिम में',
    'प्रकार: Reverse / Thrust Fault (विंध्यन अवसादी और अरावली कायांतरित शैलों की सीमा)',
  ],
  tricks: [
    {
      title: 'GBF के 7 जिले (SW → NE क्रम)',
      trick: 'चि-भी बू-को-स-क-धौ',
      breakdown: [
        'चि: चित्तौड़गढ़ (बेगूँ) | भी: भीलवाड़ा | बू: बूंदी (सतूर)',
        'को: कोटा (उत्तरी) | स: सवाई माधोपुर | क: करौली (सपोटरा) | धौ: धौलपुर',
      ],
    },
  ],
  tags: ['GBF', 'महान सीमांत भ्रंश', 'बेगूँ', 'सतूर', 'सपोटरा', 'धौलपुर'],
};

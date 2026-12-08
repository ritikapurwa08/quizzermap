import { DISTRICTS_BY_SLUG, RAJASTHAN_41_DISTRICTS } from './districts41';
import type { DistrictSlug } from '@/types/map-state';

export interface RajasthanPlaceEntry {
  name: string;
  nameHindi: string;
  districtSlug: DistrictSlug;
  coordinates: [number, number]; // [lng, lat]
  category: 'temple' | 'fort' | 'peak' | 'lake' | 'dam' | 'site';
}

export const RAJASTHAN_PLACE_GAZETTEER: RajasthanPlaceEntry[] = [
  { name: 'Haldeshwar Mahadev, Piplood', nameHindi: 'हल्देश्वर महादेव, पीपलूद (लघु माउंट आबू)', districtSlug: 'balotra', coordinates: [72.43, 25.62], category: 'temple' },
  { name: 'Nakoda Parvat (Mewanagar)', nameHindi: 'नाकोड़ा पर्वत (मेवानगर)', districtSlug: 'balotra', coordinates: [72.16, 25.78], category: 'temple' },
  { name: 'Siwana Fort (Chhappan Hills)', nameHindi: 'सिवाणा दुर्ग (छप्पन की पहाड़ियाँ)', districtSlug: 'balotra', coordinates: [72.42, 25.65], category: 'fort' },
  { name: 'Pachpadra Salt Lake', nameHindi: 'पचपदरा झील', districtSlug: 'balotra', coordinates: [72.21, 25.92], category: 'lake' },
  { name: 'Sam Sand Dunes', nameHindi: 'सम (वनस्पति रहित)', districtSlug: 'jaisalmer', coordinates: [70.51, 26.83], category: 'site' },
  { name: 'Akal Wood Fossil Park', nameHindi: 'आकल वुड फॉसिल पार्क', districtSlug: 'jaisalmer', coordinates: [71.03, 26.82], category: 'site' },
  { name: 'Chandan Tube Well', nameHindi: 'चांदन नलकूप (थार का घड़ा)', districtSlug: 'jaisalmer', coordinates: [71.32, 26.99], category: 'lake' },
  { name: 'Tanot Mata Temple', nameHindi: 'तनोट माता मंदिर', districtSlug: 'jaisalmer', coordinates: [70.35, 27.79], category: 'temple' },
  { name: 'Sonar Fort (Jaisalmer)', nameHindi: 'सोनार दुर्ग (त्रिकूट पहाड़ी)', districtSlug: 'jaisalmer', coordinates: [70.91, 26.91], category: 'fort' },
  { name: 'Bap Boulder Bed', nameHindi: 'बाप बोल्डर बेड', districtSlug: 'phalodi', coordinates: [72.34, 27.37], category: 'site' },
  { name: 'Mehrangarh Fort', nameHindi: 'मेहरानगढ़ दुर्ग (चिड़ियाटूक)', districtSlug: 'jodhpur', coordinates: [73.02, 26.29], category: 'fort' },
  { name: 'Osian Temples', nameHindi: 'ओसियाँ मंदिर (राजस्थान का भुवनेश्वर)', districtSlug: 'jodhpur', coordinates: [72.91, 26.73], category: 'temple' },
  { name: 'Karni Mata, Deshnok', nameHindi: 'करणी माता (देशनोक)', districtSlug: 'bikaner', coordinates: [73.34, 27.79], category: 'temple' },
  { name: 'Junagarh Fort', nameHindi: 'जूनागढ़ दुर्ग', districtSlug: 'bikaner', coordinates: [73.32, 28.02], category: 'fort' },
  { name: 'Kolayat Lake', nameHindi: 'कोलायत झील', districtSlug: 'bikaner', coordinates: [72.95, 27.84], category: 'lake' },
  { name: 'Kalibangan', nameHindi: 'कालीबंगा (हड़प्पा स्थल)', districtSlug: 'hanumangarh', coordinates: [74.13, 29.47], category: 'site' },
  { name: 'Bhatner Fort', nameHindi: 'भटनेर दुर्ग', districtSlug: 'hanumangarh', coordinates: [74.33, 29.58], category: 'fort' },
  { name: 'Hindumalkot', nameHindi: 'हिन्दुमलकोट', districtSlug: 'sri-ganganagar', coordinates: [73.92, 30.05], category: 'site' },
  { name: 'Tal Chhapar Sanctuary', nameHindi: 'तालछापर अभयारण्य', districtSlug: 'churu', coordinates: [74.43, 27.81], category: 'site' },
  { name: 'Khatu Shyam Ji', nameHindi: 'खाटू श्याम जी', districtSlug: 'sikar', coordinates: [75.4, 27.36], category: 'temple' },
  { name: 'Harshnath Temple', nameHindi: 'हर्षनाथ मंदिर (हर्ष की पहाड़ी)', districtSlug: 'sikar', coordinates: [75.17, 27.51], category: 'temple' },
  { name: 'Raghunathgarh Peak', nameHindi: 'रघुनाथगढ़ चोटी (1055m)', districtSlug: 'sikar', coordinates: [75.34, 27.66], category: 'peak' },
  { name: 'Ganeshwar Civilization', nameHindi: 'गणेश्वर (ताम्रयुगीन जननी)', districtSlug: 'sikar', coordinates: [75.82, 27.67], category: 'site' },
  { name: 'Khetri Copper Belt', nameHindi: 'खेतड़ी ताम्र क्षेत्र', districtSlug: 'jhunjhunu', coordinates: [75.79, 28.0], category: 'site' },
  { name: 'Bairath (Viratnagar)', nameHindi: 'बैराठ (विराटनगर)', districtSlug: 'kotputli-behror', coordinates: [76.18, 27.45], category: 'site' },
  { name: 'Neemrana Stepwell / Fort', nameHindi: 'नीमराणा', districtSlug: 'kotputli-behror', coordinates: [76.38, 27.98], category: 'fort' },
  { name: 'Sariska / Kakanwadi', nameHindi: 'सरिस्का व काकनबाड़ी', districtSlug: 'alwar', coordinates: [76.42, 27.32], category: 'fort' },
  { name: 'Bhangarh Fort', nameHindi: 'भानगढ़ दुर्ग', districtSlug: 'alwar', coordinates: [76.29, 27.09], category: 'fort' },
  { name: 'Amer Fort', nameHindi: 'आमेर दुर्ग (कालीखोह पहाड़ी)', districtSlug: 'jaipur', coordinates: [75.85, 26.98], category: 'fort' },
  { name: 'Jaigarh Fort', nameHindi: 'जयगढ़ दुर्ग (चील का टीला)', districtSlug: 'jaipur', coordinates: [75.84, 26.98], category: 'fort' },
  { name: 'Sambhar Salt Lake', nameHindi: 'सांभर झील', districtSlug: 'jaipur', coordinates: [75.08, 26.92], category: 'lake' },
  { name: 'Deeg Jal Mahal', nameHindi: 'डीग के जल महल', districtSlug: 'deeg', coordinates: [77.33, 27.47], category: 'fort' },
  { name: 'Keoladeo National Park', nameHindi: 'केवलादेव राष्ट्रीय उद्यान', districtSlug: 'bharatpur', coordinates: [77.52, 27.16], category: 'lake' },
  { name: 'Lohagarh Fort', nameHindi: 'लोहागढ़ दुर्ग', districtSlug: 'bharatpur', coordinates: [77.49, 27.22], category: 'fort' },
  { name: 'Kailadevi Temple', nameHindi: 'कैलादेवी मंदिर (त्रिकूट पर्वत)', districtSlug: 'karauli', coordinates: [76.9, 26.34], category: 'temple' },
  { name: 'Ranthambore Fort', nameHindi: 'रणथंभौर दुर्ग', districtSlug: 'sawai-madhopur', coordinates: [76.45, 26.02], category: 'fort' },
  { name: 'Bisalpur Dam', nameHindi: 'बीसलपुर बाँध', districtSlug: 'tonk', coordinates: [75.46, 25.92], category: 'dam' },
  { name: 'Pushkar Lake & Brahma Temple', nameHindi: 'पुष्कर झील व ब्रह्मा मंदिर', districtSlug: 'ajmer', coordinates: [74.55, 26.49], category: 'temple' },
  { name: 'Taragarh Fort (Ajmer)', nameHindi: 'तारागढ़ / अजयमेरु दुर्ग', districtSlug: 'ajmer', coordinates: [74.62, 26.44], category: 'fort' },
  { name: 'Todgarh (Goramji)', nameHindi: 'टॉडगढ़ / गोरमजी (934m)', districtSlug: 'beawar', coordinates: [74.02, 25.73], category: 'peak' },
  { name: 'Makrana Marble', nameHindi: 'मकराना संगमरमर', districtSlug: 'didwana-kuchaman', coordinates: [74.72, 27.04], category: 'site' },
  { name: 'Didwana Lake', nameHindi: 'डीडवाना झील', districtSlug: 'didwana-kuchaman', coordinates: [74.57, 27.4], category: 'lake' },
  { name: 'Guru Shikhar (Mount Abu)', nameHindi: 'गुरुशिखर (1722m)', districtSlug: 'sirohi', coordinates: [72.78, 24.65], category: 'peak' },
  { name: 'Dilwara Jain Temples', nameHindi: 'दिलवाड़ा जैन मंदिर', districtSlug: 'sirohi', coordinates: [72.72, 24.61], category: 'temple' },
  { name: 'Sundha Mata Temple', nameHindi: 'सुंधा माता मंदिर (991m)', districtSlug: 'jalore', coordinates: [72.37, 24.83], category: 'temple' },
  { name: 'Jawai Dam', nameHindi: 'जवाई बाँध (मारवाड़ का अमृत सरोवर)', districtSlug: 'pali', coordinates: [73.15, 25.08], category: 'dam' },
  { name: 'Ranakpur Jain Temple', nameHindi: 'रणकपुर जैन मंदिर', districtSlug: 'pali', coordinates: [73.47, 25.12], category: 'temple' },
  { name: 'Kumbhalgarh Fort', nameHindi: 'कुंभलगढ़ दुर्ग', districtSlug: 'rajsamand', coordinates: [73.59, 25.15], category: 'fort' },
  { name: 'Rajsamand Lake', nameHindi: 'राजसमंद झील (नौचौकी पाल)', districtSlug: 'rajsamand', coordinates: [73.88, 25.07], category: 'lake' },
  { name: 'Pichola Lake (Udaipur)', nameHindi: 'पिछोला झील', districtSlug: 'udaipur', coordinates: [73.68, 24.57], category: 'lake' },
  { name: 'Ahar Civilization', nameHindi: 'आहड़ (ताम्रवती नगरी)', districtSlug: 'udaipur', coordinates: [73.73, 24.59], category: 'site' },
  { name: 'Jaisamand (Dhebar) Lake', nameHindi: 'जयसमंद झील (ढेबर)', districtSlug: 'salumber', coordinates: [73.96, 24.24], category: 'lake' },
  { name: 'Chittorgarh Fort (Mesa)', nameHindi: 'चित्तौड़गढ़ दुर्ग (मेसा पठार)', districtSlug: 'chittorgarh', coordinates: [74.64, 24.89], category: 'fort' },
  { name: 'Rana Pratap Sagar Dam', nameHindi: 'राणा प्रताप सागर बाँध', districtSlug: 'chittorgarh', coordinates: [75.58, 24.92], category: 'dam' },
  { name: 'Mandalgarh / Bijolia', nameHindi: 'बिजोलिया (ऊपरमाल)', districtSlug: 'bhilwara', coordinates: [75.33, 25.16], category: 'site' },
  { name: 'Mahi Bajaj Sagar Dam', nameHindi: 'माही बजाज सागर बाँध', districtSlug: 'banswara', coordinates: [74.54, 23.62], category: 'dam' },
  { name: 'Beneshwar Dham', nameHindi: 'बेणेश्वर धाम (सोम-माही-जाखम)', districtSlug: 'dungarpur', coordinates: [74.22, 23.81], category: 'temple' },
  { name: 'Sita Mata Sanctuary', nameHindi: 'सीतामाता अभयारण्य', districtSlug: 'pratapgarh', coordinates: [74.47, 24.21], category: 'site' },
  { name: 'Taragarh (Bundi)', nameHindi: 'तारागढ़ दुर्ग (बूंदी)', districtSlug: 'bundi', coordinates: [75.64, 25.45], category: 'fort' },
  { name: 'Jawahar Sagar / Kota Barrage', nameHindi: 'कोटा बैराज व चंबल', districtSlug: 'kota', coordinates: [75.82, 25.17], category: 'dam' },
  { name: 'Gagron Fort', nameHindi: 'गागरोन दुर्ग (जल दुर्ग)', districtSlug: 'jhalawar', coordinates: [76.19, 24.63], category: 'fort' },
  { name: 'Ramgarh Meteorite Crater', nameHindi: 'रामगढ़ क्रेटर झील', districtSlug: 'baran', coordinates: [76.62, 25.33], category: 'lake' },
  { name: 'Shergarh Fort (Koshvardhan)', nameHindi: 'शेरगढ़ दुर्ग (कोशवर्धन)', districtSlug: 'baran', coordinates: [76.53, 24.75], category: 'fort' },
];

/**
 * Parses coordinate strings like "25.62, 72.43" or "25.62° N, 72.43° E" into [lng, lat].
 * Returns null if not a coordinate string or outside Rajasthan bounds.
 */
export function parseLatLongInput(input: string): [number, number] | null {
  const nums = input.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  const a = parseFloat(nums[0]);
  const b = parseFloat(nums[1]);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;

  // Auto-detect [lat, lng] vs [lng, lat] for Rajasthan (lat ~ 22..31, lng ~ 69..79)
  let lat = a;
  let lng = b;
  if (a > 65 && b < 35) {
    lng = a;
    lat = b;
  }
  if (lat < 22 || lat > 31.5 || lng < 68 || lng > 79.5) return null;
  return [lng, lat];
}

/**
 * Finds the closest district for a given [lng, lat] coordinate.
 */
export function findNearestDistrictSlug(coords: [number, number]): DistrictSlug {
  const [lng, lat] = coords;
  let best = RAJASTHAN_41_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of RAJASTHAN_41_DISTRICTS) {
    const insideBbox =
      lng >= d.bbox[0] && lng <= d.bbox[2] && lat >= d.bbox[1] && lat <= d.bbox[3];
    const dx = d.center[0] - lng;
    const dy = d.center[1] - lat;
    const dist = dx * dx + dy * dy - (insideBbox ? 0.25 : 0);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best.slug as DistrictSlug;
}

/**
 * Resolves a place name (e.g. "Haldeshwar Mahadev, Piplood, Balotra") or Lat/Long input
 * against the curated gazetteer or district centers.
 */
export function lookupRajasthanPlace(query: string): {
  label: string;
  labelHindi: string;
  coordinates: [number, number];
  districtSlug: DistrictSlug;
  category: RajasthanPlaceEntry['category'];
  source: 'coordinates' | 'gazetteer' | 'district-fallback';
} | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const parsedCoords = parseLatLongInput(trimmed);
  if (parsedCoords) {
    const districtSlug = findNearestDistrictSlug(parsedCoords);
    return {
      label: `${parsedCoords[1].toFixed(3)}°N, ${parsedCoords[0].toFixed(3)}°E`,
      labelHindi: `${parsedCoords[1].toFixed(2)}°N, ${parsedCoords[0].toFixed(2)}°E (${DISTRICTS_BY_SLUG[districtSlug]?.nameHindi ?? districtSlug})`,
      coordinates: parsedCoords,
      districtSlug,
      category: 'site',
      source: 'coordinates',
    };
  }

  const tokens = trimmed
    .toLowerCase()
    .split(/[,\s]+/)
    .filter((t) => t.length >= 2);

  let bestPlace: RajasthanPlaceEntry | null = null;
  let bestScore = 0;

  for (const place of RAJASTHAN_PLACE_GAZETTEER) {
    const hay = `${place.name} ${place.nameHindi} ${place.districtSlug}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (hay.includes(tok)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestPlace = place;
    }
  }

  if (bestPlace && bestScore >= 1) {
    return {
      label: bestPlace.name,
      labelHindi: bestPlace.nameHindi,
      coordinates: bestPlace.coordinates,
      districtSlug: bestPlace.districtSlug,
      category: bestPlace.category,
      source: 'gazetteer',
    };
  }

  // Fallback: match any district name mentioned in the query
  for (const d of RAJASTHAN_41_DISTRICTS) {
    const hay = `${d.name} ${d.nameHindi} ${d.slug}`.toLowerCase();
    if (tokens.some((t) => hay.includes(t))) {
      return {
        label: trimmed,
        labelHindi: trimmed,
        coordinates: d.center,
        districtSlug: d.slug as DistrictSlug,
        category: 'site',
        source: 'district-fallback',
      };
    }
  }

  return null;
}

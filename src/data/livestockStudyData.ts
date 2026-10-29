export interface BreedInfo {
  id: string;
  name: string;
  nameHindi: string;
  category: 'cow' | 'sheep' | 'goat' | 'horse' | 'camel' | 'buffalo' | 'poultry';
  origin: string;
  districts: string[];
  keyFeatures: string[];
  breedingCenter?: string;
  utility: string;
  trickOrTag?: string;
}

export interface InstituteInfo {
  id: string;
  name: string;
  nameHindi: string;
  category: 'institute' | 'breeding_center' | 'dairy' | 'landmark' | 'genetic';
  animal: string;
  district: string;
  districtHindi: string;
  location: string;
  establishedYear?: string;
  coordinates: [number, number];
  highlights: string[];
}

export interface DistrictLivestockProfile {
  districtName: string;
  districtHindi: string;
  slug: string;
  density: number; // animals per sq km
  densityCategory: 'very_high' | 'high' | 'medium' | 'low';
  totalLivestockRank?: 'max' | 'min' | 'normal';
  highlights: string[];
  nativeBreeds: string[];
  centersAndInstitutes: string[];
  dairyPlants: string[];
  rpscPoints: string[];
  center: [number, number];
}

export interface SchemeInfo {
  name: string;
  nameHindi: string;
  startYear: string;
  targetAnimal: string;
  provisions: string[];
  financialRatioOrSubsidy?: string;
}

export interface MnemonicTrick {
  title: string;
  trickSentence: string;
  animal: string;
  explanation: { letterOrWord: string; breed: string; detail: string }[];
}

export interface ForeignBreedInfo {
  name: string;
  nameHindi: string;
  originCountry: string;
  rajasthanDistribution: string;
  utility: string;
}

export interface VocabularyItem {
  term: string;
  meaning: string;
  note?: string;
}

// 1. STATEWIDE MACRO STATISTICS (20th Census 2019 & Economic Survey)
export const RAJASTHAN_LIVESTOCK_MACRO = {
  title: 'राजस्थान पशु संपदा एवं पशुपालन सांख्यिकी (20वीं पशुगणना 2019)',
  gsvaContribution: '48.58%',
  gsvaSectorBreakdown: {
    livestock: '48.58%',
    crops: '44.53%',
    forestry: '6.40%',
    fisheries: '0.49%'
  },
  gsdpDirectShare: '10% - 11%',
  woolMonopoly: {
    nationalProductionShare: '30% से 40%',
    nationalRank: 'प्रथम (1st Rank)',
    largestMandi: 'बीकानेर (एशिया की सबसे बड़ी ऊन मंडी)'
  },
  departments: {
    pashupalanDept: 'स्थापना: 1957 (जयपुर), कार्य संचालन: 1958 से',
    gopalanDept: 'मध्य प्रदेश के बाद देश का दूसरा राज्य जिसके पास अलग गोपालन मंत्रालय है'
  },
  censusHistory: [
    { label: 'प्रथम पशुगणना', year: '1919–1920', note: 'रियासती काल में जयपुर, जोधपुर, कोटा, बूंदी आदि में' },
    { label: 'स्वतंत्र भारत की प्रथम', year: '1951', note: 'क्रम में 7वीं पशुगणना' },
    { label: 'नस्लवार प्रथम गणना', year: '2007', note: '18वीं पशुगणना' },
    { label: 'प्रथम डिजिटल पशुगणना', year: '2019', note: '20वीं पशुगणना (टैबलेट से संकलित)' }
  ],
  totalLivestock: {
    census2012: '5.77 करोड़',
    census2019: '5.68 करोड़',
    change: '-1.66% की कमी (9.31 लाख पशु कम हुए)',
    nationalRank: 'द्वितीय (2nd Rank in India)',
    nationalShare: '10.60% (देश के कुल पशुधन का हिस्सा)',
    firstRankInIndia: 'उत्तर प्रदेश (1st)'
  },
  density: {
    current2019: 166, // per sq km
    previous2012: 169,
    change: 'प्रति वर्ग किमी 3 पशुओं की कमी',
    highestDistricts: [
      { name: 'डूंगरपुर', density: 433, note: 'राज्य में सर्वाधिक पशुघनत्व' },
      { name: 'बांसवाड़ा', density: 386, note: 'द्वितीय स्थान' },
      { name: 'दौसा', density: 308, note: 'तृतीय स्थान' },
      { name: 'जयपुर', density: 208, note: 'चतुर्थ स्थान' }
    ],
    lowestDistricts: [
      { name: 'जैसलमेर', density: 62, note: 'राज्य में न्यूनतम पशुघनत्व' },
      { name: 'बीकानेर', density: 90, note: 'द्वितीय न्यूनतम' },
      { name: 'बारां', density: 110, note: 'तृतीय न्यूनतम' },
      { name: 'चूरू', density: 117, note: 'चतुर्थ न्यूनतम' }
    ],
    trickHigh: 'डूबा दो जयपुर को (डूंगरपुर, बांसवाड़ा, दौसा, जयपुर)',
    trickLow: 'जे बीबा चुरू जाती (जैसलमेर, बीकानेर, बारां, चूरू)'
  },
  meatTerminology: [
    { animal: 'बकरी', meat: 'चेवण (Chevon)' },
    { animal: 'भेड़', meat: 'मटन (Mutton)' },
    { animal: 'मुर्गी', meat: 'चिकन (Chicken)' },
    { animal: 'गाय / भैंस', meat: 'बीफ (Beef) / बफन (Buffen)' },
    { animal: 'सूअर', meat: 'पोर्क (Pork)' }
  ],
  animalShareTable: [
    { animal: 'बकरी (Goat)', stateShare: '36.70% (सर्वाधिक)', indiaRank: 'प्रथम (1st)', nationalShare: '14.00%', change: '-3.81% (कमी)' },
    { animal: 'गौवंश (Cow)', stateShare: '27.47%', indiaRank: 'छठा (6th)', nationalShare: '7.20%', change: '+4.41% (वृद्धि)' },
    { animal: 'भैंस (Buffalo)', stateShare: '24.10%', indiaRank: 'द्वितीय (2nd)', nationalShare: '12.47%', change: '+5.53% (सर्वाधिक वृद्धि)' },
    { animal: 'भेड़ (Sheep)', stateShare: '13.91%', indiaRank: 'चौथा (4th)', nationalShare: '10.64%', change: '-12.95% (कमी)' },
    { animal: 'ऊँट (Camel)', stateShare: '2.13 लाख', indiaRank: 'प्रथम (84.43% एकाधिकार)', nationalShare: '84.43%', change: '-34.69% (तीव्र कमी)' },
    { animal: 'गधा (Donkey)', stateShare: '—', indiaRank: 'प्रथम (1st)', nationalShare: '18.91%', change: '-71.31% (सर्वाधिक % गिरावट)' },
    { animal: 'घोड़ा (Horse)', stateShare: '—', indiaRank: 'तीसरा (3rd)', nationalShare: '9.90%', change: '-10.85% (कमी)' }
  ],
  descendingOrder: 'बकरी > गाय > भैंस > भेड़ > ऊँट'
};

// 2. MAJOR BREED DETAILS
export const LIVESTOCK_BREEDS: BreedInfo[] = [
  // --- COW BREEDS ---
  {
    id: 'rathi',
    name: 'Rathi',
    nameHindi: 'राठी गाय (राजस्थान की कामधेनु)',
    category: 'cow',
    origin: 'लाल सिंधी व साहीवाल का संकरण (थारपारकर का भी प्रभाव)',
    districts: ['Bikaner', 'Sri Ganganagar', 'Anupgarh', 'Jaisalmer', 'Churu'],
    keyFeatures: [
      'राजस्थान में सर्वाधिक दूध देने वाली स्वदेशी देशी नस्ल',
      'डेयरी उद्योग के विकास के लिए सबसे उपयुक्त नस्ल',
      'इसके बैलों में भारवहन व कार्य क्षमता अपेक्षाकृत कम होती है'
    ],
    breedingCenter: 'नोहर (हनुमानगढ़)',
    utility: 'दुधारू (Milch Breed)',
    trickOrTag: 'राजस्थान की कामधेनु'
  },
  {
    id: 'tharparkar',
    name: 'Tharparkar',
    nameHindi: 'थारपारकर (मालाणी / उजली सिंधी / थारी)',
    category: 'cow',
    origin: 'सिंध का थारपारकर जिला व बाड़मेर का मालाणी क्षेत्र',
    districts: ['Jaisalmer', 'Barmer', 'Balotra', 'Phalodi', 'Jodhpur', 'Bikaner'],
    keyFeatures: [
      'सर्वश्रेष्ठ द्वि-प्रयोजनी नस्ल — गायें दुग्ध उत्पादन में श्रेष्ठ और बैल कृषि व भारवहन में सक्षम',
      'पूर्णतः सफेद/हल्का स्लेटी रंग, सूखा सहिष्णु',
      'कठिन मरुस्थलीय जलवायु के प्रति अनुकूलन तथा रोग प्रतिरोधक क्षमता सर्वाधिक'
    ],
    breedingCenter: 'चांदन गाँव (जैसलमेर)',
    utility: 'द्वि-प्रयोजनी (Dual Purpose)'
  },
  {
    id: 'kankrej',
    name: 'Kankrej',
    nameHindi: 'कांकरेज',
    category: 'cow',
    origin: 'कच्छ का रण एवं बनासकांठा का कंक तालुका',
    districts: ['Barmer', 'Sanchore', 'Jalore', 'Sirohi', 'Pali', 'Jodhpur'],
    keyFeatures: [
      'गायों में सबसे भारी कद-काठी वाली नस्ल',
      'बड़े और घुमावदार सींग, अपनी विशिष्ट \'सवाई चाल\' के लिए विख्यात',
      'उत्कृष्ट द्वि-प्रयोजनी नस्ल — अच्छा दुग्ध उत्पादन और इसके बैल अत्यधिक मजबूत भारवाहक'
    ],
    breedingCenter: 'चौहटन (बाड़मेर)',
    utility: 'द्वि-प्रयोजनी (Dual Purpose)',
    trickOrTag: 'सवाई चाल'
  },
  {
    id: 'gir',
    name: 'Gir',
    nameHindi: 'गिर (रेंडा / अजमेरा / देसान / काठियावाड़ी)',
    category: 'cow',
    origin: 'गुजरात के काठियावाड़ प्रायद्वीप का गिर वन क्षेत्र',
    districts: ['Ajmer', 'Bhilwara', 'Chittorgarh', 'Pali', 'Beawar', 'Kekri'],
    keyFeatures: [
      'उभरा हुआ माथा, लंबे लटके हुए मुड़े हुए पत्तीनुमा कान',
      'राज्य की प्रमुख दुधारू नस्ल (उच्च दुग्ध उत्पादन)',
      'इसके बैल दौड़ अथवा कृषि खेलों हेतु उपयुक्त नहीं माने जाते'
    ],
    breedingCenter: 'डग (झालावाड़) एवं रामसर (अजमेर)',
    utility: 'दुधारू (Milch Breed)'
  },
  {
    id: 'nagori',
    name: 'Nagori',
    nameHindi: 'नागौरी',
    category: 'cow',
    origin: 'नागौर जिले का सुहालक प्रदेश',
    districts: ['Nagaur', 'Didwana-Kuchaman', 'Jodhpur', 'Phalodi', 'Bikaner'],
    keyFeatures: [
      'भारत की सर्वश्रेष्ठ भारवाहक नस्ल',
      'बैल अत्यधिक फुर्तीले, चुस्त, मजबूत कद-काठी वाले (हल जोतने व गाड़ी खींचने में सर्वश्रेष्ठ)',
      'गायों का दुग्ध उत्पादन मध्यम होता है'
    ],
    breedingCenter: 'नागौर',
    utility: 'भारवाहक (Draught Breed)',
    trickOrTag: 'सुहालक प्रदेश'
  },
  {
    id: 'sanchori',
    name: 'Sanchori',
    nameHindi: 'सांचौरी',
    category: 'cow',
    origin: 'सांचौर, जालौर, सिरोही, पाली',
    districts: ['Sanchore', 'Jalore', 'Sirohi', 'Pali', 'Udaipur'],
    keyFeatures: [
      'शारीरिक रूप से कांकरेज नस्ल से मिलती-जुलती',
      'दक्षिण-पश्चिमी राजस्थान में स्थानीय डेयरी उत्पादन के लिए प्रसिद्ध'
    ],
    breedingCenter: 'सांचौर',
    utility: 'दुधारू व स्थानीय डेयरी'
  },
  {
    id: 'malwi',
    name: 'Malwi',
    nameHindi: 'मालवी',
    category: 'cow',
    origin: 'मालवा प्रदेश (मध्य प्रदेश सीमा)',
    districts: ['Jhalawar', 'Baran', 'Kota', 'Chittorgarh', 'Pratapgarh', 'Banswara'],
    keyFeatures: [
      'छोटा कद, ठोस बदन और स्लेटी रंग',
      'बैल शांत स्वभाव एवं भारी बोझ ढोने वाले अच्छे भारवाहक'
    ],
    breedingCenter: 'डग (झालावाड़)',
    utility: 'भारवाहक (Draught Breed)'
  },
  {
    id: 'mewati',
    name: 'Mewati',
    nameHindi: 'मेवाती (काठी / कोठी)',
    category: 'cow',
    origin: 'मेवात क्षेत्र (अलवर, भरतपुर, डीग)',
    districts: ['Alwar', 'Bharatpur', 'Deeg', 'Khairthal-Tijara', 'Kotputli-Behror'],
    keyFeatures: [
      'हरियाणवी, गिर एवं नागौरी नस्ल का सम्मिश्रण',
      'सीधे खड़े सींग और सफेद रंग; कृषि कार्यों और भारी बोझ खींचने में शक्तिशाली बैल'
    ],
    breedingCenter: 'कुम्हेर (डीग)',
    utility: 'भारवाहक एवं कृषि'
  },
  {
    id: 'hariyanvi',
    name: 'Hariyanvi',
    nameHindi: 'हरियाणवी',
    category: 'cow',
    origin: 'रोहतक, हिसार, गुरुग्राम (हरियाणा सीमा)',
    districts: ['Sikar', 'Jhunjhunu', 'Churu', 'Hanumangarh', 'Neem Ka Thana', 'Alwar'],
    keyFeatures: [
      'माथा चपटा, बीच में उभार, सींग छोटे व पतले',
      'उत्तम द्वि-प्रयोजनी नस्ल (दूध एवं हल जोतने दोनों हेतु उपयोगी)'
    ],
    breedingCenter: 'कुम्हेर (डीग)',
    utility: 'द्वि-प्रयोजनी (Dual Purpose)'
  },

  // --- SHEEP BREEDS ---
  {
    id: 'chokla',
    name: 'Chokla',
    nameHindi: 'चोकला (भारत की मेरिनो / शेखावाटी / छापर)',
    category: 'sheep',
    origin: 'शेखावाटी क्षेत्र',
    districts: ['Sikar', 'Churu', 'Jhunjhunu', 'Neem Ka Thana', 'Bikaner'],
    keyFeatures: [
      'सर्वश्रेष्ठ किस्म की बारीक कालीन ऊन प्राप्त होती है',
      'ऑस्ट्रेलिया की प्रसिद्ध मेरिनो भेड़ से तुलना (भारत की मेरिनो)',
      'चेहरा सामान्यतः गहरे भूरे या काले रंग का'
    ],
    breedingCenter: 'अनुसंधान केंद्र: बीकानेर',
    utility: 'सर्वोत्तम कालीन ऊन',
    trickOrTag: 'भारतीय मेरिनो'
  },
  {
    id: 'nali',
    name: 'Nali',
    nameHindi: 'नाली',
    category: 'sheep',
    origin: 'घग्घर नदी का प्रवाह क्षेत्र ("नाली" क्षेत्र)',
    districts: ['Sri Ganganagar', 'Hanumangarh', 'Anupgarh', 'Churu', 'Jhunjhunu'],
    keyFeatures: [
      'ऊन का रेशा लंबा होता है',
      'ऊन का उपयोग मोटे गलीचे और मजबूत कालीन बनाने में',
      'पीले रंग का चेहरा तथा मध्यम कद-काठी'
    ],
    utility: 'गलीचा ऊन'
  },
  {
    id: 'sonadi',
    name: 'Sonadi',
    nameHindi: 'सोनाड़ी (चनोथर)',
    category: 'sheep',
    origin: 'दक्षिणी राजस्थान',
    districts: ['Udaipur', 'Dungarpur', 'Banswara', 'Pratapgarh', 'Chittorgarh', 'Salumbar'],
    keyFeatures: [
      'अत्यंत लंबे लटके हुए कान जो चरते समय भूमि को स्पर्श करते हैं (\'चनोथर\')',
      'द्वि-प्रयोजनी नस्ल (दूध एवं मांस दोनों)',
      'मोटी व खुरदरी ऊन (दरियां व कंबल हेतु)'
    ],
    breedingCenter: 'अनुसंधान केंद्र: चित्तौड़गढ़',
    utility: 'दूध, मांस एवं दरियां',
    trickOrTag: 'चनोथर'
  },
  {
    id: 'magra',
    name: 'Magra',
    nameHindi: 'मगरा (बीकानेरी चोकला / चकरी)',
    category: 'sheep',
    origin: 'बीकानेर, फलौदी, नागौर',
    districts: ['Bikaner', 'Jaisalmer', 'Phalodi', 'Nagaur', 'Churu'],
    keyFeatures: [
      'भेड़ों में सर्वाधिक मांस देने वाली नस्ल',
      'आंखों के चारों ओर भूरे/काले घेरे होने के कारण \'चकरी\' उपनाम',
      'कालीन उद्योग हेतु उपयोगी ऊन'
    ],
    breedingCenter: 'अनुसंधान केंद्र: बीकानेर',
    utility: 'मांस व कालीन ऊन'
  },
  {
    id: 'marwari_sheep',
    name: 'Marwari Sheep',
    nameHindi: 'मारवाड़ी भेड़',
    category: 'sheep',
    origin: 'मारवाड़ एवं पश्चिमी राजस्थान',
    districts: ['Jodhpur', 'Barmer', 'Balotra', 'Pali', 'Nagaur', 'Jalore'],
    keyFeatures: [
      'राजस्थान में संख्या की दृष्टि से सर्वाधिक (राज्य की कुल भेड़ों का लगभग 45%)',
      'राज्य की सबसे प्राचीन नस्ल; रोग प्रतिरोधक क्षमता सर्वाधिक',
      'लंबी दूरी तक चलने व घुमक्कड़ रेवड़ सहन करने में सक्षम; चेहरा पूरी तरह काला'
    ],
    breedingCenter: 'अनुसंधान केंद्र: जोधपुर एवं जैसलमेर',
    utility: 'ऊन एवं रोग प्रतिरोधक क्षमता'
  },
  {
    id: 'jaisalmeri_sheep',
    name: 'Jaisalmeri Sheep',
    nameHindi: 'जैसलमेरी भेड़',
    category: 'sheep',
    origin: 'जैसलमेर व बाड़मेर',
    districts: ['Jaisalmer', 'Barmer', 'Jodhpur'],
    keyFeatures: [
      'राजस्थान में प्रति भेड़ सर्वाधिक ऊन देने वाली नस्ल (3 से 4 किग्रा प्रतिवर्ष)',
      'बड़े आकार की भेड़, रेगिस्तानी शुष्क जलवायु को आसानी से सहन कर सकती है'
    ],
    utility: 'सर्वाधिक ऊन उत्पादक'
  },
  {
    id: 'malpuri',
    name: 'Malpuri',
    nameHindi: 'मालपुरी (अविका नगरी / देशी नस्ल)',
    category: 'sheep',
    origin: 'मालपुरा (टोंक)',
    districts: ['Tonk', 'Jaipur', 'Dausa', 'Sawai Madhopur', 'Ajmer'],
    keyFeatures: [
      'स्थानीय भाषा में \'देशी नस्ल\' भी कहा जाता है',
      'मोटी और खुरदरी ऊन (गलीचे, नमदे और मोटे कंबल हेतु)',
      'केंद्रीय भेड़ एवं ऊन अनुसंधान संस्थान (CSWRI), अविकानगर द्वारा विकसित एवं उन्नत'
    ],
    breedingCenter: 'अनुसंधान केंद्र: जयपुर एवं टोंक (अविकानगर)',
    utility: 'नमदे, कंबल व गलीचा'
  },
  {
    id: 'pugal',
    name: 'Pugal',
    nameHindi: 'पूगल',
    category: 'sheep',
    origin: 'पूगल तहसील (बीकानेर)',
    districts: ['Bikaner', 'Jaisalmer', 'Barmer', 'Phalodi'],
    keyFeatures: [
      'मटन (मांस) एवं मध्यम श्रेणी की कालीन ऊन दोनों के लिए उपयोगी',
      'भूरे रंग का चेहरा जिसके ऊपर पीली पट्टियां दिखाई देती हैं'
    ],
    breedingCenter: 'अनुसंधान केंद्र: बीकानेर',
    utility: 'मांस व कालीन ऊन'
  },
  {
    id: 'kheri',
    name: 'Kheri',
    nameHindi: 'खेरी भेड़',
    category: 'sheep',
    origin: 'जोधपुर, नागौर, डीडवाना-कुचामन एवं पाली',
    districts: ['Jodhpur', 'Nagaur', 'Didwana-Kuchaman', 'Pali'],
    keyFeatures: [
      'यह नस्ल सफेद ऊन के लिए विशेष रूप से प्रसिद्ध है',
      'प्रायः व्यावसायिक रूप से चरने वाले घुमक्कड़ रेवड़ों में पाई जाती है',
      'कठिन मरुस्थलीय व अर्ध-शुष्क परिस्थितियों में जीवित रहने की उच्च क्षमता'
    ],
    utility: 'सफेद ऊन व घुमक्कड़ रेवड़',
    trickOrTag: 'सफेद ऊन'
  },
  {
    id: 'bagri',
    name: 'Bagri',
    nameHindi: 'बागड़ी भेड़',
    category: 'sheep',
    origin: 'अलवर, भरतपुर, डीग, खैरथल-तिजारा',
    districts: ['Alwar', 'Khairthal-Tijara', 'Bharatpur', 'Deeg', 'Kotputli-Behror'],
    keyFeatures: [
      'इसका 75% मुंह काला होता है तथा शेष शरीर सफेद होता है',
      'पूर्वी राजस्थान के मेवात क्षेत्र में अनुकूलित स्थानीय नस्ल'
    ],
    utility: 'स्थानीय ऊन व मटन',
    trickOrTag: '75% मुंह काला'
  },

  // --- GOAT BREEDS ---
  {
    id: 'jakhrana',
    name: 'Jakhrana',
    nameHindi: 'जखराना (अलवरी / जकराना)',
    category: 'goat',
    origin: 'जखराना गाँव (अलवर / कोटपूतली-बहरोड़)',
    districts: ['Alwar', 'Khairthal-Tijara', 'Kotputli-Behror', 'Deeg', 'Bharatpur'],
    keyFeatures: [
      'राजस्थान में सर्वाधिक दूध देने वाली बकरी की श्रेष्ठ नस्ल',
      'बड़े आकार की बकरी, पूरा शरीर काला, मुंह तथा कानों पर हल्के सफेद/भूरे धब्बे',
      'दूध और मांस दोनों की दृष्टि से राज्य की सबसे उत्तम नस्ल'
    ],
    utility: 'सर्वाधिक दुग्ध उत्पादन',
    trickOrTag: 'दूध की रानी'
  },
  {
    id: 'jamnapari',
    name: 'Jamnapari',
    nameHindi: 'जमनापारी (जमनापुरी)',
    category: 'goat',
    origin: 'यमुना नदी कछार (हाड़ौती क्षेत्र में बहुतायत)',
    districts: ['Kota', 'Bundi', 'Baran', 'Jhalawar'],
    keyFeatures: [
      'विशालकाय एवं \'जादुई नस्ल\' के नाम से प्रसिद्ध',
      'कान अत्यधिक लंबे, लटके हुए और मुड़े; नाक उभरी हुई (रोमन नाक)',
      'दुग्ध एवं मांस दोनों उत्पादन हेतु विख्यात द्वि-प्रयोजनी नस्ल'
    ],
    utility: 'द्वि-प्रयोजनी (विशालकाय)',
    trickOrTag: 'रोमन नाक'
  },
  {
    id: 'barbari',
    name: 'Barbari',
    nameHindi: 'बारबरी (बरबरी)',
    category: 'goat',
    origin: 'पूर्वी अफ्रीका बरबरा (पूर्वी राजस्थान अनुकूलित)',
    districts: ['Bharatpur', 'Dholpur', 'Karauli', 'Sawai Madhopur', 'Alwar'],
    keyFeatures: [
      'सबसे सुंदर नस्ल मानी जाती है; छोटा और गठीला शरीर, छोटे खड़े सींग',
      'सर्वाधिक प्रजनन क्षमता; प्रायः जुड़वां बच्चे देने की प्रवृत्ति',
      'घरों में बांधकर आसानी से पाली जा सकती है, इसलिए \'शहरी बकरी\' कहते हैं'
    ],
    utility: 'शहरी बकरी (सुंदर नस्ल)',
    trickOrTag: 'शहरी बकरी'
  },
  {
    id: 'sirohi',
    name: 'Sirohi',
    nameHindi: 'सिरोही',
    category: 'goat',
    origin: 'सिरोही जिला',
    districts: ['Sirohi', 'Jalore', 'Sanchore', 'Udaipur', 'Rajsamand', 'Pali'],
    keyFeatures: [
      'शारीरिक रूप से सबसे भारी नस्ल',
      'मुख्य रूप से मांस उत्पादन के लिए सबसे उपयुक्त',
      'शरीर पर हल्के भूरे रंग के धब्बे (चितकबरे)'
    ],
    utility: 'मांस उत्पादन (Heavy Weight)'
  },
  {
    id: 'shekhawati_goat',
    name: 'Shekhawati Goat',
    nameHindi: 'शेखावाटी बकरी',
    category: 'goat',
    origin: 'शेखावाटी',
    districts: ['Sikar', 'Churu', 'Jhunjhunu', 'Neem Ka Thana'],
    keyFeatures: [
      'बिना सींग वाली (Polled) बकरी',
      'काजरी (CAZRI, जोधपुर) के वैज्ञानिकों द्वारा शोध एवं संकरण से विकसित',
      'दुग्ध उत्पादन अच्छा'
    ],
    utility: 'सींग रहित (Polled)',
    trickOrTag: 'CAZRI द्वारा विकसित'
  },
  {
    id: 'marwari_goat',
    name: 'Marwari Goat',
    nameHindi: 'मारवाड़ी बकरी',
    category: 'goat',
    origin: 'पश्चिमी राजस्थान',
    districts: ['Barmer', 'Balotra', 'Jodhpur', 'Phalodi', 'Jaisalmer', 'Bikaner', 'Pali'],
    keyFeatures: [
      'राज्य में संख्या की दृष्टि से सर्वाधिक पाई जाने वाली बकरी',
      'रोग प्रतिरोधक क्षमता सर्वाधिक; विषम मरुस्थलीय परिस्थितियों को सहन करने में सक्षम',
      'मुख्य रूप से मांस उत्पादन के लिए विख्यात'
    ],
    utility: 'सर्वाधिक संख्या व मांस'
  },
  {
    id: 'lohi',
    name: 'Lohi',
    nameHindi: 'लोही',
    category: 'goat',
    origin: 'उत्तर-पश्चिमी राजस्थान',
    districts: ['Sri Ganganagar', 'Hanumangarh', 'Anupgarh', 'Bikaner'],
    keyFeatures: [
      'बकरियों में सर्वाधिक मांस देने वाली नस्ल',
      'इसका शारीरिक ढांचा बड़ा और चौड़ा होता है'
    ],
    utility: 'सर्वाधिक मांस'
  },
  {
    id: 'parbatsari',
    name: 'Parbatsari',
    nameHindi: 'परबतसरी',
    category: 'goat',
    origin: 'परबतसर (डीडवाना-कुचामन)',
    districts: ['Didwana-Kuchaman', 'Nagaur', 'Ajmer', 'Tonk'],
    keyFeatures: [
      'हरियाणा व पंजाब की \'बीटल\' नस्ल तथा राजस्थान की \'सिरोही\' नस्ल का संकरण',
      'अत्यधिक पौष्टिक दूध देने वाली नस्ल'
    ],
    utility: 'पौष्टिक दुग्ध उत्पादन'
  },
  {
    id: 'gujari',
    name: 'Gujari',
    nameHindi: 'गुजरी बकरी',
    category: 'goat',
    origin: 'जयपुर, दौसा, टोंक एवं मध्यवर्ती जिले',
    districts: ['Jaipur', 'Dausa', 'Tonk', 'Ajmer'],
    keyFeatures: [
      'सिरोही नस्ल से मिलती-जुलती मध्यम कद की दुधारू बकरी',
      'मध्य राजस्थान के ग्रामीण अंचलों में अच्छी दुग्ध उत्पादकता'
    ],
    utility: 'दुग्ध उत्पादन (मध्यम कद)'
  },

  // --- HORSE BREEDS ---
  {
    id: 'malani_horse',
    name: 'Malani Horse',
    nameHindi: 'मालाणी घोड़ा',
    category: 'horse',
    origin: 'गुड़ामालानी (बाड़मेर) एवं सिवाना (बालोतरा)',
    districts: ['Barmer', 'Balotra'],
    keyFeatures: [
      'राजस्थान में घोड़ों की सर्वश्रेष्ठ नस्ल मानी जाती है',
      'सवारी और कलाबाजियों के लिए पूरे देश में विख्यात'
    ],
    utility: 'सर्वश्रेष्ठ सवारी व कलाबाजी'
  },
  {
    id: 'marwari_horse',
    name: 'Marwari Horse',
    nameHindi: 'मारवाड़ी घोड़ा',
    category: 'horse',
    origin: 'पश्चिमी राजस्थान',
    districts: ['Jodhpur', 'Barmer', 'Balotra', 'Jaisalmer', 'Bikaner'],
    keyFeatures: [
      'मजबूत कद-काठी, कान अंदर की ओर मुड़े हुए जो आपस में लगभग स्पर्श करते हैं',
      'तेज दौड़ने एवं घुड़दौड़ के लिए अत्यधिक उपयोगी'
    ],
    utility: 'घुड़दौड़ व सहनशीलता'
  },
  {
    id: 'kathiawadi_horse',
    name: 'Kathiawadi Horse',
    nameHindi: 'काठियावाड़ी घोड़ा',
    category: 'horse',
    origin: 'अरबी व सिंधी नस्ल का सम्मिश्रण (गुजरात सीमावर्ती)',
    districts: ['Barmer', 'Sanchore', 'Jalore'],
    keyFeatures: [
      'इसका सिर अरबी घोड़े जैसा सुडौल होता है',
      'लंबी दूरी की यात्रा व युद्ध अश्व के रूप में प्रसिद्ध'
    ],
    utility: 'सवारी'
  },

  // --- POULTRY BREEDS (कुक्कुट) ---
  {
    id: 'aseel',
    name: 'Aseel',
    nameHindi: 'असील मुर्गी (देशी नस्ल)',
    category: 'poultry',
    origin: 'राजस्थान व भारत की प्राचीन देशी नस्ल',
    districts: ['Banswara', 'Dungarpur', 'Udaipur'],
    keyFeatures: [
      'अपनी आक्रामकता एवं लड़ाई (कॉक फाइटिंग) के लिए प्रसिद्ध नस्ल',
      'मजबूत गठीला शरीर, मजबूत पंजे व उच्च रोग प्रतिरोधक क्षमता'
    ],
    utility: 'लड़ाई व देशी मांस (कॉक फाइटिंग)',
    trickOrTag: 'लड़ाई हेतु प्रसिद्ध'
  },
  {
    id: 'barsa',
    name: 'Barsa',
    nameHindi: 'बरसा मुर्गी (देशी नस्ल)',
    category: 'poultry',
    origin: 'दक्षिणी राजस्थान',
    districts: ['Banswara', 'Udaipur'],
    keyFeatures: [
      'स्थानीय देशी नस्ल, कठोर वातावरण में सहज अनुकूलन'
    ],
    utility: 'देशी अंडा व मांस'
  },
  {
    id: 'white_leghorn',
    name: 'White Leghorn',
    nameHindi: 'व्हाइट लेगहॉर्न (विदेशी नस्ल)',
    category: 'poultry',
    origin: 'इटली / विदेशी संवर्धित',
    districts: ['Ajmer', 'Jaipur'],
    keyFeatures: [
      'विश्व एवं राजस्थान में सर्वाधिक अंडा उत्पादन करने वाली नस्ल',
      'अजमेर (\'अंडों की टोकरी\') के कुक्कुट फार्मों में सर्वाधिक संवर्धित'
    ],
    utility: 'सर्वाधिक अंडा उत्पादन',
    trickOrTag: 'सर्वाधिक अंडा उत्पादन'
  },
  {
    id: 'rhode_island_red',
    name: 'Rhode Island Red',
    nameHindi: 'रोड आइलैंड रेड (विदेशी नस्ल)',
    category: 'poultry',
    origin: 'संयुक्त राज्य अमेरिका (USA)',
    districts: ['Ajmer', 'Jaipur', 'Banswara'],
    keyFeatures: [
      'उत्कृष्ट द्वि-प्रयोजनी नस्ल (उच्च अंडा एवं उत्तम मांस उत्पादन)',
      'गहरे लाल-भूरे रंग के पंख व मजबूत कद-काठी'
    ],
    utility: 'द्वि-प्रयोजनी (अंडा + मांस)'
  }
];

// 3. KEY SCHEMES (परीक्षा विशेष सरकारी योजनाएं)
export const LIVESTOCK_SCHEMES: SchemeInfo[] = [
  {
    name: 'Mukhyamantri Dugdh Utpadak Sambal Yojana',
    nameHindi: 'मुख्यमंत्री दुग्ध उत्पादक संबल योजना',
    startYear: '1 फरवरी 2019',
    targetAnimal: 'दुधारू पशु (सहकारी डेयरी)',
    provisions: [
      'सहकारी डेयरी (सरस) में दूध सप्लाई करने वाले पशुपालकों को देय अनुदान राशि ₹2 प्रति लीटर से बढ़ाकर ₹5 प्रति लीटर की गई',
      'राज्य भर के लाखों दुग्ध उत्पादक पशुपालक सीधे लाभांवित'
    ],
    financialRatioOrSubsidy: '₹5 प्रति लीटर सीधा अनुदान'
  },
  {
    name: 'Mukhyamantri Pashudhan Nishulk Dawa Yojana',
    nameHindi: 'मुख्यमंत्री पशुधन निःशुल्क दवा योजना',
    startYear: '15 अगस्त 2012',
    targetAnimal: 'सभी पशु',
    provisions: [
      'राज्य के सभी राजकीय पशु चिकित्सालयों में आवश्यक दवाइयाँ एवं टीके निःशुल्क उपलब्ध करवाना'
    ]
  },
  {
    name: 'Mukhyamantri Kamdhenu Bima Yojana',
    nameHindi: 'मुख्यमंत्री कामधेनु बीमा योजना',
    startYear: '6 सितंबर 2023',
    targetAnimal: 'दुधारू गाय व भैंस',
    provisions: [
      'प्रति परिवार अधिकतम 2 दुधारू पशुओं (गाय/भैंस) का बीमा',
      'प्रति पशु अधिकतम ₹40,000 तक का निःशुल्क बीमा कवर',
      '₹8 लाख तक की वार्षिक आय वाले परिवारों के लिए प्रीमियम पूर्णतः निःशुल्क'
    ],
    financialRatioOrSubsidy: '₹40,000 प्रति पशु बीमा कवर'
  },
  {
    name: 'Mukhyamantri Mangla Pashu Bima Yojana',
    nameHindi: 'मुख्यमंत्री मंगला पशु बीमा योजना',
    startYear: 'बजट 2024-25',
    targetAnimal: 'गाय, भैंस, भेड़, बकरी, ऊँट/ऊँटनी',
    provisions: [
      'प्रत्येक परिवार से 1 पशु का बीमा निःशुल्क तथा शेष पर अनुदान राशि को बढ़ाकर 75% किया गया'
    ],
    financialRatioOrSubsidy: '1 पशु पूर्णतः मुफ्त + 75% अनुदान'
  },
  {
    name: 'Avika Kavach Bima Yojana',
    nameHindi: 'अविका कवच बीमा योजना',
    startYear: '2004-05 (पुनः संशोधित 2017)',
    targetAnimal: 'भेड़',
    provisions: [
      'भेड़ों की अप्राकृतिक मृत्यु (दुर्घटना, रोग, आपदा) पर भेड़पालकों को वित्तीय सुरक्षा',
      'प्रीमियम सब्सिडी: SC/ST/BPL वर्ग हेतु 80% तथा सामान्य वर्ग हेतु 70% अनुदान'
    ],
    financialRatioOrSubsidy: '80% (SC/ST/BPL) व 70% अनुदान'
  },
  {
    name: 'Nandi Gaushala Jan Sahbhagita Yojana',
    nameHindi: 'नंदी गौशाला जनसहभागिता योजना',
    startYear: '23 अगस्त 2019',
    targetAnimal: 'बेसहारा नंदी / सांड',
    provisions: [
      'प्रत्येक पंचायत समिति स्तर पर आवारा व बेसहारा नंदी/सांडों के पुनर्वास हेतु नंदी गौशालाओं की स्थापना',
      'वित्तीय अनुपात: 90% राजकीय सहायता तथा 10% संस्था/जनसहभागिता (90:10)'
    ],
    financialRatioOrSubsidy: '90:10 (सरकार : संस्था)'
  },
  {
    name: 'Gaushala Biogas Sahbhagita Yojana',
    nameHindi: 'गौशाला बायोगैस सहभागिता योजना',
    startYear: '1 अप्रैल 2018',
    targetAnimal: 'गौशालाएं',
    provisions: [
      'संयंत्र लागत का 50% या अधिकतम ₹40 लाख तक का सरकारी अनुदान'
    ],
    financialRatioOrSubsidy: '50% या अधिकतम ₹40 लाख'
  },
  {
    name: 'Gopal Yojana',
    nameHindi: 'गोपाल योजना',
    startYear: '2 अक्टूबर 1990 (वित्तीय वर्ष 1990-91)',
    targetAnimal: 'देशी गोवंश संवर्धन',
    provisions: [
      'दक्षिणी-पूर्वी राजस्थान के 10 जिलों में प्रारंभ',
      'शिक्षित ग्रामीण युवाओं (\'गोपाल\') को कृत्रिम गर्भाधान व प्राथमिक चिकित्सा में प्रशिक्षित कर देशी नस्ल सुधार व स्वरोजगार सृजन'
    ]
  },
  {
    name: 'Avika Credit Card Yojana',
    nameHindi: 'अविका क्रेडिट कार्ड योजना',
    startYear: '2004-05',
    targetAnimal: 'भेड़पालक',
    provisions: [
      'भेड़पालकों को रियायती ब्याज दर पर ऋण सुविधा उपलब्ध कराना',
      'चारा-दाना, दवाइयों एवं नस्ल संवर्धन लागत की पूर्ति हेतु आसान संस्थागत वित्त'
    ],
    financialRatioOrSubsidy: 'रियायती ब्याज ऋण'
  },
  {
    name: 'PPR-CP Program',
    nameHindi: 'पीपीआर-सीपी (PPR-CP) टीकाकरण कार्यक्रम',
    startYear: 'राज्यव्यापी सतत',
    targetAnimal: 'भेड़ एवं बकरी',
    provisions: [
      '\'पेस्टे डेस पेटिटिस रूमिनेंट्स\' (PPR) रोग नियंत्रण हेतु भेड़ों और बकरियों के लिए राज्यव्यापी व्यापक टीकाकरण',
      'संक्रामक बीमारियों से पशु मृत्यु दर घटाने और उत्पादकता बढ़ाने हेतु'
    ],
    financialRatioOrSubsidy: '100% निःशुल्क सरकारी टीकाकरण'
  },
  {
    name: 'Pratham Bhed Evam Bakri Prajanan Niti',
    nameHindi: 'प्रथम भेड़ एवं बकरी प्रजनन नीति (2013)',
    startYear: 'वर्ष 2013',
    targetAnimal: 'भेड़ एवं बकरी',
    provisions: [
      'राजस्थान सरकार द्वारा छोटे जुगाली करने वाले पशुओं के लिए जारी पहली राज्य नीति',
      'जखराना, सिरोही, मारवाड़ी बकरियों व चोकला, सोनाड़ी, मारवाड़ी भेड़ों के संवर्धन व कृत्रिम गर्भाधान पर विशेष बल'
    ]
  },
  {
    name: 'Kadaknath Yojana',
    nameHindi: 'कड़कनाथ योजना (बांसवाड़ा)',
    startYear: 'विशेष जनजातीय योजना',
    targetAnimal: 'कड़कनाथ मुर्गी',
    provisions: [
      'आदिवासियों की आजीविका एवं पोषण संवर्धन हेतु बांसवाड़ा से कड़कनाथ मुर्गी पालन की शुरुआत',
      'काला मांस व औषधीय गुणों से युक्त कड़कनाथ चूजों व आहार का वितरण'
    ]
  }
];

// 4. LIVESTOCK MNEMONIC TRICKS (परीक्षा ट्रिक्स)
export const LIVESTOCK_MNEMONICS: MnemonicTrick[] = [
  {
    title: 'भेड़ संपदा की नस्लें याद रखने की ट्रिक',
    trickSentence: 'नाम सोचो बापू मगर मारवाड़ी जैसा',
    animal: 'sheep',
    explanation: [
      { letterOrWord: 'ना', breed: 'नाली', detail: 'घग्घर नदी प्रवाह क्षेत्र (गंगानगर, हनुमानगढ़) — लंबे रेशे वाली मजबूत कालीन ऊन' },
      { letterOrWord: 'म', breed: 'मालपुरी', detail: 'टोंक, जयपुर (अविका नगरी / देशी नस्ल) — मोटी खुरदरी ऊन (नमदे, कंबल)' },
      { letterOrWord: 'सो', breed: 'सोनाड़ी (चनोथर)', detail: 'दक्षिणी राजस्थान (उदयपुर, बांसवाड़ा, डूंगरपुर) — चरते समय कान जमीन छूते हैं' },
      { letterOrWord: 'चो', breed: 'चोकला', detail: 'शेखावाटी — "भारत की मेरिनो", सर्वश्रेष्ठ बारीक कालीन ऊन' },
      { letterOrWord: 'बा', breed: 'बागड़ी', detail: 'अलवर, भरतपुर, डीग — 75% मुंह काला, शेष शरीर सफेद' },
      { letterOrWord: 'पू', breed: 'पूगल', detail: 'पूगल तहसील (बीकानेर) — मटन व कालीन ऊन, पीली पट्टियों वाला चेहरा' },
      { letterOrWord: 'मगर', breed: 'मगरा (चकरी)', detail: 'बीकानेर, फलौदी — भेड़ों में सर्वाधिक मांस देने वाली, आंखों के चारों ओर घेरे' },
      { letterOrWord: 'मारवाड़ी', breed: 'मारवाड़ी', detail: 'मारवाड़ — राज्य की कुल भेड़ों का 45%, सबसे प्राचीन नस्ल, सर्वाधिक रोग प्रतिरोधक क्षमता' },
      { letterOrWord: 'जैसा', breed: 'जैसलमेरी', detail: 'जैसलमेर — प्रति भेड़ सर्वाधिक ऊन देने वाली नस्ल (3 से 4 किग्रा/वर्ष)' }
    ]
  },
  {
    title: 'बकरी की नस्लें याद रखने की ट्रिक',
    trickSentence: 'अजब-सी मार शैलो पर',
    animal: 'goat',
    explanation: [
      { letterOrWord: 'अ', breed: 'अलवरी / जखराना', detail: 'अलवर, कोटपूतली — राज्य में सर्वाधिक दूध देने वाली श्रेष्ठ नस्ल' },
      { letterOrWord: 'ज', breed: 'जमनापारी (जमनापुरी)', detail: 'हाड़ौती (कोटा, झालावाड़) — जादुई विशालकाय नस्ल, उभरी हुई रोमन नाक, लंबे कान' },
      { letterOrWord: 'ब', breed: 'बारबरी', detail: 'पूर्वी राजस्थान — सबसे सुंदर नस्ल, शहरी बकरी, जुड़वां बच्चे देने की प्रवृत्ति' },
      { letterOrWord: 'सी', breed: 'सिरोही', detail: 'सिरोही, जालोर — शारीरिक रूप से सबसे भारी नस्ल, मुख्य रूप से मांस हेतु उपयुक्त' },
      { letterOrWord: 'मार', breed: 'मारवाड़ी', detail: 'पश्चिमी राजस्थान — राज्य में सर्वाधिक संख्या वाली बकरी, मरुस्थलीय सहनशीलता' },
      { letterOrWord: 'शै', breed: 'शेखावाटी', detail: 'शेखावाटी — बिना सींग वाली (Polled) बकरी, CAZRI जोधपुर द्वारा संकरित' },
      { letterOrWord: 'लो', breed: 'लोही', detail: 'गंगानगर, हनुमानगढ़ — बकरियों में सर्वाधिक मांस देने वाली भारी नस्ल' },
      { letterOrWord: 'पर', breed: 'परबतसरी', detail: 'परबतसर (डीडवाना-कुचामन) — बीटल x सिरोही संकरण, अत्यधिक पौष्टिक दूध' }
    ]
  }
];

// 5. FOREIGN SHEEP BREEDS (राजस्थान में संवर्धन हेतु विदेशी नस्लें)
export const FOREIGN_SHEEP_BREEDS: ForeignBreedInfo[] = [
  {
    name: 'Russian Merino',
    nameHindi: 'रूसी मेरिनो',
    originCountry: 'रूस (Russia)',
    rajasthanDistribution: 'टोंक, जयपुर, सीकर',
    utility: 'अत्यंत बारीक परिधान ऊन संवर्धन'
  },
  {
    name: 'Rambouillet',
    nameHindi: 'रेम्बुले',
    originCountry: 'फ्रांस (France)',
    rajasthanDistribution: 'टोंक (अविकानगर CSWRI फार्म)',
    utility: 'द्वि-प्रयोजनी नस्ल (उत्कृष्ट ऊन व मांस)'
  },
  {
    name: 'Dorset',
    nameHindi: 'डोरसेट',
    originCountry: 'इंग्लैंड / यूके (United Kingdom)',
    rajasthanDistribution: 'टोंक (CSWRI फार्म)',
    utility: 'तीव्र मटन (मांस) उत्पादन हेतु संकरण'
  },
  {
    name: 'Corriedale',
    nameHindi: 'कोरिडेल',
    originCountry: 'न्यूजीलैंड / ऑस्ट्रेलिया',
    rajasthanDistribution: 'चित्तौड़गढ़ (राज्य भेड़ प्रजनन फार्म)',
    utility: 'घनी कालीन व परिधान ऊन एवं मांस'
  }
];

// 6. SPECIAL VOCABULARY & LIVESTOCK TERMINOLOGY
export const LIVESTOCK_VOCABULARY: VocabularyItem[] = [
  { term: 'उण्यो', meaning: 'भेड़ का नर बच्चा' },
  { term: 'उण्णी', meaning: 'भेड़ का मादा बच्चा' },
  { term: 'आइबोमिक्स (Ibomix)', meaning: 'भेड़ और बकरियों के लिए पोषक आहार (खोजकर्ता: सेफुद्दीन किचलू)' },
  { term: 'चेवण (Chevon)', meaning: 'बकरी का मांस' },
  { term: 'मटन (Mutton)', meaning: 'भेड़ का मांस' },
  { term: 'चिकन (Chicken)', meaning: 'मुर्गी का मांस' },
  { term: 'बीफ (Beef) / बफन (Buffen)', meaning: 'गोवंश / भैंस का मांस' },
  { term: 'पोर्क (Pork)', meaning: 'सुअर का मांस' },
  { term: 'गरीब की गाय / चलता-फिरता फ्रिज', meaning: 'बकरी के प्रसिद्ध उपनाम (छयाली, टाट)' },
  { term: 'वरुण गाँव (नागौर)', meaning: 'बकरियों की शारीरिक बनावट व सुंदरता के लिए पूरे देश में विख्यात' }
];

// 7. GOAT WEALTH SPECIAL FACTS (बकरी संपदा विशेष तथ्य)
export const GOAT_SPECIAL_FACTS = {
  monikers: ['गरीब की गाय', 'चलता-फिरता फ्रिज', 'छयाली', 'टाट'],
  varunVillage: 'वरुण गाँव (नागौर): इस गाँव की बकरियाँ अपनी शारीरिक बनावट एवं सुंदरता के लिए पूरे भारतवर्ष में प्रसिद्ध हैं।',
  maxDistrict: 'बाड़मेर (सर्वाधिक बकरियाँ)',
  minDistrict: 'धौलपुर (न्यूनतम बकरियाँ)',
  meatName: 'चेवण (Chevon)',
  breedingProgram: 'राजस्थान सरकार के पशुपालन विभाग द्वारा विशेष रूप से जखराना, सिरोही और मारवाड़ी नस्लों को नस्ल सुधार कार्यक्रम के तहत शामिल किया गया है।',
  breedingPolicy2013: 'राजस्थान सरकार द्वारा वर्ष 2013 में राज्य की \'प्रथम भेड़ एवं बकरी प्रजनन नीति\' जारी की गई।',
  ramsarSwissProject: 'बकरी विकास एवं चारा उत्पादन परियोजना (रामसर, अजमेर): 1981-82 में स्विट्जरलैंड सरकार के सहयोग से स्थापित।'
};

// 8. MINOR LIVESTOCK & POULTRY PROFILES (अश्व, गधा, खच्चर, सुअर, कुक्कुट)
export const MINOR_LIVESTOCK_DATA = {
  horse: {
    title: 'अश्व संपदा (घोड़ा)',
    count2019: 'लगभग 34 हजार',
    changeRate: '-10.85% की कमी (2012 से 2019)',
    indiaRank: 'तृतीय स्थान (9.90% शेयर)',
    maxDistrict: 'बीकानेर',
    minDistrict: 'डूंगरपुर',
    majorBreeds: [
      { name: 'मालाणी', area: 'गुड़ामालानी (बाड़मेर) एवं सिवाना (बालोतरा)', detail: 'राजस्थान में घोड़ों की सर्वश्रेष्ठ नस्ल; सवारी और कलाबाजियों हेतु पूरे देश में विख्यात' },
      { name: 'मारवाड़ी', area: 'पश्चिमी राजस्थान (जोधपुर ग्रामीण, बाड़मेर, बालोतरा, जैसलमेर, बीकानेर)', detail: 'कान अंदर की ओर मुड़े हुए जो परस्पर स्पर्श करते हैं; तेज घुड़दौड़ हेतु विख्यात' },
      { name: 'काठियावाड़ी', area: 'बाड़मेर, सांचौर, जालोर एवं गुजरात सीमा', detail: 'अरबी x सिंधी नस्ल का सम्मिश्रण; सिर अरबी घोड़े जैसा सुडौल' }
    ],
    centers: [
      'केंद्रीय अश्व प्रजनन एवं अनुसंधान केंद्र: केरू (जोधपुर ग्रामीण) तथा जोहड़बीड़ (बीकानेर)',
      'अश्व प्रजनन फार्म: बिलाड़ा (जोधपुर)'
    ]
  },
  donkey: {
    title: 'गधा संपदा (Donkey)',
    indiaRank: 'देश में प्रथम स्थान (18.91% शेयर)',
    changeRate: '-71.31% की भारी गिरावट (20वीं पशुगणना में सभी पशुओं में प्रतिशत आधार पर सर्वाधिक गिरावट)',
    maxDistrict: 'बाड़मेर',
    famousFair: 'लूणियावास (जयपुर ग्रामीण) में खलकाणी माता के मंदिर परिसर में उत्तर भारत का प्रसिद्ध गधों का मेला'
  },
  mule: {
    title: 'खच्चर (Mule)',
    changeRate: '-60.33% की कमी (गधों के बाद दूसरी सर्वाधिक गिरावट)',
    maxDistrict: 'अलवर'
  },
  pig: {
    title: 'सुअर संपदा (Pig)',
    changeRate: '-34.87% की कमी',
    breedingFarm: 'राजकीय सुअर प्रजनन फार्म: अलवर',
    maxDistricts: 'भरतपुर एवं जयपुर'
  },
  poultry: {
    title: 'कुक्कुट संपदा (मुर्गी पालन)',
    maxDistrict: 'अजमेर (\'राजस्थान में अंडों की टोकरी\')',
    maxNativeDistrict: 'बांसवाड़ा (सर्वाधिक देशी नस्ल की मुर्गियाँ)',
    trainingInstitute: 'राजकीय कुक्कुट प्रशिक्षण संस्थान: अजमेर (स्थापना: 1988)',
    schemes: 'कड़कनाथ योजना: आदिवासियों की आजीविका हेतु कड़कनाथ मुर्गी पालन की शुरुआत बांसवाड़ा से की गई',
    breeds: {
      desi: 'असील (लड़ाई के लिए प्रसिद्ध), बरसा',
      exotic: 'व्हाइट लेगहॉर्न (सर्वाधिक अंडा उत्पादन), रोड आइलैंड रेड'
    }
  }
};

// 9. DAIRY DEVELOPMENT MILESTONES (डेयरी विकास एवं श्वेत क्रांति)
export const DAIRY_DEVELOPMENT_TIMELINE = {
  startYear: '1971 (राजस्थान में औपचारिक डेयरी विकास का शुभारंभ)',
  rsddc: '1975: राजस्थान राज्य डेयरी विकास निगम (RSDDC) पंजीकरण एवं स्थापना',
  rcdf: '1977: राजस्थान सहकारी डेयरी फेडरेशन (RCDF), मुख्यालय जयपुर, ब्रांड: \'सरस\' (Saras)',
  operationFlood: '1970: ऑपरेशन फ्लड (श्वेत क्रांति) — राष्ट्रीय स्तर पर डॉ. वर्गीज कुरियन के नेतृत्व में',
  tierStructure: [
    { level: 'शीर्ष स्तर (राज्य)', name: 'राजस्थान सहकारी डेयरी फेडरेशन (RCDF, जयपुर)' },
    { level: 'मध्यम स्तर (जिला)', name: 'जिला दुग्ध उत्पादक सहकारी संघ (जिला दुग्ध यूनियन)' },
    { level: 'आधार स्तर (ग्राम)', name: 'प्राथमिक दुग्ध उत्पादक सहकारी समितियां (DCS)' }
  ],
  prominentDairies: [
    { name: 'पद्मा डेयरी (अजमेर)', note: 'राजस्थान की सबसे पुरानी डेयरी (1975)' },
    { name: 'उरमूल डेयरी (URMUL, बीकानेर)', note: 'ऊँटनी के दूध की प्रमुख डेयरी' },
    { name: 'वरमूल डेयरी (VARMUL, जोधपुर)', note: 'पश्चिमी राजस्थान की प्रमुख डेयरी' },
    { name: 'गंगमूल डेयरी (GANGMUL, हनुमानगढ़)', note: 'उत्तरी राजस्थान की प्रमुख डेयरी' },
    { name: 'दुग्ध टेट्रा पैक संयंत्र', note: 'जयपुर' },
    { name: 'दुग्ध पाउडर संयंत्र', note: 'जयपुर, अलवर, अजमेर, भीलवाड़ा, जालौर, श्रीगंगानगर, बीकानेर एवं गोविंदगढ़' },
    { name: 'सर्वाधिक दुग्ध संकलन', note: 'जयपुर' }
  ]
};

// 4. DISTRICT SPECIFIC LIVESTOCK PROFILES (All key districts for map highlighting)
export const DISTRICT_LIVESTOCK_MAP_DATA: Record<string, DistrictLivestockProfile> = {
  barmer: {
    districtName: 'Barmer',
    districtHindi: 'बाड़मेर',
    slug: 'barmer',
    density: 135,
    densityCategory: 'medium',
    totalLivestockRank: 'max',
    highlights: [
      'कुल पशुधन में राज्य में प्रथम स्थान (सर्वाधिक पशुधन)',
      'बकरी संख्या में प्रथम स्थान',
      'भेड़ संख्या में प्रथम स्थान',
      'गधों की संख्या में प्रथम स्थान',
      'ऊँटों में द्वितीय व गौवंश में तृतीय स्थान'
    ],
    nativeBreeds: ['थारपारकर गोवंश', 'कांकरेज गोवंश', 'मारवाड़ी भेड़', 'मारवाड़ी बकरी', 'मालाणी घोड़ा'],
    centersAndInstitutes: ['कांकरेज प्रजनन केंद्र (चौहटन)', 'मालाणी अश्व क्षेत्र (गुड़ामालानी)'],
    dairyPlants: ['सरस संकलन केंद्र'],
    rpscPoints: [
      'बाड़मेर कुल पशुधन (5.68 करोड़ में से सर्वाधिक) वाला जिला है',
      'चौहटन में कांकरेज गाय (सवाई चाल) का प्रजनन केंद्र है',
      'गुड़ामालानी में प्रसिद्ध मालाणी घोड़े पाए जाते हैं'
    ],
    center: [71.4181, 25.7521]
  },
  dholpur: {
    districtName: 'Dholpur',
    districtHindi: 'धौलपुर',
    slug: 'dholpur',
    density: 215,
    densityCategory: 'high',
    totalLivestockRank: 'min',
    highlights: [
      'राज्य में न्यूनतम कुल पशुधन वाला जिला',
      'न्यूनतम बकरियों वाला जिला',
      'न्यूनतम गौवंश (गाय) वाला जिला'
    ],
    nativeBreeds: ['बारबरी बकरी (शहरी बकरी)'],
    centersAndInstitutes: [],
    dairyPlants: ['धौलपुर मिल्क चिलिंग प्लांट'],
    rpscPoints: [
      'धौलपुर में कुल पशुधन, बकरी तथा गाय तीनों की न्यूनतम संख्या दर्ज की गई'
    ],
    center: [77.8934, 26.7025]
  },
  jaisalmer: {
    districtName: 'Jaisalmer',
    districtHindi: 'जैसलमेर',
    slug: 'jaisalmer',
    density: 62,
    densityCategory: 'low',
    highlights: [
      'राज्य में न्यूनतम पशुघनत्व: केवल 62 पशु प्रति वर्ग किमी',
      'ऊँटों की सर्वाधिक संख्या वाला जिला (1st Rank)',
      'न्यूनतम भैंसों वाला जिला',
      'जैसलमेरी भेड़ (प्रति भेड़ सर्वाधिक 3-4 किग्रा ऊन)'
    ],
    nativeBreeds: ['थारपारकर गोवंश', 'जैसलमेरी भेड़', 'बीकानेरी ऊँट', 'मगरा भेड़'],
    centersAndInstitutes: ['बुल मदर फार्म (चांदन गाँव)', 'थारपारकर प्रजनन केंद्र (चांदन)'],
    dairyPlants: ['जैसलमेर सरस डेयरी'],
    rpscPoints: [
      'चांदन गाँव में बुल मदर फार्म तथा थारपारकर प्रजनन केंद्र है',
      'पशुघनत्व में राज्य में सबसे नीचे (62/वर्ग किमी) है'
    ],
    center: [71.0, 26.9]
  },
  dungarpur: {
    districtName: 'Dungarpur',
    districtHindi: 'डूंगरपुर',
    slug: 'dungarpur',
    density: 433,
    densityCategory: 'very_high',
    highlights: [
      '20वीं पशुगणना में राज्य में सर्वाधिक पशुघनत्व: 433 पशु प्रति वर्ग किमी',
      'न्यूनतम घोड़ों वाला जिला',
      'सोनाड़ी (चनोथर) भेड़ का क्षेत्र'
    ],
    nativeBreeds: ['सोनाड़ी भेड़', 'सांचौरी/गिर मिश्रित गाय'],
    centersAndInstitutes: [],
    dairyPlants: ['डूंगरपुर सहकारी दुग्ध संघ'],
    rpscPoints: [
      'डूंगरपुर का पशुघनत्व 433 है जो राज्य में सबसे अधिक है (डूबा दो जयपुर को)',
      'डूंगरपुर में घोड़ों की न्यूनतम संख्या है'
    ],
    center: [73.7143, 23.8423]
  },
  banswara: {
    districtName: 'Banswara',
    districtHindi: 'बांसवाड़ा',
    slug: 'banswara',
    density: 386,
    densityCategory: 'very_high',
    highlights: [
      'राज्य में द्वितीय सर्वाधिक पशुघनत्व: 386 प्रति वर्ग किमी',
      'न्यूनतम भेड़ों वाला जिला',
      'सर्वाधिक देशी नस्ल की मुर्गियाँ',
      'कड़कनाथ योजना व मत्स्य फार्म'
    ],
    nativeBreeds: ['सोनाड़ी भेड़', 'कड़कनाथ मुर्गी', 'मालवी गोवंश'],
    centersAndInstitutes: ['राजस्थान मत्स्य फार्म (सागरोद)'],
    dairyPlants: ['बांसवाड़ा डेयरी संयंत्र'],
    rpscPoints: [
      'न्यूनतम भेड़ें बांसवाड़ा में हैं',
      'कड़कनाथ मुर्गी पालन परियोजना बांसवाड़ा से शुरू हुई'
    ],
    center: [74.4421, 23.5461]
  },
  bikaner: {
    districtName: 'Bikaner',
    districtHindi: 'बीकानेर',
    slug: 'bikaner',
    density: 90,
    densityCategory: 'low',
    highlights: [
      'एशिया की सबसे बड़ी ऊन मंडी',
      'सर्वाधिक घोड़ों वाला जिला (1st Rank)',
      'गौवंश में द्वितीय स्थान',
      'न्यूनतम पशुघनत्व में द्वितीय (90/वर्ग किमी)'
    ],
    nativeBreeds: ['राठी गोवंश', 'मगरा भेड़', 'पूगल भेड़', 'चोकला भेड़'],
    centersAndInstitutes: [
      'केंद्रीय ऊँट अनुसंधान संस्थान NRCC (जोहड़बीड़)',
      'केंद्रीय ऊन विश्लेषण प्रयोगशाला (1965)',
      'अश्व प्रजनन केंद्र (जोहड़बीड़)',
      'चारा विकास बोर्ड (रोजड़ी)'
    ],
    dairyPlants: ['उरमूल डेयरी (URMUL - ऊँटनी के दूध की डेयरी)', 'दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'जोहड़बीड़ में NRCC ऊँट संस्थान (1984) तथा अश्व अनुसंधान केंद्र है',
      'एशिया की सबसे बड़ी ऊन मंडी बीकानेर में है'
    ],
    center: [73.3119, 28.0229]
  },
  jaipur: {
    districtName: 'Jaipur',
    districtHindi: 'जयपुर',
    slug: 'jaipur',
    density: 208,
    densityCategory: 'high',
    highlights: [
      'सर्वाधिक भैंसों वाला जिला (1st Rank)',
      'राज्य में सर्वाधिक दुग्ध संकलन वाला जिला',
      'सर्वाधिक सूअर (जयपुर/भरतपुर)',
      'पशुघनत्व में चतुर्थ स्थान (208)'
    ],
    nativeBreeds: ['मुर्रा भैंस', 'मालपुरी भेड़', 'गुजरी बकरी'],
    centersAndInstitutes: [
      'प्रथम हिमीकृत वीर्य बैंक व सेक्स-सॉर्टेड लैब (बस्सी)',
      'जर्मप्लाज्म बैंक व विदेशी पशु प्रजनन फार्म (बस्सी)',
      'राज्य का एकमात्र पक्षी चिकित्सालय (हल्दियों का रास्ता)',
      'केंद्रीय भेड़ प्रशिक्षण संस्थान',
      'पशुपालन विभाग मुख्यालय (स्थापना 1957)',
      'हिंगोनिया गौशाला (गोमूत्र फिनाइल संयंत्र)',
      'लूणियावास गधों का मेला (जयपुर ग्रामीण)'
    ],
    dairyPlants: ['RCDF मुख्यालय (\'सरस\')', 'दुग्ध टेट्रा पैक संयंत्र', 'दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'बस्सी में राजस्थान की प्रथम सेक्स-सॉर्टेड सीमन प्रयोगशाला व वीर्य बैंक है',
      'लूणियावास में उत्तर भारत का प्रसिद्ध गधों का मेला लगता है',
      'सर्वाधिक भैंसें तथा सर्वाधिक दुग्ध संकलन जयपुर में है'
    ],
    center: [75.7873, 26.9124]
  },
  tonk: {
    districtName: 'Tonk',
    districtHindi: 'टोंक',
    slug: 'tonk',
    density: 198,
    densityCategory: 'medium',
    highlights: [
      'केंद्रीय भेड़ एवं ऊन अनुसंधान संस्थान (CSWRI Avikanagar - 1962)',
      'केंद्रीय बकरी अनुसंधान संस्थान की क्षेत्रीय इकाई',
      'मालपुरी (अविका नगरी) भेड़ का मूल संवर्धन क्षेत्र'
    ],
    nativeBreeds: ['मालपुरी भेड़', 'रेम्बुले व रूसी मेरिनो विदेशी भेड़', 'परबतसरी/सिरोही बकरी'],
    centersAndInstitutes: ['ICAR - CSWRI (अविकानगर, मालपुरा)', 'मारवाड़ी बकरी प्रजनन केंद्र'],
    dairyPlants: ['टोंक चिलिंग सेंटर'],
    rpscPoints: [
      'CSWRI अविकानगर की स्थापना 1962 में टोंक के मालपुरा में हुई',
      'अविका कवच बीमा योजना भेड़ों के लिए CSWRI के नाम से प्रसिद्ध है'
    ],
    center: [75.7854, 26.1664]
  },
  ajmer: {
    districtName: 'Ajmer',
    districtHindi: 'अजमेर',
    slug: 'ajmer',
    density: 218,
    densityCategory: 'high',
    highlights: [
      '\'राजस्थान में अंडों की टोकरी\' (सर्वाधिक कुक्कुट/मुर्गी)',
      'पशुगणना संचालक संस्था: राजस्व मंडल (अजमेर)',
      'राजस्थान की सबसे पुरानी डेयरी: पद्मा डेयरी (1975)'
    ],
    nativeBreeds: ['गिर गोवंश (रेंडा/अजमेरा)', 'परबतसरी बकरी'],
    centersAndInstitutes: [
      'राजकीय कुक्कुट प्रशिक्षण संस्थान (1988)',
      'बकरी प्रजनन फार्म व स्विट्जरलैंड चारा परियोजना (रामसर)',
      'गिर गोवंश प्रजनन केंद्र (रामसर)'
    ],
    dairyPlants: ['पद्मा डेयरी (1975) - राज्य की सबसे पुरानी डेयरी'],
    rpscPoints: [
      'अजमेर को अंडों की टोकरी कहते हैं',
      'रामसर में स्विट्जरलैंड के सहयोग से 1981-82 में बकरी व चारा परियोजना शुरू हुई'
    ],
    center: [74.6399, 26.4499]
  },
  jodhpur: {
    districtName: 'Jodhpur',
    districtHindi: 'जोधपुर',
    slug: 'jodhpur',
    density: 161,
    densityCategory: 'medium',
    highlights: [
      'केंद्रीय ऊन विकास बोर्ड (CWDB - जुलाई 1987)',
      'केंद्रीय अश्व प्रजनन एवं अनुसंधान केंद्र (केरू)',
      'अश्व प्रजनन फार्म (बिलाड़ा)',
      'मारवाड़ी भेड़ व बकरी का मुख्य केंद्र'
    ],
    nativeBreeds: ['मारवाड़ी भेड़', 'मारवाड़ी बकरी', 'मारवाड़ी घोड़ा', 'थारपारकर गोवंश'],
    centersAndInstitutes: [
      'केंद्रीय ऊन विकास बोर्ड CWDB (1987)',
      'केंद्रीय अश्व प्रजनन केंद्र (केरू)',
      'अश्व फार्म (बिलाड़ा)',
      'हिमीकृत वीर्य बैंक (मंडोर)',
      'जर्मप्लाज्म बैंक (नार्वा खिंचियान)'
    ],
    dairyPlants: ['वरमूल डेयरी (VARMUL)', 'पशु आहार संयंत्र'],
    rpscPoints: [
      'केंद्रीय ऊन विकास बोर्ड (CWDB) 1987 में जोधपुर में स्थापित हुआ',
      'केरू में अश्व अनुसंधान व मंडोर में सीमन बैंक है'
    ],
    center: [73.0243, 26.2389]
  },
  udaipur: {
    districtName: 'Udaipur',
    districtHindi: 'उदयपुर',
    slug: 'udaipur',
    density: 242,
    densityCategory: 'high',
    highlights: [
      'गौवंश (गाय) की संख्या में राज्य में प्रथम स्थान (1st Rank)',
      'भैंस प्रजनन एवं अनुसंधान केंद्र: वल्लभनगर',
      'सोनाड़ी (चनोथर) भेड़ क्षेत्र'
    ],
    nativeBreeds: ['सोनाड़ी भेड़', 'सिरोही बकरी', 'देशी गौवंश'],
    centersAndInstitutes: ['भैंस प्रजनन एवं अनुसंधान केंद्र (वल्लभनगर)'],
    dairyPlants: ['उदयपुर जिला दुग्ध संघ'],
    rpscPoints: [
      'उदयपुर में गायों (गौवंश) की संख्या सर्वाधिक है',
      'वल्लभनगर में प्रमुख भैंस प्रजनन केंद्र है'
    ],
    center: [73.7125, 24.5854]
  },
  nagaur: {
    districtName: 'Nagaur',
    districtHindi: 'नागौर',
    slug: 'nagaur',
    density: 192,
    densityCategory: 'medium',
    highlights: [
      'नागौरी बैल: सुहालक प्रदेश (भारत की सर्वश्रेष्ठ भारवाहक नस्ल)',
      'वरुण गाँव: अपनी सुंदर बकरियों के लिए देश भर में प्रसिद्ध',
      'नागौरी गोवंश प्रजनन केंद्र'
    ],
    nativeBreeds: ['नागौरी गोवंश', 'परबतसरी बकरी', 'मारवाड़ी भेड़'],
    centersAndInstitutes: ['नागौरी प्रजनन केंद्र (नागौर)'],
    dairyPlants: ['नागौर चिलिंग सेंटर'],
    rpscPoints: [
      'सुहालक प्रदेश (नागौर) के बैल कृषि व गाड़ी खींचने में सर्वश्रेष्ठ माने जाते हैं',
      'वरुण गाँव बकरियों की सुंदरता के लिए विख्यात है'
    ],
    center: [73.7439, 27.2023]
  },
  hanumangarh: {
    districtName: 'Hanumangarh',
    districtHindi: 'हनुमानगढ़',
    slug: 'hanumangarh',
    density: 184,
    densityCategory: 'medium',
    highlights: [
      'राठी गोवंश प्रजनन केंद्र: नोहर',
      'गंगमूल डेयरी (GANGMUL)',
      'नाली भेड़ व साहीवाल गोवंश'
    ],
    nativeBreeds: ['राठी गोवंश', 'साहीवाल गोवंश', 'नाली भेड़', 'लोही बकरी'],
    centersAndInstitutes: ['राठी गोवंश प्रजनन केंद्र (नोहर)'],
    dairyPlants: ['गंगमूल डेयरी (GANGMUL)'],
    rpscPoints: [
      'नोहर में राजस्थान की कामधेनु \'राठी गाय\' का प्रजनन केंद्र है',
      'गंगमूल डेयरी हनुमानगढ़ में स्थित है'
    ],
    center: [74.3211, 29.5821]
  },
  sri_ganganagar: {
    districtName: 'Sri Ganganagar',
    districtHindi: 'श्रीगंगानगर',
    slug: 'sri-ganganagar',
    density: 175,
    densityCategory: 'medium',
    highlights: [
      'केंद्रीय पशुधन प्रजनन फार्म: सूरतगढ़',
      'साहीवाल गाय (मीठे और गाढ़े दूध के लिए प्रसिद्ध)',
      'लोही बकरी (सर्वाधिक मांस देने वाली)'
    ],
    nativeBreeds: ['साहीवाल गोवंश', 'राठी गोवंश', 'नाली भेड़', 'लोही बकरी'],
    centersAndInstitutes: ['केंद्रीय पशुधन प्रजनन फार्म (सूरतगढ़)'],
    dairyPlants: ['दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'सूरतगढ़ में भारत सरकार का केंद्रीय पशुधन प्रजनन फार्म है',
      'नाली भेड़ घग्घर बेसिन में पाई जाती है'
    ],
    center: [73.8756, 29.9038]
  },
  jhalawar: {
    districtName: 'Jhalawar',
    districtHindi: 'झालावाड़',
    slug: 'jhalawar',
    density: 227,
    densityCategory: 'high',
    highlights: [
      'मालवी गोवंश प्रजनन केंद्र (डग)',
      'गिर गोवंश व भैंस प्रजनन फार्म (डग)',
      'हाड़ौती जमनापारी बकरी'
    ],
    nativeBreeds: ['मालवी गोवंश', 'गिर गोवंश', 'जमनापारी बकरी'],
    centersAndInstitutes: ['मालवी व गिर प्रजनन केंद्र (डग)'],
    dairyPlants: ['झालावाड़ दुग्ध शीतन केंद्र'],
    rpscPoints: [
      'डग (झालावाड़) में मालवी गाय, गिर गाय तथा भैंस तीनों का प्रजनन केंद्र है'
    ],
    center: [76.1664, 24.5973]
  },
  sanchore: {
    districtName: 'Sanchore',
    districtHindi: 'सांचौर',
    slug: 'sanchore',
    density: 185,
    densityCategory: 'medium',
    highlights: [
      'राज्य की सबसे बड़ी गौशाला: पथमेड़ा',
      'सांचौरी गोवंश प्रजनन केंद्र: सांचौर',
      'कांकरेज व सिरोही बकरी क्षेत्र'
    ],
    nativeBreeds: ['सांचौरी गोवंश', 'कांकरेज गोवंश', 'सिरोही बकरी'],
    centersAndInstitutes: ['पथमेड़ा गौशाला (राज्य में सबसे बड़ी)', 'सांचौरी प्रजनन केंद्र'],
    dairyPlants: ['सांचौर डेयरी यूनिट'],
    rpscPoints: [
      'पथमेड़ा (सांचौर) में राजस्थान की सबसे बड़ी गौशाला है',
      'सांचौरी गोवंश का संवर्धन यहीं होता है'
    ],
    center: [71.7712, 24.7554]
  },
  alwar: {
    districtName: 'Alwar',
    districtHindi: 'अलवर',
    slug: 'alwar',
    density: 295,
    densityCategory: 'high',
    highlights: [
      'सर्वाधिक खच्चर वाला जिला (1st Rank)',
      'सुअर प्रजनन फार्म: अलवर',
      'जखराना बकरी (अलवरी - सर्वाधिक दूध)',
      'बागड़ी भेड़ (75% मुंह काला)'
    ],
    nativeBreeds: ['मेवाती गोवंश', 'जखराना बकरी', 'बागड़ी भेड़', 'हरियाणवी गाय'],
    centersAndInstitutes: ['राजकीय सुअर प्रजनन फार्म (अलवर)'],
    dairyPlants: ['अलवर सहकारी दुग्ध संघ', 'दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'अलवर में सर्वाधिक खच्चर हैं तथा सुअर प्रजनन फार्म स्थित है',
      'जखराना बकरी राज्य में सर्वाधिक दूध देती है'
    ],
    center: [76.6346, 27.5530]
  },
  sikar: {
    districtName: 'Sikar',
    districtHindi: 'सीकर',
    slug: 'sikar',
    density: 260,
    densityCategory: 'high',
    highlights: [
      'राज्य भेड़ प्रजनन केंद्र: फतेहपुर',
      'चोकला भेड़ (भारत की मेरिनो)',
      'शेखावाटी बकरी (सींग रहित - CAZRI द्वारा)'
    ],
    nativeBreeds: ['चोकला भेड़', 'शेखावाटी बकरी', 'हरियाणवी गोवंश'],
    centersAndInstitutes: ['राज्य भेड़ प्रजनन केंद्र (फतेहपुर)'],
    dairyPlants: ['सीकर जिला दुग्ध संघ'],
    rpscPoints: [
      'फतेहपुर में राज्य भेड़ प्रजनन केंद्र है',
      'चोकला को भारत की मेरिनो कहा जाता है'
    ],
    center: [75.1398, 27.6094]
  },
  dausa: {
    districtName: 'Dausa',
    districtHindi: 'दौसा',
    slug: 'dausa',
    density: 308,
    densityCategory: 'very_high',
    highlights: [
      'राज्य में तृतीय सर्वाधिक पशुघनत्व: 308 प्रति वर्ग किमी',
      'मालपुरी भेड़ व गुजरी बकरी'
    ],
    nativeBreeds: ['मालपुरी भेड़', 'गुजरी बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['दौसा चिलिंग केंद्र'],
    rpscPoints: [
      'दौसा पशुघनत्व में डूंगरपुर व बांसवाड़ा के बाद राज्य में 3rd स्थान पर है'
    ],
    center: [76.3389, 26.8943]
  },
  chittorgarh: {
    districtName: 'Chittorgarh',
    districtHindi: 'चित्तौड़गढ़',
    slug: 'chittorgarh',
    density: 197,
    densityCategory: 'medium',
    highlights: [
      'सोनाड़ी भेड़ अनुसंधान केंद्र (चित्तौड़गढ़)',
      'राज्य भेड़ प्रजनन केंद्र (चित्तौड़गढ़)',
      'कोरिडेल विदेशी भेड़ संवर्धन फार्म (न्यूजीलैंड/ऑस्ट्रेलिया)',
      'मालवी गोवंश व सोनाड़ी (चनोथर) भेड़ क्षेत्र'
    ],
    nativeBreeds: ['सोनाड़ी (चनोथर) भेड़', 'कोरिडेल भेड़', 'मालवी गोवंश', 'गिर गोवंश'],
    centersAndInstitutes: ['सोनाड़ी भेड़ अनुसंधान केंद्र', 'राज्य भेड़ प्रजनन केंद्र (चित्तौड़गढ़)'],
    dairyPlants: ['चित्तौड़गढ़ जिला दुग्ध संघ'],
    rpscPoints: [
      'चित्तौड़गढ़ में सोनाड़ी भेड़ अनुसंधान केंद्र व राज्य भेड़ प्रजनन केंद्र कार्यरत है',
      'न्यूजीलैंड/ऑस्ट्रेलिया की प्रसिद्ध कोरिडेल विदेशी नस्ल का संवर्धन चित्तौड़गढ़ में किया जाता है'
    ],
    center: [74.6254, 24.8887]
  },
  deeg: {
    districtName: 'Deeg',
    districtHindi: 'डीग',
    slug: 'deeg',
    density: 310,
    densityCategory: 'very_high',
    highlights: [
      'कुम्हेर: हरियाणवी व मेवाती गोवंश प्रजनन केंद्र',
      'कुम्हेर: भैंस प्रजनन फार्म',
      'मेवात क्षेत्र की समृद्ध पशु संपदा'
    ],
    nativeBreeds: ['हरियाणवी गोवंश', 'मेवाती गोवंश', 'मुर्रा भैंस', 'जखराना बकरी', 'बागड़ी भेड़'],
    centersAndInstitutes: ['गोवंश प्रजनन केंद्र (कुम्हेर)', 'भैंस प्रजनन फार्म (कुम्हेर)'],
    dairyPlants: ['डीग चिलिंग सेंटर'],
    rpscPoints: [
      'कुम्हेर (डीग) में हरियाणवी व मेवाती गाय तथा भैंस प्रजनन फार्म संचालित हैं'
    ],
    center: [77.3248, 27.4722]
  },
  bharatpur: {
    districtName: 'Bharatpur',
    districtHindi: 'भरतपुर',
    slug: 'bharatpur',
    density: 315,
    densityCategory: 'very_high',
    highlights: [
      'सर्वाधिक सुअर (जयपुर एवं भरतपुर)',
      'बारबरी बकरी (शहरी बकरी / सर्वाधिक प्रजनन क्षमता)',
      'मेवाती गोवंश (काठी / कोठी)',
      'मुर्रा भैंस व दुग्ध उत्पादन में अग्रणी'
    ],
    nativeBreeds: ['मेवाती गोवंश', 'बारबरी बकरी', 'मुर्रा भैंस', 'बागड़ी भेड़'],
    centersAndInstitutes: ['मेवाती गोवंश केंद्र क्षेत्र'],
    dairyPlants: ['भरतपुर सहकारी दुग्ध संघ'],
    rpscPoints: [
      'भरतपुर व जयपुर राज्य में सर्वाधिक सुअर वाले जिले हैं',
      'बारबरी (शहरी बकरी) पूर्वी राजस्थान में जुड़वां बच्चों हेतु प्रसिद्ध है'
    ],
    center: [77.4977, 27.2152]
  },
  kota: {
    districtName: 'Kota',
    districtHindi: 'कोटा',
    slug: 'kota',
    density: 172,
    densityCategory: 'medium',
    highlights: [
      'ऊन आयात-निर्यात संस्थान (कोटा)',
      'बीज संयंत्र फार्म (कोटा)',
      'जमनापारी बकरी (हाड़ौती कछार - जादुई नस्ल)',
      'मालवी गोवंश'
    ],
    nativeBreeds: ['जमनापारी बकरी', 'मालवी गोवंश'],
    centersAndInstitutes: ['ऊन आयात-निर्यात संस्थान (कोटा)', 'बीज संयंत्र फार्म (कोटा)'],
    dairyPlants: ['कोटा सहकारी दुग्ध संघ'],
    rpscPoints: [
      'राजस्थान में ऊन आयात-निर्यात संस्थान कोटा में स्थित है',
      'हाड़ौती में जमनापारी विशालकाय बकरी (उभरी रोमन नाक) पाई जाती है'
    ],
    center: [75.8333, 25.18]
  },
  pali: {
    districtName: 'Pali',
    districtHindi: 'पाली',
    slug: 'pali',
    density: 165,
    densityCategory: 'medium',
    highlights: [
      'पशु आहार संयंत्र (Pali Cattle Feed Plant)',
      'खेरी भेड़ (सफेद ऊन घुमक्कड़ रेवड़)',
      'मारवाड़ी भेड़ व मारवाड़ी बकरी',
      'कांकरेज व सांचौरी गोवंश'
    ],
    nativeBreeds: ['खेरी भेड़', 'मारवाड़ी भेड़', 'मारवाड़ी बकरी', 'कांकरेज गोवंश'],
    centersAndInstitutes: ['पशु आहार संयंत्र (पाली)'],
    dairyPlants: ['पाली दुग्ध शीतन केंद्र'],
    rpscPoints: [
      'पाली में राज्य का प्रमुख पशु आहार संयंत्र संचालित है',
      'सफेद ऊन वाली खेरी भेड़ पाली व नागौर के घुमक्कड़ रेवड़ों में पाई जाती है'
    ],
    center: [73.3234, 25.7713]
  },
  churu: {
    districtName: 'Churu',
    districtHindi: 'चूरू',
    slug: 'churu',
    density: 117,
    densityCategory: 'low',
    highlights: [
      'न्यूनतम पशुघनत्व में चतुर्थ स्थान: 117 प्रति वर्ग किमी',
      'ट्रिक: "जे बीबा चुरू जाती"',
      'राठी गोवंश, नाली भेड़, मगरा भेड़ व चोकला भेड़ संगम'
    ],
    nativeBreeds: ['राठी गोवंश', 'चोकला भेड़', 'नाली भेड़', 'शेखावाटी बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['चूरू चिलिंग केंद्र'],
    rpscPoints: [
      'चूरू राज्य में 4th सबसे कम पशुघनत्व (117) वाला जिला है (जे बीबा चुरू जाती)'
    ],
    center: [74.9688, 28.29]
  },
  baran: {
    districtName: 'Baran',
    districtHindi: 'बारां',
    slug: 'baran',
    density: 110,
    densityCategory: 'low',
    highlights: [
      'न्यूनतम पशुघनत्व में तृतीय स्थान: 110 प्रति वर्ग किमी',
      'ट्रिक: "जे बीबा चुरू जाती"',
      'मालवी गोवंश व जमनापारी बकरी'
    ],
    nativeBreeds: ['मालवी गोवंश', 'जमनापारी बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['बारां दुग्ध शीतन केंद्र'],
    rpscPoints: [
      'बारां राज्य का 3rd न्यूनतम पशुघनत्व (110) वाला जिला है'
    ],
    center: [76.5132, 25.1011]
  },
  pratapgarh: {
    districtName: 'Pratapgarh',
    districtHindi: 'प्रतापगढ़',
    slug: 'pratapgarh',
    density: 211,
    densityCategory: 'high',
    highlights: [
      'राज्य में न्यूनतम ऊँटों वाला जिला (न्यूनतम ऊँट)',
      'सोनाड़ी (चनोथर) भेड़ क्षेत्र',
      'मालवी गोवंश'
    ],
    nativeBreeds: ['सोनाड़ी भेड़', 'मालवी गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['प्रतापगढ़ संकलन केंद्र'],
    rpscPoints: [
      'प्रतापगढ़ में राजस्थान के न्यूनतम ऊँट पाए जाते हैं',
      'सोनाड़ी भेड़ चरते समय इसके कान जमीन छूते हैं'
    ],
    center: [74.7813, 24.0308]
  },
  didwana_kuchaman: {
    districtName: 'Didwana-Kuchaman',
    districtHindi: 'डीडवाना-कुचामन',
    slug: 'didwana-kuchaman',
    density: 205,
    densityCategory: 'high',
    highlights: [
      'राज्य भेड़ प्रजनन केंद्र: बांकलिया',
      'परबतसरी बकरी (परबतसर - बीटल x सिरोही संकरण)',
      'नागौरी गोवंश व खेरी भेड़'
    ],
    nativeBreeds: ['परबतसरी बकरी', 'नागौरी गोवंश', 'खेरी भेड़'],
    centersAndInstitutes: ['राज्य भेड़ प्रजनन केंद्र (बांकलिया)', 'परबतसरी बकरी संवर्धन केंद्र (परबतसर)'],
    dairyPlants: ['डीडवाना संकलन केंद्र'],
    rpscPoints: [
      'बांकलिया (डीडवाना-कुचामन) में राज्य भेड़ प्रजनन फार्म स्थित है',
      'परबतसरी बकरी पंजाब/हरियाणा की बीटल व राजस्थान की सिरोही के संकरण से विकसित हुई है'
    ],
    center: [74.5756, 27.4]
  },
  kotputli_behror: {
    districtName: 'Kotputli-Behror',
    districtHindi: 'कोटपूतली-बहरोड़',
    slug: 'kotputli-behror',
    density: 280,
    densityCategory: 'high',
    highlights: [
      'जखराना बकरी का मूल गाँव: जखराना',
      'बागड़ी भेड़ (75% मुंह काला)',
      'मेवाती व हरियाणवी गोवंश'
    ],
    nativeBreeds: ['जखराना बकरी', 'बागड़ी भेड़', 'हरियाणवी गाय'],
    centersAndInstitutes: ['जखराना मूल नस्ल संवर्धन केंद्र'],
    dairyPlants: ['कोटपूतली डेयरी यूनिट'],
    rpscPoints: [
      'जखराना गाँव राज्य में सर्वाधिक दूध देने वाली जखराना बकरी की जन्मस्थली है'
    ],
    center: [76.2167, 27.7]
  },
  balotra: {
    districtName: 'Balotra',
    districtHindi: 'बालोतरा',
    slug: 'balotra',
    density: 140,
    densityCategory: 'medium',
    highlights: [
      'मालाणी घोड़ा: सिवाना क्षेत्र (कलाबाजियों हेतु विख्यात)',
      'मारवाड़ी भेड़ व मारवाड़ी बकरी',
      'थारपारकर गोवंश'
    ],
    nativeBreeds: ['मालाणी घोड़ा', 'मारवाड़ी भेड़', 'मारवाड़ी बकरी', 'थारपारकर गाय'],
    centersAndInstitutes: ['सिवाना मालाणी अश्व क्षेत्र'],
    dairyPlants: ['बालोतरा चिलिंग सेंटर'],
    rpscPoints: [
      'सिवाना (बालोतरा) मालाणी नस्ल के घोड़ों की सवारी व कलाबाजी हेतु प्रसिद्ध है'
    ],
    center: [72.24, 25.83]
  },
  falodi: {
    districtName: 'Phalodi',
    districtHindi: 'फलौदी',
    slug: 'falodi',
    density: 78,
    densityCategory: 'low',
    highlights: [
      'मगरा (चकरी) व पूगल भेड़ क्षेत्र',
      'मारवाड़ी बकरी व भेड़',
      'अत्यधिक शुष्क जलवायु सहिष्णु पशुधन'
    ],
    nativeBreeds: ['मगरा भेड़', 'पूगल भेड़', 'मारवाड़ी बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['फलौदी संकलन केंद्र'],
    rpscPoints: [
      'मगरा भेड़ (चकरी) सर्वाधिक मांस देने वाली भेड़ है, जो फलौदी व बीकानेर में पाई जाती है'
    ],
    center: [72.3667, 27.13]
  },
  jhunjhunu: {
    districtName: 'Jhunjhunu',
    districtHindi: 'झुंझुनूं',
    slug: 'jhunjhunu',
    density: 275,
    densityCategory: 'high',
    highlights: [
      'चोकला (भारत की मेरिनो) भेड़ का मुख्य शेखावाटी क्षेत्र',
      'शेखावाटी बकरी (सींग रहित - Polled)',
      'नाली भेड़ (घग्घर बेसिन सीमा)'
    ],
    nativeBreeds: ['चोकला भेड़', 'शेखावाटी बकरी', 'नाली भेड़'],
    centersAndInstitutes: [],
    dairyPlants: ['झुंझुनूं सहकारी दुग्ध संघ'],
    rpscPoints: [
      'झुंझुनूं चोकला (भारत की मेरिनो) भेड़ व शेखावाटी सींग रहित बकरी का प्रमुख केंद्र है'
    ],
    center: [75.3995, 28.1289]
  },
  karauli: {
    districtName: 'Karauli',
    districtHindi: 'करौली',
    slug: 'karauli',
    density: 240,
    densityCategory: 'high',
    highlights: [
      'बारबरी (शहरी बकरी) क्षेत्र',
      'डांग क्षेत्र का पशुधन',
      'मुर्रा भैंस व देशी गोवंश'
    ],
    nativeBreeds: ['बारबरी बकरी', 'मेवाती गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['करौली संकलन केंद्र'],
    rpscPoints: [
      'बारबरी बकरी सर्वाधिक प्रजनन क्षमता (जुड़वां बच्चे) वाली नस्ल है'
    ],
    center: [77.0219, 26.4952]
  },
  sawai_madhopur: {
    districtName: 'Sawai Madhopur',
    districtHindi: 'सवाई माधोपुर',
    slug: 'sawai-madhopur',
    density: 220,
    densityCategory: 'high',
    highlights: [
      'बारबरी बकरी व मालपुरी भेड़',
      'मुर्रा भैंस दुग्ध उत्पादन'
    ],
    nativeBreeds: ['बारबरी बकरी', 'मालपुरी भेड़', 'मुर्रा भैंस'],
    centersAndInstitutes: [],
    dairyPlants: ['सवाई माधोपुर दुग्ध संघ'],
    rpscPoints: [
      'सवाई माधोपुर में मालपुरी भेड़ व बारबरी बकरी पाली जाती है'
    ],
    center: [76.38, 25.99]
  },
  bhilwara: {
    districtName: 'Bhilwara',
    districtHindi: 'भीलवाड़ा',
    slug: 'bhilwara',
    density: 215,
    densityCategory: 'high',
    highlights: [
      'दुग्ध पाउडर संयंत्र (Bhilwara Milk Powder Plant)',
      'गिर गोवंश (रेंडा/अजमेरा)',
      'वस्त्र नगरी में भेड़ ऊन कताई'
    ],
    nativeBreeds: ['गिर गोवंश', 'सोनाड़ी भेड़'],
    centersAndInstitutes: [],
    dairyPlants: ['भीलवाड़ा सहकारी दुग्ध संघ', 'दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'भीलवाड़ा में राज्य का प्रमुख दुग्ध पाउडर संयंत्र स्थित है',
      'गिर गोवंश (काठियावाड़ी/रेंडा) का प्रमुख विस्तार क्षेत्र है'
    ],
    center: [74.6313, 25.3407]
  },
  jalore: {
    districtName: 'Jalore',
    districtHindi: 'जालौर',
    slug: 'jalore',
    density: 170,
    densityCategory: 'medium',
    highlights: [
      'दुग्ध पाउडर संयंत्र (जालौर)',
      'कांकरेज गोवंश (सवाई चाल)',
      'सांचौरी व सिरोही बकरी क्षेत्र'
    ],
    nativeBreeds: ['कांकरेज गोवंश', 'सांचौरी गोवंश', 'सिरोही बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['जालौर दुग्ध संघ', 'दुग्ध पाउडर संयंत्र'],
    rpscPoints: [
      'जालौर में दुग्ध पाउडर संयंत्र स्थापित है तथा कांकरेज गाय पाई जाती है'
    ],
    center: [72.6155, 25.3444]
  },
  sirohi: {
    districtName: 'Sirohi',
    districtHindi: 'सिरोही',
    slug: 'sirohi',
    density: 202,
    densityCategory: 'high',
    highlights: [
      'सिरोही बकरी की मूल उत्पत्ति स्थली',
      'बकरियों में शारीरिक रूप से सबसे भारी नस्ल (मांस हेतु श्रेष्ठ)',
      'कांकरेज व सांचौरी गाय क्षेत्र'
    ],
    nativeBreeds: ['सिरोही बकरी', 'कांकरेज गोवंश', 'सांचौरी गोवंश'],
    centersAndInstitutes: ['सिरोही बकरी मूल संवर्धन क्षेत्र'],
    dairyPlants: ['सिरोही संकलन केंद्र'],
    rpscPoints: [
      'सिरोही जिला सिरोही नस्ल की बकरी की उत्पत्ति स्थली है जो मांस के लिए सबसे उपयुक्त है'
    ],
    center: [72.8624, 24.8826]
  },
  bundi: {
    districtName: 'Bundi',
    districtHindi: 'बूँदी',
    slug: 'bundi',
    density: 180,
    densityCategory: 'medium',
    highlights: [
      'जमनापारी बकरी (रोमन नाक, जादुई नस्ल)',
      'मालवी गोवंश व मुर्रा भैंस'
    ],
    nativeBreeds: ['जमनापारी बकरी', 'मालवी गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['बूँदी दुग्ध संकलन केंद्र'],
    rpscPoints: [
      'हाड़ौती का कछार जमनापारी विशालकाय बकरी के लिए प्रसिद्ध है'
    ],
    center: [75.64, 25.44]
  },
  rajsamand: {
    districtName: 'Rajsamand',
    districtHindi: 'राजसमंद',
    slug: 'rajsamand',
    density: 210,
    densityCategory: 'high',
    highlights: [
      'सिरोही बकरी व गिर गोवंश',
      'मेवाड़ दुग्ध संकलन क्षेत्र'
    ],
    nativeBreeds: ['सिरोही बकरी', 'गिर गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['राजसमंद चिलिंग सेंटर'],
    rpscPoints: [
      'राजसमंद में चितकबरे शरीर वाली सिरोही बकरियां बहुतायत से पाई जाती हैं'
    ],
    center: [73.88, 25.07]
  },
  salumbar: {
    districtName: 'Salumbar',
    districtHindi: 'सलूम्बर',
    slug: 'salumbar',
    density: 225,
    densityCategory: 'high',
    highlights: [
      'सोनाड़ी (चनोथर) भेड़ का दक्षिणी पठारी क्षेत्र',
      'कान चरते समय जमीन छूने वाली नस्ल'
    ],
    nativeBreeds: ['सोनाड़ी (चनोथर) भेड़', 'देशी गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['सलूम्बर संकलन यूनिट'],
    rpscPoints: [
      'सलूम्बर सोनाड़ी भेड़ का प्राकृतिक आवास है'
    ],
    center: [74.04, 24.13]
  },
  khairthal_tijara: {
    districtName: 'Khairthal-Tijara',
    districtHindi: 'खैरथल-तिजारा',
    slug: 'khairthal-tijara',
    density: 300,
    densityCategory: 'very_high',
    highlights: [
      'जखराना बकरी (सर्वाधिक दूध देने वाली)',
      'बागड़ी भेड़ (75% मुंह काला)',
      'मेवात गोवंश'
    ],
    nativeBreeds: ['जखराना बकरी', 'बागड़ी भेड़', 'मेवाती गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['तिजारा संकलन केंद्र'],
    rpscPoints: [
      'खैरथल-तिजारा जखराना बकरी व बागड़ी भेड़ का प्रमुख संवर्धन क्षेत्र है'
    ],
    center: [76.78, 27.93]
  },
  anupgarh: {
    districtName: 'Anupgarh',
    districtHindi: 'अनूपगढ़',
    slug: 'anupgarh',
    density: 170,
    densityCategory: 'medium',
    highlights: [
      'घग्घर नदी \'नाली\' प्रवाह क्षेत्र की नाली भेड़',
      'लोही बकरी (सर्वाधिक मांस)',
      'राठी गोवंश (कामधेनु)'
    ],
    nativeBreeds: ['नाली भेड़', 'लोही बकरी', 'राठी गोवंश'],
    centersAndInstitutes: [],
    dairyPlants: ['अनूपगढ़ चिलिंग सेंटर'],
    rpscPoints: [
      'अनूपगढ़ में घग्घर बेसिन की नाली भेड़ और सर्वाधिक मांस वाली लोही बकरी पाई जाती है'
    ],
    center: [73.2, 29.19]
  },
  beawar: {
    districtName: 'Beawar',
    districtHindi: 'ब्यावर',
    slug: 'beawar',
    density: 210,
    densityCategory: 'high',
    highlights: [
      'गिर गोवंश (रेंडा/अजमेरा)',
      'परबतसरी व सिरोही बकरी'
    ],
    nativeBreeds: ['गिर गोवंश', 'परबतसरी बकरी'],
    centersAndInstitutes: [],
    dairyPlants: ['ब्यावर डेयरी संयंत्र'],
    rpscPoints: [
      'ब्यावर गिर (रेंडा) गाय के संवर्धन और दुग्ध संग्रहण का महत्वपूर्ण केंद्र है'
    ],
    center: [74.32, 26.1]
  },
  kekri: {
    districtName: 'Kekri',
    districtHindi: 'केकड़ी',
    slug: 'kekri',
    density: 205,
    densityCategory: 'high',
    highlights: [
      'गिर गोवंश व मालपुरी भेड़'
    ],
    nativeBreeds: ['गिर गोवंश', 'मालपुरी भेड़'],
    centersAndInstitutes: [],
    dairyPlants: ['केकड़ी संकलन केंद्र'],
    rpscPoints: [
      'केकड़ी में गिर गोवंश व मालपुरी भेड़ों की बहुलता है'
    ],
    center: [75.15, 25.97]
  },
  neem_ka_thana: {
    districtName: 'Neem Ka Thana',
    districtHindi: 'नीम का थाना',
    slug: 'neem-ka-thana',
    density: 285,
    densityCategory: 'high',
    highlights: [
      'चोकला (भारत की मेरिनो) भेड़',
      'शेखावाटी बकरी (सींग रहित - Polled)',
      'हरियाणवी गोवंश'
    ],
    nativeBreeds: ['चोकला भेड़', 'शेखावाटी बकरी', 'हरियाणवी गाय'],
    centersAndInstitutes: [],
    dairyPlants: ['नीम का थाना संकलन केंद्र'],
    rpscPoints: [
      'नीम का थाना शेखावाटी की चोकला भेड़ व सींग रहित शेखावाटी बकरी का विस्तार क्षेत्र है'
    ],
    center: [75.78, 27.74]
  }
};

'use client';

import React, { useState } from 'react';
import { useMapStore } from '@/stores/mapStore';
import { 
  RAJASTHAN_LIVESTOCK_MACRO, 
  LIVESTOCK_BREEDS, 
  LIVESTOCK_SCHEMES, 
  DISTRICT_LIVESTOCK_MAP_DATA,
  LIVESTOCK_MNEMONICS,
  FOREIGN_SHEEP_BREEDS,
  LIVESTOCK_VOCABULARY,
  GOAT_SPECIAL_FACTS,
  MINOR_LIVESTOCK_DATA,
  DAIRY_DEVELOPMENT_TIMELINE,
  BreedInfo,
  SchemeInfo
} from '@/data/livestockStudyData';
import { 
  X, 
  MapPin, 
  Compass, 
  Award, 
  Search, 
  ChevronRight, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Milk, 
  Shield, 
  BookOpen, 
  CheckCircle2, 
  HelpCircle,
  ExternalLink,
  Sparkles,
  Info
} from 'lucide-react';

type TabKey = 'overview' | 'map_points' | 'density' | 'breeds' | 'dairies_schemes' | 'quiz';

export default function LivestockMapExplorer() {
  const livestockExplorerOpen = useMapStore((s) => s.livestockExplorerOpen);
  const setLivestockExplorerOpen = useMapStore((s) => s.setLivestockExplorerOpen);
  const setViewport = useMapStore((s) => s.setViewport);
  const setSelectedFeature = useMapStore((s) => s.setSelectedFeature);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [selectedAnimalFilter, setSelectedAnimalFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Interactive mini quiz state
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  if (!livestockExplorerOpen) return null;

  // Fly camera to a point and select it
  const handleFlyTo = (coords: [number, number], zoom = 10.5, name = '', nameHindi = '', facts: string[] = []) => {
    setViewport({
      center: coords,
      zoom: zoom
    });
    if (name) {
      setSelectedFeature({
        type: 'Feature',
        id: name,
        geometry: { type: 'Point', coordinates: coords },
        properties: {
          id: name,
          name,
          nameHindi,
          type: 'Livestock Center',
          center: coords,
          examFacts: facts
        }
      });
    }
  };

  // Fly to district
  const handleFlyToDistrict = (slug: string) => {
    const data = DISTRICT_LIVESTOCK_MAP_DATA[slug];
    if (data && data.center) {
      setViewport({
        center: data.center,
        zoom: 8.8
      });
      setSelectedFeature({
        type: 'Feature',
        id: data.slug,
        geometry: { type: 'Point', coordinates: data.center },
        properties: {
          id: data.slug,
          name: data.districtName,
          nameHindi: data.districtHindi,
          type: 'district',
          center: data.center,
          examFacts: data.rpscPoints
        }
      });
    }
  };

  // Curated RPSC Exam Map Questions
  const LIVESTOCK_EXAM_QUIZ = [
    {
      question: "केंद्रीय भेड़ एवं ऊन अनुसंधान संस्थान (ICAR - CSWRI) राजस्थान के किस जिले/स्थान में स्थित है?",
      options: ["अविकानगर, मालपुरा (टोंक)", "जोहड़बीड़ (बीकानेर)", "सूरतगढ़ (श्रीगंगानगर)", "बस्सी (जयपुर)"],
      answer: 0,
      coords: [75.3621, 26.2731] as [number, number],
      location: "Avikanagar (Tonk)",
      explanation: "ICAR - CSWRI की स्थापना 1962 में अविकानगर, मालपुरा (टोंक) में की गई थी। यहाँ मालपुरी भेड़ का संवर्धन किया गया।"
    },
    {
      question: "एशिया की सबसे बड़ी ऊन मंडी किस जिले में स्थित है?",
      options: ["जोधपुर", "बीकानेर", "बाड़मेर", "जैसलमेर"],
      answer: 1,
      coords: [73.3119, 28.0229] as [number, number],
      location: "Bikaner",
      explanation: "बीकानेर में एशिया की सबसे बड़ी ऊन मंडी है। राजस्थान भारत के कुल ऊन उत्पादन का 30% से 40% अकेले उत्पादित करता है (Rank 1st)।"
    },
    {
      question: "थारपारकर गोवंश का प्रसिद्ध 'बुल मदर फार्म' व प्रजनन केंद्र कहाँ स्थित है?",
      options: ["नोहर (हनुमानगढ़)", "चांदन गाँव (जैसलमेर)", "डग (झालावाड़)", "कुम्हेर (डीग)"],
      answer: 1,
      coords: [71.3284, 26.9934] as [number, number],
      location: "Chandan (Jaisalmer)",
      explanation: "चांदन गाँव (जैसलमेर) में राज्य का प्रसिद्ध बुल मदर फार्म तथा थारपारकर गोवंश प्रजनन केंद्र स्थित है।"
    },
    {
      question: "20वीं पशुगणना (2019) के अनुसार राज्य में सर्वाधिक पशुघनत्व वाला जिला कौन सा है?",
      options: ["बांसवाड़ा (386)", "डूंगरपुर (433)", "दौसा (308)", "जयपुर (208)"],
      answer: 1,
      coords: [73.7143, 23.8423] as [number, number],
      location: "Dungarpur",
      explanation: "डूंगरपुर का पशुघनत्व 433 पशु प्रति वर्ग किमी है (ट्रिक: 'डूबा दो जयपुर को' - डूंगरपुर, बांसवाड़ा, दौसा, जयपुर)।"
    },
    {
      question: "राजस्थान की कामधेनु कही जाने वाली 'राठी गाय' का प्रमुख प्रजनन केंद्र कहाँ है?",
      options: ["नोहर (हनुमानगढ़)", "चौहटन (बाड़मेर)", "वल्लभनगर (उदयपुर)", "सांचौर"],
      answer: 0,
      coords: [74.7719, 29.1825] as [number, number],
      location: "Nohar (Hanumangarh)",
      explanation: "राठी गाय लाल सिंधी व साहीवाल का संकरण है, इसका प्रजनन केंद्र नोहर (हनुमानगढ़) में है।"
    },
    {
      question: "राजस्थान की सबसे पुरानी डेयरी 'पद्मा डेयरी' किस जिले में स्थित है?",
      options: ["जयपुर", "अजमेर", "जोधपुर", "बीकानेर"],
      answer: 1,
      coords: [74.6399, 26.4499] as [number, number],
      location: "Ajmer",
      explanation: "पद्मा डेयरी (अजमेर) की स्थापना 1975 में हुई। अजमेर को 'राजस्थान में अंडों की टोकरी' भी कहा जाता है।"
    },
    {
      question: "राजस्थान में घोड़ों की सर्वश्रेष्ठ नस्ल 'मालाणी' का मूल उत्पत्ति क्षेत्र कौन सा है?",
      options: ["गुड़ामालानी (बाड़मेर) व सिवाना", "सुहालक (नागौर)", "मालपुरा (टोंक)", "कंक तालुका (सांचौर)"],
      answer: 0,
      coords: [71.7214, 25.1843] as [number, number],
      location: "Gudamalani (Barmer)",
      explanation: "मालाणी घोड़ा गुड़ामालानी (बाड़मेर) व सिवाना (बालोतरा) का प्रसिद्ध है। यह अपनी घुड़सवारी व कलाबाजियों हेतु विख्यात है।"
    },
    {
      question: "राज्य का प्रथम हिमीकृत वीर्य बैंक एवं प्रथम सेक्स-सॉर्टेड सीमन प्रयोगशाला कहाँ स्थापित है?",
      options: ["मंडोर (जोधपुर)", "बस्सी (जयपुर)", "सूरतगढ़ (श्रीगंगानगर)", "वल्लभनगर (उदयपुर)"],
      answer: 1,
      coords: [76.0421, 26.8322] as [number, number],
      location: "Bassi (Jaipur)",
      explanation: "बस्सी (जयपुर ग्रामीण) में राज्य का प्रथम हिमीकृत वीर्य बैंक, सेक्स-सॉर्टेड सीमन प्रयोगशाला व जर्मप्लाज्म बैंक स्थापित है।"
    },
    {
      question: "किस गाँव की बकरियाँ अपनी शारीरिक बनावट एवं सुंदरता के लिए पूरे भारत में प्रसिद्ध हैं?",
      options: ["चांदन गाँव (जैसलमेर)", "वरुण गाँव (नागौर)", "जखराना गाँव (अलवर)", "पथमेड़ा (सांचौर)"],
      answer: 1,
      coords: [73.7439, 27.2023] as [number, number],
      location: "Varun Village (Nagaur)",
      explanation: "नागौर का वरुण गाँव अपनी सुंदर बकरियों हेतु प्रसिद्ध है। जबकि जखराना (अलवर) सर्वाधिक दूध देने वाली बकरी है।"
    },
    {
      question: "20वीं पशुगणना (2019) में किस पशु वर्ग में प्रतिशत के आधार पर सर्वाधिक (-71.31%) गिरावट दर्ज की गई?",
      options: ["ऊँट (-34.69%)", "खच्चर (-60.33%)", "गधा (-71.31%)", "भेड़ (-12.95%)"],
      answer: 2,
      coords: [71.4181, 25.7521] as [number, number],
      location: "Barmer",
      explanation: "गधों की संख्या में सर्वाधिक -71.31% की गिरावट आई। गधों की संख्या में राजस्थान देश में 1st (18.91%) स्थान पर है।"
    },
    {
      question: "भेड़ की नस्लें याद रखने की प्रसिद्ध ट्रिक 'नाम सोचो बापू मगर मारवाड़ी जैसा' में 'सो' अक्षर किस नस्ल को दर्शाता है?",
      options: ["सोनाड़ी (चनोथर)", "साहीवाल", "सिरोही", "सुहालक"],
      answer: 0,
      coords: [73.7125, 24.5854] as [number, number],
      location: "Udaipur (Southern Rajasthan)",
      explanation: "'सो' से सोनाड़ी (चनोथर) भेड़ है जिसके कान चरते समय भूमि को स्पर्श करते हैं। इसका अनुसंधान केंद्र चित्तौड़गढ़ में है।"
    },
    {
      question: "राजस्थान में 'ऊन आयात-निर्यात संस्थान' किस जिले में स्थित है?",
      options: ["जोधपुर", "बीकानेर", "कोटा", "जयपुर"],
      answer: 2,
      coords: [75.8333, 25.18] as [number, number],
      location: "Kota",
      explanation: "ऊन आयात-निर्यात संस्थान कोटा में स्थित है। जबकि केंद्रीय ऊन विकास बोर्ड (CWDB) जोधपुर में तथा एशिया की सबसे बड़ी ऊन मंडी बीकानेर में है।"
    }
  ];

  const handleQuizAnswer = (optionIdx: number) => {
    setSelectedOption(optionIdx);
    setShowExplanation(true);
    const q = LIVESTOCK_EXAM_QUIZ[currentQuizIdx];
    if (optionIdx === q.answer) {
      setQuizScore((s) => s + 1);
    }
    // Fly to location on map
    if (q.coords) {
      setViewport({
        center: q.coords,
        zoom: 10.0
      });
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIdx < LIVESTOCK_EXAM_QUIZ.length - 1) {
      setCurrentQuizIdx((i) => i + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    }
  };

  // Filtered Breeds
  const filteredBreeds = LIVESTOCK_BREEDS.filter((b) => {
    const matchesAnimal = selectedAnimalFilter === 'all' || b.category === selectedAnimalFilter;
    const matchesSearch = !searchQuery || 
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      b.nameHindi.includes(searchQuery) ||
      b.districts.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesAnimal && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-6xl h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-emerald-500 flex items-center justify-center shadow-lg text-slate-950 font-black text-lg">
              🐾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  राजस्थान पशु संपदा एवं पशुपालन मानचित्र (Livestock Wealth GIS)
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                  20वीं पशुगणना 2019
                </span>
              </div>
              <p className="text-xs text-slate-400">
                RPSC / RSMSSB परीक्षा विशेष: 48.58% GSVA अंशदान • 5.68 करोड़ पशुधन • नस्लवार वितरण व अनुसंधान केंद्र
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLivestockExplorerOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Highlights Macro Banner */}
        <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-xs">
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">कृषि GSVA अंशदान</div>
            <div className="text-sm font-bold text-emerald-400">48.58%</div>
            <div className="text-[9px] text-slate-400">फसल: 44.53%</div>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">कुल पशुधन (2019)</div>
            <div className="text-sm font-bold text-amber-400">5.68 करोड़</div>
            <div className="text-[9px] text-rose-400">-1.66% (-9.31 लाख)</div>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">देश में स्थान (Rank)</div>
            <div className="text-sm font-bold text-sky-400">2nd (10.60%)</div>
            <div className="text-[9px] text-slate-400">1st: उत्तर प्रदेश</div>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">राज्य पशुघनत्व</div>
            <div className="text-sm font-bold text-purple-400">166 / km²</div>
            <div className="text-[9px] text-amber-300">सर्वोच्च: डूंगरपुर 433</div>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">ऊन उत्पादन (Rank 1st)</div>
            <div className="text-sm font-bold text-yellow-400">30% - 40%</div>
            <div className="text-[9px] text-slate-400">मंडी: बीकानेर</div>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 font-medium">ऊँट एकाधिकार (Rank 1st)</div>
            <div className="text-sm font-bold text-orange-400">84.43%</div>
            <div className="text-[9px] text-slate-400">संख्या: 2.13 लाख</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 border-b border-slate-800 flex items-center gap-1 overflow-x-auto bg-slate-900/40 text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>📜</span>
            <span>परिचय व 20वीं पशुगणना</span>
          </button>

          <button
            onClick={() => setActiveTab('map_points')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'map_points'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>प्रमुख संस्थान व प्रजनन केंद्र (25+)</span>
          </button>

          <button
            onClick={() => setActiveTab('density')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'density'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
            <span>पशुघनत्व व जिला रैंकिंग</span>
          </button>

          <button
            onClick={() => setActiveTab('breeds')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'breeds'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>🐄</span>
            <span>प्रमुख नस्लें व वितरण क्षेत्र</span>
          </button>

          <button
            onClick={() => setActiveTab('dairies_schemes')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'dairies_schemes'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Milk className="w-3.5 h-3.5 text-blue-400" />
            <span>डेयरी विकास व सरकारी योजनाएं</span>
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3.5 py-2.5 font-semibold transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'quiz'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>🎯</span>
            <span>पशु संपदा परीक्षा क्विज़</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 text-xs text-slate-300">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              {/* GSVA & Economic Contribution */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-400">
                    <Activity className="w-4 h-4" />
                    <span>अर्थव्यवस्था में योगदान एवं आधार</span>
                  </div>
                  <ul className="space-y-2 text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>प्राथमिक क्षेत्र का आधार:</strong> राजस्थान में पशु संपदा कृषि के साथ मिश्रित एवं शुष्क कृषि का प्रमुख सहारा है, जो ग्रामीण अर्थव्यवस्था को सुदृढ़ता प्रदान करती है।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>कृषि GSVA में अंशदान:</strong> <strong>48.58%</strong> (लगभग एक-तिहाई से अधिक)। कृषि फसल = 44.53%, वानिकी = 6.40%, मत्स्य = 0.49%।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>राज्य के कुल GSDP में योगदान:</strong> सकल घरेलू उत्पाद में प्रत्यक्ष योगदान <strong>10% से 11%</strong> के मध्य है।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>संस्थागत शुरुआत:</strong> पशुपालन विभाग जयपुर की स्थापना 1957 (कार्य संचालन 1958)।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span><strong>गोपालन विभाग:</strong> मध्य प्रदेश के बाद राजस्थान देश का <strong>दूसरा राज्य</strong> है जिसके पास अलग गोपालन मंत्रालय है।</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-sky-400">
                    <Compass className="w-4 h-4" />
                    <span>पशुगणना का ऐतिहासिक एवं प्रशासनिक पृष्ठभूमि</span>
                  </div>
                  <ul className="space-y-2 text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>आयोजक संस्था:</strong> भारत सरकार का मत्स्य पालन, पशुपालन एवं डेयरी मंत्रालय।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>राज्य स्तर पर गणनाकर्ता:</strong> राजस्व मंडल (अजमेर) एवं पशुपालन विभाग (राजस्थान सरकार)।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>अवधि:</strong> प्रत्येक 5 वर्ष में एक बार।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>प्रथम पशुगणना:</strong> 1919–1920 (रियासती काल में जयपुर, जोधपुर, कोटा, बूंदी आदि में)।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>स्वतंत्र भारत की प्रथम:</strong> 1951 (क्रम में 7वीं)। नस्लवार प्रथम: 18वीं (वर्ष 2007)।</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                      <span><strong>प्रथम डिजिटल गणना:</strong> 20वीं पशुगणना (वर्ष 2019 में जारी)।</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Animal Structure & Growth Rate Table */}
              <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📊</span>
                    <span>पशुवार संरचना एवं परिवर्तन दर (2012 से 2019)</span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-semibold">
                    अवरोही क्रम: बकरी &gt; गाय &gt; भैंस &gt; भेड़ &gt; ऊँट
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 text-[11px]">
                        <th className="py-2 px-3">पशु वर्ग</th>
                        <th className="py-2 px-3">कुल पशुधन का %</th>
                        <th className="py-2 px-3">देश में राजस्थान का स्थान</th>
                        <th className="py-2 px-3">भारत के पशुधन में %</th>
                        <th className="py-2 px-3">2012 से 2019 परिवर्तन</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {RAJASTHAN_LIVESTOCK_MACRO.animalShareTable.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/50">
                          <td className="py-2.5 px-3 font-semibold text-white">{row.animal}</td>
                          <td className="py-2.5 px-3">{row.stateShare}</td>
                          <td className="py-2.5 px-3 text-amber-300 font-medium">{row.indiaRank}</td>
                          <td className="py-2.5 px-3">{row.nationalShare}</td>
                          <td className={`py-2.5 px-3 font-bold ${row.change.includes('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {row.change}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] text-slate-300">
                  <div className="bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-800/40">
                    <strong className="text-emerald-400">संख्या व प्रतिशत वृद्धि:</strong> सर्वाधिक वृद्धि भैंस (+5.53%), उसके बाद गाय (+4.41%) में दर्ज हुई।
                  </div>
                  <div className="bg-rose-950/30 p-2.5 rounded-xl border border-rose-800/40">
                    <strong className="text-rose-400">प्रतिशत गिरावट का क्रम:</strong> गधा (71.31%), खच्चर (60.33%), सूअर (34.87%), ऊँट (34.69%)।
                  </div>
                </div>
              </div>

              {/* Meat & Special Vocabulary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-2.5">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🍖</span>
                    <span>पशुओं के मांस के विशिष्ट नाम (Meat Terminology)</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
                    {RAJASTHAN_LIVESTOCK_MACRO.meatTerminology.map((item, idx) => (
                      <div key={idx} className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                        <div className="text-[10px] text-slate-400 font-medium">{item.animal}</div>
                        <div className="text-xs font-bold text-amber-300 mt-0.5">{item.meat}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-2.5">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    <span>परीक्षा उपयोगी विशिष्ट शब्दावली (PYQ Keywords)</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-300">
                    {LIVESTOCK_VOCABULARY.map((vocab, vIdx) => (
                      <div key={vIdx} className="flex items-center justify-between p-1.5 bg-slate-900/60 rounded-lg border border-slate-800">
                        <span className="font-bold text-amber-300">{vocab.term}:</span>
                        <span className="text-slate-300 text-right">{vocab.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Minor Livestock Profiles (अश्व, गधा, खच्चर, सुअर, कुक्कुट) */}
              <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🐎</span>
                    <span>अन्य प्रमुख पशुधन एवं कुक्कुट संपदा (20वीं पशुगणना विश्लेषण)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                    गिरावट व जिला स्थिति
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* Horse */}
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-400 text-xs">{MINOR_LIVESTOCK_DATA.horse.title}</span>
                      <span className="text-[10px] font-bold text-sky-400">{MINOR_LIVESTOCK_DATA.horse.indiaRank}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">संख्या: {MINOR_LIVESTOCK_DATA.horse.count2019} ({MINOR_LIVESTOCK_DATA.horse.changeRate})</div>
                    <div className="text-[11px] text-slate-300">सर्वाधिक: <strong className="text-emerald-400">{MINOR_LIVESTOCK_DATA.horse.maxDistrict}</strong> | न्यूनतम: <strong className="text-rose-400">{MINOR_LIVESTOCK_DATA.horse.minDistrict}</strong></div>
                    <div className="text-[10px] text-slate-400 pt-1">
                      नस्लें: <strong>मालाणी</strong> (गुड़ामालानी बाड़मेर/सिवाना बालोतरा), <strong>मारवाड़ी</strong> (अंदर मुड़े कान), <strong>काठियावाड़ी</strong> (अरबी x सिंधी)
                    </div>
                  </div>

                  {/* Donkey */}
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-400 text-xs">{MINOR_LIVESTOCK_DATA.donkey.title}</span>
                      <span className="text-[10px] font-bold text-emerald-400">{MINOR_LIVESTOCK_DATA.donkey.indiaRank}</span>
                    </div>
                    <div className="text-[11px] text-rose-400 font-bold">परिवर्तन: {MINOR_LIVESTOCK_DATA.donkey.changeRate}</div>
                    <div className="text-[11px] text-slate-300">सर्वाधिक: <strong className="text-emerald-400">{MINOR_LIVESTOCK_DATA.donkey.maxDistrict}</strong></div>
                    <div className="text-[10px] text-slate-400 pt-1">
                      {MINOR_LIVESTOCK_DATA.donkey.famousFair}
                    </div>
                  </div>

                  {/* Mule & Pig */}
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div>
                      <div className="font-bold text-amber-400 text-xs">{MINOR_LIVESTOCK_DATA.mule.title}</div>
                      <div className="text-[11px] text-slate-300">परिवर्तन: <span className="text-rose-400 font-bold">{MINOR_LIVESTOCK_DATA.mule.changeRate}</span> | सर्वाधिक: <strong className="text-emerald-400">{MINOR_LIVESTOCK_DATA.mule.maxDistrict}</strong></div>
                    </div>
                    <div className="pt-1 border-t border-slate-800">
                      <div className="font-bold text-amber-400 text-xs">{MINOR_LIVESTOCK_DATA.pig.title}</div>
                      <div className="text-[10px] text-slate-300">{MINOR_LIVESTOCK_DATA.pig.changeRate} | सर्वाधिक: <strong>{MINOR_LIVESTOCK_DATA.pig.maxDistricts}</strong></div>
                      <div className="text-[10px] text-slate-400">{MINOR_LIVESTOCK_DATA.pig.breedingFarm}</div>
                    </div>
                  </div>

                  {/* Poultry */}
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5 sm:col-span-2 lg:col-span-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-400 text-xs">{MINOR_LIVESTOCK_DATA.poultry.title}</span>
                      <span className="text-[10px] font-bold text-emerald-300">सर्वाधिक: अजमेर ('अंडों की टोकरी')</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1 text-slate-300">
                      <div>• देशी मुर्गियाँ: <strong className="text-emerald-400">{MINOR_LIVESTOCK_DATA.poultry.maxNativeDistrict}</strong></div>
                      <div>• प्रशिक्षण: {MINOR_LIVESTOCK_DATA.poultry.trainingInstitute}</div>
                      <div>• {MINOR_LIVESTOCK_DATA.poultry.schemes}</div>
                    </div>
                    <div className="text-[10px] text-slate-400 pt-1">
                      देशी नस्लें: <strong>{MINOR_LIVESTOCK_DATA.poultry.breeds.desi}</strong> | विदेशी नस्लें: <strong>{MINOR_LIVESTOCK_DATA.poultry.breeds.exotic}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MAP POINTS & INSTITUTES */}
          {activeTab === 'map_points' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-800/40 p-3 rounded-2xl border border-slate-700/60">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>प्रमुख संस्थान, प्रयोगशालाएं एवं प्रजनन केंद्र</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    किसी भी केंद्र पर क्लिक करने से मानचित्र स्वतः उस स्थान पर नेविगेट करेगा
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="संस्थान या जिला खोजें..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* List of Key Points */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* 1. CSWRI */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-amber-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                        ICAR राष्ट्रीय संस्थान
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        केंद्रीय भेड़ एवं ऊन अनुसंधान संस्थान (ICAR - CSWRI)
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">अविकानगर, मालपुरा (टोंक) • स्था: 1962</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([75.3621, 26.2731], 11.5, "CSWRI Avikanagar", "केंद्रीय भेड़ एवं ऊन अनुसंधान संस्थान", [
                        "स्थापना: 1962 (ICAR का प्रमुख संस्थान)",
                        "मालपुरी (अविका नगरी) नस्ल का संवर्धन CSWRI द्वारा किया गया",
                        "केंद्रीय बकरी अनुसंधान संस्थान (CIRG) की पश्चिमी क्षेत्रीय इकाई यहीं स्थित है"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• मालपुरी भेड़ का संवर्धन तथा फ्रांस की 'रेम्बुले' नस्ल फार्म</li>
                    <li>• CIRG मखदूम की पश्चिमी क्षेत्रीय इकाई भी यहीं अविकानगर में स्थित है</li>
                  </ul>
                </div>

                {/* 2. NRCC */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-orange-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30">
                        ICAR राष्ट्रीय संस्थान
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        केंद्रीय ऊँट अनुसंधान संस्थान (NRCC)
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">जोहड़बीड़ (बीकानेर) • स्था: 1984</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([73.3768, 27.9712], 11.5, "NRCC Joharbid", "केंद्रीय ऊँट अनुसंधान संस्थान", [
                        "स्थापना: 1984 (ICAR के अधीन)",
                        "स्थान: जोहड़बीड़ (बीकानेर)",
                        "ऊँटनी के दूध पर शोध एवं संवर्धन"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• जोहड़बीड़ में केंद्रीय अश्व अनुसंधान केंद्र भी कार्यरत है</li>
                    <li>• भारत के 84.43% ऊँट राजस्थान में पाए जाते हैं</li>
                  </ul>
                </div>

                {/* 3. Wool Lab & Mandi Bikaner */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-yellow-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300 font-bold border border-yellow-500/30">
                        एशिया की सबसे बड़ी मंडी
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        एशिया की सबसे बड़ी ऊन मंडी व ऊन विश्लेषण लैब
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">बीकानेर • लैब स्था: 1965</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([73.3119, 28.0229], 11.5, "Wool Mandi Bikaner", "एशिया की सबसे बड़ी ऊन मंडी", [
                        "एशिया की सबसे बड़ी ऊन मंडी: बीकानेर",
                        "केंद्रीय ऊन विश्लेषण प्रयोगशाला: बीकानेर (1965)",
                        "राजस्थान देश का 30-40% ऊन उत्पादित करता है"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• देश में ऊन उत्पादन में राजस्थान 1st Rank पर है</li>
                    <li>• बीकानेर में चारा विकास बोर्ड (रोजड़ी) भी स्थित है</li>
                  </ul>
                </div>

                {/* 4. Chandan Bull Mother Farm */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-indigo-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                        प्रमुख गौवंश फार्म
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        बुल मदर फार्म एवं थारपारकर गोवंश केंद्र
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">चांदन गाँव (जैसलमेर)</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([71.3284, 26.9934], 11.5, "Chandan Bull Mother Farm", "बुल मदर फार्म (चांदन गाँव)", [
                        "बुल मदर फार्म: चांदन गाँव (जैसलमेर)",
                        "थारपारकर गोवंश (मालाणी/उजली सिंधी) का प्रमुख प्रजनन केंद्र",
                        "सर्वश्रेष्ठ द्वि-प्रयोजनी नस्ल (दूध + भारवाहक बैल)"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• थारपारकर सर्वश्रेष्ठ द्वि-प्रयोजनी गाय है (दूध + भारवाहक बैल)</li>
                    <li>• मरुस्थलीय शुष्क जलवायु व रोग प्रतिरोधक क्षमता सर्वाधिक</li>
                  </ul>
                </div>

                {/* 5. Bassi Semen Bank */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-teal-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold border border-teal-500/30">
                        आनुवंशिक व वीर्य बैंक
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        प्रथम हिमीकृत वीर्य बैंक व सेक्स-सॉर्टेड सीमन लैब
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">बस्सी (जयपुर ग्रामीण)</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([76.0421, 26.8322], 11.5, "Bassi Semen Bank", "हिमीकृत वीर्य बैंक व सेक्स-सॉर्टेड लैब (बस्सी)", [
                        "राज्य का प्रथम हिमीकृत वीर्य बैंक: बस्सी (जयपुर)",
                        "राजस्थान की प्रथम सेक्स-सॉर्टेड सीमन प्रयोगशाला: बस्सी (जयपुर)",
                        "जर्मप्लाज्म बैंक व विदेशी पशु प्रजनन केंद्र: बस्सी"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• राज्य का प्रथम हिमीकृत वीर्य बैंक एवं जर्मप्लाज्म बैंक</li>
                    <li>• विदेशी पशु प्रजनन केंद्र भी बस्सी में संचालित है</li>
                  </ul>
                </div>

                {/* 6. Vallabhnagar Buffalo Center */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-sky-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30">
                        भैंस अनुसंधान
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        भैंस प्रजनन एवं अनुसंधान केंद्र
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">वल्लभनगर (उदयपुर)</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([73.9984, 24.6644], 11.5, "Vallabhnagar Buffalo Center", "भैंस प्रजनन केंद्र (वल्लभनगर)", [
                        "भैंस प्रजनन एवं अनुसंधान केंद्र: वल्लभनगर (उदयपुर)",
                        "अन्य भैंस फार्म: डग (झालावाड़) व कुम्हेर (डीग)",
                        "2012 से 2019 में भैंसों में सर्वाधिक +5.53% वृद्धि हुई"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• अन्य भैंस प्रजनन फार्म: डग (झालावाड़) व कुम्हेर (डीग)</li>
                    <li>• उदयपुर में गौवंश (गाय) की संख्या राज्य में सर्वाधिक है</li>
                  </ul>
                </div>

                {/* 7. Ramsar Goat Farm */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-emerald-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                        स्विट्जरलैंड सहयोग
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        बकरी प्रजनन फार्म एवं चारा उत्पादन परियोजना
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">रामसर (अजमेर) • 1981-82</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([74.8812, 26.2798], 11.5, "Ramsar Goat Farm", "बकरी प्रजनन फार्म (रामसर)", [
                        "बकरी प्रजनन फार्म: रामसर (अजमेर)",
                        "बकरी विकास व चारा परियोजना (1981-82) स्विट्जरलैंड सहयोग से",
                        "यहाँ गिर गाय का भी प्रजनन केंद्र है"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• स्विट्जरलैंड सरकार के वित्तीय व तकनीकी सहयोग से शुरू</li>
                    <li>• गिर गोवंश का प्रजनन केंद्र भी रामसर में स्थित है</li>
                  </ul>
                </div>

                {/* 8. Padma Dairy & Egg Basket */}
                <div className="bg-slate-800/50 hover:bg-slate-800/80 transition-all p-3.5 rounded-2xl border border-rose-500/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                        प्रथम डेयरी संयंत्र
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">
                        पद्मा डेयरी (राजस्थान की सबसे पुरानी डेयरी)
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">अजमेर • स्था: 1975 • अंडों की टोकरी</p>
                    </div>
                    <button
                      onClick={() => handleFlyTo([74.6399, 26.4499], 11.5, "Padma Dairy Ajmer", "पद्मा डेयरी (अजमेर)", [
                        "राजस्थान की सबसे पुरानी डेयरी: पद्मा डेयरी (अजमेर)",
                        "अजमेर को राज्य में 'अंडों की टोकरी' कहा जाता है",
                        "राजकीय कुक्कुट प्रशिक्षण संस्थान (1988) भी अजमेर में है"
                      ])}
                      className="px-2.5 py-1 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-[10px] flex items-center gap-1 transition-all"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>नक्शे पर देखें</span>
                    </button>
                  </div>
                  <ul className="text-[11px] space-y-1 text-slate-300">
                    <li>• अजमेर को राजस्थान में 'अंडों की टोकरी' कहा जाता है</li>
                    <li>• राजकीय कुक्कुट प्रशिक्षण संस्थान (स्थापना 1988) अजमेर में है</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DENSITY & DISTRICT RANKINGS */}
          {activeTab === 'density' && (
            <div className="space-y-5 max-w-5xl mx-auto">
              {/* Density Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* High Density */}
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-emerald-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" />
                      <span>सर्वाधिक पशुघनत्व वाले जिले</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                      ट्रिक: "डूबा दो जयपुर को"
                    </span>
                  </div>
                  <div className="space-y-2">
                    {RAJASTHAN_LIVESTOCK_MACRO.density.highestDistricts.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[11px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-white">{item.name}</div>
                            <div className="text-[10px] text-slate-400">{item.note}</div>
                          </div>
                        </div>
                        <div className="text-sm font-black text-emerald-400">
                          {item.density} <span className="text-[10px] font-normal text-slate-400">/ km²</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Low Density */}
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-rose-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-rose-400 flex items-center gap-1.5">
                      <TrendingDown className="w-4 h-4" />
                      <span>न्यूनतम पशुघनत्व वाले जिले</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                      ट्रिक: "जे बीबा चुरू जाती"
                    </span>
                  </div>
                  <div className="space-y-2">
                    {RAJASTHAN_LIVESTOCK_MACRO.density.lowestDistricts.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-300 font-bold text-[11px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-white">{item.name}</div>
                            <div className="text-[10px] text-slate-400">{item.note}</div>
                          </div>
                        </div>
                        <div className="text-sm font-black text-rose-400">
                          {item.density} <span className="text-[10px] font-normal text-slate-400">/ km²</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* District Rankings Table */}
              <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>जिलेवार अग्रणीय एवं न्यूनतम पशु स्थिति (RPSC PYQ Master Table)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">कुल पशुधन (Total Livestock)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">बाड़मेर</strong></div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">धौलपुर</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">बकरी (Goat)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">बाड़मेर</strong></div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">धौलपुर</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">गाय / गौवंश (Cattle)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">उदयपुर</strong> (2nd: बीकानेर, 3rd: बाड़मेर)</div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">धौलपुर</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">भैंस (Buffalo)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">जयपुर</strong> (अग्रणी समूह: अलवर, भरतपुर)</div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">जैसलमेर</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">भेड़ (Sheep)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">बाड़मेर</strong></div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">बांसवाड़ा</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">ऊँट (Camel)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">जैसलमेर</strong> (2nd: बाड़मेर)</div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">प्रतापगढ़</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">घोड़ा (Horse)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">बीकानेर</strong></div>
                    <div className="text-xs text-white">न्यूनतम: <strong className="text-rose-400">डूंगरपुर</strong></div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">गधा (Donkey)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">बाड़मेर</strong></div>
                    <div className="text-xs text-slate-400">मेला: लूणियावास (जयपुर ग्रामीण)</div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold text-amber-400">कुक्कुट / मुर्गी (Poultry)</div>
                    <div className="text-xs text-white">सर्वाधिक: <strong className="text-emerald-400">अजमेर</strong> (अंडों की टोकरी)</div>
                    <div className="text-xs text-slate-400">देशी मुर्गियाँ: बांसवाड़ा</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BREEDS & REGIONS */}
          {activeTab === 'breeds' && (
            <div className="space-y-5 max-w-5xl mx-auto">
              
              {/* EXAM MNEMONIC TRICKS BANNER (परीक्षा ट्रिक्स) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>नस्लें याद रखने की अचूक परीक्षा ट्रिक्स (Mnemonics)</span>
                  </h3>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                    RPSC / RSMSSB Master Trick
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {LIVESTOCK_MNEMONICS.map((trick, tIdx) => (
                    <div key={tIdx} className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 p-4 rounded-2xl border border-amber-500/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                          {trick.animal === 'sheep' ? '🐑 भेड़ संपदा ट्रिक' : '🐐 बकरी संपदा ट्रिक'}
                        </span>
                        <span className="text-xs font-bold text-slate-400">{trick.title}</span>
                      </div>
                      <div>
                        <div className="text-base font-extrabold text-amber-300 tracking-wide bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30 text-center">
                          "{trick.trickSentence}"
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        {trick.explanation.map((item, eIdx) => (
                          <div key={eIdx} className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60">
                            <div className="flex items-center gap-1.5 font-bold">
                              <span className="text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded text-[10px] font-mono">{item.letterOrWord}</span>
                              <span className="text-white">{item.breed}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1 leading-snug">{item.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FOREIGN SHEEP BREEDS (विदेशी नस्लें) */}
              <div className="bg-slate-800/50 p-4 rounded-2xl border border-sky-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-sky-400" />
                    <span>भेड़ की प्रमुख विदेशी नस्लें (राजस्थान में संवर्धन हेतु)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold">
                    विदेशी नस्ल संवर्धन
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {FOREIGN_SHEEP_BREEDS.map((fBreed, fbIdx) => (
                    <div key={fbIdx} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="text-xs font-bold text-sky-300">{fBreed.nameHindi} ({fBreed.name})</div>
                      <div className="text-[10px] text-slate-400">मूल देश: <strong className="text-slate-200">{fBreed.originCountry}</strong></div>
                      <div className="text-[10px] text-emerald-400 font-medium">संवर्धन क्षेत्र: {fBreed.rajasthanDistribution}</div>
                      <p className="text-[10px] text-slate-400 pt-0.5 leading-snug">{fBreed.utility}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {[
                  { key: 'all', label: 'सभी नस्लें' },
                  { key: 'cow', label: 'गौवंश (8 नस्लें)' },
                  { key: 'sheep', label: 'भेड़ संपदा (10 नस्लें)' },
                  { key: 'goat', label: 'बकरी संपदा (9 नस्लें)' },
                  { key: 'horse', label: 'अश्व संपदा (3 नस्लें)' },
                  { key: 'poultry', label: 'कुक्कुट संपदा (4 नस्लें)' }
                ].map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedAnimalFilter(cat.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedAnimalFilter === cat.key
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Breed Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredBreeds.map((breed) => (
                  <div key={breed.id} className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            {breed.category.toUpperCase()}
                          </span>
                          {breed.trickOrTag && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              {breed.trickOrTag}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white">{breed.nameHindi}</h4>
                        <p className="text-[11px] text-slate-400 font-medium">उपयोगिता: {breed.utility}</p>
                      </div>

                      {breed.breedingCenter && (
                        <span className="text-[10px] text-amber-300 bg-amber-950/60 px-2 py-1 rounded-lg border border-amber-700/40 text-right">
                          केंद्र: {breed.breedingCenter}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5 text-[11px] text-slate-300">
                      <div><strong className="text-slate-200">मूल उत्पत्ति:</strong> {breed.origin}</div>
                      <div><strong className="text-slate-200">विस्तार जिले:</strong> {breed.districts.join(', ')}</div>
                      <div className="pt-1 space-y-1">
                        {breed.keyFeatures.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-1.5 text-slate-300">
                            <span className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: DAIRIES & WELFARE SCHEMES */}
          {activeTab === 'dairies_schemes' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              {/* Dairy Development Overview & Timeline */}
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Milk className="w-4 h-4 text-sky-400" />
                    <span>राजस्थान में डेयरी विकास, श्वेत क्रांति एवं त्रि-स्तरीय सहकारी ढांचा</span>
                  </h3>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30">
                    शीर्ष ब्रांड: 'सरस' (Saras)
                  </span>
                </div>

                {/* Milestone Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">1970: ऑपरेशन फ्लड</div>
                    <div className="text-white font-semibold text-[11px]">श्वेत क्रांति (डॉ. वर्गीज कुरियन)</div>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">1971: डेयरी विकास</div>
                    <div className="text-white font-semibold text-[11px]">औपचारिक डेयरी उद्योग शुभारंभ</div>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">1975: RSDDC</div>
                    <div className="text-white font-semibold text-[11px]">राज. राज्य डेयरी विकास निगम</div>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <div className="text-[10px] text-slate-400 font-bold">1977: RCDF ('सरस')</div>
                    <div className="text-white font-semibold text-[11px]">शीर्ष संस्था (मुख्यालय जयपुर)</div>
                  </div>
                </div>

                {/* Three Tier Cooperative Structure */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-amber-400 font-bold">1. शीर्ष स्तर (राज्य स्तर)</div>
                    <div className="text-white font-semibold">राजस्थान सहकारी डेयरी फेडरेशन (RCDF)</div>
                    <p className="text-[11px] text-slate-400">स्थापना: 1977, मुख्यालय: जयपुर। सहकारी समितियां अधिनियम 1965 के तहत पंजीकृत शीर्ष संस्था, ब्रांड: 'सरस'</p>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-amber-400 font-bold">2. मध्यम स्तर (जिला स्तर)</div>
                    <div className="text-white font-semibold">जिला दुग्ध उत्पादक सहकारी संघ</div>
                    <p className="text-[11px] text-slate-400">जिला स्तर पर चिलing प्लांट, दुग्ध शीतन व प्रोसेसिंग संयंत्र।</p>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="text-amber-400 font-bold">3. आधार स्तर (ग्राम स्तर)</div>
                    <div className="text-white font-semibold">प्राथमिक दुग्ध सहकारी समितियां (DCS)</div>
                    <p className="text-[11px] text-slate-400">गांवों में पशुपालकों से प्रत्यक्ष दूध संग्रहण केंद्र।</p>
                  </div>
                </div>

                {/* Prominent Dairy Plants Grid */}
                <div className="pt-1 space-y-2">
                  <div className="text-xs font-bold text-slate-300">राज्य के प्रमुख डेयरी संयंत्र एवं विशिष्ट इकाइयां:</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">पद्मा डेयरी (1975)</div>
                      <div className="text-amber-300 font-bold">अजमेर (सबसे पुरानी)</div>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">उरमूल डेयरी (URMUL)</div>
                      <div className="text-amber-300 font-bold">बीकानेर (ऊँटनी का दूध)</div>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">वरमूल डेयरी (VARMUL)</div>
                      <div className="text-amber-300 font-bold">जोधपुर</div>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400">गंगमूल डेयरी (GANGMUL)</div>
                      <div className="text-amber-300 font-bold">हनुमानगढ़</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
                    <div className="p-2 bg-slate-900/50 rounded-xl border border-slate-800 text-slate-300">
                      • <strong className="text-white">दुग्ध टेट्रा पैक संयंत्र:</strong> जयपुर
                    </div>
                    <div className="p-2 bg-slate-900/50 rounded-xl border border-slate-800 text-slate-300">
                      • <strong className="text-white">सर्वाधिक दुग्ध संकलन:</strong> जयपुर जिला
                    </div>
                    <div className="p-2 bg-slate-900/50 rounded-xl border border-slate-800 text-slate-300">
                      • <strong className="text-white">दुग्ध पाउडर संयंत्र:</strong> जयपुर, अलवर, अजमेर, भीलवाड़ा, जालौर, श्रीगंगानगर, बीकानेर, गोविंदगढ़
                    </div>
                  </div>
                </div>
              </div>

              {/* Major Government Schemes */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>पशु कल्याण एवं विकास से संबंधित प्रमुख योजनाएं (PYQ Focus)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {LIVESTOCK_SCHEMES.map((scheme, idx) => (
                    <div key={idx} className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                            प्रारंभ: {scheme.startYear}
                          </span>
                          <h4 className="text-xs font-bold text-white mt-1">{scheme.nameHindi}</h4>
                          <p className="text-[10px] text-slate-400 font-medium">लक्षित पशु: {scheme.targetAnimal}</p>
                        </div>
                        {scheme.financialRatioOrSubsidy && (
                          <span className="text-[9px] font-bold text-amber-300 bg-amber-950/60 px-2 py-1 rounded-lg border border-amber-700/40">
                            {scheme.financialRatioOrSubsidy}
                          </span>
                        )}
                      </div>

                      <ul className="text-[11px] space-y-1 text-slate-300">
                        {scheme.provisions.map((prov, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                            <span>{prov}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: EXAM PRACTICE QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-4 max-w-3xl mx-auto py-2">
              <div className="flex items-center justify-between bg-slate-800/40 p-3 rounded-2xl border border-slate-700/60">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                    Question {currentQuizIdx + 1} of {LIVESTOCK_EXAM_QUIZ.length}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-white mt-0.5">
                    पशु संपदा एवं नस्ल अध्ययन मानचित्र क्विज़
                  </h3>
                </div>
                <div className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Score: {quizScore} / {LIVESTOCK_EXAM_QUIZ.length}
                </div>
              </div>

              {/* Question Card */}
              {(() => {
                const q = LIVESTOCK_EXAM_QUIZ[currentQuizIdx];
                return (
                  <div className="bg-slate-800/60 p-5 rounded-3xl border border-slate-700/80 space-y-4 shadow-xl">
                    <p className="text-sm sm:text-base font-bold text-white leading-snug">
                      {q.question}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        let btnStyle = "bg-slate-900/80 border-slate-700 text-slate-200 hover:border-slate-500 hover:bg-slate-800";
                        if (selectedOption !== null) {
                          if (optIdx === q.answer) {
                            btnStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold";
                          } else if (optIdx === selectedOption) {
                            btnStyle = "bg-rose-950/80 border-rose-500 text-rose-300 font-bold";
                          } else {
                            btnStyle = "bg-slate-900/40 border-slate-800 text-slate-500";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={selectedOption !== null}
                            onClick={() => handleQuizAnswer(optIdx)}
                            className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-sm transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {selectedOption !== null && optIdx === q.answer && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation Box */}
                    {showExplanation && (
                      <div className="p-3.5 bg-slate-900/90 rounded-2xl border border-amber-500/40 space-y-2 text-xs">
                        <div className="flex items-center justify-between text-amber-400 font-bold">
                          <span className="flex items-center gap-1.5">
                            <Info className="w-4 h-4" />
                            <span>विस्तृत व्याख्या व मानचित्र स्थान:</span>
                          </span>
                          <button
                            onClick={() => {
                              setLivestockExplorerOpen(false);
                              handleFlyTo(q.coords, 10.5, q.location, q.location, [q.explanation]);
                            }}
                            className="text-[10px] px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>नक्शे पर ज़ूम करें</span>
                          </button>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}

                    {/* Next Button */}
                    {selectedOption !== null && (
                      <div className="flex justify-end pt-2">
                        {currentQuizIdx < LIVESTOCK_EXAM_QUIZ.length - 1 ? (
                          <button
                            onClick={handleNextQuestion}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-lg"
                          >
                            <span>अगला प्रश्न (Next Question)</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="text-xs text-emerald-400 font-bold">
                            🎉 बधाई हो! आपने सभी {LIVESTOCK_EXAM_QUIZ.length} प्रश्न पूर्ण कर लिए। (अंक: {quizScore}/{LIVESTOCK_EXAM_QUIZ.length})
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

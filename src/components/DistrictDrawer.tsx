"use client";

import React, { useState } from "react";
import { DistrictDetails } from "@/types/gk";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  X,
  Castle,
  Sparkles,
  Waves,
  BookOpen,
  Search,
  ArrowRight,
  Share2,
  Check,
} from "lucide-react";

interface DistrictDrawerProps {
  districtName: string | null;
  districtData: DistrictDetails | null;
  onClose: () => void;
  onStartDistrictQuiz?: (districtName: string) => void;
}

export const DistrictDrawer: React.FC<DistrictDrawerProps> = ({
  districtName,
  districtData,
  onClose,
  onStartDistrictQuiz,
}) => {
  const [activeTab, setActiveTab] = useState<
    "all" | "forts" | "temples" | "rivers_lakes" | "culture_facts"
  >("all");
  const [copied, setCopied] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");

  if (!districtName || !districtData) return null;

  const totalForts = districtData.forts?.length || 0;
  const totalTemples = districtData.temples?.length || 0;
  const totalRivers = districtData.rivers_lakes?.length || 0;
  const totalCulture = districtData.culture_facts?.length || 0;
  const totalFacts = totalForts + totalTemples + totalRivers + totalCulture;

  const copyDistrictNotes = () => {
    const text = `📌 ${districtName} GK Notes:\n\n🏰 दुर्ग व महल:\n${
      districtData.forts?.join("\n") || "None"
    }\n\n🛕 मंदिर व तीर्थ:\n${
      districtData.temples?.join("\n") || "None"
    }\n\n🌊 नदियाँ व झीलें:\n${
      districtData.rivers_lakes?.join("\n") || "None"
    }\n\n🎨 कला व संस्कृति:\n${districtData.culture_facts?.join("\n") || "None"}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filterItems = (items: string[] = []) => {
    if (!searchFilter.trim()) return items;
    return items.filter((item) =>
      item.toLowerCase().includes(searchFilter.toLowerCase())
    );
  };

  const filteredForts = filterItems(districtData.forts);
  const filteredTemples = filterItems(districtData.temples);
  const filteredRivers = filterItems(districtData.rivers_lakes);
  const filteredCulture = filterItems(districtData.culture_facts);

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[460px] md:w-[480px] bg-slate-900/98 sm:bg-slate-900/95 backdrop-blur-2xl border-l border-amber-500/30 shadow-2xl z-[1200] flex flex-col text-slate-100 transition-all duration-300">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-base sm:text-lg shadow-inner">
              {districtName.charAt(0)}
            </div>
            <div>
              <div className="text-[10px] sm:text-xs uppercase tracking-wider text-amber-400/80 font-semibold">
                District Explorer
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                {districtName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={copyDistrictNotes}
              title="नोट्स कॉपी करें"
              className="h-8 w-8 text-slate-300 hover:text-white"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 hover:bg-rose-500/20 hover:text-rose-400"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Quick Category Filter Pills */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 mt-3 sm:mt-4">
          <button
            onClick={() => setActiveTab(activeTab === "forts" ? "all" : "forts")}
            className={`p-1.5 sm:p-2 rounded-xl text-center border transition cursor-pointer ${
              activeTab === "forts"
                ? "bg-amber-500/20 border-amber-500 text-amber-300"
                : "bg-slate-800/60 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="text-[10px] sm:text-xs font-semibold">दुर्ग</div>
            <div className="text-base sm:text-lg font-bold text-amber-400">{totalForts}</div>
          </button>

          <button
            onClick={() => setActiveTab(activeTab === "temples" ? "all" : "temples")}
            className={`p-1.5 sm:p-2 rounded-xl text-center border transition cursor-pointer ${
              activeTab === "temples"
                ? "bg-orange-500/20 border-orange-500 text-orange-300"
                : "bg-slate-800/60 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="text-[10px] sm:text-xs font-semibold">मंदिर</div>
            <div className="text-base sm:text-lg font-bold text-orange-400">{totalTemples}</div>
          </button>

          <button
            onClick={() => setActiveTab(activeTab === "rivers_lakes" ? "all" : "rivers_lakes")}
            className={`p-1.5 sm:p-2 rounded-xl text-center border transition cursor-pointer ${
              activeTab === "rivers_lakes"
                ? "bg-sky-500/20 border-sky-500 text-sky-300"
                : "bg-slate-800/60 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="text-[10px] sm:text-xs font-semibold">जलस्रोत</div>
            <div className="text-base sm:text-lg font-bold text-sky-400">{totalRivers}</div>
          </button>

          <button
            onClick={() => setActiveTab(activeTab === "culture_facts" ? "all" : "culture_facts")}
            className={`p-1.5 sm:p-2 rounded-xl text-center border transition cursor-pointer ${
              activeTab === "culture_facts"
                ? "bg-purple-500/20 border-purple-500 text-purple-300"
                : "bg-slate-800/60 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="text-[10px] sm:text-xs font-semibold">कला</div>
            <div className="text-base sm:text-lg font-bold text-purple-400">{totalCulture}</div>
          </button>
        </div>
      </div>

      {/* Search Filter Inside District */}
      <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-b border-slate-800">
        <div className="relative">
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder={`${districtName} के नोट्स में खोजें...`}
            className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {totalFacts === 0 && (
          <div className="text-center py-12 text-slate-400">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-xs sm:text-sm">इस जिले के लिए विशिष्ट नोट्स एकत्रित किए जा रहे हैं।</p>
          </div>
        )}

        {/* Forts */}
        {(activeTab === "all" || activeTab === "forts") && filteredForts.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-300 pb-1 border-b border-amber-500/20">
              <Castle className="w-4 h-4" />
              <span>प्रमुख दुर्ग व स्मारक ({filteredForts.length})</span>
            </div>
            <div className="grid gap-1.5 sm:gap-2">
              {filteredForts.map((fort, i) => (
                <Card key={i} className="p-2.5 sm:p-3 bg-slate-800/60 border-slate-700/60 text-xs sm:text-sm leading-relaxed">
                  🏰 {fort}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Temples */}
        {(activeTab === "all" || activeTab === "temples") && filteredTemples.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-orange-300 pb-1 border-b border-orange-500/20">
              <Sparkles className="w-4 h-4" />
              <span>प्रसिद्ध मंदिर व तीर्थ ({filteredTemples.length})</span>
            </div>
            <div className="grid gap-1.5 sm:gap-2">
              {filteredTemples.map((temple, i) => (
                <Card key={i} className="p-2.5 sm:p-3 bg-slate-800/60 border-slate-700/60 text-xs sm:text-sm leading-relaxed">
                  🛕 {temple}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Rivers & Lakes */}
        {(activeTab === "all" || activeTab === "rivers_lakes") && filteredRivers.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-300 pb-1 border-b border-sky-500/20">
              <Waves className="w-4 h-4" />
              <span>नदियाँ, बावड़ियाँ व झीलें ({filteredRivers.length})</span>
            </div>
            <div className="grid gap-1.5 sm:gap-2">
              {filteredRivers.map((water, i) => (
                <Card key={i} className="p-2.5 sm:p-3 bg-slate-800/60 border-slate-700/60 text-xs sm:text-sm leading-relaxed">
                  🌊 {water}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Culture */}
        {(activeTab === "all" || activeTab === "culture_facts") && filteredCulture.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-purple-300 pb-1 border-b border-purple-500/20">
              <BookOpen className="w-4 h-4" />
              <span>कला, संस्कृति, मेले व त्यौहार ({filteredCulture.length})</span>
            </div>
            <div className="grid gap-1.5 sm:gap-2">
              {filteredCulture.map((culture, i) => (
                <Card key={i} className="p-2.5 sm:p-3 bg-slate-800/60 border-slate-700/60 text-xs sm:text-sm leading-relaxed">
                  🎨 {culture}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Quiz Button */}
      {onStartDistrictQuiz && (
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-900/90">
          <Button
            onClick={() => onStartDistrictQuiz(districtName)}
            className="w-full h-11 text-xs sm:text-sm font-bold gap-2"
          >
            <span>{districtName} क्विज़ प्रारंभ करें</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

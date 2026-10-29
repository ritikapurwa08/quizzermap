"use client";

import React from "react";
import { CategoryMeta, QuizTopic } from "@/types/gk";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  X,
  Sparkles,
  Waves,
  Mountain,
  Castle,
  Landmark,
  Building2,
  Droplets,
  PartyPopper,
  Sword,
  Check,
} from "lucide-react";

interface TopicModalProps {
  categories: CategoryMeta[];
  selectedTopic: QuizTopic;
  onSelectTopic: (topic: QuizTopic) => void;
  onClose: () => void;
}

export const TopicModal: React.FC<TopicModalProps> = ({
  categories,
  selectedTopic,
  onSelectTopic,
  onClose,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Waves":
        return <Waves className="w-5 h-5 text-sky-400" />;
      case "Mountain":
        return <Mountain className="w-5 h-5 text-emerald-400" />;
      case "Castle":
        return <Castle className="w-5 h-5 text-amber-400" />;
      case "Landmark":
        return <Landmark className="w-5 h-5 text-orange-400" />;
      case "Building2":
        return <Building2 className="w-5 h-5 text-yellow-400" />;
      case "Droplets":
        return <Droplets className="w-5 h-5 text-blue-400" />;
      case "PartyPopper":
        return <PartyPopper className="w-5 h-5 text-purple-400" />;
      case "Sword":
        return <Sword className="w-5 h-5 text-rose-400" />;
      case "Sparkles":
      default:
        return <Sparkles className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[1500] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <Card className="relative w-full max-w-xl max-h-[85vh] bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900">
          <div>
            <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
              विषयवार क्विज़ चुनें (Select Quiz Topic)
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              राजस्थान जीके विषय सूची
            </h2>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 hover:bg-rose-500/20 hover:text-rose-400"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Categories List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-2.5">
          {categories.map((cat) => {
            const isSelected = selectedTopic === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  onSelectTopic(cat.id);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border-amber-500 shadow-lg shadow-amber-500/10"
                    : "bg-slate-800/60 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-inner ${
                      isSelected
                        ? "bg-amber-500/20 border-amber-500/50"
                        : "bg-slate-800 border-slate-700"
                    }`}
                  >
                    {getIcon(cat.icon)}
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <span>{cat.title}</span>
                      <Badge variant="secondary" className="text-[10px] text-amber-400 bg-slate-800 border-slate-700">
                        {cat.count} प्रश्न
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{cat.desc}</div>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 flex-shrink-0 shadow-md">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-900/90 text-center">
          <p className="text-xs text-slate-400">
            प्रत्येक विषय में राजस्थान के प्रामाणिक 41-जिला मानचित्र प्रश्न सम्मिलित हैं।
          </p>
        </div>
      </Card>
    </div>
  );
};

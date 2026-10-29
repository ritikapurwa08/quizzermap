'use client';

import React from 'react';
import { useMapStore } from '@/stores/mapStore';
import { 
  X, 
  Compass, 
  Award, 
  CheckCircle2, 
  Play, 
  Maximize2,
  Activity
} from 'lucide-react';
import { DISTRICT_LIVESTOCK_MAP_DATA } from '@/data/livestockStudyData';

export default function FeaturePanel() {
  const selectedFeature = useMapStore((s) => s.selectedFeature);
  const setSelectedFeature = useMapStore((s) => s.setSelectedFeature);
  const rightPanelOpen = useMapStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useMapStore((s) => s.setRightPanelOpen);
  const setMobileSheetOpen = useMapStore((s) => s.setMobileSheetOpen);
  const startQuiz = useMapStore((s) => s.startQuiz);
  const setViewport = useMapStore((s) => s.setViewport);

  if (!selectedFeature || !rightPanelOpen) return null;

  const props = selectedFeature.properties || {};
  const isDistrict = props.type === 'district' || !props.type;
  const isRiver = props.type === 'river';
  const isLivestockPoint = Boolean(props.animal || props.category === 'institute' || props.category === 'breeding_center' || props.category === 'dairy' || props.category === 'genetic');

  const nameClean = String(props.name || props.id || '').toLowerCase().replace(/[^a-z]/g, '');
  const matchedDistrict = isDistrict ? Object.values(DISTRICT_LIVESTOCK_MAP_DATA).find(
    (d) =>
      d.slug.replace(/[^a-z]/g, '') === nameClean ||
      d.districtName.toLowerCase().replace(/[^a-z]/g, '') === nameClean ||
      (props.nameHindi && d.districtHindi === props.nameHindi)
  ) : null;

  const handleClose = () => {
    setSelectedFeature(null);
    setRightPanelOpen(false);
    setMobileSheetOpen(false);
  };

  const handleFocus = () => {
    if (props.center) {
      setViewport({
        center: props.center,
        zoom: Math.max(9.0, props.areaSqKm ? 8.2 : 10.5)
      });
    }
  };

  const handleStartFeatureQuiz = () => {
    startQuiz('districts', 'medium', [selectedFeature]);
  };

  return (
    <>
      {/* Desktop Collapsible Right Panel */}
      <div className="hidden lg:flex flex-col absolute top-4 right-4 bottom-4 w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-700/70 rounded-3xl shadow-2xl z-30 overflow-hidden text-slate-100 transition-all duration-300">
        {/* Header */}
        <div className="p-5 pb-3 border-b border-slate-800 flex items-start justify-between bg-gradient-to-b from-slate-800/40 to-transparent">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {props.type || 'District'}
              </span>
              {props.confidence && (
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Verified GIS
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {props.nameHindi || props.name}
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              {props.name} • {props.division ? `${props.division} Division` : 'Rajasthan'}
            </p>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {props.areaSqKm !== undefined && (
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Area</div>
                <div className="text-sm font-bold text-amber-400 mt-0.5">
                  {props.areaSqKm.toLocaleString()} km²
                </div>
              </div>
            )}

            {props.perimeterKm !== undefined && (
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Perimeter</div>
                <div className="text-sm font-bold text-slate-200 mt-0.5">
                  {props.perimeterKm.toLocaleString()} km
                </div>
              </div>
            )}

            {props.altitudeM !== undefined && (
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50 col-span-2">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Summit Altitude</div>
                <div className="text-base font-bold text-amber-400 mt-0.5">
                  {props.altitudeM} meters ({Math.round(props.altitudeM * 3.28084)} ft)
                </div>
              </div>
            )}

            {props.totalLengthKm !== undefined && (
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Length</div>
                <div className="text-sm font-bold text-sky-400 mt-0.5">
                  {props.totalLengthKm} km
                </div>
              </div>
            )}

            {props.rajasthanLengthKm !== undefined && (
              <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">In Rajasthan</div>
                <div className="text-sm font-bold text-sky-300 mt-0.5">
                  {props.rajasthanLengthKm} km
                </div>
              </div>
            )}
          </div>

          {/* Hydrological Details */}
          {isRiver && (
            <div className="space-y-2 bg-sky-950/30 p-3.5 rounded-2xl border border-sky-800/40">
              <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wide flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                Drainage Characteristics
              </div>
              <div className="space-y-1.5 text-slate-300">
                <div><strong className="text-slate-200">Origin:</strong> {props.origin}</div>
                <div><strong className="text-slate-200">Confluence:</strong> {props.confluence}</div>
                <div><strong className="text-slate-200">Drainage System:</strong> {props.drainageSystem}</div>
                <div><strong className="text-slate-200">Districts Crossed:</strong> {props.districtsCrossed?.join(', ')}</div>
              </div>
            </div>
          )}

          {/* Saint & Sect Details */}
          {Boolean(props.saint) && (
            <div className="space-y-2 bg-amber-950/30 p-3.5 rounded-2xl border border-amber-600/40">
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                <span>🚩</span>
                <span>संत एवं सम्प्रदाय विवरण</span>
              </div>
              <div className="space-y-1.5 text-slate-300 text-xs">
                <div><strong className="text-slate-200">प्रमुख संत:</strong> {String(props.saint ?? '')}</div>
                <div><strong className="text-slate-200">सम्प्रदाय:</strong> {String(props.sect ?? '')}</div>
                <div><strong className="text-slate-200">स्थान / जिला:</strong> {String(props.location ?? '')} ({String(props.district ?? '')})</div>
              </div>
            </div>
          )}

          {/* Livestock Point Facility Details */}
          {isLivestockPoint && (
            <div className="space-y-2 bg-emerald-950/30 p-3.5 rounded-2xl border border-emerald-600/40">
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>पशु संपदा संस्थान / केंद्र विवरण</span>
                </span>
                {Boolean(props.animal) && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 uppercase">
                    {String(props.animal)}
                  </span>
                )}
              </div>
              <div className="space-y-1.5 text-slate-300 text-xs">
                {Boolean(props.location) && <div><strong className="text-slate-200">स्थान / क्षेत्र:</strong> {String(props.location)}</div>}
                {Boolean(props.establishedYear) && <div><strong className="text-slate-200">स्थापना वर्ष:</strong> {String(props.establishedYear)}</div>}
                {Boolean(props.district) && <div><strong className="text-slate-200">जिला:</strong> {String(props.districtHindi || props.district)}</div>}
              </div>
            </div>
          )}

          {/* District Livestock Wealth & Density Profile */}
          {matchedDistrict && (
            <div className="space-y-2.5 bg-emerald-950/30 p-3.5 rounded-2xl border border-emerald-600/40">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
                  <span>🐾</span>
                  <span>पशु संपदा प्रोफ़ाइल (Livestock Data)</span>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  घनत्व: {matchedDistrict.density} / km²
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                {matchedDistrict.highlights.length > 0 && (
                  <div className="space-y-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                    <div className="font-bold text-amber-400 text-[11px]">अग्रणीय सांख्यिकी (20वीं पशुगणना):</div>
                    {matchedDistrict.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-200">
                        <span className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                )}

                {matchedDistrict.nativeBreeds.length > 0 && (
                  <div className="pt-0.5">
                    <span className="font-semibold text-slate-200">प्रमुख देशी नस्लें: </span>
                    <span className="text-amber-300 font-medium">{matchedDistrict.nativeBreeds.join(', ')}</span>
                  </div>
                )}

                {matchedDistrict.centersAndInstitutes.length > 0 && (
                  <div>
                    <span className="font-semibold text-slate-200">अनुसंधान व केंद्र: </span>
                    <span className="text-sky-300 font-medium">{matchedDistrict.centersAndInstitutes.join(', ')}</span>
                  </div>
                )}

                {matchedDistrict.dairyPlants.length > 0 && (
                  <div>
                    <span className="font-semibold text-slate-200">डेयरी इकाइयां: </span>
                    <span className="text-emerald-300 font-medium">{matchedDistrict.dairyPlants.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Exam Booster GK Facts */}
          {props.examFacts && props.examFacts.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                Exam Booster Facts (परीक्षा उपयोगी तथ्य)
              </div>
              <ul className="space-y-2">
                {props.examFacts.map((fact: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/30 text-slate-300 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Data Provenance (Section 7) */}
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[10px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">GIS Provenance & Datum:</div>
            <div>Source: {props.source || 'Survey of India / Open DataMeet'}</div>
            <div>Coordinate Datum: {props.precision || 'WGS84 EPSG:4326'}</div>
            <div>Verification Status: {props.confidence || 'Authoritative Official'}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center gap-2">
          <button
            onClick={handleFocus}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Focus Map
          </button>

          {isDistrict && (
            <button
              onClick={handleStartFeatureQuiz}
              className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Quiz District
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer / Bottom Sheet (Section 18 & 49: Mobile Interaction Model) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-slate-900/95 backdrop-blur-2xl border-t border-slate-700/80 rounded-t-3xl shadow-2xl max-h-[60vh] flex flex-col text-slate-100 transition-all duration-300">
        {/* Drag Handle */}
        <div className="w-full flex justify-center pt-2.5 pb-1" onClick={handleClose}>
          <div className="w-12 h-1.5 bg-slate-700 rounded-full" />
        </div>

        <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              {props.nameHindi || props.name} ({props.name})
            </h3>
            <p className="text-[11px] text-slate-400">
              {props.division ? `${props.division} Division` : 'Rajasthan'}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-full text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {props.areaSqKm && (
            <div className="flex justify-between py-1 border-b border-slate-800">
              <span className="text-slate-400">Total Area</span>
              <span className="font-bold text-amber-400">{props.areaSqKm.toLocaleString()} km²</span>
            </div>
          )}

          {props.examFacts && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] font-bold text-amber-400 uppercase">Exam Facts:</div>
              <p className="text-slate-300 leading-relaxed bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/40">
                {props.examFacts[0]}
              </p>
            </div>
          )}

          <div className="pt-2 flex gap-2">
            <button
              onClick={handleFocus}
              className="flex-1 py-2 bg-slate-800 text-slate-200 rounded-xl font-bold text-xs"
            >
              Focus View
            </button>
            {isDistrict && (
              <button
                onClick={handleStartFeatureQuiz}
                className="flex-1 py-2 bg-amber-500 text-slate-950 rounded-xl font-bold text-xs shadow-md"
              >
                Quiz District
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

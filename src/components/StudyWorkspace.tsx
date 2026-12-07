'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { getMapState, getSubject, getTopic } from '@/data/subjects';
import type { ActivePinShape } from '@/components/map/StudyMapEngine';
import SubjectNav from './layout/SubjectNav';
import StateSidebar from './layout/StateSidebar';
import KnowledgePanel from './layout/KnowledgePanel';

const StudyMapEngine = dynamic(() => import('./map/StudyMapEngine'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#070C14] flex flex-col items-center justify-center gap-2">
      <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent animate-spin" />
      <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
        Initializing Rajasthan Map Engine...
      </p>
    </div>
  ),
});

export default function StudyWorkspace({ children }: { children: React.ReactNode }) {
  const params = useParams<{
    subject?: string;
    topic?: string;
    state?: string;
  }>();

  const subjectSlug = typeof params.subject === 'string' ? params.subject : '';
  const topicSlug = typeof params.topic === 'string' ? params.topic : '';
  const stateSlug = typeof params.state === 'string' ? params.state : '';
  const routeKey = `${subjectSlug}/${topicSlug}/${stateSlug}`;

  const [districtSel, setDistrictSel] = useState<{ key: string; slug: string | null }>({
    key: routeKey,
    slug: null,
  });
  const [pinSel, setPinSel] = useState<{ key: string; pin: ActivePinShape | null }>({
    key: routeKey,
    pin: null,
  });

  const selectedDistrictSlug = districtSel.key === routeKey ? districtSel.slug : null;
  const selectedPin = pinSel.key === routeKey ? pinSel.pin : null;

  const activeSubject = getSubject(subjectSlug);
  const activeTopic = activeSubject ? getTopic(subjectSlug, topicSlug) : undefined;
  const activeState =
    activeSubject && activeTopic && stateSlug
      ? getMapState(subjectSlug, topicSlug, stateSlug) ?? null
      : null;

  // If route didn't resolve to a valid subject/topic (e.g. 404 or redirect page), render Next.js child UI
  if (!activeSubject || !activeTopic) {
    return <>{children}</>;
  }

  // If a state slug was provided in URL but doesn't exist, let Next.js not-found UI render
  if (stateSlug && !activeState) {
    return <>{children}</>;
  }

  const handleSelectDistrict = (slug: string | null) => {
    setPinSel({ key: routeKey, pin: null });
    setDistrictSel({ key: routeKey, slug });
  };

  const handleSelectPin = (pin: ActivePinShape | null) => {
    setDistrictSel({ key: routeKey, slug: null });
    setPinSel({ key: routeKey, pin });
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#070C14] text-slate-100">
      <SubjectNav
        activeSubject={activeSubject}
        activeTopic={activeTopic}
        onSelectDistrict={handleSelectDistrict}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <StateSidebar topic={activeTopic} activeState={activeState} />

        <main className="flex-1 min-w-0 h-full relative">
          <StudyMapEngine
            activeState={activeState}
            selectedDistrictSlug={selectedDistrictSlug}
            selectedPinId={selectedPin?.id ?? null}
            onSelectDistrict={handleSelectDistrict}
            onSelectPin={handleSelectPin}
          />
          {/* Hidden route slot for Next.js App Router */}
          <div className="hidden">{children}</div>
        </main>

        <KnowledgePanel
          activeState={activeState}
          selectedDistrictSlug={selectedDistrictSlug}
          selectedPin={selectedPin}
          onClearSelection={() => {
            setDistrictSel({ key: routeKey, slug: null });
            setPinSel({ key: routeKey, pin: null });
          }}
        />
      </div>
    </div>
  );
}

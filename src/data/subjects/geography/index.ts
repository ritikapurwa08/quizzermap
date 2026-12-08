import type { SubjectConfig } from '@/types/map-state';
import { generalIntroStates } from './general-intro';
import { physicalDivisionsStates } from './physical-divisions';
import { climateStates } from './climate';

export const geographySubject: SubjectConfig = {
  id: 'geography',
  slug: 'geography',
  title: 'Geography',
  titleHindi: 'भूगोल',
  description: 'Intro, physical divisions, climate, rivers, lakes & dams.',
  topics: [
    {
      id: 'geo-general-intro',
      slug: 'general-intro',
      subject: 'geography',
      title: 'Intro, Extent & Borders',
      titleHindi: 'सामान्य परिचय व सीमाएँ',
      description: '41 districts, 7 divisions, shapes, extent, Tropic of Cancer & borders.',
      states: generalIntroStates,
    },
    {
      id: 'geo-physical-divisions',
      slug: 'physical-divisions',
      subject: 'geography',
      title: 'Physical Divisions',
      titleHindi: 'भौतिक विभाजन',
      description: 'Thar desert, 9 dunes, Bangar, Aravalli peaks/passes, plains & Hadoti.',
      states: physicalDivisionsStates,
    },
    {
      id: 'geo-climate',
      slug: 'climate',
      subject: 'geography',
      title: 'Climate',
      titleHindi: 'राजस्थान की जलवायु',
      description: 'IMD 5 regions, Köppen & Trewartha, Monsoon, Isobars/Isotherms & Extremes.',
      states: climateStates,
    },
    {
      id: 'geo-rivers',
      slug: 'rivers',
      subject: 'geography',
      title: 'Rivers & Drainage',
      titleHindi: 'नदियाँ व अपवाह तंत्र',
      description: 'Arabian Sea, Bay of Bengal & Inland drainage river paths.',
      states: [],
    },
    {
      id: 'geo-lakes',
      slug: 'lakes',
      subject: 'geography',
      title: 'Lakes',
      titleHindi: 'झीलें',
      description: 'Saline & freshwater lakes across Rajasthan.',
      states: [],
    },
    {
      id: 'geo-dams',
      slug: 'dams',
      subject: 'geography',
      title: 'Dams & Projects',
      titleHindi: 'बांध परियोजनाएं',
      description: 'Major irrigation, multipurpose & canal projects.',
      states: [],
    },
  ],
};

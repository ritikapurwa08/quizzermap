import type { SubjectConfig } from '@/types/map-state';
import { physicalDivisionsStates } from './physical-divisions';

export const geographySubject: SubjectConfig = {
  id: 'geography',
  slug: 'geography',
  title: 'Geography',
  titleHindi: 'भूगोल',
  description: 'Physical divisions, drainage systems, lakes, dams, and climate maps.',
  topics: [
    {
      id: 'geo-physical-divisions',
      slug: 'physical-divisions',
      subject: 'geography',
      title: 'Physical Divisions',
      titleHindi: 'भौतिक विभाजन',
      description: 'Thar desert, Aravalli range, Eastern plains, Hadoti plateau & GBF.',
      states: physicalDivisionsStates,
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

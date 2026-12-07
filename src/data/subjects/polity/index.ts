import type { SubjectConfig } from '@/types/map-state';

export const politySubject: SubjectConfig = {
  id: 'polity',
  slug: 'polity',
  title: 'Polity',
  titleHindi: 'राजव्यवस्था',
  description: 'Administrative divisions, High Court benches, Panchayati Raj & commissions.',
  topics: [
    {
      id: 'pol-divisions',
      slug: 'administrative-divisions',
      subject: 'polity',
      title: 'Divisions & Headquarters',
      titleHindi: 'संभाग व मुख्यालय',
      description: 'Administrative divisions, border districts & institutional seats.',
      states: [],
    },
  ],
};

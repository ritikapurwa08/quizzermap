import type { SubjectConfig } from '@/types/map-state';

export const artCultureSubject: SubjectConfig = {
  id: 'art-culture',
  slug: 'art-culture',
  title: 'Art & Culture',
  titleHindi: 'कला एवं संस्कृति',
  description: 'Forts, temples, stepwells, fairs, folk deities & painting schools.',
  topics: [
    {
      id: 'ac-forts',
      slug: 'forts',
      subject: 'art-culture',
      title: 'Forts & Strongholds',
      titleHindi: 'दुर्ग व किले',
      description: 'Hill, desert, water & forest forts of Rajasthan.',
      states: [],
    },
    {
      id: 'ac-temples',
      slug: 'temples',
      subject: 'art-culture',
      title: 'Temples & Architecture',
      titleHindi: 'मंदिर व स्थापत्य',
      description: 'Maha-Maru, Gurjara-Pratihara & Bhumija temple clusters.',
      states: [],
    },
  ],
};

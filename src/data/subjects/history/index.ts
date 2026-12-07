import type { SubjectConfig } from '@/types/map-state';

export const historySubject: SubjectConfig = {
  id: 'history',
  slug: 'history',
  title: 'History',
  titleHindi: 'इतिहास',
  description: 'Ancient civilizations, dynasties, battles & freedom movement locations.',
  topics: [
    {
      id: 'hist-civilizations',
      slug: 'civilizations',
      subject: 'history',
      title: 'Ancient Civilizations',
      titleHindi: 'प्राचीन सभ्यताएँ',
      description: 'Kalibangan, Ahar, Bairath, Ganeshwar & archaeological sites.',
      states: [],
    },
    {
      id: 'hist-battles',
      slug: 'major-battles',
      subject: 'history',
      title: 'Major Battles & Treaties',
      titleHindi: 'प्रमुख युद्ध व संधियाँ',
      description: 'Battlefields & geopolitical boundaries across eras.',
      states: [],
    },
  ],
};

import React from 'react';
import StudyWorkspace from '@/components/StudyWorkspace';

export default function StudyLayout({ children }: { children: React.ReactNode }) {
  return <StudyWorkspace>{children}</StudyWorkspace>;
}

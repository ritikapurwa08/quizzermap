import { notFound, redirect } from 'next/navigation';
import { getSubject, getSubjectHref } from '@/data/subjects';
import type { SubjectId } from '@/types/map-state';

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const resolved = getSubject(subject);
  if (!resolved) {
    notFound();
  }
  redirect(getSubjectHref(resolved.id as SubjectId));
}

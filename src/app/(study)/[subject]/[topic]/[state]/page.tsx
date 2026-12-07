import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllStateParams, getMapState } from '@/data/subjects';

export function generateStaticParams() {
  return getAllStateParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; topic: string; state: string }>;
}): Promise<Metadata> {
  const { subject, topic, state } = await params;
  const resolved = getMapState(subject, topic, state);
  if (!resolved) {
    return { title: 'Map State Not Found | Rajasthan Study Atlas' };
  }
  return {
    title: `${resolved.titleHindi} (${resolved.title}) | Rajasthan Study Atlas`,
    description: resolved.summary,
  };
}

export default async function MapStatePage({
  params,
}: {
  params: Promise<{ subject: string; topic: string; state: string }>;
}) {
  const { subject, topic, state } = await params;
  const resolved = getMapState(subject, topic, state);
  if (!resolved) {
    notFound();
  }
  return null;
}

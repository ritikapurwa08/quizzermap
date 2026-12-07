import { notFound, redirect } from 'next/navigation';
import { getTopic, getTopicHref } from '@/data/subjects';

export default async function TopicPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject, topic } = await params;
  const resolved = getTopic(subject, topic);
  if (!resolved) {
    notFound();
  }
  if (resolved.states.length > 0) {
    redirect(getTopicHref(subject, topic));
  }
  return null;
}

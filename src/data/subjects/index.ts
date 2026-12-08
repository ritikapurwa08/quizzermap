import type { MapState, SubjectConfig, SubjectId, TopicConfig } from '@/types/map-state';
import { geographySubject } from './geography';
import { historySubject } from './history';
import { artCultureSubject } from './art-culture';
import { politySubject } from './polity';

export const SUBJECTS: SubjectConfig[] = [
  geographySubject,
  historySubject,
  artCultureSubject,
  politySubject,
];

export const DEFAULT_ROUTE = '/geography/general-intro/divisions-and-41-districts';

export function getSubject(subjectSlug: string): SubjectConfig | undefined {
  return SUBJECTS.find((s) => s.slug === subjectSlug);
}

export function getTopic(subjectSlug: string, topicSlug: string): TopicConfig | undefined {
  return getSubject(subjectSlug)?.topics.find((t) => t.slug === topicSlug);
}

export function getMapState(
  subjectSlug: string,
  topicSlug: string,
  stateSlug: string
): MapState | undefined {
  return getTopic(subjectSlug, topicSlug)?.states.find((st) => st.slug === stateSlug);
}

/**
 * Resolves the canonical URL for jumping to a subject or topic.
 */
export function getSubjectHref(subjectId: SubjectId): string {
  const subject = getSubject(subjectId);
  if (!subject || subject.topics.length === 0) return DEFAULT_ROUTE;
  const firstWithStates = subject.topics.find((t) => t.states.length > 0) ?? subject.topics[0];
  return getTopicHref(subject.slug, firstWithStates.slug);
}

export function getTopicHref(subjectSlug: string, topicSlug: string): string {
  const topic = getTopic(subjectSlug, topicSlug);
  if (!topic) return DEFAULT_ROUTE;
  if (topic.states.length === 0) {
    return `/${subjectSlug}/${topicSlug}`;
  }
  return `/${subjectSlug}/${topicSlug}/${topic.states[0].slug}`;
}

export function getStateHref(state: MapState): string {
  return `/${state.subject}/${state.topic}/${state.slug}`;
}

export function getAllStateParams(): Array<{ subject: string; topic: string; state: string }> {
  const params: Array<{ subject: string; topic: string; state: string }> = [];
  for (const subject of SUBJECTS) {
    for (const topic of subject.topics) {
      for (const state of topic.states) {
        params.push({
          subject: subject.slug,
          topic: topic.slug,
          state: state.slug,
        });
      }
    }
  }
  return params;
}

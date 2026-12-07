import type { MapState } from '@/types/map-state';
import { westernDesertState } from './western-desert';
import { greatBoundaryFaultState } from './great-boundary-fault';

/**
 * Add new Physical Divisions states here (supports 20–30+ states cleanly).
 */
export const physicalDivisionsStates: MapState[] = [
  westernDesertState,
  greatBoundaryFaultState,
].sort((a, b) => a.order - b.order);

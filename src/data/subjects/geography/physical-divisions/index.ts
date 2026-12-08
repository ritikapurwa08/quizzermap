import type { MapState } from '@/types/map-state';
import { physicalDivisionsOverviewState } from './physical-divisions-overview';
import { westernDesertState } from './western-desert';
import { sandDuneTypesState } from './sand-dune-types';
import { bangarSubregionsState } from './bangar-subregions';
import { aravalliDivisionsState } from './aravalli-divisions';
import { aravalliPeaksState } from './aravalli-peaks';
import { aravalliPassesAndPlateausState } from './aravalli-passes-and-plateaus';
import { easternPlainsBasinsState } from './eastern-plains-basins';
import { hadotiPlateauState } from './hadoti-plateau';
import { greatBoundaryFaultState } from './great-boundary-fault';

/**
 * Physical Divisions of Rajasthan (10 modular Map States covering PDF pages 14–37).
 */
export const physicalDivisionsStates: MapState[] = [
  physicalDivisionsOverviewState,
  westernDesertState,
  sandDuneTypesState,
  bangarSubregionsState,
  aravalliDivisionsState,
  aravalliPeaksState,
  aravalliPassesAndPlateausState,
  easternPlainsBasinsState,
  hadotiPlateauState,
  greatBoundaryFaultState,
].sort((a, b) => a.order - b.order);

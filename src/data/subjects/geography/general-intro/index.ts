import type { MapState } from '@/types/map-state';
import { divisionsAnd41DistrictsState } from './divisions-and-41-districts';
import { shapesAndNicknamesState } from './shapes-and-nicknames';
import { extentAndTropicOfCancerState } from './extent-and-tropic-of-cancer';
import { bordersAndLandlockedState } from './borders-and-landlocked';

export const generalIntroStates: MapState[] = [
  divisionsAnd41DistrictsState,
  shapesAndNicknamesState,
  extentAndTropicOfCancerState,
  bordersAndLandlockedState,
].sort((a, b) => a.order - b.order);

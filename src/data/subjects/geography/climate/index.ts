import type { MapState } from '@/types/map-state';
import { locationTropicSeaDistanceState } from './location-tropic-sea-distance';
import { imdClimateClassificationState } from './imd-climate-classification';
import { koppenTrewarthaState } from './koppen-trewartha';
import { monsoonAndIsohyetsState } from './monsoon-and-isohyets';
import { isobarsAndIsothermsState } from './isobars-and-isotherms';
import { climateExtremesAndWindsState } from './climate-extremes-and-winds';

export const climateStates: MapState[] = [
  locationTropicSeaDistanceState,
  imdClimateClassificationState,
  koppenTrewarthaState,
  monsoonAndIsohyetsState,
  isobarsAndIsothermsState,
  climateExtremesAndWindsState,
].sort((a, b) => a.order - b.order);

import { createAction, props } from '@ngrx/store';
import { Location } from '../../models/location.models';

export const setCurrentLocation = createAction(
  '[Location] Set Current Location',
  props<{ location: Location }>()
);

export const setSearchLocation = createAction(
  '[Location] Set Search Location',
  props<{ location: Location }>()
);

export const loadLocationFromCoords = createAction(
  '[Location] Load Location From Coords',
  props<{ lat: number; lng: number }>()
);

export const loadLocationFromCoordsSuccess = createAction(
  '[Location] Load Location From Coords Success',
  props<{ location: Location }>()
);

export const loadLocationFromCoordsFailure = createAction(
  '[Location] Load Location From Coords Failure',
  props<{ error: string }>()
);

export const clearLocationError = createAction('[Location] Clear Location Error');
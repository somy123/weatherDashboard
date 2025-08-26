import { createAction, props } from '@ngrx/store';

export const searchWeather = createAction(
  '[Weather] Search',
  props<{ city: string, unit: string, lat?: number, lon?: number }>()
);

export const searchWeatherSuccess = createAction(
  '[Weather] Search Success',
  props<{ current: any, forecast: any[] }>()
);

export const searchWeatherFailure = createAction(
  '[Weather] Search Failure',
  props<{ error: any }>()
);
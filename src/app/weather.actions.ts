import { createAction, props } from '@ngrx/store';

export const loadWeather = createAction(
  '[Weather] Load',
  props<{ city?: string; lat?: number; lon?: number; unit: string }>()
);

export const loadWeatherSuccess = createAction(
  '[Weather] Load Success',
  props<{ current: any; forecast: any }>()
);
export const loadWeatherFailure = createAction('[Weather] Load Failure', props<{ error: any }>());
export const setUnit = createAction('[Weather] Set Unit', props<{ unit: string }>());
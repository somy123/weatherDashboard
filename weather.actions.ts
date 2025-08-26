import { createAction, props } from '@ngrx/store';

export const searchWeather = createAction(
  '[Weather] Search',
  props<{ city: string; unit: 'metric' | 'imperial'; lat?: number; lon?: number }>()
);

export const searchWeatherSuccess = createAction(
  '[Weather] Search Success',
  props<{ current: WeatherData; forecast: ForecastData[] }>()
);

// ...other actions
import { createAction, props } from '@ngrx/store';
import { CurrentWeather, ForecastData, TemperatureUnit } from '../../models/weather.models';

export const loadWeather = createAction(
  '[Weather] Load Weather',
  props<{ city: string }>()
);

export const loadWeatherSuccess = createAction(
  '[Weather] Load Weather Success',
  props<{ weather: CurrentWeather }>()
);

export const loadWeatherFailure = createAction(
  '[Weather] Load Weather Failure',
  props<{ error: string }>()
);

export const loadForecast = createAction(
  '[Weather] Load Forecast',
  props<{ city: string }>()
);

export const loadWeatherByCoords = createAction(
  '[Weather] Load Weather By Coords',
  props<{ lat: number; lon: number }>()
);

export const loadForecastByCoords = createAction(
  '[Weather] Load Forecast By Coords',
  props<{ lat: number; lon: number }>()
);

export const loadForecastSuccess = createAction(
  '[Weather] Load Forecast Success',
  props<{ forecast: ForecastData }>()
);

export const loadForecastFailure = createAction(
  '[Weather] Load Forecast Failure',
  props<{ error: string }>()
);

export const toggleUnit = createAction(
  '[Weather] Toggle Unit',
  props<{ unit: TemperatureUnit }>()
);

export const clearWeatherData = createAction('[Weather] Clear Weather Data');
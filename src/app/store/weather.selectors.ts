
import { createSelector, createFeatureSelector } from '@ngrx/store';
import { WeatherState } from '../models/weather.models';

export const selectWeather = createFeatureSelector<WeatherState>('weather');
export const selectWeatherCurrent = createSelector(selectWeather, s => s.currentWeather);
export const selectWeatherForecast = createSelector(selectWeather, s => s.forecast);
export const selectWeatherUnit = createSelector(selectWeather, s => s.unit);
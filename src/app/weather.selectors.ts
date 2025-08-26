import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WeatherState } from './weather.reducer';

export const selectWeather = createFeatureSelector<WeatherState>('weather');

export const selectCurrentWeather = createSelector(selectWeather, state => state.current);
export const selectForecast = createSelector(selectWeather, state => state.forecast);
export const selectWeatherUnit = createSelector(selectWeather, state => state.unit);
export const selectWeatherLoading = createSelector(selectWeather, state => state.loading);
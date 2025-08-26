import { createReducer, on } from '@ngrx/store';
import { WeatherState } from '../../models/weather.models';
import * as WeatherActions from '../actions/weather.actions';

export const initialState: WeatherState = {
  currentWeather: null,
  forecast: null,
  loading: false,
  error: null,
  unit: 'celsius'
};

export const weatherReducer = createReducer(
  initialState,
  on(WeatherActions.loadWeather, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(WeatherActions.loadWeatherSuccess, (state, { weather }) => ({
    ...state,
    currentWeather: weather,
    loading: false,
    error: null
  })),
  on(WeatherActions.loadWeatherFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(WeatherActions.loadForecast, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(WeatherActions.loadForecastSuccess, (state, { forecast }) => ({
    ...state,
    forecast,
    loading: false,
    error: null
  })),
  on(WeatherActions.loadForecastFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(WeatherActions.toggleUnit, (state, { unit }) => ({
    ...state,
    unit
  })),
  on(WeatherActions.clearWeatherData, () => initialState)
);
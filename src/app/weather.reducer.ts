import { createReducer, on } from '@ngrx/store';
import * as WeatherActions from './weather.actions';

export interface WeatherState {
  current: any;
  forecast: any;
  unit: string;
  error: any;
  loading: boolean;
}

export const initialState: WeatherState = {
  current: null,
  forecast: null,
  unit: 'metric',
  error: null,
  loading: false
};

export const weatherReducer = createReducer(
  initialState,
  on(WeatherActions.loadWeather, (state, action) => ({
    ...state, loading: true, error: null, unit: action.unit
  })),
  on(WeatherActions.loadWeatherSuccess, (state, { current, forecast }) => ({
    ...state, current, forecast, loading: false
  })),
  on(WeatherActions.loadWeatherFailure, (state, { error }) => ({
    ...state, error, loading: false
  })),
  on(WeatherActions.setUnit, (state, { unit }) => ({ ...state, unit }))
);
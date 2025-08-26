import { createReducer, on } from '@ngrx/store';
import * as WeatherActions from './actions/weather.actions';


export interface WeatherState {
  current: any;
  forecast: any[];
  unit: string;
  loading: boolean;
  error: any;
}

const initialState: WeatherState = {
  current: null,
  forecast: [],
  unit: 'metric',
  loading: false,
  error: null
};

export const weatherReducer = createReducer(
  initialState,
  on(WeatherActions.loadWeather, (state) => ({
    ...state, loading: true, error: null
  })),
  on(WeatherActions.loadWeatherSuccess, (state, { weather }) => ({
    ...state, loading: false, current: weather, error: null
  })),
  on(WeatherActions.loadWeatherFailure, (state, { error }) => ({
    ...state, loading: false, error
  }))
);
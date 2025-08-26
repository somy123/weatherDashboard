import { ActionReducerMap } from '@ngrx/store';
import { AppState } from '../app.state';
import { weatherReducer } from './weather.reducer';
import { locationReducer } from './location.reducer';
import { uiReducer } from './ui.reducer';

export const reducers: ActionReducerMap<AppState> = {
  weather: weatherReducer,
  location: locationReducer,
  chat: () => ({ messages: [], isTyping: false, isOpen: false }),
  ui: uiReducer
};
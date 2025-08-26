import { WeatherState } from '../models/weather.models';
import { LocationState } from '../models/location.models';
import { ChatState } from '../models/chat.models';

export interface AppState {
  weather: WeatherState;
  location: LocationState;
  chat: ChatState;
  ui: {
    sidenavOpen: boolean;
    theme: 'light' | 'dark';
  };
}
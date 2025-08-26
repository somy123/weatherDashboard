import { WeatherState, CurrentWeather, ForecastData, TemperatureUnit } from '../models/weather.models';
import { 
  selectWeather, 
  selectWeatherCurrent, 
  selectWeatherForecast, 
  selectWeatherUnit 
} from './weather.selectors';

describe('Weather Selectors', () => {

  // Create a mock state that matches the WeatherState interface
  const mockInitialState: WeatherState = {
    currentWeather: {
      name: 'London',
      main: { temp: 20 }
      // Add other required properties to satisfy the CurrentWeather type
    } as CurrentWeather,
    forecast: {
      list: [{ dt: 123, main: { temp: 18 } }]
      // Add other required properties to satisfy the ForecastData type
    } as ForecastData,
    unit: 'celsius' as TemperatureUnit,
    loading: false,
    error: null
  };

  it('should select the weather feature state', () => {
    // The selectWeather selector should return the entire weather slice of the state
    const result = selectWeather.projector(mockInitialState);
    expect(result).toEqual(mockInitialState);
  });

  it('should select the current weather', () => {
    // The selectWeatherCurrent selector should return only the currentWeather property
    const result = selectWeatherCurrent.projector(mockInitialState);
    expect(result).toEqual(mockInitialState.currentWeather);
    expect(result?.name).toBe('London');
  });

  it('should select the weather forecast', () => {
    // The selectWeatherForecast selector should return only the forecast property
    const result = selectWeatherForecast.projector(mockInitialState);
    expect(result).toEqual(mockInitialState.forecast);
    expect(result?.list.length).toBe(1);
  });

  it('should select the temperature unit', () => {
    // The selectWeatherUnit selector should return only the unit property
    const result = selectWeatherUnit.projector(mockInitialState);
    expect(result).toBe('celsius');
  });

  it('should return null for weather and forecast if they are not set', () => {
    // Test the selectors against a state where the data is null
    const emptyState: WeatherState = {
        ...mockInitialState,
        currentWeather: null,
        forecast: null
    };

    const currentWeather = selectWeatherCurrent.projector(emptyState);
    const forecast = selectWeatherForecast.projector(emptyState);

    expect(currentWeather).toBeNull();
    expect(forecast).toBeNull();
  });
});
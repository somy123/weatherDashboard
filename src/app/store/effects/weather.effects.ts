import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, switchMap, withLatestFrom } from 'rxjs/operators';
import { WeatherApiService } from '../../services/weather-api.service';
import * as WeatherActions from '../actions/weather.actions';
import { setSearchLocation } from '../actions/location.actions';
import { Store } from '@ngrx/store';
import { selectWeatherUnit } from '../weather.selectors';
import { TemperatureUnit } from '../../models/weather.models';

@Injectable()
export class WeatherEffects {
  
  loadWeather$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadWeather),
      withLatestFrom(this.store.select(selectWeatherUnit)),
      mergeMap(([{ city }, unit]) =>
        this.weatherService.getCurrentWeather(city, this.mapUnit(unit)).pipe(
          map(apiWeather => {
            // Transform API response to match model
            const weather = {
              coord: apiWeather.coord || { lon: 0, lat: 0 },
              weather: (apiWeather.weather || []).map((w, idx) => ({
                id: (w as any).id ?? idx,
                main: (w as any).main ?? '',
                description: w.description,
                icon: (w as any).icon ?? ''
              })),
              base: (apiWeather as any).base,
              main: {
                temp: apiWeather.main.temp,
                feels_like: apiWeather.main.feels_like,
                temp_min: (apiWeather.main as any).temp_min || 0,
                temp_max: (apiWeather.main as any).temp_max || 0,
                pressure: (apiWeather.main as any).pressure || 0,
                humidity: apiWeather.main.humidity
              },
              visibility: (apiWeather as any).visibility,
              wind: {
                speed: apiWeather.wind.speed,
                deg: (apiWeather.wind as any).deg || 0
              },
              clouds: (apiWeather as any).clouds,
              dt: (apiWeather as any).dt,
              sys: (apiWeather as any).sys,
              timezone: (apiWeather as any).timezone,
              id: (apiWeather as any).id,
              name: apiWeather.name,
              cod: (apiWeather as any).cod
            };
            return WeatherActions.loadWeatherSuccess({ weather });
          }),
          catchError(error => of(WeatherActions.loadWeatherFailure({ error: error.message })))
        )
      )
    )
  );

  loadForecast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadForecast),
      withLatestFrom(this.store.select(selectWeatherUnit)),
      mergeMap(([{ city }, unit]) =>
        this.weatherService.getForecast(city, this.mapUnit(unit)).pipe(
          map(apiForecast => {
            // Transform API response to match model
            const forecast = {
              cod: (apiForecast as any).cod || '',
              message: (apiForecast as any).message || 0,
              cnt: (apiForecast as any).cnt || (apiForecast.list ? apiForecast.list.length : 0),
              list: (apiForecast.list || []).map(item => ({
                dt: item.dt,
                main: {
                  temp: item.main.temp,
                  feels_like: (item.main as any).feels_like || 0,
                  temp_min: (item.main as any).temp_min || 0,
                  temp_max: (item.main as any).temp_max || 0,
                  pressure: (item.main as any).pressure || 0,
                  humidity: (item.main as any).humidity || 0
                },
                weather: (item.weather || []).map((w, idx) => ({
                  id: (w as any).id ?? idx,
                  main: (w as any).main ?? '',
                  description: w.description,
                  icon: (w as any).icon ?? ''
                })),
                clouds: (item as any).clouds,
                wind: (item as any).wind,
                visibility: (item as any).visibility,
                pop: (item as any).pop,
                dt_txt: item.dt_txt
              })),
              city: (apiForecast as any).city || {
                id: 0,
                name: '',
                coord: { lat: 0, lon: 0 },
                country: '',
                population: 0,
                timezone: 0,
                sunrise: 0,
                sunset: 0
              }
            };
            return WeatherActions.loadForecastSuccess({ forecast });
          }),
          catchError(error => of(WeatherActions.loadForecastFailure({ error: error.message })))
        )
      )
    )
  );

  // Ensure map zooms using server-returned coordinates on every successful load
  centerOnWeather$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadWeatherSuccess),
      map(({ weather }) => setSearchLocation({
        location: {
          lat: weather.coord.lat,
          lng: weather.coord.lon,
          city: weather.name,
          country: (weather as any).sys?.country || ''
        }
      }))
    )
  );

  loadWeatherByCoords$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadWeatherByCoords),
      withLatestFrom(this.store.select(selectWeatherUnit)),
      mergeMap(([{ lat, lon }, unit]) =>
        this.weatherService.getCurrentWeatherByCoords(lat, lon, this.mapUnit(unit)).pipe(
          map(apiWeather => {
            const weather = {
              coord: apiWeather.coord || { lon: 0, lat: 0 },
              weather: (apiWeather.weather || []).map((w, idx) => ({
                id: (w as any).id ?? idx,
                main: (w as any).main ?? '',
                description: w.description,
                icon: (w as any).icon ?? ''
              })),
              base: (apiWeather as any).base,
              main: {
                temp: apiWeather.main.temp,
                feels_like: apiWeather.main.feels_like,
                temp_min: (apiWeather.main as any).temp_min || 0,
                temp_max: (apiWeather.main as any).temp_max || 0,
                pressure: (apiWeather.main as any).pressure || 0,
                humidity: apiWeather.main.humidity
              },
              visibility: (apiWeather as any).visibility,
              wind: {
                speed: apiWeather.wind.speed,
                deg: (apiWeather.wind as any).deg || 0
              },
              clouds: (apiWeather as any).clouds,
              dt: (apiWeather as any).dt,
              sys: (apiWeather as any).sys,
              timezone: (apiWeather as any).timezone,
              id: (apiWeather as any).id,
              name: apiWeather.name,
              cod: (apiWeather as any).cod
            };
            return WeatherActions.loadWeatherSuccess({ weather });
          }),
          catchError(error => of(WeatherActions.loadWeatherFailure({ error: error.message })))
        )
      )
    )
  );

  loadForecastByCoords$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadForecastByCoords),
      withLatestFrom(this.store.select(selectWeatherUnit)),
      mergeMap(([{ lat, lon }, unit]) =>
        this.weatherService.getForecastByCoords(lat, lon, this.mapUnit(unit)).pipe(
          map(apiForecast => {
            const forecast = {
              cod: (apiForecast as any).cod || '',
              message: (apiForecast as any).message || 0,
              cnt: (apiForecast as any).cnt || (apiForecast.list ? apiForecast.list.length : 0),
              list: (apiForecast.list || []).map(item => ({
                dt: item.dt,
                main: {
                  temp: item.main.temp,
                  feels_like: (item.main as any).feels_like || 0,
                  temp_min: (item.main as any).temp_min || 0,
                  temp_max: (item.main as any).temp_max || 0,
                  pressure: (item.main as any).pressure || 0,
                  humidity: (item.main as any).humidity || 0
                },
                weather: (item.weather || []).map((w, idx) => ({
                  id: (w as any).id ?? idx,
                  main: (w as any).main ?? '',
                  description: w.description,
                  icon: (w as any).icon ?? ''
                })),
                clouds: (item as any).clouds,
                wind: (item as any).wind,
                visibility: (item as any).visibility,
                pop: (item as any).pop,
                dt_txt: item.dt_txt
              })),
              city: (apiForecast as any).city || {
                id: 0,
                name: '',
                coord: { lat: 0, lon: 0 },
                country: '',
                population: 0,
                timezone: 0,
                sunrise: 0,
                sunset: 0
              }
            };
            return WeatherActions.loadForecastSuccess({ forecast });
          }),
          catchError(error => of(WeatherActions.loadForecastFailure({ error: error.message })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private weatherService: WeatherApiService,
    private store: Store
  ) {}

  private mapUnit(unit: TemperatureUnit): 'metric' | 'imperial' {
    return unit === 'fahrenheit' ? 'imperial' : 'metric';
  }
}

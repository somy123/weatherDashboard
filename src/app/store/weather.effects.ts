import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WeatherApiService } from '../services/weather-api.service';
import { searchWeather, searchWeatherSuccess, searchWeatherFailure } from './weather.actions';
import { switchMap, map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class WeatherEffects {
  search$ = createEffect(() => this.actions$.pipe(
    ofType(searchWeather),
    switchMap(({ city, unit, lat, lon }) => {
      if (lat && lon) {
        return this.api.getWeatherByCoords(lat, lon, unit).pipe(
          switchMap((current: any) =>
            this.api.getForecastByCoords(current.coord.lat, current.coord.lon).pipe(
              map((f: any) => searchWeatherSuccess({ current, forecast: f.list.slice(0, 3) }))
            )
          ),
          catchError(error => of(searchWeatherFailure({ error })))
        );
      } else if (city) {
        return this.api.getWeather(city, unit).pipe(
          switchMap((current: any) =>
            this.api.getForecastByCoords(current.coord.lat, current.coord.lon).pipe(
              map((f: any) => searchWeatherSuccess({ current, forecast: f.list.slice(0, 3) }))
            )
          ),
          catchError(error => of(searchWeatherFailure({ error })))
        );
      } else {
        return of(searchWeatherFailure({ error: 'No city or coordinates' }));
      }
    })
  ));

  constructor(private actions$: Actions, private api: WeatherApiService) {}
}
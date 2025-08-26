import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as WeatherActions from './weather.actions';
import { WeatherService } from './weather.service';
import { mergeMap, map, catchError, of } from 'rxjs';

@Injectable()
export class WeatherEffects {
  loadWeather$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WeatherActions.loadWeather),
      mergeMap(action => {
        if (action.city) {
          return this.weather.getCurrentWeather(action.city, action.unit).pipe(
            mergeMap((current: any) =>
              this.weather.getForecast(current.coord.lat, current.coord.lon, action.unit).pipe(
                map(forecast => WeatherActions.loadWeatherSuccess({ current, forecast })),
                catchError(error => of(WeatherActions.loadWeatherFailure({ error })))
              )
            ),
            catchError(error => of(WeatherActions.loadWeatherFailure({ error })))
          );
        } else if (action.lat && action.lon) {
          return this.weather.getCurrentWeatherByCoords(action.lat, action.lon, action.unit).pipe(
            mergeMap((current: any) =>
              this.weather.getForecast(current.coord.lat, current.coord.lon, action.unit).pipe(
                map(forecast => WeatherActions.loadWeatherSuccess({ current, forecast })),
                catchError(error => of(WeatherActions.loadWeatherFailure({ error })))
              )
            ),
            catchError(error => of(WeatherActions.loadWeatherFailure({ error })))
          );
        }
        return of(WeatherActions.loadWeatherFailure({ error: 'No location specified' }));
      })
    )
  );
  constructor(private actions$: Actions, private weather: WeatherService) {}
}
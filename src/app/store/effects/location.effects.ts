import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { mergeMap, catchError } from 'rxjs/operators';
import * as LocationActions from '../actions/location.actions';
import { Location } from '../../models/location.models';

@Injectable()
export class LocationEffects {
  loadLocationFromCoords$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LocationActions.loadLocationFromCoords),
      mergeMap(({ lat, lng }) => {
        if (!navigator.geolocation) {
          return of(LocationActions.loadLocationFromCoordsFailure({
            error: 'Geolocation is not supported by this browser.'
          }));
        }
        return new Promise<Location>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            pos => resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              city: '', // Optionally fill with reverse geocoding
              country: '' // Optionally fill with reverse geocoding
            }),
            reject
          );
        }).then(
          location => LocationActions.loadLocationFromCoordsSuccess({ location })
        ).catch(
          error => LocationActions.loadLocationFromCoordsFailure({ error: error.message })
        );
      }),
      catchError(error => of(LocationActions.loadLocationFromCoordsFailure({ error: error.message })))
    )
  );

  constructor(private actions$: Actions) {}
}
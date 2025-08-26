import { createReducer, on } from '@ngrx/store';
import { LocationState } from '../../models/location.models';
import * as LocationActions from '../actions/location.actions';

export const initialState: LocationState = {
  currentLocation: null,
  searchLocation: null,
  loading: false,
  error: null
};

export const locationReducer = createReducer(
  initialState,
  on(LocationActions.setCurrentLocation, (state, { location }) => ({
    ...state,
    currentLocation: location
  })),
  on(LocationActions.setSearchLocation, (state, { location }) => ({
    ...state,
    searchLocation: location
  })),
  on(LocationActions.loadLocationFromCoords, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(LocationActions.loadLocationFromCoordsSuccess, (state, { location }) => ({
    ...state,
    currentLocation: location,
    loading: false,
    error: null
  })),
  on(LocationActions.loadLocationFromCoordsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(LocationActions.clearLocationError, state => ({
    ...state,
    error: null
  }))
);
import { createReducer, on } from '@ngrx/store';
import * as UIActions from '../actions/ui.actions';

export const initialState = {
  sidenavOpen: false,
  theme: 'light' as 'light' | 'dark'
};

export const uiReducer = createReducer(
  initialState,
  on(UIActions.toggleSidenav, state => ({
    ...state,
    sidenavOpen: !state.sidenavOpen
  })),
  on(UIActions.setSidenavOpen, (state, { open }) => ({
    ...state,
    sidenavOpen: open
  })),
  on(UIActions.setTheme, (state, { theme }) => ({
    ...state,
    theme
  }))
);
import { createAction, props } from '@ngrx/store';

export const toggleSidenav = createAction('[UI] Toggle Sidenav');

export const setSidenavOpen = createAction(
  '[UI] Set Sidenav Open',
  props<{ open: boolean }>()
);

export const setTheme = createAction(
  '[UI] Set Theme',
  props<{ theme: 'light' | 'dark' }>()
);
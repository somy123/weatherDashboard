import { Component, inject, OnDestroy } from '@angular/core';
import { BreakpointObserver, Breakpoints, LayoutModule } from '@angular/cdk/layout';
import { Observable, Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AppState } from '../../store/app.state';
import { WeatherSearchComponent } from '../weather-search/weather-search.component';
import { WeatherDisplayComponent } from '../weather-display/weather-display.component';
import { selectWeatherCurrent, selectWeatherForecast } from '../../store/weather.selectors';
import { WeatherForecastChartComponent } from '../weather-forecast-chart.component';
import { WeatherMapComponent } from '../weather-map/weather-map.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatGridListModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    LayoutModule,
    WeatherSearchComponent,
    WeatherDisplayComponent,
    WeatherForecastChartComponent,
    WeatherMapComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnDestroy {
  private store = inject(Store<AppState>);
  // This property will hold the subscription
  private breakpointSubscription: Subscription;

  weather$: Observable<any> = this.store.select(selectWeatherCurrent);
  forecast$ = this.store.select(selectWeatherForecast);
  
  cols = 12;
  rowHeight = '400px';
  gutterSize = '16px';
  halfSpan = 6;

  constructor() {
    const bp = inject(BreakpointObserver);
    // Assign the subscription to the class property
    this.breakpointSubscription = bp.observe([
      Breakpoints.Handset, 
      Breakpoints.Tablet, 
      Breakpoints.Web
    ]).subscribe(state => {
      if (state.breakpoints[Breakpoints.Handset]) {
        this.cols = 1;
        this.rowHeight = 'fit';
        this.gutterSize = '8px';
        this.halfSpan = 1;
      } else if (state.breakpoints[Breakpoints.Tablet]) {
        this.cols = 6;
        this.rowHeight = 'fit';
        this.gutterSize = '12px';
        this.halfSpan = 6;
      } else {
        this.cols = 12;
        this.rowHeight = '400px';
        this.gutterSize = '16px';
        this.halfSpan = 6;
      }
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe when the component is destroyed
    this.breakpointSubscription.unsubscribe();
  }
}
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject, Subscription } from 'rxjs';
import { BreakpointObserver, Breakpoints, LayoutModule } from '@angular/cdk/layout';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { selectWeatherCurrent, selectWeatherForecast } from '../../store/weather.selectors';
import { AppState } from '../../store/app.state';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// --- Mock Child Components ---
@Component({ selector: 'app-weather-search', template: '', standalone: true })
class MockWeatherSearchComponent {}

@Component({ selector: 'app-weather-display', template: '', standalone: true })
class MockWeatherDisplayComponent {}

@Component({ selector: 'app-weather-map', template: '', standalone: true })
class MockWeatherMapComponent {}

@Component({ selector: 'app-forecast-chart', template: '', standalone: true })
class MockForecastChartComponent {}


describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockStore: MockStore;
  let breakpointSubject: Subject<any>;

  beforeEach(async () => {
    breakpointSubject = new Subject();
    const mockBreakpointObserver = {
      observe: () => breakpointSubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [
        DashboardComponent,
        LayoutModule,
        MatCardModule,
        MatGridListModule,
        NoopAnimationsModule,
        MockWeatherSearchComponent,
        MockWeatherDisplayComponent,
        MockWeatherMapComponent,
        MockForecastChartComponent,
      ],
      providers: [
        provideMockStore({
          initialState: {
            weather: {
              currentWeather: null,
              forecast: null,
              loading: false,
              error: null,
              unit: 'celsius',
            },
            location: {},
            chat: {},
            ui: {},
          } as any,
        }),
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(MockStore);

    fixture.detectChanges();
  });
  
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render all child components', () => {
    const search = fixture.debugElement.query(By.css('app-weather-search'));
    const display = fixture.debugElement.query(By.css('app-weather-display'));
    const map = fixture.debugElement.query(By.css('app-weather-map'));
    const forecast = fixture.debugElement.query(By.css('app-forecast-chart'));

    expect(search).not.toBeNull();
    expect(display).not.toBeNull();
    expect(map).not.toBeNull();
    expect(forecast).not.toBeNull();
  });
  
  describe('Data from Store', () => {
    it('should have null weather and forecast data initially', () => {
        let weatherData: any;
        component.weather$.subscribe(data => weatherData = data);
        expect(weatherData).toBeNull();
    
        let forecastData: any;
        component.forecast$.subscribe(data => forecastData = data);
        expect(forecastData).toBeNull();
    });

    it('should select and update weather and forecast data from the store', () => {
      const mockWeather = { name: 'London', main: { temp: 20 } };
      // FIX: Added the missing 'dt_txt' property to prevent the 'split' error
      const mockForecast = { 
        list: [{ main: { temp: 15 }, dt_txt: '2025-08-26 12:00:00' }] 
      };
  
      mockStore.overrideSelector(selectWeatherCurrent, mockWeather as any);
      mockStore.overrideSelector(selectWeatherForecast, mockForecast as any);
      mockStore.refreshState();
      fixture.detectChanges();
  
      let weatherData: any;
      component.weather$.subscribe(data => weatherData = data);
      expect(weatherData).toEqual(mockWeather);
  
      let forecastData: any;
      component.forecast$.subscribe(data => forecastData = data);
      expect(forecastData).toEqual(mockForecast);
    });
  });
  
  describe('Breakpoint Grid Adjustments', () => {
    it('should have default grid properties for web before any breakpoint emission', () => {
        expect(component.cols).toBe(12);
        expect(component.rowHeight).toBe('400px');
        expect(component.gutterSize).toBe('16px');
        expect(component.halfSpan).toBe(6);
    });

    it('should set grid properties for a handset breakpoint', () => {
      const handsetState = { matches: true, breakpoints: { [Breakpoints.Handset]: true, [Breakpoints.Tablet]: false } };
      breakpointSubject.next(handsetState);
      fixture.detectChanges();

      expect(component.cols).toBe(1);
      expect(component.rowHeight).toBe('fit');
      expect(component.gutterSize).toBe('8px');
      expect(component.halfSpan).toBe(1);
    });
    
    it('should set grid properties for a tablet breakpoint', () => {
      const tabletState = { matches: true, breakpoints: { [Breakpoints.Handset]: false, [Breakpoints.Tablet]: true } };
      breakpointSubject.next(tabletState);
      fixture.detectChanges();

      expect(component.cols).toBe(6);
      expect(component.rowHeight).toBe('fit');
      expect(component.gutterSize).toBe('12px');
      expect(component.halfSpan).toBe(6);
    });
    
    it('should revert to web properties when no specific breakpoint is matched (else branch)', () => {
      const handsetState = { matches: true, breakpoints: { [Breakpoints.Handset]: true, [Breakpoints.Tablet]: false } };
      breakpointSubject.next(handsetState);
      fixture.detectChanges();
      expect(component.cols).toBe(1);

      const webState = { matches: false, breakpoints: {} };
      breakpointSubject.next(webState);
      fixture.detectChanges();

      expect(component.cols).toBe(12);
      expect(component.rowHeight).toBe('400px');
      expect(component.gutterSize).toBe('16px');
      expect(component.halfSpan).toBe(6);
    });
  });

  it('should unsubscribe from breakpoint observer on destroy', () => {
    // This test will now pass because the component has the 'breakpointSubscription' property
    const subscriptionSpy = spyOn((component as any).breakpointSubscription, 'unsubscribe');
    
    fixture.destroy();

    expect(subscriptionSpy).toHaveBeenCalled();
  });
});
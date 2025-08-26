import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { WeatherMapComponent } from './weather-map.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { selectWeatherCurrent, selectWeatherUnit } from '../../store/weather.selectors';
import { CurrentWeather } from '../../models/weather.models';
import * as WeatherActions from '../../store/actions/weather.actions';
import { AppState } from '../../store/app.state';
import { Subscription } from 'rxjs';

// --- Full Mock of Leaflet ---
const mockPopupInstance = {
  openPopup: jasmine.createSpy('openPopup')
};
const mockMarkerInstance = {
  addTo: jasmine.createSpy('addTo').and.returnValue(this),
  setLatLng: jasmine.createSpy('setLatLng').and.returnValue(mockPopupInstance),
  setIcon: jasmine.createSpy('setIcon').and.returnValue(this),
  bindPopup: jasmine.createSpy('bindPopup').and.returnValue(mockPopupInstance),
};
const mockMapInstance = {
  setView: jasmine.createSpy('setView'),
  on: jasmine.createSpy('on'),
  invalidateSize: jasmine.createSpy('invalidateSize'),
  remove: jasmine.createSpy('remove'),
};
const mockTileLayerInstance = {
  addTo: jasmine.createSpy('addTo'),
  on: jasmine.createSpy('on'),
};
const mockL = {
  map: jasmine.createSpy('map').and.returnValue(mockMapInstance),
  marker: jasmine.createSpy('marker').and.returnValue(mockMarkerInstance),
  tileLayer: jasmine.createSpy('tileLayer').and.returnValue(mockTileLayerInstance),
  divIcon: jasmine.createSpy('divIcon'),
  Icon: {
    Default: {
      prototype: { _getIconUrl: {} },
      mergeOptions: jasmine.createSpy('mergeOptions'),
    },
  },
};

// --- Mock ResizeObserver ---
let resizeCallback: Function | undefined;
const MockResizeObserver = jasmine.createSpy('ResizeObserver').and.callFake((callback: Function) => {
  resizeCallback = callback;
  return {
    observe: jasmine.createSpy('observe'),
    unobserve: jasmine.createSpy('unobserve'),
    disconnect: jasmine.createSpy('disconnect'),
  };
});

describe('WeatherMapComponent', () => {
  let component: WeatherMapComponent;
  let fixture: ComponentFixture<WeatherMapComponent>;
  let store: MockStore;
  let dispatchSpy: jasmine.Spy;

  const mockCurrentWeather: CurrentWeather = {
    coord: { lon: -0.1257, lat: 51.5085 },
    weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
    main: { temp: 20, feels_like: 19, temp_min: 18, temp_max: 22, pressure: 1012, humidity: 50 },
    name: 'London',
    base: 'stations', dt: 1620000000, id: 2643743, sys: { type: 1, id: 123, country: 'GB', sunrise: 1620000000, sunset: 1620000000 }, timezone: 3600, visibility: 10000, wind: { speed: 5, deg: 180 }, cod: 200,
  };

  // Helper function to reset all spies
  function resetAllSpies() {
    Object.values(mockMapInstance).forEach(spy => (spy as jasmine.Spy).calls.reset());
    Object.values(mockMarkerInstance).forEach(spy => (spy as jasmine.Spy).calls.reset());
    Object.values(mockTileLayerInstance).forEach(spy => (spy as jasmine.Spy).calls.reset());
    (mockL.map as jasmine.Spy).calls.reset();
    (mockL.marker as jasmine.Spy).calls.reset();
    (mockL.tileLayer as jasmine.Spy).calls.reset();
    (mockL.divIcon as jasmine.Spy).calls.reset();
    (mockL.Icon.Default.mergeOptions as jasmine.Spy).calls.reset();
    (MockResizeObserver as jasmine.Spy).calls.reset();
    resizeCallback = undefined;
  }

  beforeEach(async () => {
    (window as any).ResizeObserver = MockResizeObserver;

    await TestBed.configureTestingModule({
      imports: [WeatherMapComponent],
      providers: [
        provideMockStore({
          initialState: { 
            location: { searchLocation: null },
            weather: { currentWeather: null, unit: 'celsius' }
          },
          selectors: [
            { selector: selectWeatherCurrent, value: null },
            { selector: selectWeatherUnit, value: 'celsius' },
          ],
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherMapComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    dispatchSpy = spyOn(store, 'dispatch');

    (component as any).L = mockL;
    
    resetAllSpies();

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Lifecycle Hooks and Initialization', () => {
    it('should set up default leaflet icons on init', () => {
        expect(mockL.Icon.Default.mergeOptions).toHaveBeenCalled();
    });

    it('should initialize the map on after view init', () => {
      expect(mockL.map).toHaveBeenCalledWith(component.mapEl.nativeElement, jasmine.any(Object));
      expect(mockMapInstance.setView).toHaveBeenCalledWith(component.latitude, component.longitude, 12);
      expect(mockL.tileLayer).toHaveBeenCalled();
      expect(mockTileLayerInstance.addTo).toHaveBeenCalledWith(mockMapInstance);
      expect(mockL.marker).toHaveBeenCalledWith([component.latitude, component.longitude]);
    });

    it('should invalidate map size when tile layer loads', () => {
        const loadCallback = (mockTileLayerInstance.on as jasmine.Spy).calls.all().find(c => c.args[0] === 'load')?.args[1];
        expect(loadCallback).toBeDefined();
        loadCallback();
        expect(mockMapInstance.invalidateSize).toHaveBeenCalled();
    });
    
    it('should set up and tear down window resize listener', () => {
        const addSpy = spyOn(window, 'addEventListener');
        const removeSpy = spyOn(window, 'removeEventListener');
        
        component.ngAfterViewInit();
        expect(addSpy).toHaveBeenCalledWith('resize', jasmine.any(Function));

        fixture.destroy();
        expect(removeSpy).toHaveBeenCalledWith('resize', jasmine.any(Function));
    });

    it('should set up resize observer if available', () => {
        expect(MockResizeObserver).toHaveBeenCalled();
        const observerInstance = (MockResizeObserver as jasmine.Spy).calls.mostRecent().returnValue;
        expect(observerInstance.observe).toHaveBeenCalledWith(component.mapEl.nativeElement);
    });

    it('should not throw error if ResizeObserver is not available', () => {
        (window as any).ResizeObserver = undefined;
        // Should run without error
        expect(() => component.ngAfterViewInit()).not.toThrow();
    });
  });

  describe('Store and Event Interactions', () => {
    it('should dispatch actions and emit event when map is clicked', () => {
        const clickCallback = (mockMapInstance.on as jasmine.Spy).calls.all().find(c => c.args[0] === 'click')?.args[1];
        const mockClickEvent = { latlng: { lat: 10, lng: 20 } };
        clickCallback(mockClickEvent);

        expect(dispatchSpy).toHaveBeenCalledWith(WeatherActions.loadWeatherByCoords({ lat: 10, lon: 20 }));
        expect(dispatchSpy).toHaveBeenCalledWith(WeatherActions.loadForecastByCoords({ lat: 10, lon: 20 }));
        expect(component.locationSelected.emit).toHaveBeenCalledWith(jasmine.objectContaining({ lat: 10, lon: 20 }));
    });

    it('should update map view and marker when searchLocation changes', () => {
        const newLocation = { lat: 40, lng: -74 };
        store.setState({ 
            location: { searchLocation: newLocation },
            weather: { currentWeather: null, unit: 'celsius' } 
        });
        fixture.detectChanges();

        expect(mockMapInstance.setView).toHaveBeenCalledWith([40, -74], 12);
        expect(mockMarkerInstance.setLatLng).toHaveBeenCalledWith([40, -74]);
    });

    it('should create a new marker if one does not exist when searchLocation changes', () => {
        (component as any).marker = undefined; // Simulate no marker
        (mockL.marker as jasmine.Spy).calls.reset();
        const newLocation = { lat: 41, lng: -75 };
        store.setState({ 
            location: { searchLocation: newLocation },
            weather: { currentWeather: null, unit: 'celsius' } 
        });
        fixture.detectChanges();
        
        expect(mockMapInstance.setView).toHaveBeenCalledWith([41, -75], 12);
        expect(mockL.marker).toHaveBeenCalledWith([41, -75]);
    });

    it('should update marker icon and popup when currentWeather changes', fakeAsync(() => {
        store.overrideSelector(selectWeatherCurrent, mockCurrentWeather);
        store.refreshState();
        tick();
        fixture.detectChanges();

        expect(mockMapInstance.setView).toHaveBeenCalledWith([51.5085, -0.1257], 13);
        expect(mockL.divIcon).toHaveBeenCalled();
        expect(mockMarkerInstance.setIcon).toHaveBeenCalled();
        expect(mockMarkerInstance.bindPopup).toHaveBeenCalledWith('<b>London</b><br>20°C - clear sky');
    }));
    
    it('should create a new marker if one does not exist when currentWeather changes', fakeAsync(() => {
        (component as any).marker = undefined; // Simulate no marker
        (mockL.marker as jasmine.Spy).calls.reset();
        store.overrideSelector(selectWeatherCurrent, mockCurrentWeather);
        store.refreshState();
        tick();
        fixture.detectChanges();

        expect(mockL.marker).toHaveBeenCalled();
    }));

    it('should use fahrenheit suffix when unit changes', fakeAsync(() => {
        store.overrideSelector(selectWeatherUnit, 'fahrenheit');
        store.refreshState();
        tick();

        store.overrideSelector(selectWeatherCurrent, mockCurrentWeather);
        store.refreshState();
        tick();
        fixture.detectChanges();

        expect(mockMarkerInstance.bindPopup).toHaveBeenCalledWith('<b>London</b><br>20°F - clear sky');
    }));

    it('should not update marker if currentWeather is null or has no coordinates', () => {
        (mockMarkerInstance.setLatLng as jasmine.Spy).calls.reset();
        store.overrideSelector(selectWeatherCurrent, { ...mockCurrentWeather, coord: undefined } as any);
        store.refreshState();
        fixture.detectChanges();

        expect(mockMarkerInstance.setLatLng).not.toHaveBeenCalled();
    });
  });
});
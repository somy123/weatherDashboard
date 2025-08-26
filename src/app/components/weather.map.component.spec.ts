import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeatherMapComponent } from './weather-map.component';
import * as L from 'leaflet';

// --- Mocks for Leaflet ---
const mockMap = {
  setView: jasmine.createSpy('setView').and.returnValue(this),
  on: jasmine.createSpy('on'),
};

const mockMarker = {
  addTo: jasmine.createSpy('addTo').and.returnValue(this),
  on: jasmine.createSpy('on'),
  setLatLng: jasmine.createSpy('setLatLng'),
  getLatLng: jasmine.createSpy('getLatLng').and.returnValue({ lat: 10, lng: 20 }),
};

const mockTileLayer = {
  addTo: jasmine.createSpy('addTo'),
};

describe('WeatherMapComponent', () => {
  let component: WeatherMapComponent;
  let fixture: ComponentFixture<WeatherMapComponent>;
  let mapSpy: jasmine.Spy;
  let markerSpy: jasmine.Spy;
  let tileLayerSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherMapComponent],
    }).compileComponents();

    mapSpy = spyOn(L, 'map').and.returnValue(mockMap as any);
    markerSpy = spyOn(L, 'marker').and.returnValue(mockMarker as any);
    tileLayerSpy = spyOn(L, 'tileLayer').and.returnValue(mockTileLayer as any);

    fixture = TestBed.createComponent(WeatherMapComponent);
    component = fixture.componentInstance;

    (mockMap.on as jasmine.Spy).calls.reset();
    (mockMarker.on as jasmine.Spy).calls.reset();
    (mockMarker.setLatLng as jasmine.Spy).calls.reset();
    (mockMarker.addTo as jasmine.Spy).calls.reset();
    (mockTileLayer.addTo as jasmine.Spy).calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngAfterViewInit', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should initialize the map with correct options', () => {
      expect(mapSpy).toHaveBeenCalledWith(component.mapDiv.nativeElement, { zoomControl: true });
      expect(mockMap.setView).toHaveBeenCalledWith([48.8566, 2.3522], 11);
    });

    it('should add a tile layer to the map', () => {
      expect(tileLayerSpy).toHaveBeenCalledWith('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      });
      expect(mockTileLayer.addTo).toHaveBeenCalledWith(mockMap as any);
    });

    it('should add an initial draggable marker to the map', () => {
      expect(markerSpy).toHaveBeenCalledWith([48.8566, 2.3522], { draggable: true });
      expect(mockMarker.addTo).toHaveBeenCalledWith(mockMap as any);
    });

    it('should register a click listener on the map', () => {
      expect(mockMap.on).toHaveBeenCalledWith('click', jasmine.any(Function));
    });

    it('should register a dragend listener on the marker', () => {
      expect(mockMarker.on).toHaveBeenCalledWith('dragend', jasmine.any(Function));
    });
  });

  describe('User Interactions', () => {
    it('should update marker position and emit coordsSelected on map click', () => {
      const coordsSelectedSpy = spyOn(component.coordsSelected, 'emit');
      fixture.detectChanges();

      // FIX: Added non-null assertion (!) to tell TypeScript that find() will not return undefined.
      const clickCallback = (mockMap.on as jasmine.Spy).calls.all().find(call => call.args[0] === 'click')!.args[1];
      
      const mockClickEvent = {
        latlng: { lat: 12, lng: 34 }
      };

      clickCallback(mockClickEvent);

      expect(mockMarker.setLatLng).toHaveBeenCalledWith(mockClickEvent.latlng);
      expect(coordsSelectedSpy).toHaveBeenCalledWith({ lat: 12, lon: 34 });
    });

    it('should emit coordsSelected on marker dragend', () => {
      const coordsSelectedSpy = spyOn(component.coordsSelected, 'emit');
      fixture.detectChanges();

      // FIX: Added non-null assertion (!) to tell TypeScript that find() will not return undefined.
      const dragEndCallback = (mockMarker.on as jasmine.Spy).calls.all().find(call => call.args[0] === 'dragend')!.args[1];

      const newPosition = { lat: 56, lng: 78 };
      (mockMarker.getLatLng as jasmine.Spy).and.returnValue(newPosition);
      
      dragEndCallback();

      expect(coordsSelectedSpy).toHaveBeenCalledWith({ lat: 56, lon: 78 });
    });
  });
});
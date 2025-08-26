import { TestBed } from '@angular/core/testing';
import { MapboxService } from './mapbox.service';
import * as mapboxgl from 'mapbox-gl';

// Mock mapbox-gl classes to isolate the service from the actual library
class MockMap {
  flyTo = jasmine.createSpy('flyTo');
  on = jasmine.createSpy('on');
}
class MockMarker {
  setLngLat = jasmine.createSpy('setLngLat').and.returnValue(this);
  addTo = jasmine.createSpy('addTo').and.returnValue(this);
  setPopup = jasmine.createSpy('setPopup').and.returnValue(this);
  remove = jasmine.createSpy('remove');
}
class MockPopup {
  setHTML = jasmine.createSpy('setHTML').and.returnValue(this);
}

describe('MapboxService', () => {
  let service: MapboxService;

  beforeAll(() => {
    (mapboxgl as any).Map = MockMap;
    (mapboxgl as any).Marker = MockMarker;
    (mapboxgl as any).Popup = MockPopup;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MapboxService],
    });
    service = TestBed.inject(MapboxService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('With map initialized', () => {
    let container: HTMLElement;

    beforeEach(() => {
      container = document.createElement('div');
      service.initializeMap(container);
    });

    it('should initialize the map and return it', () => {
      expect(mapboxgl.Map).toHaveBeenCalledWith({
        container,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [0, 0],
        zoom: 2
      });
      // FIX: Added non-null assertion operator (!)
      expect(service.getMap()!).toBeInstanceOf(MockMap);
    });

    it('should add a marker without a popup', () => {
      const marker = service.addMarker(10, 20);
      expect(marker.setLngLat).toHaveBeenCalledWith([10, 20]);
      // FIX: Added non-null assertion operator (!)
      expect(marker.addTo).toHaveBeenCalledWith(service.getMap()!);
      expect(marker.setPopup).not.toHaveBeenCalled();
    });

    it('should add a marker with a popup', () => {
      const popupText = 'Hello Mapbox!';
      const marker = service.addMarker(10, 20, popupText);
      
      expect(marker.setLngLat).toHaveBeenCalledWith([10, 20]);
      // FIX: Added non-null assertion operator (!)
      expect(marker.addTo).toHaveBeenCalledWith(service.getMap()!);
      expect(marker.setPopup).toHaveBeenCalled();

      const mockPopupInstance = (marker.setPopup as jasmine.Spy).calls.mostRecent().args[0];
      expect(mockPopupInstance).toBeInstanceOf(MockPopup);
      expect(mockPopupInstance.setHTML).toHaveBeenCalledWith(popupText);
    });

    it('should remove the existing marker when adding a new one', () => {
      const marker1 = service.addMarker(0, 0);
      expect(marker1.remove).not.toHaveBeenCalled();

      const marker2 = service.addMarker(1, 1);
      expect(marker1.remove).toHaveBeenCalled();
      expect(marker2.remove).not.toHaveBeenCalled();
    });

    it('should fly to the specified coordinates', () => {
      service.flyTo(5, 10, 12);
      // FIX: Added non-null assertion operator (!) and cast
      const mockMap = service.getMap()! as any as MockMap;
      expect(mockMap.flyTo).toHaveBeenCalledWith({ center: [5, 10], zoom: 12, essential: true });
    });

    it('should register a map click callback and trigger it on click', () => {
      const callback = jasmine.createSpy('callback');
      service.onMapClick(callback);

      // FIX: Added non-null assertion operator (!) and cast
      const mockMap = service.getMap()! as any as MockMap;
      expect(mockMap.on).toHaveBeenCalledWith('click', jasmine.any(Function));

      const clickHandler = (mockMap.on as jasmine.Spy).calls.first().args[1];
      const mockClickEvent = { lngLat: { lng: 123, lat: 456 } };
      clickHandler(mockClickEvent);

      expect(callback).toHaveBeenCalledWith({ lng: 123, lat: 456 });
    });
  });

  describe('Without map initialized', () => {
    it('should not add a marker to a non-existent map', () => {
      const marker = service.addMarker(10, 20);
      expect(marker).toBeInstanceOf(MockMarker);
      expect(marker.addTo).not.toHaveBeenCalled();
    });

    it('should not attempt to flyTo when the map is not initialized', () => {
      expect(() => service.flyTo(5, 10)).not.toThrow();
    });

    it('should not register a click callback when the map is not initialized', () => {
      const callback = jasmine.createSpy('callback');
      expect(() => service.onMapClick(callback)).not.toThrow();
    });

    it('getMap should return null', () => {
        expect(service.getMap()).toBeNull();
    });
  });
});
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, EventEmitter } from '@angular/core';
import { WeatherMapComponent } from '../weather-map.component';

// Mock the Leaflet library since it's an external dependency
const mockMap = jasmine.createSpyObj('Map', ['setView', 'on', 'addLayer', 'removeLayer']);
const mockTileLayer = jasmine.createSpyObj('TileLayer', ['addTo']);
const mockMarker = jasmine.createSpyObj('Marker', ['addTo', 'setLatLng', 'getLatLng', 'on']);
const mockIconDefault = jasmine.createSpyObj('Icon.Default', ['mergeOptions']);

// Manually mock the L object and its methods
const mockL = {
  map: jasmine.createSpy('map').and.returnValue(mockMap),
  tileLayer: jasmine.createSpy('tileLayer').and.returnValue(mockTileLayer),
  marker: jasmine.createSpy('marker').and.returnValue(mockMarker),
  Icon: { Default: mockIconDefault }
};

describe('WeatherMapComponent', () => {
  let component: WeatherMapComponent;
  let fixture: ComponentFixture<WeatherMapComponent>;

  beforeEach(async () => {
    // Provide the mock L object and a mock for ElementRef
    await TestBed.configureTestingModule({
      imports: [WeatherMapComponent],
      providers: [
        { provide: ElementRef, useValue: { nativeElement: document.createElement('div') } },
        { provide: 'L', useValue: mockL }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherMapComponent);
    component = fixture.componentInstance;
    
    // Manually assign the mock L to the component
    (component as any).L = mockL;

    // Spy on the EventEmitter to check its output
    spyOn(component.coordsSelected, 'emit');

    // Trigger initial data binding to call ngAfterViewInit
    fixture.detectChanges();
  });

  // Test case 1: Component should be created successfully.
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test case 2: It should initialize the map with a default view.
  it('should initialize the map with a default view in Paris', () => {
    // Verify that L.map() was called with the native element
    expect(mockL.map).toHaveBeenCalledWith(jasmine.any(Object), { zoomControl: true });
    // Verify that setView was called with the initial coordinates
    expect(mockMap.setView).toHaveBeenCalledWith([48.8566, 2.3522], 11);
    // Verify that L.tileLayer() was created and added to the map
    expect(mockL.tileLayer).toHaveBeenCalled();
    expect(mockTileLayer.addTo).toHaveBeenCalledWith(mockMap);
  });

  // Test case 3: A draggable marker should be created with the default position.
  it('should create a draggable marker at the default position', () => {
    // Verify that L.marker was called with the correct position and options
    expect(mockL.marker).toHaveBeenCalledWith([48.8566, 2.3522], { draggable: true });
    // Verify that the marker was added to the map
    expect(mockMarker.addTo).toHaveBeenCalledWith(mockMap);
  });

  // Test case 4: It should update marker position and emit coordinates on map click (Branch 1).
  it('should update marker position and emit coordinates on map click', () => {
    // Corrected find call with explicit type for args
    const clickHandler = mockMap.on.calls.allArgs().find((args: [string, any]) => args[0] === 'click')[1];
    const mockClickEvent = { latlng: { lat: 10, lng: 20 } };
    clickHandler(mockClickEvent);

    // Check if the marker's position was updated
    expect(mockMarker.setLatLng).toHaveBeenCalledWith(mockClickEvent.latlng);
    // Check if the output event was emitted with the new coordinates
    expect(component.coordsSelected.emit).toHaveBeenCalledWith({ lat: 10, lon: 20 });
  });

  // Test case 5: It should emit coordinates on marker dragend (Branch 2).
  it('should emit coordinates on marker dragend', () => {
    // Corrected find call with explicit type for args
    const dragendHandler = mockMarker.on.calls.allArgs().find((args: [string, any]) => args[0] === 'dragend')[1];
    const mockDragEndEvent = { lat: 30, lng: 40 };
    mockMarker.getLatLng.and.returnValue(mockDragEndEvent);
    dragendHandler();

    // Check if the output event was emitted with the new coordinates
    expect(component.coordsSelected.emit).toHaveBeenCalledWith({ lat: 30, lon: 40 });
  });
});
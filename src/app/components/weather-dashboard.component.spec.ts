import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { WeatherDashboardComponent } from './weather-dashboard.component';

// --- Mock Child Component ---
// Create a mock component with the same selector as the real WeatherMapComponent.
// This isolates the dashboard from its child's logic.
@Component({
  selector: 'app-weather-map',
  template: '', // The template can be empty for the mock
  standalone: true,
})
class MockWeatherMapComponent {}

describe('WeatherDashboardComponent', () => {
  let component: WeatherDashboardComponent;
  let fixture: ComponentFixture<WeatherDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Import the component being tested and the mock child component.
      imports: [WeatherDashboardComponent, MockWeatherMapComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger initial data binding
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the main title "Weather Dashboard"', () => {
    // Find the h2 element in the component's rendered template
    const h2Element = fixture.debugElement.query(By.css('h2'));
    
    // Check that the element exists
    expect(h2Element).not.toBeNull();
    
    // Check that its text content is correct
    expect(h2Element.nativeElement.textContent).toBe('Weather Dashboard');
  });

  it('should include the WeatherMapComponent', () => {
    // Query the DOM for the child component's selector
    const mapComponent = fixture.debugElement.query(By.css('app-weather-map'));
    
    // The test passes if the element is found in the dashboard's template
    expect(mapComponent).not.toBeNull();
  });
});
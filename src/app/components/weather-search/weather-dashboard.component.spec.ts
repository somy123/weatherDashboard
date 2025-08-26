import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WeatherDashboardComponent } from '../weather-dashboard.component';
import { By } from '@angular/platform-browser';

describe('WeatherDashboardComponent', () => {
  let component: WeatherDashboardComponent;
  let fixture: ComponentFixture<WeatherDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherDashboardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Test case 1: Component should be created successfully.
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // Test case 2: It should render the title "Weather Dashboard".
  it('should render the title "Weather Dashboard"', () => {
    const titleElement = fixture.debugElement.query(By.css('h2')).nativeElement;
    expect(titleElement.textContent).toContain('Weather Dashboard');
  });

  // Test case 3: It should render the WeatherMapComponent.
  it('should render the app-weather-map child component', () => {
    const weatherMapElement = fixture.debugElement.query(By.css('app-weather-map'));
    expect(weatherMapElement).toBeTruthy();
  });
});
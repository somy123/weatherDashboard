import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatButtonModule } from '@angular/material/button';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { WeatherFormComponent } from '../weather-form.component';

describe('WeatherFormComponent', () => {
  let component: WeatherFormComponent;
  let fixture: ComponentFixture<WeatherFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WeatherFormComponent,
        ReactiveFormsModule,
        NoopAnimationsModule, // Added for Angular Material components
        MatFormFieldModule,
        MatInputModule,
        MatButtonToggleModule,
        MatButtonModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // This is important to apply template validators like 'required'
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.form.value).toEqual({ city: 'Paris', unit: 'metric' });
  });

  it('should have a valid form on initialization', () => {
    expect(component.form.valid).toBeTrue();
  });

  it('should update form value when user types in the city input', () => {
    const cityInput = fixture.debugElement.query(By.css('input[formControlName="city"]')).nativeElement;
    cityInput.value = 'London';
    cityInput.dispatchEvent(new Event('input'));
    
    expect(component.form.get('city')?.value).toBe('London');
  });

  it('should update form value when user clicks a unit toggle button', () => {
    const fahrenheitToggle = fixture.debugElement.query(By.css('mat-button-toggle[value="imperial"]')).nativeElement;
    fahrenheitToggle.click();
    fixture.detectChanges();

    expect(component.form.get('unit')?.value).toBe('imperial');
  });

  it('should mark the form as invalid if the city input is cleared', () => {
    component.form.get('city')?.setValue('');
    fixture.detectChanges();
    expect(component.form.invalid).toBeTrue();
  });

  it('should call onSubmit and emit search event when the form is submitted', () => {
    spyOn(component, 'onSubmit').and.callThrough();
    spyOn(component.search, 'emit');

    component.form.setValue({ city: 'Tokyo', unit: 'metric' });
    fixture.detectChanges();

    const form = fixture.debugElement.query(By.css('form'));
    form.triggerEventHandler('ngSubmit', null);

    expect(component.onSubmit).toHaveBeenCalled();
    expect(component.search.emit).toHaveBeenCalledWith({ city: 'Tokyo', unit: 'metric' });
  });

  it('should disable the submit button when the form is invalid', () => {
    const submitButton = fixture.debugElement.query(By.css('button[type="submit"]')).nativeElement;
    
    // Initially valid, so button should be enabled
    expect(submitButton.disabled).toBeFalse();

    // Make the form invalid
    component.form.get('city')?.setValue('');
    fixture.detectChanges();

    // Button should now be disabled
    expect(submitButton.disabled).toBeTrue();
  });

  it('should enable the submit button when an invalid form becomes valid', () => {
    const submitButton = fixture.debugElement.query(By.css('button[type="submit"]')).nativeElement;

    // Start with an invalid form
    component.form.get('city')?.setValue('');
    fixture.detectChanges();
    expect(submitButton.disabled).toBeTrue();

    // Make the form valid again
    component.form.get('city')?.setValue('Sydney');
    fixture.detectChanges();
    
    // Button should be enabled
    expect(submitButton.disabled).toBeFalse();
  });
});
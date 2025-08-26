import { Component, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-weather-form',
  standalone: true,
  template: `
    <form [formGroup]="form">
      <mat-form-field>
        <input matInput placeholder="City" formControlName="city" />
      </mat-form-field>
      <mat-button-toggle-group formControlName="unit">
        <mat-button-toggle value="metric">Celsius</mat-button-toggle>
        <mat-button-toggle value="imperial">Fahrenheit</mat-button-toggle>
      </mat-button-toggle-group>
      <button mat-raised-button type="submit">Search</button>
    </form>
  `,
  imports: [MatFormFieldModule, MatInputModule, MatButtonToggleModule, MatButtonModule, ReactiveFormsModule],
})
export class WeatherFormComponent {
  form = new FormGroup({
    city: new FormControl(''),
    unit: new FormControl('metric'),
  });
}
import { Component, Output, EventEmitter, signal } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-weather-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonToggleModule,
    MatButtonModule
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" style="margin:1rem 0;">
      <mat-form-field>
        <input matInput placeholder="City" formControlName="city" required>
      </mat-form-field>
      <mat-button-toggle-group formControlName="unit" exclusive>
        <mat-button-toggle value="metric">Celsius</mat-button-toggle>
        <mat-button-toggle value="imperial">Fahrenheit</mat-button-toggle>
      </mat-button-toggle-group>
      <button mat-raised-button color="primary" type="submit">Search</button>
    </form>
  `
})
export class WeatherFormComponent {
  @Output() search = new EventEmitter<{ city: string, unit: string }>();
  form = new FormGroup({
    city: new FormControl('Paris'),
    unit: new FormControl('metric')
  });

  onSubmit() {
    this.search.emit(this.form.value as any);
  }
}
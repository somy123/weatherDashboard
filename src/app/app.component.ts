import { Component } from '@angular/core';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { WeatherChatbotComponent } from './components/weather-chatbot/weather-chatbot.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DashboardComponent, WeatherChatbotComponent],
  template: `
    <div class="app-container">
      <app-dashboard></app-dashboard>
      <app-weather-chatbot></app-weather-chatbot>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
  `]
})
export class AppComponent {
  title = 'weather-dashboard';
}
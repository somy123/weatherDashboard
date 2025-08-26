import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { GeocodingService } from './services/geocoding.service';
import { ChatbotService } from './services/chatbot.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        AppComponent,
        GeocodingService,
        ChatbotService,
        provideHttpClientTesting()  // <-- replace deprecated module
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const app = TestBed.inject(AppComponent);
    expect(app).toBeTruthy();
  });
});

import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ChatbotService, ChatMessage } from './chatbot.service';
import * as WeatherActions from '../store/actions/weather.actions';
import { take } from 'rxjs/operators';
import { AppState } from '../store/app.state';
import { TemperatureUnit } from '../models/weather.models'; // Assuming the type is exported here

describe('ChatbotService', () => {
  let service: ChatbotService;
  let store: MockStore<AppState>;
  let dispatchSpy: jasmine.Spy;

  // A complete and valid initial state for the mock store
  const initialState: AppState = {
    weather: {
      currentWeather: null,
      forecast: null,
      loading: false,
      error: null,
      unit: 'celsius' as TemperatureUnit,
    },
    location: {
      searchLocation: null,
      currentLocation: null,
      loading: false,
      error: null,
    },
    chat: {
      messages: [],
      isTyping: false,
      isOpen: false
    },
    // FIX: Provided the required properties for the 'ui' state
    ui: {
      sidenavOpen: false,
      theme: 'light'
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ChatbotService,
        provideMockStore({ initialState }),
      ],
    });

    service = TestBed.inject(ChatbotService);
    store = TestBed.inject(MockStore);
    dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with a single welcome bot message', (done) => {
    service.getMessages().pipe(take(1)).subscribe(messages => {
      expect(messages.length).toBe(1);
      expect(messages[0].sender).toBe('bot');
      expect(messages[0].text).toContain('Hi there!');
      done();
    });
  });

  it('should add user message, then a loading message, then a final bot response', fakeAsync(() => {
    let messages: ChatMessage[] = [];
    service.getMessages().subscribe(m => messages = m);

    service.addUserMessage('Help me please');
    
    expect(messages.length).toBe(3);
    expect(messages[1]).toEqual(jasmine.objectContaining({ sender: 'user', text: 'Help me please' }));
    expect(messages[2]).toEqual(jasmine.objectContaining({ sender: 'bot', isLoading: true }));

    tick(800);

    expect(messages.length).toBe(3);
    expect(messages[2].isLoading).toBeFalsy();
    expect(messages[2].text).toContain("You can ask me about the weather");
  }));

  it('should clear chat and reset to the initial welcome message', () => {
    service.addUserMessage('some message');
    service.clearChat();
    
    service.getMessages().pipe(take(1)).subscribe(messages => {
      expect(messages.length).toBe(1);
      expect(messages[0].text).toContain('Hi there!');
    });
  });

  it('should dispatch weather actions and provide feedback messages for a valid city', fakeAsync(() => {
    let messages: ChatMessage[] = [];
    service.getMessages().subscribe(m => messages = m);

    service.addUserMessage('Weather in London');
    
    tick(800);
    
    expect(messages[messages.length - 1].text).toBe('Looking up the weather for london...');
    expect(dispatchSpy).toHaveBeenCalledWith(WeatherActions.loadWeather({ city: 'london' }));
    expect(dispatchSpy).toHaveBeenCalledWith(WeatherActions.loadForecast({ city: 'london' }));

    tick(1500);

    expect(messages[messages.length - 1].text).toBe('Updated the weather and map for you. Anything else?');
  }));

  it('should respond with a help message if the user asks for help', fakeAsync(() => {
    service.addUserMessage('can you help me?');
    tick(800);

    service.getMessages().pipe(take(1)).subscribe(messages => {
      const lastMessage = messages[messages.length - 1];
      expect(lastMessage.text).toContain('You can ask me about the weather');
    });
  }));

  it('should respond with "You\'re welcome!" if the user says thanks', fakeAsync(() => {
    service.addUserMessage('thank you');
    tick(800);

    service.getMessages().pipe(take(1)).subscribe(messages => {
      const lastMessage = messages[messages.length - 1];
      expect(lastMessage.text).toBe('You\'re welcome!');
    });
  }));

  it('should ask for a city if the message is not understood', fakeAsync(() => {
    service.addUserMessage('some random gibberish');
    tick(800);

    service.getMessages().pipe(take(1)).subscribe(messages => {
      const lastMessage = messages[messages.length - 1];
      expect(lastMessage.text).toContain('Please specify a city');
    });
  }));

  describe('#extractLocation', () => {
    const extractLocation = (text: string) => (service as any).extractLocation(text);

    it('should extract city after various prepositions', () => {
      expect(extractLocation('Weather in Paris')).toBe('paris');
      expect(extractLocation('forecast for New York')).toBe('new york');
    });

    it('should extract a multi-word city name correctly', () => {
      expect(extractLocation('How is the weather in Mexico City')).toBe('mexico city');
    });

    it('should fallback to the first meaningful word if no preposition is found', () => {
      expect(extractLocation('Tokyo weather please')).toBe('tokyo');
    });
    
    it('should ignore common words and return the city name', () => {
        expect(extractLocation('what is the weather like in dubai')).toBe('dubai');
    });

    it('should return null if no meaningful city name is found', () => {
      expect(extractLocation('what is the weather like')).toBeNull();
    });

    it('should handle trailing spaces and mixed case', () => {
      expect(extractLocation('  Weather FOR  LoS AnGeLeS  ')).toBe('los angeles');
    });
  });
});
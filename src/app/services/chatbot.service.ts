import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable } from 'rxjs';
import * as WeatherActions from '../store/actions/weather.actions';

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  isLoading?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private messages = new BehaviorSubject<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Hi there! I can help you check the weather. What city would you like to know about?',
      timestamp: new Date()
    }
  ]);

  constructor(private store: Store) {}

  getMessages(): Observable<ChatMessage[]> {
    return this.messages.asObservable();
  }

  addUserMessage(text: string): void {
    const currentMessages = this.messages.getValue();
    this.messages.next([
      ...currentMessages,
      { sender: 'user', text, timestamp: new Date() }
    ]);

    this.addLoadingBotMessage();
    setTimeout(() => this.processUserMessage(text), 800);
  }

  clearChat(): void {
    this.messages.next([
      {
        sender: 'bot',
        text: 'Hi there! I can help you check the weather. What city would you like to know about?',
        timestamp: new Date()
      }
    ]);
  }

  private addLoadingBotMessage(): void {
    const currentMessages = this.messages.getValue();
    this.messages.next([
      ...currentMessages,
      { sender: 'bot', text: '...', isLoading: true, timestamp: new Date() }
    ]);
  }

  private addBotMessage(text: string): void {
    const filtered = this.messages.getValue().filter(m => !m.isLoading);
    this.messages.next([...filtered, { sender: 'bot', text, timestamp: new Date() }]);
  }

  private processUserMessage(text: string): void {
    const city = this.extractLocation(text);
    if (city) {
      this.addBotMessage(`Looking up the weather for ${city}...`);
      this.searchWeather(city);
      return;
    }
    const lower = text.toLowerCase();
    if (lower.includes('help')) {
      this.addBotMessage('You can ask me about the weather in any city. For example, "What\'s the weather in Tokyo?"');
    } else if (lower.includes('thank')) {
      this.addBotMessage('You\'re welcome!');
    } else {
      this.addBotMessage('Please specify a city, e.g., "Show me weather in Paris".');
    }
  }

  private extractLocation(text: string): string | null {
    const preps = ['in', 'at', 'for', 'near', 'around'];
    const lower = text.toLowerCase();
    for (const p of preps) {
      const match = lower.match(new RegExp(`${p}\\s+([a-zA-Z\\s]+)`, 'i'));
      if (match?.[1]) return match[1].trim();
    }
    const words = lower.split(/\s+/).filter(w => w.length > 2 && !['what','weather','temperature','forecast','show','tell','give','about','the','is','please'].includes(w));
    return words[0] || null;
  }

  private searchWeather(city: string): void {
    this.store.dispatch(WeatherActions.loadWeather({ city }));
    this.store.dispatch(WeatherActions.loadForecast({ city }));
    setTimeout(() => this.addBotMessage('Updated the weather and map for you. Anything else?'), 1500);
  }
}
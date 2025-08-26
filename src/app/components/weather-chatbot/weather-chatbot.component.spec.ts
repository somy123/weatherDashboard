import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, Subscription } from 'rxjs';
import { ElementRef } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { WeatherChatbotComponent } from './weather-chatbot.component';
import { ChatMessage, ChatbotService } from '../../services/chatbot.service';

describe('WeatherChatbotComponent', () => {
  let component: WeatherChatbotComponent;
  let fixture: ComponentFixture<WeatherChatbotComponent>;
  let mockChatbotService: jasmine.SpyObj<ChatbotService>;

  let messagesSubject: BehaviorSubject<ChatMessage[]>;

  beforeEach(async () => {
    messagesSubject = new BehaviorSubject<ChatMessage[]>([
      { sender: 'bot', text: 'Hi there!', timestamp: new Date() }
    ]);

    mockChatbotService = jasmine.createSpyObj('ChatbotService', ['getMessages', 'addUserMessage', 'clearChat']);
    mockChatbotService.getMessages.and.returnValue(messagesSubject.asObservable());

    await TestBed.configureTestingModule({
      imports: [
        WeatherChatbotComponent,
        ReactiveFormsModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: ChatbotService, useValue: mockChatbotService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WeatherChatbotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get and display messages from the chatbot service', () => {
    expect(mockChatbotService.getMessages).toHaveBeenCalled();
    const messageElements = fixture.debugElement.queryAll(By.css('.chat-message'));
    expect(messageElements.length).toBe(1);
    expect(messageElements[0].nativeElement.textContent).toContain('Hi there!');
  });

  it('should toggle the chat open state and CSS class', () => {
    component.isOpen = false;
    fixture.detectChanges();
    
    component.toggleChat();
    fixture.detectChanges();
    
    expect(component.isOpen).toBeTrue();
    const chatWindow = fixture.debugElement.query(By.css('.chat-window'));
    expect(chatWindow.classes['open']).toBeTrue();

    component.toggleChat();
    fixture.detectChanges();

    expect(component.isOpen).toBeFalse();
    expect(chatWindow.classes['open']).toBeFalse();
  });

  it('should send a message when the send button is clicked', () => {
    const messageText = 'Hello, world!';
    component.inputControl.setValue(messageText);
    fixture.detectChanges();

    const sendButton = fixture.debugElement.query(By.css('.send-button'));
    sendButton.triggerEventHandler('click', null);

    expect(mockChatbotService.addUserMessage).toHaveBeenCalledWith(messageText);
    expect(component.inputControl.value).toBe('');
  });

  it('should not send a message if the input is empty or just whitespace', () => {
    component.inputControl.setValue('   ');
    component.sendMessage();
    expect(mockChatbotService.addUserMessage).not.toHaveBeenCalled();
  });

  it('should send a message on Enter keypress and prevent default', () => {
    spyOn(component, 'sendMessage').and.callThrough();
    const mockEvent = new KeyboardEvent('keypress', { key: 'Enter' });
    spyOn(mockEvent, 'preventDefault');
    
    component.inputControl.setValue('Test');
    component.handleKeypress(mockEvent);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(component.sendMessage).toHaveBeenCalled();
    expect(mockChatbotService.addUserMessage).toHaveBeenCalledWith('Test');
  });

  it('should not send a message on other keypresses', () => {
    spyOn(component, 'sendMessage');
    const mockEvent = new KeyboardEvent('keypress', { key: 'Shift' });
    component.handleKeypress(mockEvent);
    
    expect(component.sendMessage).not.toHaveBeenCalled();
  });

  it('should call clearChat on the service when the clear button is clicked', () => {
    const clearButton = fixture.debugElement.query(By.css('.clear-button'));
    clearButton.triggerEventHandler('click', null);
    expect(mockChatbotService.clearChat).toHaveBeenCalled();
  });

  it('should scroll to the bottom when new messages are added', fakeAsync(() => {
    // FIX: Cast component to 'any' to access the private property for testing
    const chatContainerEl = (component as any).chatContainer.nativeElement;
    spyOn(chatContainerEl, 'scrollTo').and.callThrough();

    messagesSubject.next([
        ...messagesSubject.value,
        { sender: 'user', text: 'New message', timestamp: new Date() }
    ]);
    fixture.detectChanges();
    tick();

    expect(chatContainerEl.scrollTop).toBe(chatContainerEl.scrollHeight);
  }));

  it('should display a loading indicator for messages with isLoading true', () => {
    messagesSubject.next([
        { sender: 'bot', text: '...', isLoading: true, timestamp: new Date() }
    ]);
    fixture.detectChanges();

    const loadingElement = fixture.debugElement.query(By.css('.loading-dots'));
    expect(loadingElement).toBeTruthy();
  });

  it('should unsubscribe from messages$ on destroy', () => {
    const subscriptionSpy = spyOn(Subscription.prototype, 'unsubscribe');
    
    fixture.destroy();

    expect(subscriptionSpy).toHaveBeenCalled();
  });

  it('should format the time correctly for AM and PM', () => {
    const amDate = new Date('2024-01-01T09:05:00');
    const pmDate = new Date('2024-01-01T21:15:00');
    
    expect(component.getFormattedTime(amDate)).toContain('9:05 AM');
    expect(component.getFormattedTime(pmDate)).toContain('9:15 PM');
  });
});
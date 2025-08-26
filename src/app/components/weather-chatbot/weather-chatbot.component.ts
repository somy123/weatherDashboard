import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ChatbotService, ChatMessage } from '../../services/chatbot.service';

@Component({
  selector: 'app-weather-chatbot',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './weather-chatbot.component.html',
  styleUrls: ['./weather-chatbot.component.scss']
})
export class WeatherChatbotComponent implements AfterViewChecked {
  @ViewChild('chatContainer') private chatContainer!: ElementRef<HTMLDivElement>;

  messages$: Observable<ChatMessage[]> = this.chatbot.getMessages();
  inputControl = new FormControl<string>('', { nonNullable: true, validators: [Validators.required] });
  isOpen = false;

  constructor(private chatbot: ChatbotService) {}

  ngAfterViewChecked(): void { this.scrollToBottom(); }

  private scrollToBottom(): void {
    try {
      const el = this.chatContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) setTimeout(() => document.querySelector<HTMLInputElement>('.chatbot-input input')?.focus(), 100);
  }

  sendMessage(): void {
    const val = this.inputControl.value?.trim();
    if (val) {
      this.chatbot.addUserMessage(val);
      this.inputControl.setValue('');
    }
  }

  handleKeypress(event: KeyboardEvent): void { if (event.key === 'Enter') this.sendMessage(); }

  clearChat(): void { this.chatbot.clearChat(); }

  getFormattedTime(d: Date): string { return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
}

import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AboutCard } from './components/about-card/about-card';
import { SocialLinks } from './components/social-links/social-links';
import { TearOffTicket } from './components/tear-off-ticket/tear-off-ticket';
import { TicketStore } from './components/tear-off-ticket/ticket-store';
import { Toolbar } from './components/toolbar/toolbar';

@Component({
  imports: [RouterOutlet, Toolbar, AboutCard, SocialLinks, TearOffTicket],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Linserin Yang');
  protected readonly ticketStore = inject(TicketStore);
}

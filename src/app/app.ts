import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AboutCard } from './components/about-card/about-card';
import { SocialLinks } from './components/social-links/social-links';
import { Toolbar } from './components/toolbar/toolbar';

@Component({
  imports: [RouterOutlet, Toolbar, AboutCard, SocialLinks],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Linserin Yang');
}

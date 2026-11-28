import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-about-card',
  templateUrl: './about-card.html',
  styleUrl: './about-card.css',
  imports: [MatCardModule, MatChipsModule, MatProgressBarModule],
})
export class AboutCard {
  longText = `Open Source enthusiast, Coding with ♥️ | Building and Exploring.`;
}

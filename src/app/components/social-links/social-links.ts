import { isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-social-links',
  templateUrl: './social-links.html',
  styleUrl: './social-links.css',
  imports: [MatCardModule],
})
export class SocialLinks implements OnDestroy {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  protected readonly now = signal(new Date());
  protected readonly shanghaiTime = computed(() => this.formatter.format(this.now()));

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    if (this.isBrowser) {
      this.timer = setInterval(() => this.now.set(new Date()), 1000);
    }
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }
}

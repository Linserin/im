import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TicketDialog } from '../tear-off-ticket/ticket-dialog';
import { TicketData, TicketStore } from '../tear-off-ticket/ticket-store';

type ThemeId = 'rose-red' | 'azure-blue' | 'cyan-orange' | 'mtf';

interface ThemeOption {
  id: ThemeId;
  label: string;
}

const THEME_STORAGE_KEY = 'linserin-theme';
const LIGHT_STORAGE_KEY = 'linserin-light';
const VIBRANCY_STORAGE_KEY = 'linserin-vibrancy';
const DEFAULT_VIBRANCY = 20;
const MAX_BACKGROUND_TINT = 40;

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.css',
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSliderModule,
    MatSlideToggleModule,
  ],
})
export class Toolbar {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly dialog = inject(MatDialog);
  protected readonly ticketStore = inject(TicketStore);

  protected readonly themes: readonly ThemeOption[] = [
    { id: 'rose-red', label: 'Rose & Red' },
    { id: 'azure-blue', label: 'Azure & Blue' },
    { id: 'cyan-orange', label: 'Cyan & Orange' },
    { id: 'mtf', label: 'Trans Pride' },
  ];

  protected readonly theme = signal<ThemeId>('rose-red');
  protected readonly isLight = signal(true);
  protected readonly vibrancy = signal(DEFAULT_VIBRANCY);

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    this.applyTheme(this.isThemeId(storedTheme) ? storedTheme : this.theme());

    const storedLight = localStorage.getItem(LIGHT_STORAGE_KEY);
    this.applyLight(storedLight === null ? true : storedLight === 'true');

    const storedVibrancy = Number(localStorage.getItem(VIBRANCY_STORAGE_KEY));
    this.applyVibrancy(Number.isFinite(storedVibrancy) ? storedVibrancy : DEFAULT_VIBRANCY);
  }

  protected selectTheme(id: ThemeId): void {
    this.applyTheme(id);

    if (this.isBrowser) {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    }
  }

  protected setLight(light: boolean): void {
    this.applyLight(light);

    if (this.isBrowser) {
      localStorage.setItem(LIGHT_STORAGE_KEY, String(light));
    }
  }

  protected setVibrancy(value: number): void {
    this.applyVibrancy(value);

    if (this.isBrowser) {
      localStorage.setItem(VIBRANCY_STORAGE_KEY, String(this.vibrancy()));
    }
  }

  protected openTicketDialog(): void {
    const dialogRef = this.dialog.open<TicketDialog, TicketData, TicketData>(TicketDialog, {
      data: this.ticketStore.data(),
      width: '440px',
      maxWidth: '92vw',
      maxHeight: '90dvh',
      autoFocus: 'first-tabbable',
      restoreFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.ticketStore.update(result);
      }
    });
  }

  protected toggleTicketTear(): void {
    this.ticketStore.toggleTorn();
  }

  protected resetTicket(): void {
    this.ticketStore.reset();
  }

  private applyTheme(id: ThemeId): void {
    this.theme.set(id);

    const classList = this.document.documentElement.classList;
    for (const option of this.themes) {
      classList.toggle(`theme-${option.id}`, option.id === id);
    }
  }

  private applyLight(light: boolean): void {
    this.isLight.set(light);
    this.document.documentElement.classList.toggle('theme-dark', !light);
  }

  private applyVibrancy(value: number): void {
    const clamped = Math.min(100, Math.max(0, value));
    this.vibrancy.set(clamped);
    this.document.documentElement.style.setProperty(
      '--app-bg-tint',
      `${(clamped / 100) * MAX_BACKGROUND_TINT}%`,
    );
  }

  private isThemeId(value: string | null): value is ThemeId {
    return this.themes.some((option) => option.id === value);
  }
}

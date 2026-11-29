import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import {
  PLATFORM_ID,
  Service,
  TransferState,
  afterNextRender,
  computed,
  inject,
  makeStateKey,
  signal,
} from '@angular/core';

export type TicketDateMode = 'today' | 'custom';

export interface TicketData {
  title: string;
  address: string;
  dateMode: TicketDateMode;
  customDate: string;
  stubLabel: string;
  stubNumber: string;
  qrContent: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const TODAY_STATE_KEY = makeStateKey<string>('linserin-ticket-today');

export function formatTicketDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);

  const isValid =
    date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;

  return isValid ? date : null;
}

export function toDateInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

export function createDefaultTicket(): TicketData {
  return {
    title: 'Linserin Yang',
    address: 'Shanghai, China',
    dateMode: 'today',
    customDate: toDateInputValue(new Date()),
    stubLabel: 'ADMIT ONE',
    stubNumber: '12345',
    qrContent: 'https://linserin.work',
  };
}

@Service()
export class TicketStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transferState = inject(TransferState);

  private readonly today = signal(this.readToday());
  private readonly dataState = signal<TicketData>(createDefaultTicket());

  readonly data = this.dataState.asReadonly();
  readonly torn = signal(false);
  readonly visible = signal(false);

  readonly formattedDate = computed(() => {
    const ticket = this.data();

    if (ticket.dateMode === 'custom') {
      const customDate = parseDateInput(ticket.customDate);

      if (customDate) {
        return formatTicketDate(customDate);
      }
    }

    return formatTicketDate(this.today());
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.today.set(new Date()));
    }
  }

  update(data: TicketData): void {
    this.dataState.set(data);
    this.torn.set(false);
  }

  reset(): void {
    this.dataState.set(createDefaultTicket());
    this.torn.set(false);
  }

  tearOff(): void {
    this.torn.set(true);
  }

  reattach(): void {
    this.torn.set(false);
  }

  toggleTorn(): void {
    this.torn.update((torn) => !torn);
  }

  setVisible(visible: boolean): void {
    this.visible.set(visible);
  }

  private readToday(): Date {
    const stored = this.transferState.get(TODAY_STATE_KEY, '');

    if (stored) {
      const date = new Date(stored);

      if (!Number.isNaN(date.getTime())) {
        return date;
      }
    }

    const now = new Date();

    if (isPlatformServer(this.platformId)) {
      this.transferState.set(TODAY_STATE_KEY, now.toISOString());
    }

    return now;
  }
}

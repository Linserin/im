import { Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import qrcode from 'qrcode-generator';
import { TicketStore } from './ticket-store';

interface QrCodeGraphic {
  path: string;
  size: number;
  viewBox: string;
}

interface DragOffset {
  x: number;
  y: number;
}

const DRAG_THRESHOLD = 56;

@Component({
  selector: 'app-tear-off-ticket',
  templateUrl: './tear-off-ticket.html',
  styleUrl: './tear-off-ticket.css',
  imports: [MatIconModule],
})
export class TearOffTicket {
  protected readonly store = inject(TicketStore);
  protected readonly data = this.store.data;
  protected readonly torn = this.store.torn;

  protected readonly dragging = signal(false);
  protected readonly dragOffset = signal<DragOffset | null>(null);

  private pointerStart: DragOffset | null = null;
  private pointerMoved = false;

  protected readonly stubTransform = computed(() => {
    if (this.dragging()) {
      const offset = this.dragOffset();

      if (!offset) {
        return null;
      }

      const rotation = Math.max(-12, Math.min(12, offset.x * 0.04));

      return `translate(${offset.x}px, ${offset.y * 0.35}px) rotate(${rotation}deg)`;
    }

    return this.torn() ? 'translate(16px, 12px) rotate(5deg)' : null;
  });

  protected readonly qr = computed(() => this.createQrCode(this.data().qrContent));

  protected startDrag(event: PointerEvent): void {
    if (this.torn() || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    this.pointerStart = { x: event.clientX, y: event.clientY };
    this.pointerMoved = false;
    this.dragOffset.set({ x: 0, y: 0 });
    this.dragging.set(true);
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected moveDrag(event: PointerEvent): void {
    if (!this.dragging() || !this.pointerStart) {
      return;
    }

    const offset = {
      x: event.clientX - this.pointerStart.x,
      y: event.clientY - this.pointerStart.y,
    };

    if (Math.hypot(offset.x, offset.y) > 4) {
      this.pointerMoved = true;
    }

    this.dragOffset.set(offset);
  }

  protected endDrag(event: PointerEvent): void {
    if (!this.dragging()) {
      return;
    }

    const offset = this.dragOffset();

    this.dragging.set(false);
    this.dragOffset.set(null);
    this.pointerStart = null;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);

    if (offset && Math.hypot(offset.x, offset.y) > DRAG_THRESHOLD) {
      this.store.tearOff();
    }
  }

  protected cancelDrag(event: PointerEvent): void {
    if (!this.dragging()) {
      return;
    }

    this.dragging.set(false);
    this.dragOffset.set(null);
    this.pointerStart = null;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
  }

  protected toggleTear(): void {
    if (this.pointerMoved) {
      this.pointerMoved = false;
      return;
    }

    this.store.toggleTorn();
  }

  private createQrCode(content: string): QrCodeGraphic {
    const value = content.trim();

    if (!value) {
      return { path: '', size: 0, viewBox: '0 0 0 0' };
    }

    const qr = qrcode(0, 'M');
    qr.addData(this.toByteString(value), 'Byte');
    qr.make();

    const size = qr.getModuleCount();
    let path = '';

    for (let row = 0; row < size; row += 1) {
      let column = 0;

      while (column < size) {
        if (!qr.isDark(row, column)) {
          column += 1;
          continue;
        }

        const start = column;

        while (column < size && qr.isDark(row, column)) {
          column += 1;
        }

        path += `M${start} ${row}h${column - start}v1h-${column - start}z`;
      }
    }

    return { path, size, viewBox: `0 0 ${size} ${size}` };
  }

  private toByteString(value: string): string {
    const bytes = new TextEncoder().encode(value);
    let result = '';

    for (const byte of bytes) {
      result += String.fromCharCode(byte);
    }

    return result;
  }
}

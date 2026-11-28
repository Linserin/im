import { Component, computed, inject, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import {
  TicketData,
  formatTicketDate,
  parseDateInput,
  toDateInputValue,
} from './ticket-store';

@Component({
  selector: 'app-ticket-dialog',
  templateUrl: './ticket-dialog.html',
  styleUrl: './ticket-dialog.css',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatIconModule,
    FormField,
  ],
})
export class TicketDialog {
  private readonly dialogRef = inject(MatDialogRef<TicketDialog, TicketData>);
  private readonly initial = inject<TicketData>(MAT_DIALOG_DATA);

  protected readonly model = signal<TicketData>({
    ...this.initial,
    customDate: this.initial.customDate || toDateInputValue(new Date()),
  });

  protected readonly ticketForm = form(this.model);

  protected readonly canApply = computed(() => {
    const value = this.model();

    return (
      value.title.trim().length > 0 &&
      value.address.trim().length > 0 &&
      (value.dateMode === 'today' || parseDateInput(value.customDate) !== null)
    );
  });

  protected readonly previewDate = computed(() => {
    const value = this.model();
    const date = value.dateMode === 'custom' ? parseDateInput(value.customDate) : new Date();

    return date ? formatTicketDate(date) : 'Pick a date';
  });

  protected apply(): void {
    if (!this.canApply()) {
      return;
    }

    const value = this.model();

    this.dialogRef.close({
      ...value,
      title: value.title.trim(),
      address: value.address.trim(),
      stubLabel: value.stubLabel.trim() || 'ADMIT ONE',
      stubNumber: value.stubNumber.replace(/\D/g, '').slice(0, 12) || '12345',
      qrContent: value.qrContent.trim(),
    });
  }
}

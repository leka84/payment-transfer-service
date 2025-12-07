import { Component, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { PaymentService } from '../../services/payment.service';
import { TransferFormDialogComponent } from './transfer-form-dialog/transfer-form-dialog.component';
import { TransferRequest } from '../../models';

@Component({
  selector: 'app-transfer-form',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './transfer-form.component.html',
  styleUrl: './transfer-form.component.scss'
})
export class TransferFormComponent {
  private dialog = inject(MatDialog);
  private paymentService = inject(PaymentService);
  private snackBar = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);

  // State
  protected isProcessing = signal(false);

  protected openTransferDialog(): void {
    const dialogRef = this.dialog.open(TransferFormDialogComponent, {
      width: '600px',
      disableClose: false,
      autoFocus: true
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((request: TransferRequest | undefined) => {
        if (request) {
          this.processTransfer(request);
        }
      });
  }

  private processTransfer(request: TransferRequest): void {
    this.isProcessing.set(true);

    this.paymentService.processTransfer(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.isProcessing.set(false);

          if (response.success) {
            this.snackBar.open(
              `Transfer successful! Transaction ID: ${response.transaction?.id}`,
              'Close',
              {
                duration: 5000,
                panelClass: ['success-snackbar'],
                horizontalPosition: 'end',
                verticalPosition: 'top'
              }
            );
          } else {
            this.snackBar.open(
              `Transfer failed: ${response.error}`,
              'Close',
              {
                duration: 5000,
                panelClass: ['error-snackbar'],
                horizontalPosition: 'end',
                verticalPosition: 'top'
              }
            );
          }
        },
        error: (error) => {
          this.isProcessing.set(false);
          this.snackBar.open(
            'An unexpected error occurred',
            'Close',
            {
              duration: 5000,
              panelClass: ['error-snackbar'],
              horizontalPosition: 'end',
              verticalPosition: 'top'
            }
          );
        }
      });
  }
}


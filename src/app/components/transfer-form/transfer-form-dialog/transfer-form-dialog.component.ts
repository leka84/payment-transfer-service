import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../../services/account.service';
import { TransferRequest } from '../../../models';

@Component({
  selector: 'app-transfer-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './transfer-form-dialog.component.html',
  styleUrl: './transfer-form-dialog.component.scss'
})
export class TransferFormDialogComponent {
  private fb = inject(FormBuilder);
  private accountService = inject(AccountService);
  private dialogRef = inject(MatDialogRef<TransferFormDialogComponent>);

  protected accounts = this.accountService.accounts;
  protected transferForm: FormGroup;

  constructor() {
    this.transferForm = this.fb.group({
      sourceAccountId: ['', Validators.required],
      destinationAccountId: ['', Validators.required],
      amount: ['', [
        Validators.required,
        Validators.min(1),
        Validators.pattern(/^\d+$/)
      ]],
      description: ['']
    });
  }

  protected getSourceAccount() {
    const accountId = this.transferForm.get('sourceAccountId')?.value;
    return accountId ? this.accountService.getAccountById(accountId) : null;
  }

  protected hasError(fieldName: string, errorType: string): boolean {
    const field = this.transferForm.get(fieldName);
    return !!(field?.hasError(errorType) && field?.touched);
  }

  protected getErrorMessage(fieldName: string): string {
    const field = this.transferForm.get(fieldName);
    
    if (field?.hasError('required')) {
      return 'This field is required';
    }
    
    if (fieldName === 'amount') {
      if (field?.hasError('min')) {
        return 'Amount must be at least 1';
      }
      if (field?.hasError('pattern')) {
        return 'Please enter whole numbers only (no decimals)';
      }
    }
    
    return '';
  }

  protected onSubmit(): void {
    if (this.transferForm.invalid) {
      this.transferForm.markAllAsTouched();
      return;
    }

    const request: TransferRequest = {
      sourceAccountId: this.transferForm.value.sourceAccountId,
      destinationAccountId: this.transferForm.value.destinationAccountId,
      amount: parseInt(this.transferForm.value.amount, 10),
      description: this.transferForm.value.description || undefined
    };

    this.dialogRef.close(request);
  }

  protected onCancel(): void {
    this.dialogRef.close();
  }
}


import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { PaymentService } from '../../services/payment.service';
import { AccountService } from '../../services/account.service';
import { Transaction } from '../../models';

interface TransactionDisplay extends Transaction {
  sourceAccountHolder: string;
  sourceAccountNumber: string;
  destinationAccountHolder: string;
  destinationAccountNumber: string;
}

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule
  ],
  templateUrl: './transaction-history.component.html',
  styleUrl: './transaction-history.component.scss'
})
export class TransactionHistoryComponent {
  private paymentService = inject(PaymentService);
  private accountService = inject(AccountService);

  protected enrichedTransactions = computed<TransactionDisplay[]>(() => {
    return this.paymentService.transactions().map(transaction => {
      const sourceAccount = this.accountService.getAccountById(transaction.sourceAccountId);
      const destinationAccount = this.accountService.getAccountById(transaction.destinationAccountId);

      return {
        ...transaction,
        sourceAccountHolder: sourceAccount?.accountHolder || 'Unknown',
        sourceAccountNumber: sourceAccount?.accountNumber || 'N/A',
        destinationAccountHolder: destinationAccount?.accountHolder || 'Unknown',
        destinationAccountNumber: destinationAccount?.accountNumber || 'N/A'
      };
    });
  });

  protected hasTransactions = computed(() => this.enrichedTransactions().length > 0);

  protected displayedColumns: string[] = [
    'timestamp',
    'transactionId',
    'source',
    'destination',
    'amount',
    'status'
  ];

  protected getStatusColor(status: Transaction['status']): 'primary' | 'accent' | 'warn' {
    switch (status) {
      case 'completed':
        return 'primary';
      case 'pending':
        return 'accent';
      case 'failed':
        return 'warn';
      default:
        return 'accent';
    }
  }
}


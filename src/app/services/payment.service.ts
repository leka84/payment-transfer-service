import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { TransferRequest, TransferResponse, Transaction } from '../models';
import { AccountService } from './account.service';

const PAYMENT_CONFIG = {
  SIMULATED_DELAY_MS: 1000,
  TRANSACTION_ID_PREFIX: 'TXN',
  TRANSACTION_ID_LENGTH: 9
} as const;

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private transactionsSignal = signal<Transaction[]>([]);

  readonly transactions = this.transactionsSignal.asReadonly();

  constructor(private accountService: AccountService) {}

  processTransfer(request: TransferRequest): Observable<TransferResponse> {
    const validationError = this.validateTransferRequest(request);
    if (validationError) {
      return this.createErrorResponse(validationError);
    }

    return this.executeTransfer(request);
  }

  private validateTransferRequest(request: TransferRequest): string | null {
    if (request.sourceAccountId === request.destinationAccountId) {
      return 'Source and destination accounts cannot be the same';
    }

    if (request.amount <= 0) {
      return 'Transfer amount must be greater than zero';
    }

    const sourceAccount = this.accountService.getAccountById(request.sourceAccountId);
    if (!sourceAccount) {
      return 'Source account not found';
    }

    const destinationAccount = this.accountService.getAccountById(request.destinationAccountId);
    if (!destinationAccount) {
      return 'Destination account not found';
    }

    if (!this.accountService.hasSufficientBalance(request.sourceAccountId, request.amount)) {
      return `Insufficient funds. Available balance: ${Math.round(sourceAccount.balance)} ${sourceAccount.currency}`;
    }

    if (sourceAccount.currency !== destinationAccount.currency) {
      return 'Currency mismatch between accounts';
    }

    return null;
  }

  private executeTransfer(request: TransferRequest): Observable<TransferResponse> {
    return of(null).pipe(
      map(() => ({
        sourceAccount: this.accountService.getAccountById(request.sourceAccountId)!,
        destinationAccount: this.accountService.getAccountById(request.destinationAccountId)!
      })),

      switchMap(({ sourceAccount, destinationAccount }) => {
        const debitSuccess = this.accountService.debitAccount(request.sourceAccountId, request.amount);

        if (!debitSuccess) {
          return throwError(() => new Error('Failed to debit source account'));
        }

        return of({ sourceAccount, destinationAccount });
      }),

      switchMap(({ sourceAccount, destinationAccount }) => {
        const creditSuccess = this.accountService.creditAccount(request.destinationAccountId, request.amount);

        if (!creditSuccess) {
          this.rollbackDebit(request.sourceAccountId, request.amount);
          return throwError(() => new Error('Failed to credit destination account'));
        }

        return of({ sourceAccount, destinationAccount });
      }),

      map(({ sourceAccount, destinationAccount }) =>
        this.createTransaction(request, sourceAccount, destinationAccount)
      ),

      tap(transaction => this.recordTransaction(transaction)),

      switchMap(transaction => this.createSuccessResponse(transaction)),

      catchError((error: Error) => {
        const errorMessage = error.message || 'An unexpected error occurred during transfer';
        return this.createErrorResponse(errorMessage);
      })
    );
  }

  private createTransaction(
    request: TransferRequest,
    sourceAccount: any,
    destinationAccount: any
  ): Transaction {
    return {
      id: this.generateTransactionId(),
      sourceAccountId: request.sourceAccountId,
      destinationAccountId: request.destinationAccountId,
      amount: request.amount,
      currency: sourceAccount.currency,
      status: 'completed',
      timestamp: new Date(),
      description: request.description ||
        `Transfer from ${sourceAccount.accountNumber} to ${destinationAccount.accountNumber}`
    };
  }

  private recordTransaction(transaction: Transaction): void {
    this.transactionsSignal.update(transactions => [transaction, ...transactions]);
  }

  private rollbackDebit(accountId: string, amount: number): void {
    this.accountService.creditAccount(accountId, amount);
  }

  private createErrorResponse(error: string): Observable<TransferResponse> {
    return of({ success: false, error }).pipe(delay(PAYMENT_CONFIG.SIMULATED_DELAY_MS));
  }

  private createSuccessResponse(transaction: Transaction): Observable<TransferResponse> {
    return of({ success: true, transaction }).pipe(delay(PAYMENT_CONFIG.SIMULATED_DELAY_MS));
  }

  getAllTransactions(): Transaction[] {
    return this.transactions();
  }

  getTransactionsByAccountId(accountId: string): Transaction[] {
    return this.transactions().filter(
      t => t.sourceAccountId === accountId || t.destinationAccountId === accountId
    );
  }

  private generateTransactionId(): string {
    const timestamp = Date.now();
    const randomPart = Math.random()
      .toString(36)
      .substring(2, 2 + PAYMENT_CONFIG.TRANSACTION_ID_LENGTH)
      .toUpperCase();
    return `${PAYMENT_CONFIG.TRANSACTION_ID_PREFIX}-${timestamp}-${randomPart}`;
  }
}


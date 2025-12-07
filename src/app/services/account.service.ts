import { Injectable, signal, computed } from '@angular/core';
import { Account } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  // Signal-based state management (Angular 20 modern approach)
  private accountsSignal = signal<Account[]>([
    {
      id: '1',
      accountNumber: 'ACC-001-2025',
      accountHolder: 'Marko Simic',
      balance: 5000,
      currency: 'EUR',
      accountType: 'checking',
      createdAt: new Date('2025-01-15')
    },
    {
      id: '2',
      accountNumber: 'ACC-002-2025',
      accountHolder: 'Nemanja Nemanjic',
      balance: 3500,
      currency: 'EUR',
      accountType: 'savings',
      createdAt: new Date('2025-02-20')
    },
    {
      id: '3',
      accountNumber: 'ACC-003-2025',
      accountHolder: 'Ana Ivanic',
      balance: 1200,
      currency: 'EUR',
      accountType: 'checking',
      createdAt: new Date('2025-03-10')
    },
    {
      id: '4',
      accountNumber: 'ACC-004-2025',
      accountHolder: 'Marijana Miljkovic',
      balance: 8750,
      currency: 'EUR',
      accountType: 'savings',
      createdAt: new Date('2025-04-05')
    },
    {
      id: '5',
      accountNumber: 'ACC-005-2025',
      accountHolder: 'Milica Nikolic',
      balance: 3250,
      currency: 'EUR',
      accountType: 'investment',
      createdAt: new Date('2025-05-05')
    },
    {
      id: '6',
      accountNumber: 'ACC-006-2025',
      accountHolder: 'Aleksandar Maric',
      balance: 7000,
      currency: 'EUR',
      accountType: 'credit',
      createdAt: new Date('2025-06-05')
    },

  ]);

  // Public readonly signal for components
  readonly accounts = this.accountsSignal.asReadonly();

  // Computed signal for total balance across all accounts
  readonly totalBalance = computed(() =>
    this.accounts().reduce((sum, account) => sum + account.balance, 0)
  );

  /**
   * Get account by ID
   */
  getAccountById(accountId: string): Account | undefined {
    return this.accounts().find(account => account.id === accountId);
  }

  /**
   * Get account by account number
   */
  getAccountByNumber(accountNumber: string): Account | undefined {
    return this.accounts().find(account => account.accountNumber === accountNumber);
  }

  /**
   * Check if account has sufficient balance
   */
  hasSufficientBalance(accountId: string, amount: number): boolean {
    const account = this.getAccountById(accountId);
    return account ? account.balance >= amount : false;
  }

  /**
   * Update account balance (used by PaymentService)
   */
  updateBalance(accountId: string, newBalance: number): void {
    this.accountsSignal.update(accounts =>
      accounts.map(account =>
        account.id === accountId
          ? { ...account, balance: newBalance }
          : account
      )
    );
  }

  /**
   * Debit amount from account
   */
  debitAccount(accountId: string, amount: number): boolean {
    const account = this.getAccountById(accountId);
    if (!account || account.balance < amount) {
      return false;
    }

    this.updateBalance(accountId, account.balance - amount);
    return true;
  }

  /**
   * Credit amount to account
   */
  creditAccount(accountId: string, amount: number): boolean {
    const account = this.getAccountById(accountId);
    if (!account) {
      return false;
    }

    this.updateBalance(accountId, account.balance + amount);
    return true;
  }
}


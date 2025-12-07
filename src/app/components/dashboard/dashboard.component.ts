import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { AccountService } from '../../services/account.service';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private accountService = inject(AccountService);

  protected accounts = this.accountService.accounts;
  protected totalBalance = this.accountService.totalBalance;

  protected getAccountIcon(accountType: string): string {
    switch(accountType) {
      case 'checking': return 'account_balance_wallet';
      case 'savings': return 'savings';
      case 'investment': return 'trending_up';
      case 'credit': return 'credit_card';
      default: return 'account_balance';
    }
  }

  protected getAccountColorClass(accountType: string): string {
    switch(accountType) {
      case 'checking': return 'checking-account';
      case 'savings': return 'savings-account';
      case 'investment': return 'investment-account';
      case 'credit': return 'credit-account';
      default: return 'checking-account';
    }
  }
}


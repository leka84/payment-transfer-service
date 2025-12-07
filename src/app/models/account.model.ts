export interface Account {
  id: string;
  accountNumber: string;
  accountHolder: string;
  balance: number;
  currency: string;
  accountType: 'checking' | 'savings' | 'investment' | 'credit';
  createdAt: Date;
}


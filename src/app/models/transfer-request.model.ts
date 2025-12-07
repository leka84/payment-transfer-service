export interface TransferRequest {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  description?: string;
}

export interface TransferResponse {
  success: boolean;
  transaction?: Transaction;
  error?: string;
}

import { Transaction } from './transaction.model';


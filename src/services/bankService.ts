// Bank Integration Service
// This service handles connecting to bank accounts and fetching transactions

export interface BankAccount {
  id: string;
  name: string;
  bank: string;
  accountType: 'checking' | 'savings' | 'credit';
  accountNumber: string; // masked for security
  balance: number;
  currency: string;
  isConnected: boolean;
  lastSyncDate?: Date;
}

export interface BankTransaction {
  id: string;
  accountId: string;
  amount: number;
  description: string;
  date: Date;
  type: 'debit' | 'credit';
  category?: string;
  merchant?: string;
  isExpense: boolean;
}

export interface BankConnectionConfig {
  bankName: string;
  apiKey?: string;
  accessToken?: string;
  refreshToken?: string;
}

// Supported banks (mock implementation)
export const supportedBanks = [
  { id: 'chase', name: 'Chase Bank', logo: '🏦' },
  { id: 'bofa', name: 'Bank of America', logo: '🏧' },
  { id: 'wells_fargo', name: 'Wells Fargo', logo: '💳' },
  { id: 'citi', name: 'Citibank', logo: '🏛️' },
  { id: 'capital_one', name: 'Capital One', logo: '💰' },
  { id: 'amex', name: 'American Express', logo: '💎' },
  { id: 'discover', name: 'Discover', logo: '🔍' },
  { id: 'usbank', name: 'US Bank', logo: '🇺🇸' },
];

class BankService {
  private connectedAccounts: BankAccount[] = [];
  private transactions: BankTransaction[] = [];

  constructor() {
    this.loadStoredAccounts();
  }

  // Load accounts from localStorage
  private loadStoredAccounts(): void {
    try {
      const stored = localStorage.getItem('bankAccounts');
      if (stored) {
        this.connectedAccounts = JSON.parse(stored).map((account: any) => ({
          ...account,
          lastSyncDate: account.lastSyncDate ? new Date(account.lastSyncDate) : undefined
        }));
      }

      const storedTransactions = localStorage.getItem('bankTransactions');
      if (storedTransactions) {
        this.transactions = JSON.parse(storedTransactions).map((transaction: any) => ({
          ...transaction,
          date: new Date(transaction.date)
        }));
      }
    } catch (error) {
      console.error('Error loading bank accounts:', error);
    }
  }

  // Save accounts to localStorage
  private saveAccounts(): void {
    try {
      localStorage.setItem('bankAccounts', JSON.stringify(this.connectedAccounts));
      localStorage.setItem('bankTransactions', JSON.stringify(this.transactions));
    } catch (error) {
      console.error('Error saving bank accounts:', error);
    }
  }

  // Connect to a bank account (mock implementation)
  async connectBankAccount(bankId: string, credentials: { username: string; password: string }): Promise<BankAccount> {
    try {
      // Simulate API call to bank
      await this.simulateAPICall(2000);

      // In a real implementation, you would validate credentials here
      console.log('Connecting with credentials for bank:', bankId, 'username:', credentials.username);

      const bank = supportedBanks.find(b => b.id === bankId);
      if (!bank) {
        throw new Error('Unsupported bank');
      }

      // Mock account data
      const account: BankAccount = {
        id: `${bankId}_${Date.now()}`,
        name: `${bank.name} Account`,
        bank: bank.name,
        accountType: 'checking',
        accountNumber: `****${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`,
        balance: Math.floor(Math.random() * 10000) + 1000,
        currency: 'USD',
        isConnected: true,
        lastSyncDate: new Date(),
      };

      this.connectedAccounts.push(account);
      this.saveAccounts();

      // Fetch initial transactions
      await this.syncTransactions(account.id);

      return account;
    } catch (error) {
      console.error('Bank connection failed:', error);
      throw new Error('Failed to connect to bank account. Please check your credentials.');
    }
  }

  // Disconnect bank account
  async disconnectBankAccount(accountId: string): Promise<void> {
    this.connectedAccounts = this.connectedAccounts.filter(account => account.id !== accountId);
    this.transactions = this.transactions.filter(transaction => transaction.accountId !== accountId);
    this.saveAccounts();
  }

  // Sync transactions from bank
  async syncTransactions(accountId: string): Promise<BankTransaction[]> {
    try {
      const account = this.connectedAccounts.find(acc => acc.id === accountId);
      if (!account) {
        throw new Error('Account not found');
      }

      // Simulate API call
      await this.simulateAPICall(1500);

      // Generate mock transactions
      const newTransactions = this.generateMockTransactions(accountId, 10);
      
      // Add new transactions (avoid duplicates)
      newTransactions.forEach(transaction => {
        if (!this.transactions.find(t => t.id === transaction.id)) {
          this.transactions.push(transaction);
        }
      });

      // Update last sync date
      account.lastSyncDate = new Date();
      this.saveAccounts();

      return newTransactions;
    } catch (error) {
      console.error('Transaction sync failed:', error);
      throw new Error('Failed to sync transactions');
    }
  }

  // Get all connected accounts
  getConnectedAccounts(): BankAccount[] {
    return this.connectedAccounts;
  }

  // Get transactions for an account
  getTransactionsForAccount(accountId: string): BankTransaction[] {
    return this.transactions.filter(t => t.accountId === accountId);
  }

  // Get all transactions
  getAllTransactions(): BankTransaction[] {
    return this.transactions;
  }

  // Convert bank transaction to expense
  convertTransactionToExpense(transactionId: string): {
    amount: number;
    description: string;
    category: string;
    date: Date;
  } | null {
    const transaction = this.transactions.find(t => t.id === transactionId);
    if (!transaction || !transaction.isExpense) {
      return null;
    }

    return {
      amount: Math.abs(transaction.amount),
      description: transaction.description,
      category: transaction.category || 'Other',
      date: transaction.date,
    };
  }

  // Generate mock transactions for testing
  private generateMockTransactions(accountId: string, count: number): BankTransaction[] {
    const mockTransactions = [
      { description: 'Walmart Supercenter', amount: -85.43, merchant: 'Walmart', category: 'Groceries' },
      { description: 'Shell Gas Station', amount: -45.20, merchant: 'Shell', category: 'Transportation' },
      { description: 'Starbucks Coffee', amount: -6.75, merchant: 'Starbucks', category: 'Food & Dining' },
      { description: 'Amazon Purchase', amount: -129.99, merchant: 'Amazon', category: 'Shopping' },
      { description: 'Netflix Subscription', amount: -15.99, merchant: 'Netflix', category: 'Entertainment' },
      { description: 'Electric Bill Payment', amount: -89.34, merchant: 'City Electric', category: 'Bills & Utilities' },
      { description: 'Pharmacy CVS', amount: -24.67, merchant: 'CVS', category: 'Healthcare' },
      { description: 'Uber Ride', amount: -18.50, merchant: 'Uber', category: 'Transportation' },
      { description: 'Grocery Store', amount: -67.89, merchant: 'Kroger', category: 'Groceries' },
      { description: 'McDonald\'s', amount: -12.45, merchant: 'McDonald\'s', category: 'Food & Dining' },
      { description: 'Movie Theater', amount: -28.00, merchant: 'AMC', category: 'Entertainment' },
      { description: 'Target Store', amount: -156.78, merchant: 'Target', category: 'Shopping' },
    ];

    return Array.from({ length: count }, (_, i) => {
      const mockData = mockTransactions[i % mockTransactions.length];
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));

      return {
        id: `${accountId}_${Date.now()}_${i}`,
        accountId,
        amount: mockData.amount,
        description: mockData.description,
        date,
        type: mockData.amount < 0 ? 'debit' : 'credit',
        category: mockData.category,
        merchant: mockData.merchant,
        isExpense: mockData.amount < 0,
      };
    });
  }

  // Simulate API call delay
  private simulateAPICall(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Sync all connected accounts
  async syncAllAccounts(): Promise<void> {
    const syncPromises = this.connectedAccounts.map(account => 
      this.syncTransactions(account.id)
    );
    
    try {
      await Promise.all(syncPromises);
    } catch (error) {
      console.error('Failed to sync some accounts:', error);
    }
  }

  // Get account balance
  getAccountBalance(accountId: string): number {
    const account = this.connectedAccounts.find(acc => acc.id === accountId);
    return account ? account.balance : 0;
  }

  // Update account balance
  updateAccountBalance(accountId: string, newBalance: number): void {
    const account = this.connectedAccounts.find(acc => acc.id === accountId);
    if (account) {
      account.balance = newBalance;
      this.saveAccounts();
    }
  }
}

// Export singleton instance
export const bankService = new BankService();

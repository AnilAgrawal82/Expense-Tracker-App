import React, { useState, useEffect } from 'react';
import { CreditCard, Building, Wallet, RefreshCw, Plus, X, Check, AlertCircle, Download } from 'lucide-react';
import { bankService, supportedBanks } from '../services/bankService';
import type { BankAccount, BankTransaction } from '../services/bankService';
import { useApp } from '../contexts/AppContext';

const BankConnection: React.FC = () => {
  const { addExpense } = useApp();
  const [connectedAccounts, setConnectedAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState('');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = () => {
    const accounts = bankService.getConnectedAccounts();
    const allTransactions = bankService.getAllTransactions();
    setConnectedAccounts(accounts);
    setTransactions(allTransactions);
  };

  const handleConnectBank = async () => {
    if (!selectedBank || !credentials.username || !credentials.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await bankService.connectBankAccount(selectedBank, credentials);
      setSuccess('Bank account connected successfully!');
      setShowConnectModal(false);
      setCredentials({ username: '', password: '' });
      setSelectedBank('');
      loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect bank account');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectBank = async (accountId: string) => {
    try {
      await bankService.disconnectBankAccount(accountId);
      setSuccess('Bank account disconnected');
      loadAccounts();
    } catch (err) {
      setError('Failed to disconnect bank account');
    }
  };

  const handleSyncAccount = async (accountId: string) => {
    setSyncing(true);
    try {
      await bankService.syncTransactions(accountId);
      setSuccess('Transactions synced successfully!');
      loadAccounts();
    } catch (err) {
      setError('Failed to sync transactions');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncAllAccounts = async () => {
    setSyncing(true);
    try {
      await bankService.syncAllAccounts();
      setSuccess('All accounts synced successfully!');
      loadAccounts();
    } catch (err) {
      setError('Failed to sync some accounts');
    } finally {
      setSyncing(false);
    }
  };

  const handleImportTransaction = (transactionId: string) => {
    const expenseData = bankService.convertTransactionToExpense(transactionId);
    if (expenseData) {
      addExpense(expenseData);
      setSuccess('Transaction imported as expense!');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bank Account Integration</h2>
        <p className="text-gray-600">Connect your bank accounts to automatically import transactions</p>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
          <button onClick={() => setError('')} className="ml-auto text-red-500">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
          <Check className="h-5 w-5 text-green-500 mr-2" />
          <span className="text-green-700">{success}</span>
          <button onClick={() => setSuccess('')} className="ml-auto text-green-500">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Connected Accounts */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Connected Accounts</h3>
          <div className="flex gap-2">
            {connectedAccounts.length > 0 && (
              <button
                onClick={handleSyncAllAccounts}
                disabled={syncing}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                Sync All
              </button>
            )}
            <button
              onClick={() => setShowConnectModal(true)}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Connect Bank
            </button>
          </div>
        </div>

        {connectedAccounts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bank accounts connected</h3>
            <p className="text-gray-500 mb-4">Connect your bank account to automatically import transactions</p>
            <button
              onClick={() => setShowConnectModal(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Connect Your First Bank
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {connectedAccounts.map((account) => (
              <div key={account.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <CreditCard className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{account.name}</h4>
                      <p className="text-sm text-gray-500">{account.accountNumber}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDisconnectBank(account.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-4">
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(account.balance)}</p>
                  <p className="text-sm text-gray-500 capitalize">{account.accountType} Account</p>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Last sync: {account.lastSyncDate?.toLocaleDateString() || 'Never'}
                  </span>
                  <button
                    onClick={() => handleSyncAccount(account.id)}
                    disabled={syncing}
                    className="flex items-center px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 mr-1 ${syncing ? 'animate-spin' : ''}`} />
                    Sync
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      {transactions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              {transactions
                .filter(t => t.isExpense)
                .sort((a, b) => b.date.getTime() - a.date.getTime())
                .slice(0, 20)
                .map((transaction) => (
                  <div key={transaction.id} className="border-b border-gray-100 p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                            <Wallet className="h-4 w-4 text-red-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{transaction.description}</h4>
                            <div className="flex items-center text-sm text-gray-500">
                              <span>{transaction.date.toLocaleDateString()}</span>
                              {transaction.category && (
                                <>
                                  <span className="mx-2">•</span>
                                  <span>{transaction.category}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="text-lg font-semibold text-red-600 mr-4">
                          {formatCurrency(Math.abs(transaction.amount))}
                        </span>
                        <button
                          onClick={() => handleImportTransaction(transaction.id)}
                          className="flex items-center px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Import
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Connect Bank Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Connect Bank Account</h3>
              <button
                onClick={() => setShowConnectModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose your bank</option>
                  {supportedBanks.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.logo} {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Your bank username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Your bank password"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700">
                  🔒 Your credentials are encrypted and secure. We use bank-level security to protect your information.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConnectModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConnectBank}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Connect Account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BankConnection;

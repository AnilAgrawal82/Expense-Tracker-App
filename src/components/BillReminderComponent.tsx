import React, { useState, useEffect } from 'react';
import { Bell, Plus, Calendar, DollarSign, Check, X, AlertTriangle, Clock, Repeat } from 'lucide-react';
import { reminderService } from '../services/reminderService';
import type { BillReminder, ReminderNotification } from '../services/reminderService';

const BillReminderComponent: React.FC = () => {
  const [reminders, setReminders] = useState<BillReminder[]>([]);
  const [notifications, setNotifications] = useState<ReminderNotification[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'overdue' | 'paid'>('all');
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    amount: '',
    dueDate: '',
    category: 'Bills & Utilities',
    recurring: 'monthly' as 'none' | 'monthly' | 'weekly' | 'yearly',
  });

  useEffect(() => {
    loadReminders();
    const interval = setInterval(loadReminders, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const loadReminders = () => {
    setReminders(reminderService.getAllReminders());
    setNotifications(reminderService.getUnreadNotifications());
  };

  const handleCreateReminder = () => {
    if (!newReminder.title || !newReminder.dueDate) return;

    reminderService.createReminder({
      title: newReminder.title,
      description: newReminder.description,
      amount: newReminder.amount ? parseFloat(newReminder.amount) : undefined,
      dueDate: new Date(newReminder.dueDate),
      category: newReminder.category,
      recurring: newReminder.recurring,
    });

    setNewReminder({
      title: '',
      description: '',
      amount: '',
      dueDate: '',
      category: 'Bills & Utilities',
      recurring: 'monthly',
    });
    setShowCreateModal(false);
    loadReminders();
  };

  const handleMarkAsPaid = (id: string) => {
    reminderService.markAsPaid(id);
    loadReminders();
  };

  const handleDeleteReminder = (id: string) => {
    reminderService.deleteReminder(id);
    loadReminders();
  };

  const getFilteredReminders = () => {
    switch (selectedFilter) {
      case 'upcoming':
        return reminderService.getUpcomingReminders();
      case 'overdue':
        return reminderService.getOverdueReminders();
      case 'paid':
        return reminders.filter(r => r.isPaid);
      default:
        return reminders.filter(r => !r.isPaid);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntilDue = (dueDate: Date) => {
    const now = new Date();
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (reminder: BillReminder) => {
    if (reminder.isPaid) return 'text-green-600 bg-green-50';
    if (reminder.isOverdue) return 'text-red-600 bg-red-50';
    
    const daysUntil = getDaysUntilDue(reminder.dueDate);
    if (daysUntil <= 0) return 'text-red-600 bg-red-50';
    if (daysUntil <= 3) return 'text-orange-600 bg-orange-50';
    return 'text-blue-600 bg-blue-50';
  };

  const getStatusText = (reminder: BillReminder) => {
    if (reminder.isPaid) return 'Paid';
    if (reminder.isOverdue) return 'Overdue';
    
    const daysUntil = getDaysUntilDue(reminder.dueDate);
    if (daysUntil <= 0) return 'Due Today';
    if (daysUntil === 1) return 'Due Tomorrow';
    if (daysUntil <= 7) return `Due in ${daysUntil} days`;
    return `Due ${formatDate(reminder.dueDate)}`;
  };

  const stats = reminderService.getStats();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bill Reminders</h2>
        <p className="text-gray-600">Never miss a payment with automated bill reminders</p>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="mb-6 space-y-2">
          {notifications.slice(0, 3).map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg border-l-4 ${
                notification.type === 'overdue'
                  ? 'bg-red-50 border-red-400 text-red-800'
                  : notification.type === 'due'
                  ? 'bg-orange-50 border-orange-400 text-orange-800'
                  : 'bg-blue-50 border-blue-400 text-blue-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {notification.type === 'overdue' && <AlertTriangle className="h-5 w-5 mr-2" />}
                  {notification.type === 'due' && <Clock className="h-5 w-5 mr-2" />}
                  {notification.type === 'upcoming' && <Bell className="h-5 w-5 mr-2" />}
                  <span className="font-medium">{notification.message}</span>
                </div>
                <button
                  onClick={() => {
                    reminderService.markNotificationAsRead(notification.id);
                    loadReminders();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Bills</p>
              <p className="text-lg font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
              <Clock className="h-4 w-4 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Upcoming</p>
              <p className="text-lg font-semibold text-gray-900">{stats.upcoming}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Overdue</p>
              <p className="text-lg font-semibold text-gray-900">{stats.overdue}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Amount Due</p>
              <p className="text-lg font-semibold text-gray-900">{formatCurrency(stats.totalAmount)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2">
          {(['all', 'upcoming', 'overdue', 'paid'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                selectedFilter === filter
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Reminder
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-4">
        {getFilteredReminders().map((reminder) => (
          <div
            key={reminder.id}
            className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 mr-3">{reminder.title}</h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reminder)}`}
                  >
                    {getStatusText(reminder)}
                  </span>
                  {reminder.recurring !== 'none' && (
                    <span className="ml-2 flex items-center text-xs text-gray-500">
                      <Repeat className="h-3 w-3 mr-1" />
                      {reminder.recurring}
                    </span>
                  )}
                </div>
                
                {reminder.description && (
                  <p className="text-gray-600 mb-2">{reminder.description}</p>
                )}
                
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span className="mr-4">Due: {formatDate(reminder.dueDate)}</span>
                  {reminder.amount && (
                    <>
                      <DollarSign className="h-4 w-4 mr-1" />
                      <span className="mr-4">{formatCurrency(reminder.amount)}</span>
                    </>
                  )}
                  <span className="px-2 py-1 bg-gray-100 rounded text-xs">{reminder.category}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {!reminder.isPaid && (
                  <button
                    onClick={() => handleMarkAsPaid(reminder.id)}
                    className="flex items-center px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Mark Paid
                  </button>
                )}
                
                <button
                  onClick={() => handleDeleteReminder(reminder.id)}
                  className="flex items-center px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  <X className="h-4 w-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {getFilteredReminders().length === 0 && (
        <div className="text-center py-12">
          <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reminders found</h3>
          <p className="text-gray-500 mb-4">
            {selectedFilter === 'all' 
              ? 'Create your first bill reminder to get started'
              : `No ${selectedFilter} reminders at this time`}
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add Your First Reminder
          </button>
        </div>
      )}

      {/* Create Reminder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create Bill Reminder</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bill Name *
                </label>
                <input
                  type="text"
                  value={newReminder.title}
                  onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Electric Bill, Rent, Internet"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={newReminder.description}
                  onChange={(e) => setNewReminder({ ...newReminder, description: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional details"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={newReminder.amount}
                    onChange={(e) => setNewReminder({ ...newReminder, amount: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={newReminder.dueDate}
                    onChange={(e) => setNewReminder({ ...newReminder, dueDate: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={newReminder.category}
                    onChange={(e) => setNewReminder({ ...newReminder, category: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Bills & Utilities">Bills & Utilities</option>
                    <option value="House EMI/Rent">House EMI/Rent</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recurring
                  </label>
                  <select
                    value={newReminder.recurring}
                    onChange={(e) => setNewReminder({ ...newReminder, recurring: e.target.value as any })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="none">One-time</option>
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateReminder}
                  disabled={!newReminder.title || !newReminder.dueDate}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Reminder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillReminderComponent;

// Reminder Service for Bill Payments
// This service handles creating, managing, and displaying bill payment reminders

export interface BillReminder {
  id: string;
  title: string;
  description: string;
  amount?: number;
  dueDate: Date;
  category: string;
  recurring: 'none' | 'monthly' | 'weekly' | 'yearly';
  isPaid: boolean;
  isOverdue: boolean;
  createdAt: Date;
  lastNotified?: Date;
}

export interface ReminderNotification {
  id: string;
  reminderId: string;
  message: string;
  type: 'upcoming' | 'due' | 'overdue';
  createdAt: Date;
  isRead: boolean;
}

class ReminderService {
  private reminders: BillReminder[] = [];
  private notifications: ReminderNotification[] = [];

  constructor() {
    this.loadStoredReminders();
    this.scheduleNotificationCheck();
  }

  // Load reminders from localStorage
  private loadStoredReminders(): void {
    try {
      const stored = localStorage.getItem('billReminders');
      if (stored) {
        this.reminders = JSON.parse(stored).map((reminder: any) => ({
          ...reminder,
          dueDate: new Date(reminder.dueDate),
          createdAt: new Date(reminder.createdAt),
          lastNotified: reminder.lastNotified ? new Date(reminder.lastNotified) : undefined
        }));
      }

      const storedNotifications = localStorage.getItem('reminderNotifications');
      if (storedNotifications) {
        this.notifications = JSON.parse(storedNotifications).map((notification: any) => ({
          ...notification,
          createdAt: new Date(notification.createdAt)
        }));
      }

      this.updateOverdueStatus();
    } catch (error) {
      console.error('Error loading reminders:', error);
    }
  }

  // Save reminders to localStorage
  private saveReminders(): void {
    try {
      localStorage.setItem('billReminders', JSON.stringify(this.reminders));
      localStorage.setItem('reminderNotifications', JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Error saving reminders:', error);
    }
  }

  // Create a new bill reminder
  createReminder(reminderData: Omit<BillReminder, 'id' | 'isPaid' | 'isOverdue' | 'createdAt'>): BillReminder {
    const reminder: BillReminder = {
      ...reminderData,
      id: Date.now().toString(),
      isPaid: false,
      isOverdue: new Date() > reminderData.dueDate,
      createdAt: new Date(),
    };

    this.reminders.push(reminder);
    this.saveReminders();
    this.checkForNotifications();

    return reminder;
  }

  // Update an existing reminder
  updateReminder(id: string, updates: Partial<BillReminder>): BillReminder | null {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index === -1) return null;

    this.reminders[index] = { ...this.reminders[index], ...updates };
    this.updateOverdueStatus();
    this.saveReminders();
    
    return this.reminders[index];
  }

  // Mark a reminder as paid
  markAsPaid(id: string): void {
    const reminder = this.reminders.find(r => r.id === id);
    if (reminder) {
      reminder.isPaid = true;
      reminder.isOverdue = false;
      
      // Create next recurring reminder if applicable
      if (reminder.recurring !== 'none') {
        this.createRecurringReminder(reminder);
      }
      
      this.saveReminders();
    }
  }

  // Delete a reminder
  deleteReminder(id: string): void {
    this.reminders = this.reminders.filter(r => r.id !== id);
    this.notifications = this.notifications.filter(n => n.reminderId !== id);
    this.saveReminders();
  }

  // Get all reminders
  getAllReminders(): BillReminder[] {
    this.updateOverdueStatus();
    return this.reminders.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }

  // Get upcoming reminders (next 7 days)
  getUpcomingReminders(): BillReminder[] {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return this.reminders.filter(reminder => 
      !reminder.isPaid && 
      reminder.dueDate >= now && 
      reminder.dueDate <= nextWeek
    );
  }

  // Get overdue reminders
  getOverdueReminders(): BillReminder[] {
    return this.reminders.filter(reminder => 
      !reminder.isPaid && reminder.isOverdue
    );
  }

  // Get reminders due today
  getTodayReminders(): BillReminder[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    
    return this.reminders.filter(reminder => 
      !reminder.isPaid && 
      reminder.dueDate >= today && 
      reminder.dueDate < tomorrow
    );
  }

  // Get unread notifications
  getUnreadNotifications(): ReminderNotification[] {
    return this.notifications.filter(n => !n.isRead);
  }

  // Mark notification as read
  markNotificationAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.isRead = true;
      this.saveReminders();
    }
  }

  // Update overdue status for all reminders
  private updateOverdueStatus(): void {
    const now = new Date();
    this.reminders.forEach(reminder => {
      if (!reminder.isPaid) {
        reminder.isOverdue = now > reminder.dueDate;
      }
    });
  }

  // Create recurring reminder
  private createRecurringReminder(originalReminder: BillReminder): void {
    const nextDueDate = new Date(originalReminder.dueDate);
    
    switch (originalReminder.recurring) {
      case 'monthly':
        nextDueDate.setMonth(nextDueDate.getMonth() + 1);
        break;
      case 'weekly':
        nextDueDate.setDate(nextDueDate.getDate() + 7);
        break;
      case 'yearly':
        nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
        break;
    }

    this.createReminder({
      title: originalReminder.title,
      description: originalReminder.description,
      amount: originalReminder.amount,
      dueDate: nextDueDate,
      category: originalReminder.category,
      recurring: originalReminder.recurring,
    });
  }

  // Check for notifications (called periodically)
  private checkForNotifications(): void {
    const now = new Date();
    const upcoming = this.getUpcomingReminders();
    const overdue = this.getOverdueReminders();
    const today = this.getTodayReminders();

    // Create notifications for due today
    today.forEach(reminder => {
      if (!this.hasRecentNotification(reminder.id, 'due')) {
        this.createNotification(reminder, 'due', `Bill "${reminder.title}" is due today!`);
      }
    });

    // Create notifications for overdue
    overdue.forEach(reminder => {
      if (!this.hasRecentNotification(reminder.id, 'overdue')) {
        this.createNotification(reminder, 'overdue', `Bill "${reminder.title}" is overdue!`);
      }
    });

    // Create notifications for upcoming (3 days before)
    upcoming.forEach(reminder => {
      const daysUntilDue = Math.ceil((reminder.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysUntilDue <= 3 && !this.hasRecentNotification(reminder.id, 'upcoming')) {
        this.createNotification(reminder, 'upcoming', `Bill "${reminder.title}" is due in ${daysUntilDue} days`);
      }
    });

    this.saveReminders();
  }

  // Check if reminder has recent notification
  private hasRecentNotification(reminderId: string, type: string): boolean {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return this.notifications.some(n => 
      n.reminderId === reminderId && 
      n.type === type && 
      n.createdAt > oneDayAgo
    );
  }

  // Create a notification
  private createNotification(reminder: BillReminder, type: 'upcoming' | 'due' | 'overdue', message: string): void {
    const notification: ReminderNotification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      reminderId: reminder.id,
      message,
      type,
      createdAt: new Date(),
      isRead: false,
    };

    this.notifications.push(notification);
    reminder.lastNotified = new Date();
  }

  // Schedule periodic notification checks
  private scheduleNotificationCheck(): void {
    // Check every hour
    setInterval(() => {
      this.checkForNotifications();
    }, 60 * 60 * 1000);

    // Initial check
    this.checkForNotifications();
  }

  // Get reminder statistics
  getStats(): {
    total: number;
    upcoming: number;
    overdue: number;
    paid: number;
    totalAmount: number;
  } {
    const total = this.reminders.length;
    const upcoming = this.getUpcomingReminders().length;
    const overdue = this.getOverdueReminders().length;
    const paid = this.reminders.filter(r => r.isPaid).length;
    const totalAmount = this.reminders
      .filter(r => !r.isPaid && r.amount)
      .reduce((sum, r) => sum + (r.amount || 0), 0);

    return { total, upcoming, overdue, paid, totalAmount };
  }
}

// Export singleton instance
export const reminderService = new ReminderService();

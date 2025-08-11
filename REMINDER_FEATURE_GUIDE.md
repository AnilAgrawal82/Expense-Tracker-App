# Bill Reminder Feature Guide

## Overview
The Bill Reminder feature helps users never miss a payment by providing automated bill reminders with notifications and tracking capabilities.

## Features

### 1. **Bill Reminder Creation**
- Create reminders for recurring bills (monthly, weekly, yearly, or one-time)
- Set bill amount, due date, category, and description
- Support for different bill categories:
  - Bills & Utilities
  - House EMI/Rent
  - Healthcare
  - Transportation
  - Other

### 2. **Smart Notifications**
- Automatic notifications for upcoming bills (3-7 days in advance)
- Overdue bill alerts
- Due today notifications
- Color-coded status indicators

### 3. **Dashboard Integration**
- Quick access reminder button in dashboard quick actions
- Upcoming bills widget showing the next 3 bills due
- Bill statistics and total amount due

### 4. **Reminder Management**
- Mark bills as paid
- Delete reminders
- Filter by status (all, upcoming, overdue, paid)
- Recurring reminder automatic scheduling

### 5. **Status Tracking**
- **Upcoming**: Bills due in more than 3 days (blue)
- **Due Soon**: Bills due within 3 days (orange)
- **Due Today**: Bills due today (red)
- **Overdue**: Bills past due date (red)
- **Paid**: Completed payments (green)

## How to Use

### Creating a Bill Reminder
1. Navigate to the **Reminders** page from the bottom navigation or dashboard
2. Click **"Add Reminder"** button
3. Fill in the required information:
   - Bill Name (required)
   - Due Date (required)
   - Amount (optional)
   - Category
   - Recurring frequency
   - Description (optional)
4. Click **"Create Reminder"**

### Managing Reminders
- **Mark as Paid**: Click the green "Mark Paid" button when you've paid the bill
- **Delete**: Remove reminders you no longer need
- **Filter**: Use the filter buttons to view specific types of reminders

### Dashboard Quick Access
- Use the **Reminders** button in the dashboard quick actions for immediate access
- View upcoming bills in the **"Upcoming Bills"** widget
- See notification alerts for urgent reminders

## Notification Types

### 1. **Upcoming Reminder**
- Appears 3-7 days before due date
- Blue color indicator
- Helps with planning

### 2. **Due Soon**
- Appears 1-3 days before due date
- Orange color indicator
- Urgent attention needed

### 3. **Due Today**
- Appears on the due date
- Red color indicator
- Immediate action required

### 4. **Overdue**
- Appears after the due date
- Red color indicator with warning icon
- Critical attention needed

## Statistics Dashboard
The reminders page shows:
- **Total Bills**: Total number of active reminders
- **Upcoming**: Number of bills due in the next 7 days
- **Overdue**: Number of bills past their due date
- **Amount Due**: Total dollar amount of upcoming bills

## Integration with Expense Tracking
- When you mark a bill as paid, you can optionally add it as an expense
- Categories align with your expense tracking system
- Helps maintain comprehensive financial records

## Best Practices

### 1. **Set Up Recurring Bills**
- Use monthly recurrence for rent, utilities, subscriptions
- Set yearly recurrence for insurance, taxes
- Weekly for services like cleaning

### 2. **Use Appropriate Lead Times**
- Set reminders 3-5 days before due date for better planning
- Consider payment processing time for online payments

### 3. **Keep Amounts Updated**
- Update reminder amounts when bills change
- Helps with budget planning and cash flow management

### 4. **Regular Maintenance**
- Mark bills as paid promptly
- Delete old or cancelled services
- Update recurring amounts annually

## Troubleshooting

### Notifications Not Appearing
- Check if reminders are properly saved
- Verify due dates are set correctly
- Refresh the dashboard to see latest notifications

### Recurring Reminders
- Marking a recurring reminder as paid automatically creates the next occurrence
- The next due date is calculated based on the recurrence pattern
- Delete the reminder entirely if you want to stop the recurrence

### Categories
- Choose categories that match your expense tracking
- Use "House EMI/Rent" for housing-related payments
- Use "Bills & Utilities" for standard utility bills

## Future Enhancements
- Email/SMS notifications
- Integration with bank accounts for automatic payment detection
- Bill amount prediction based on history
- Calendar integration
- Payment method tracking

---

**Note**: The reminder feature stores data locally in your browser. For data persistence across devices, consider syncing with cloud storage or backup regularly.

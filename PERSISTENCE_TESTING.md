# Testing Persistence in Financial App

## How to Test Persistence

1. **Open the app** at http://localhost:5175
2. **Login** with any email/password combination
3. **Go to the Dashboard** - you should see a "Persistence Test" section at the bottom
4. **Add test data** using the test buttons
5. **Refresh the page** - the data should still be there
6. **Check browser console** for localStorage data

## What Should Happen

- When you click "Add Test Expense", a new expense should appear
- When you click "Add Test Budget", a new budget should appear  
- When you refresh the page, all data should persist
- The dashboard should show the correct totals and counts

## Debugging Steps

If data is not persisting:

1. Open browser Developer Tools (F12)
2. Go to Application tab → Local Storage → localhost:5175
3. Check if 'expenses', 'budgets', and 'savingsStreak' keys exist
4. Check the Console tab for any errors
5. Use the "Check Console" button to log current localStorage data

## Expected localStorage Structure

```json
// expenses
[{"id":"1234567890","amount":25.99,"description":"Test Expense","category":"Food & Dining","date":"2025-08-09T..."}]

// budgets
[{"id":"1234567890","category":"Food & Dining","limit":500,"spent":0,"period":"monthly"}]

// savingsStreak
"0"
```

## Available Categories

- **Food & Dining** 🍽️ - Restaurants, takeout, dining out
- **Transportation** 🚗 - Gas, Uber, taxi, parking, public transport
- **House EMI/Rent** 🏠 - Rent, mortgage, housing expenses
- **Groceries** 🛒 - Supermarket, grocery shopping, fresh produce
- **Shopping** 🛍️ - Clothes, electronics, general shopping
- **Entertainment** 🎬 - Movies, Netflix, games, concerts
- **Bills & Utilities** ⚡ - Electric, water, internet, phone bills
- **Healthcare** 🏥 - Doctor visits, pharmacy, medical expenses
- **Education** 📚 - School fees, books, courses, tuition
- **Travel** ✈️ - Flights, hotels, vacation expenses
- **Business** 💼 - Work-related expenses
- **Other** 📝 - Miscellaneous expenses

## Common Issues

1. **Browser Private/Incognito Mode**: localStorage may not persist in private browsing
2. **Browser Storage Quota**: If storage is full, data may not save
3. **JavaScript Errors**: Check console for any runtime errors
4. **Date Serialization**: Dates are stored as strings and converted back to Date objects

## Testing Regular App Flow

1. Use the normal "Add Expense" flow from the + button
2. Add expenses through the ExpenseFormPage
3. Create budgets through the Budget page
4. Check that everything persists after page refresh

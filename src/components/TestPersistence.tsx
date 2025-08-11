import React from 'react';
import { useApp } from '../contexts/AppContext';

const TestPersistence: React.FC = () => {
  const { expenses, budgets, addExpense, addBudget } = useApp();

  const testAddExpense = () => {
    addExpense({
      amount: 25.99,
      description: 'Test Expense',
      category: 'Food & Dining',
      date: new Date(),
    });
  };

  const testAddGroceryExpense = () => {
    addExpense({
      amount: 45.67,
      description: 'Grocery Shopping at Walmart',
      category: 'Groceries',
      date: new Date(),
    });
  };

  const testAddHouseRentExpense = () => {
    const today = new Date();
    console.log('Adding House Rent expense for date:', today.toLocaleDateString(), 'Month:', today.getMonth());
    addExpense({
      amount: 1200.00,
      description: 'Monthly House Rent',
      category: 'House EMI/Rent',
      date: today,
    });
  };

  const testAddBudget = () => {
    addBudget({
      category: 'Food & Dining',
      limit: 500,
      period: 'monthly',
    });
  };

  const testAddGroceryBudget = () => {
    addBudget({
      category: 'Groceries',
      limit: 300,
      period: 'monthly',
    });
  };

  return (
    <div style={{ padding: '20px', backgroundColor: 'white', margin: '20px' }}>
      <h2>Persistence Test & Debug</h2>
      
      {/* Current Date Info */}
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#e8f4fd', borderRadius: '5px' }}>
        <h3>Current Date Info</h3>
        <p><strong>Today:</strong> {new Date().toLocaleDateString()}</p>
        <p><strong>Current Month:</strong> {new Date().getMonth()} (0-based)</p>
        <p><strong>Current Year:</strong> {new Date().getFullYear()}</p>
      </div>
      
      {/* Debug Total Calculation */}
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
        <h3>Debug: Total Spending Calculation</h3>
        <p><strong>Total Expenses:</strong> {expenses.length}</p>
        <p><strong>Total Amount (All):</strong> ${expenses.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2)}</p>
        
        {/* Show all expenses with dates */}
        <div style={{ marginTop: '10px' }}>
          <strong>All Expenses (with dates):</strong>
          <ul style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {expenses.map(expense => (
              <li key={expense.id} style={{ fontSize: '12px', margin: '2px 0' }}>
                ${expense.amount} - {expense.description} ({expense.category}) - {expense.date.toLocaleDateString()} - Month: {expense.date.getMonth()}
              </li>
            ))}
          </ul>
        </div>
        
        <p><strong>Current Month Expenses:</strong> {(() => {
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          const monthlyExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
          });
          return monthlyExpenses.length;
        })()}</p>
        <p><strong>Current Month Total:</strong> ${(() => {
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          const monthlyExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
          });
          return monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2);
        })()}</p>
        <div style={{ marginTop: '10px' }}>
          <strong>Categories in current month:</strong>
          {(() => {
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();
            const monthlyExpenses = expenses.filter(expense => {
              const expenseDate = new Date(expense.date);
              return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
            });
            const categories = monthlyExpenses.reduce((acc, expense) => {
              acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
              return acc;
            }, {} as Record<string, number>);
            return (
              <ul>
                {Object.entries(categories).map(([category, amount]) => (
                  <li key={category}>{category}: ${amount.toFixed(2)}</li>
                ))}
              </ul>
            );
          })()}
        </div>
      </div>
      
      <div>
        <h3>Expenses ({expenses.length})</h3>
        {expenses.map(expense => (
          <div key={expense.id} style={{ border: '1px solid #ccc', padding: '10px', margin: '5px' }}>
            <p><strong>${expense.amount}</strong> - {expense.description}</p>
            <p>Category: {expense.category}</p>
            <p>Date: {expense.date.toLocaleDateString()}</p>
          </div>
        ))}
        <button onClick={testAddExpense} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer'
        }}>
          Add Test Expense
        </button>
        <button onClick={testAddGroceryExpense} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#10B981', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer',
          marginLeft: '10px'
        }}>
          Add Grocery Expense
        </button>
        <button onClick={testAddHouseRentExpense} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#8B5CF6', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer',
          marginLeft: '10px'
        }}>
          Add House Rent
        </button>
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <h3>Budgets ({budgets.length})</h3>
        {budgets.map(budget => (
          <div key={budget.id} style={{ border: '1px solid #ccc', padding: '10px', margin: '5px' }}>
            <p><strong>{budget.category}</strong>: ${budget.spent} / ${budget.limit}</p>
            <p>Period: {budget.period}</p>
          </div>
        ))}
        <button onClick={testAddBudget} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#28a745', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer',
          marginLeft: '10px'
        }}>
          Add Test Budget
        </button>
        <button onClick={testAddGroceryBudget} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#10B981', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer',
          marginLeft: '10px'
        }}>
          Add Grocery Budget
        </button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h3>LocalStorage Check</h3>
        <button onClick={() => {
          console.log('LocalStorage expenses:', localStorage.getItem('expenses'));
          console.log('LocalStorage budgets:', localStorage.getItem('budgets'));
        }} style={{ 
          padding: '10px 20px', 
          backgroundColor: '#6c757d', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer'
        }}>
          Check Console
        </button>
      </div>
    </div>
  );
};

export default TestPersistence;

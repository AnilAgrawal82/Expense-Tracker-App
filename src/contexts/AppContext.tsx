import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Expense, Budget, Achievement, Category, AppContextType } from '../types';
import { categorizeWithML } from '../services/mlService';
import { extractReceiptData } from '../services/ocrService';

interface AppState {
  expenses: Expense[];
  budgets: Budget[];
  achievements: Achievement[];
  categories: Category[];
  savingsStreak: number;
}

type AppAction =
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: { id: string; expense: Partial<Expense> } }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_BUDGET'; payload: Budget }
  | { type: 'UPDATE_BUDGET'; payload: { id: string; budget: Partial<Budget> } }
  | { type: 'DELETE_BUDGET'; payload: string }
  | { type: 'INCREMENT_STREAK' }
  | { type: 'RESET_STREAK' };

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload],
      };
    
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id
            ? { ...expense, ...action.payload.expense }
            : expense
        ),
      };
    
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
      };
    
    case 'SET_EXPENSES':
      return {
        ...state,
        expenses: action.payload,
      };
    
    case 'ADD_BUDGET':
      return {
        ...state,
        budgets: [...state.budgets, action.payload],
      };
    
    case 'UPDATE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.map(budget =>
          budget.id === action.payload.id
            ? { ...budget, ...action.payload.budget }
            : budget
        ),
      };
    
    case 'DELETE_BUDGET':
      return {
        ...state,
        budgets: state.budgets.filter(budget => budget.id !== action.payload),
      };
    
    case 'INCREMENT_STREAK':
      return {
        ...state,
        savingsStreak: state.savingsStreak + 1,
      };
    
    case 'RESET_STREAK':
      return {
        ...state,
        savingsStreak: 0,
      };
    
    default:
      return state;
  }
};

const defaultCategories: Category[] = [
  { id: '1', name: 'Food & Dining', color: '#FF6B6B', icon: '🍽️' },
  { id: '2', name: 'Transportation', color: '#4ECDC4', icon: '🚗' },
  { id: '3', name: 'House EMI/Rent', color: '#8B5CF6', icon: '🏠' },
  { id: '4', name: 'Groceries', color: '#10B981', icon: '🛒' },
  { id: '5', name: 'Shopping', color: '#45B7D1', icon: '🛍️' },
  { id: '6', name: 'Entertainment', color: '#FFA726', icon: '🎬' },
  { id: '7', name: 'Bills & Utilities', color: '#66BB6A', icon: '⚡' },
  { id: '8', name: 'Healthcare', color: '#EF5350', icon: '🏥' },
  { id: '9', name: 'Education', color: '#AB47BC', icon: '📚' },
  { id: '10', name: 'Travel', color: '#26A69A', icon: '✈️' },
  { id: '11', name: 'Business', color: '#FF8A65', icon: '💼' },
  { id: '12', name: 'Other', color: '#78909C', icon: '📝' },
];

// Load data from localStorage
const loadFromStorage = (): AppState => {
  try {
    const expenses = localStorage.getItem('expenses');
    const budgets = localStorage.getItem('budgets');
    const savingsStreak = localStorage.getItem('savingsStreak');
    
    // Parse expenses and convert date strings back to Date objects
    const parsedExpenses = expenses ? JSON.parse(expenses).map((expense: any) => ({
      ...expense,
      date: new Date(expense.date)
    })) : [];
    
    return {
      expenses: parsedExpenses,
      budgets: budgets ? JSON.parse(budgets) : [],
      achievements: [],
      categories: defaultCategories,
      savingsStreak: savingsStreak ? parseInt(savingsStreak, 10) : 0,
    };
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
    return {
      expenses: [],
      budgets: [],
      achievements: [],
      categories: defaultCategories,
      savingsStreak: 0,
    };
  }
};

const initialState: AppState = loadFromStorage();

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Save to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem('expenses', JSON.stringify(state.expenses));
      localStorage.setItem('budgets', JSON.stringify(state.budgets));
      localStorage.setItem('savingsStreak', state.savingsStreak.toString());
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  }, [state.expenses, state.budgets, state.savingsStreak]);

  const addExpense = (expenseData: Omit<Expense, 'id'>) => {
    const expense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
    };
    dispatch({ type: 'ADD_EXPENSE', payload: expense });
  };

  const updateExpense = (id: string, expenseData: Partial<Expense>) => {
    dispatch({ type: 'UPDATE_EXPENSE', payload: { id, expense: expenseData } });
  };

  const deleteExpense = (id: string) => {
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  };

  const addBudget = (budgetData: Omit<Budget, 'id' | 'spent'>) => {
    const budget: Budget = {
      ...budgetData,
      id: Date.now().toString(),
      spent: 0,
    };
    dispatch({ type: 'ADD_BUDGET', payload: budget });
  };

  const updateBudget = (id: string, budgetData: Partial<Budget>) => {
    dispatch({ type: 'UPDATE_BUDGET', payload: { id, budget: budgetData } });
  };

  const deleteBudget = (id: string) => {
    dispatch({ type: 'DELETE_BUDGET', payload: id });
  };

  const categorizeExpense = async (description: string): Promise<string> => {
    try {
      return await categorizeWithML(description);
    } catch (error) {
      console.error('ML categorization failed:', error);
      // Fallback to simple keyword matching
      const desc = description.toLowerCase();
      if (desc.includes('grocery') || desc.includes('supermarket') || desc.includes('walmart')) {
        return 'Groceries';
      }
      if (desc.includes('food') || desc.includes('restaurant') || desc.includes('dining')) {
        return 'Food & Dining';
      }
      if (desc.includes('gas') || desc.includes('uber') || desc.includes('taxi')) {
        return 'Transportation';
      }
      if (desc.includes('movie') || desc.includes('netflix') || desc.includes('spotify')) {
        return 'Entertainment';
      }
      return 'Other';
    }
  };

  const scanReceipt = async (file: File): Promise<Partial<Expense>> => {
    try {
      return await extractReceiptData(file);
    } catch (error) {
      console.error('Receipt scanning failed:', error);
      throw error;
    }
  };

  const value: AppContextType = {
    expenses: state.expenses,
    budgets: state.budgets,
    achievements: state.achievements,
    categories: state.categories,
    savingsStreak: state.savingsStreak,
    addExpense,
    updateExpense,
    deleteExpense,
    addBudget,
    updateBudget,
    deleteBudget,
    categorizeExpense,
    scanReceipt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

import React, { useState, useEffect } from 'react';
import { Plus, TrendingUp, DollarSign, PieChart, Bell, Settings, Eye, EyeOff, Target, Sparkles, Building } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useApp } from '../contexts/AppContext';
import { reminderService } from '../services/reminderService';
import TestPersistence from '../components/TestPersistence';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { expenses, budgets, savingsStreak } = useApp();
  const [showBalance, setShowBalance] = useState(true);
  const [greeting, setGreeting] = useState('');

  // Upcoming Reminders Widget Component
  const UpcomingRemindersWidget: React.FC = () => {
    const [upcomingReminders, setUpcomingReminders] = useState<any[]>([]);

    useEffect(() => {
      const upcoming = reminderService.getUpcomingReminders().slice(0, 3);
      setUpcomingReminders(upcoming);
    }, []);

    if (upcomingReminders.length === 0) return null;

    const formatDate = (date: Date) => {
      const today = new Date();
      const diffTime = date.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Tomorrow';
      if (diffDays <= 7) return `${diffDays} days`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 shadow-lg border-2 border-orange-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mr-3">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Bills</h3>
          </div>
          <button
            onClick={() => navigate('/reminders')}
            className="text-orange-600 text-sm font-medium bg-orange-100 px-3 py-1 rounded-full border border-orange-300 hover:bg-orange-200 transition-colors"
          >
            View All
          </button>
        </div>
        
        <div className="space-y-2">
          {upcomingReminders.map((reminder) => (
            <div key={reminder.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-orange-200">
              <div>
                <p className="font-medium text-gray-900">{reminder.title}</p>
                <p className="text-sm text-gray-600">{reminder.category}</p>
              </div>
              <div className="text-right">
                {reminder.amount && (
                  <p className="font-semibold text-gray-900">${reminder.amount.toFixed(2)}</p>
                )}
                <p className="text-sm text-orange-600 font-medium">
                  Due {formatDate(reminder.dueDate)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Set greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  // Calculate total expenses for this month
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });
  const totalSpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate daily average
  const daysInMonth = new Date().getDate();
  const dailyAverage = daysInMonth > 0 ? totalSpent / daysInMonth : 0;

  // Recent expenses (last 5)
  const recentExpenses = expenses
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Get user's first name
  const firstName = user?.name?.split(' ')[0] || 'there';

  // Calculate overall budget progress
  const calculateBudgetProgress = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    if (budgets.length === 0) {
      const allMonthlySpent = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      return { percentage: 0, spent: 0, total: 0, unbudgeted: allMonthlySpent, budgetedExpenses: 0 };
    }
    
    let totalSpent = 0;
    let totalBudget = 0;
    let budgetedExpenses = 0;
    
    budgets.forEach(budget => {
      if (budget.period === 'monthly') {
        const budgetSpent = expenses
          .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expense.category === budget.category &&
                   expenseDate.getMonth() === currentMonth &&
                   expenseDate.getFullYear() === currentYear;
          })
          .reduce((sum, expense) => sum + expense.amount, 0);
        
        budgetedExpenses += budgetSpent;
        totalSpent += budgetSpent;
        totalBudget += budget.limit;
      }
    });
    
    // Calculate unbudgeted expenses
    const unbudgetedExpenses = monthlyExpenses.filter(expense => {
      return !budgets.some(budget => budget.category === expense.category);
    }).reduce((sum, expense) => sum + expense.amount, 0);
    
    const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    return { 
      percentage: Math.min(percentage, 100), 
      spent: totalSpent, 
      total: totalBudget,
      unbudgeted: unbudgetedExpenses,
      budgetedExpenses
    };
  };

  const budgetProgress = calculateBudgetProgress();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-green-400/20 to-blue-600/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header */}
      <div className="relative">
        <div 
          className="text-white p-8 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%)',
            backgroundSize: '400% 400%',
            animation: 'gradient-xy 15s ease infinite'
          }}
        >
          {/* Floating Elements */}
          <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-8 left-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold mb-2 flex items-center">
                  {greeting}, {firstName}! 
                  <Sparkles className="w-8 h-8 ml-3 text-yellow-300 animate-pulse" />
                </h1>
                <p className="text-white/80 text-lg">Let's make your money work smarter</p>
              </div>
              <div className="flex items-center space-x-3">
                <button 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 backdrop-blur-md border border-white/20 hover:border-white/40 hover:bg-white/20"
                  style={{backgroundColor: 'rgba(255, 255, 255, 0.1)'}}
                >
                  <Bell className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => navigate('/settings')}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110 backdrop-blur-md border border-white/20 hover:border-white/40 hover:bg-white/20"
                  style={{backgroundColor: 'rgba(255, 255, 255, 0.1)'}}
                >
                  <Settings className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Monthly Spending */}
              <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/25">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-white/70 text-sm font-medium">This Month</p>
                      <p className="text-white text-xs">Total Spending</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="w-8 h-8 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 transition-all"
                  >
                    {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-3xl font-bold text-white mb-2">
                  {showBalance ? `$${totalSpent.toFixed(2)}` : '••••••'}
                </p>
                <p className="text-white/60 text-sm">
                  ${dailyAverage.toFixed(2)} daily average
                </p>
              </div>

              {/* Savings Streak */}
              <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 transform hover:scale-105">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-white/70 text-sm font-medium">Savings Streak</p>
                    <p className="text-white text-xs">Days in a row</p>
                  </div>
                </div>
                <p className="text-3xl font-bold text-white mb-2">{savingsStreak} days</p>
                <p className="text-white/60 text-sm">
                  {savingsStreak > 0 ? '🔥 Keep it up!' : 'Start your streak today!'}
                </p>
              </div>

              {/* Budget Progress */}
              <div 
                onClick={() => navigate('/budget')}
                className="backdrop-blur-xl bg-white/10 rounded-3xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 transform hover:scale-105 cursor-pointer"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-white/70 text-sm font-medium">Budget Goal</p>
                    <p className="text-white text-xs">This month</p>
                  </div>
                </div>
                <p className="text-3xl font-bold text-white mb-2">
                  {budgets.length > 0 ? `${budgetProgress.percentage.toFixed(0)}%` : 'No budgets'}
                </p>
                <div className="w-full bg-white/20 rounded-full h-2 mb-2">
                  <div className="bg-gradient-to-r from-purple-400 to-pink-500 h-2 rounded-full transition-all duration-500" style={{width: `${budgetProgress.percentage}%`}}></div>
                </div>
                <p className="text-white/60 text-sm">
                  {budgets.length > 0 
                    ? (
                        <span>
                          ${budgetProgress.spent.toFixed(0)} of ${budgetProgress.total.toFixed(0)} budgeted
                          {budgetProgress.unbudgeted > 0 && (
                            <><br />${budgetProgress.unbudgeted.toFixed(0)} unbudgeted</>
                          )}
                        </span>
                      )
                    : 'Tap to set budget goals'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6">
        <h2 className="text-xl font-bold mb-6 text-gray-900 flex items-center">
          <span className="w-2 h-6 bg-gradient-to-b from-blue-500 to-green-500 rounded-full mr-3"></span>
          Quick Actions
        </h2>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => navigate('/add-expense')}
            className="bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-2xl p-4 shadow-lg border-2 border-blue-200 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-blue-500/25">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">Add Expense</span>
              <span className="text-xs text-blue-600 mt-1">Quick entry</span>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/reminders')}
            className="bg-gradient-to-br from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-2xl p-4 shadow-lg border-2 border-orange-200 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-orange-500/25">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">Reminders</span>
              <span className="text-xs text-orange-600 mt-1">Bill alerts</span>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/budget')}
            className="bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-2xl p-4 shadow-lg border-2 border-purple-200 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-purple-500/25">
                <Target className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">Budget</span>
              <span className="text-xs text-purple-600 mt-1">Set goals</span>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/bank')}
            className="bg-gradient-to-br from-indigo-50 to-indigo-100 hover:from-indigo-100 hover:to-indigo-200 rounded-2xl p-4 shadow-lg border-2 border-indigo-200 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-indigo-500/25">
                <Building className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">Bank</span>
              <span className="text-xs text-indigo-600 mt-1">Connect accounts</span>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/analytics')}
            className="bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-2xl p-4 shadow-lg border-2 border-green-200 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-green-500/25">
                <PieChart className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">Analytics</span>
              <span className="text-xs text-green-600 mt-1">View insights</span>
            </div>
          </button>
        </div>

        {/* Upcoming Bill Reminders */}
        <div className="mb-8">
          <UpcomingRemindersWidget />
        </div>

        {/* Recent Expenses */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <span className="w-2 h-6 bg-gradient-to-b from-green-500 to-blue-500 rounded-full mr-3"></span>
              Recent Expenses
            </h2>
            <button
              onClick={() => navigate('/analytics')}
              className="text-blue-600 text-sm font-medium bg-blue-50 px-4 py-2 rounded-full border-2 border-blue-200 hover:bg-blue-100 transition-colors"
            >
              View All
            </button>
          </div>
          
          {recentExpenses.length > 0 ? (
            <div className="space-y-3">
              {recentExpenses.map((expense, index) => (
                <div 
                  key={expense.id} 
                  className="bg-white rounded-xl p-4 shadow-lg border-l-4 hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                  style={{
                    borderLeftColor: index % 4 === 0 ? '#3B82F6' : 
                                   index % 4 === 1 ? '#10B981' : 
                                   index % 4 === 2 ? '#F59E0B' : '#EF4444'
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 shadow-md ${
                        index % 4 === 0 ? 'bg-blue-100 border-2 border-blue-200' : 
                        index % 4 === 1 ? 'bg-green-100 border-2 border-green-200' : 
                        index % 4 === 2 ? 'bg-yellow-100 border-2 border-yellow-200' : 'bg-red-100 border-2 border-red-200'
                      }`}>
                        <DollarSign className={`w-6 h-6 ${
                          index % 4 === 0 ? 'text-blue-600' : 
                          index % 4 === 1 ? 'text-green-600' : 
                          index % 4 === 2 ? 'text-yellow-600' : 'text-red-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-lg">{expense.description}</h3>
                        <p className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full inline-block border border-gray-200">
                          {expense.category}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-xl">${expense.amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 shadow-lg border-2 border-dashed border-gray-300 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-gray-400">
                <DollarSign className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-lg">No expenses yet</h3>
              <p className="text-gray-600 mb-4">Start tracking your expenses to see insights</p>
              <button
                onClick={() => navigate('/add-expense')}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg border border-blue-400 transform hover:scale-105"
              >
                Add First Expense
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Debug component - will remove after fixing */}
      <TestPersistence />
    </div>
  );
};

export default DashboardPage;

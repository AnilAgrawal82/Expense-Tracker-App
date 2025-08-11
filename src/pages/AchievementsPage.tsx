import React from 'react';
import { ArrowLeft, Trophy, Target, Flame, Star, Calendar, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';

const AchievementsPage: React.FC = () => {
  const navigate = useNavigate();
  const { savingsStreak, expenses } = useApp();

  // Mock achievements data - in a real app, this would come from context/API
  const achievements = [
    {
      id: '1',
      title: 'First Expense',
      description: 'Add your first expense',
      icon: '🎯',
      unlocked: expenses.length > 0,
      progress: Math.min(expenses.length, 1),
      maxProgress: 1,
    },
    {
      id: '2',
      title: 'Expense Tracker',
      description: 'Log 10 expenses',
      icon: '📝',
      unlocked: expenses.length >= 10,
      progress: Math.min(expenses.length, 10),
      maxProgress: 10,
    },
    {
      id: '3',
      title: 'Category Master',
      description: 'Use all expense categories',
      icon: '🏆',
      unlocked: false,
      progress: 3,
      maxProgress: 8,
    },
    {
      id: '4',
      title: 'Weekly Saver',
      description: 'Maintain a 7-day savings streak',
      icon: '🔥',
      unlocked: savingsStreak >= 7,
      progress: Math.min(savingsStreak, 7),
      maxProgress: 7,
    },
    {
      id: '5',
      title: 'Budget Champion',
      description: 'Stay under budget for a month',
      icon: '💪',
      unlocked: false,
      progress: 0,
      maxProgress: 1,
    },
    {
      id: '6',
      title: 'Receipt Scanner',
      description: 'Scan 5 receipts using OCR',
      icon: '📸',
      unlocked: false,
      progress: 0,
      maxProgress: 5,
    },
  ];

  // Mock challenges
  const challenges = [
    {
      id: '1',
      title: 'No Dining Out Challenge',
      description: 'Avoid restaurant expenses for 7 days',
      progress: 3,
      maxProgress: 7,
      reward: '$20 saved',
      endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      id: '2',
      title: 'Coffee Shop Detox',
      description: 'Skip coffee shop visits for 30 days',
      progress: 12,
      maxProgress: 30,
      reward: '$100 saved',
      endDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ];

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900 ml-2">Goals & Achievements</h1>
        </div>
      </div>

      <div className="p-6">
        {/* Streak Counter */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center mb-2">
                <Flame className="w-6 h-6 mr-2" />
                <h2 className="text-lg font-semibold">Savings Streak</h2>
              </div>
              <p className="text-3xl font-bold">{savingsStreak} days</p>
              <p className="text-orange-100 text-sm">Keep it up!</p>
            </div>
            <div className="text-right">
              <p className="text-orange-100 text-sm">Total Saved</p>
              <p className="text-2xl font-bold">${(savingsStreak * 10).toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Active Challenges */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Target className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Active Challenges</h2>
          </div>
          
          <div className="space-y-4">
            {challenges.map((challenge) => (
              <div key={challenge.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{challenge.title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{challenge.description}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>Ends {challenge.endDate.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-600">{challenge.reward}</p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{challenge.progress}/{challenge.maxProgress} days</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all"
                      style={{ width: `${(challenge.progress / challenge.maxProgress) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div>
          <div className="flex items-center mb-4">
            <Trophy className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Achievements</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${
                  achievement.unlocked
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-100'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    <div className={`text-2xl mr-4 ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                      {achievement.icon}
                    </div>
                    <div>
                      <h3 className={`font-semibold mb-1 ${
                        achievement.unlocked ? 'text-green-800' : 'text-gray-900'
                      }`}>
                        {achievement.title}
                      </h3>
                      <p className={`text-sm ${
                        achievement.unlocked ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    {achievement.unlocked ? (
                      <div className="flex items-center text-green-600">
                        <Star className="w-5 h-5 fill-current" />
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">
                        {achievement.progress}/{achievement.maxProgress}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Progress Bar for Unlocked Achievements */}
                {!achievement.unlocked && (
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all"
                        style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">Your Stats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <DollarSign className="w-6 h-6 text-primary-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">${totalSpent.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Total Tracked</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Trophy className="w-6 h-6 text-accent-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{achievements.filter(a => a.unlocked).length}</p>
              <p className="text-sm text-gray-600">Achievements</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AchievementsPage;

import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center">
      <div className="text-center">
        {/* App Logo */}
        <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-accent-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <span className="text-3xl font-bold text-white">💰</span>
        </div>
        
        {/* App Name */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">ExpenseTracker</h1>
        
        {/* Loading Animation */}
        <div className="flex items-center justify-center mb-4">
          <Loader2 className="animate-spin w-8 h-8 text-primary-500 mr-3" />
          <span className="text-gray-600 text-lg">{message}</span>
        </div>
        
        {/* Loading Bar */}
        <div className="w-64 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;

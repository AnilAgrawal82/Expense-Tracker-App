import React from 'react';
import BudgetManager from '../components/BudgetManager';

const BudgetPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <BudgetManager />
    </div>
  );
};

export default BudgetPage;

import React from 'react';
import BillReminderComponent from '../components/BillReminderComponent';

const RemindersPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <BillReminderComponent />
    </div>
  );
};

export default RemindersPage;

import React, { useState } from 'react';
import { Shield, Lock, Eye, EyeOff, Key, Trash2, Download, Upload, AlertTriangle, Check, X, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface PrivacySecurityProps {
  onClose: () => void;
}

const PrivacySecurity: React.FC<PrivacySecurityProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'password' | 'privacy' | 'data'>('password');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // Password Change Form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState({
    dataCollection: true,
    analytics: true,
    notifications: true,
    shareData: false,
    autoBackup: true
  });

  const validatePasswordForm = () => {
    if (!passwordForm.currentPassword) {
      setMessage({type: 'error', text: 'Current password is required'});
      return false;
    }
    if (passwordForm.newPassword.length < 6) {
      setMessage({type: 'error', text: 'New password must be at least 6 characters'});
      return false;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({type: 'error', text: 'New passwords do not match'});
      return false;
    }
    return true;
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setIsLoading(true);
    setMessage(null);

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get current user data
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const userIndex = registeredUsers.findIndex((u: any) => u.id === user?.id);
      
      if (userIndex === -1) {
        throw new Error('User not found');
      }

      // Verify current password
      if (registeredUsers[userIndex].password !== passwordForm.currentPassword) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      registeredUsers[userIndex].password = passwordForm.newPassword;
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

      setMessage({type: 'success', text: 'Password updated successfully'});
      setPasswordForm({currentPassword: '', newPassword: '', confirmPassword: ''});
    } catch (error) {
      setMessage({type: 'error', text: error instanceof Error ? error.message : 'Failed to update password'});
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrivacySettingChange = (setting: keyof typeof privacySettings) => {
    setPrivacySettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    
    // Save to localStorage
    const settings = {
      ...privacySettings,
      [setting]: !privacySettings[setting]
    };
    localStorage.setItem('privacySettings', JSON.stringify(settings));
    
    setMessage({type: 'success', text: 'Privacy setting updated'});
    setTimeout(() => setMessage(null), 3000);
  };

  const exportUserData = () => {
    const userData = {
      profile: user,
      expenses: JSON.parse(localStorage.getItem('expenses') || '[]'),
      budgets: JSON.parse(localStorage.getItem('budgets') || '[]'),
      reminders: JSON.parse(localStorage.getItem('billReminders') || '[]'),
      settings: JSON.parse(localStorage.getItem('privacySettings') || '{}'),
      exportedAt: new Date().toISOString()
    };

    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-app-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    setMessage({type: 'success', text: 'Data exported successfully'});
    setTimeout(() => setMessage(null), 3000);
  };

  const deleteAllData = () => {
    if (window.confirm('⚠️ This will permanently delete ALL your data including expenses, budgets, and reminders. This action cannot be undone. Are you absolutely sure?')) {
      if (window.confirm('This is your final warning. All your financial data will be lost forever. Continue?')) {
        // Clear all app data
        localStorage.removeItem('expenses');
        localStorage.removeItem('budgets');
        localStorage.removeItem('billReminders');
        localStorage.removeItem('privacySettings');
        localStorage.removeItem('currentUser');
        
        // Remove current user from registered users
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const updatedUsers = registeredUsers.filter((u: any) => u.id !== user?.id);
        localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
        
        alert('All data has been deleted. You will now be logged out.');
        logout();
      }
    }
  };

  const tabs = [
    { id: 'password', label: 'Password', icon: Key },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'data', label: 'Data Management', icon: Download }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mr-3">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Privacy & Security</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {message && (
            <div className={`mb-4 p-3 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <div className="flex items-center">
                {message.type === 'success' ? <Check className="w-4 h-4 mr-2" /> : <AlertTriangle className="w-4 h-4 mr-2" />}
                {message.text}
              </div>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Change Password</h4>
                <p className="text-gray-600 mb-4">Update your password to keep your account secure.</p>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-4">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter current password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter new password"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Must be at least 6 characters long</p>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Confirm new password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Update Password
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Privacy Settings</h4>
                <p className="text-gray-600 mb-4">Control how your data is used and shared.</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    key: 'dataCollection' as keyof typeof privacySettings,
                    title: 'Data Collection',
                    description: 'Allow the app to collect usage data to improve functionality'
                  },
                  {
                    key: 'analytics' as keyof typeof privacySettings,
                    title: 'Analytics',
                    description: 'Help improve the app by sharing anonymous usage analytics'
                  },
                  {
                    key: 'notifications' as keyof typeof privacySettings,
                    title: 'Notifications',
                    description: 'Receive notifications about bills, budgets, and reminders'
                  },
                  {
                    key: 'shareData' as keyof typeof privacySettings,
                    title: 'Share Data',
                    description: 'Allow sharing anonymized data with third-party services'
                  },
                  {
                    key: 'autoBackup' as keyof typeof privacySettings,
                    title: 'Auto Backup',
                    description: 'Automatically backup your data to local storage'
                  }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900">{setting.title}</h5>
                      <p className="text-sm text-gray-600">{setting.description}</p>
                    </div>
                    <button
                      onClick={() => handlePrivacySettingChange(setting.key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        privacySettings[setting.key] ? 'bg-blue-600' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                        privacySettings[setting.key] ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Management Tab */}
          {activeTab === 'data' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Data Management</h4>
                <p className="text-gray-600 mb-4">Export, import, or delete your financial data.</p>
              </div>

              <div className="space-y-4">
                {/* Export Data */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">Export Your Data</h5>
                      <p className="text-sm text-gray-600">Download all your financial data as a JSON file</p>
                    </div>
                    <button
                      onClick={exportUserData}
                      className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </button>
                  </div>
                </div>

                {/* Import Data */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">Import Data</h5>
                      <p className="text-sm text-gray-600">Restore data from a previously exported file</p>
                    </div>
                    <button
                      onClick={() => alert('Import functionality coming soon!')}
                      className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Import
                    </button>
                  </div>
                </div>

                {/* Delete All Data */}
                <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-red-900">Delete All Data</h5>
                      <p className="text-sm text-red-600">Permanently delete your account and all financial data</p>
                    </div>
                    <button
                      onClick={deleteAllData}
                      className="flex items-center px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Data Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h6 className="font-medium text-blue-900 mb-2">Data Storage Information</h6>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• All data is stored locally in your browser</li>
                  <li>• No data is sent to external servers</li>
                  <li>• Clearing browser data will delete your information</li>
                  <li>• Regular exports are recommended for backup</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrivacySecurity;

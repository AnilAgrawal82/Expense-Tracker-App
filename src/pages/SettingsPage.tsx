import React, { useState } from 'react';
import { ArrowLeft, User, Bell, Shield, Palette, HelpCircle, LogOut, Moon, Sun, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UserManagement from '../components/UserManagement';
import ProfileEdit from '../components/ProfileEdit';
import PrivacySecurity from '../components/PrivacySecurity';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showPrivacySecurity, setShowPrivacySecurity] = useState(false);

  const settingsGroups = [
    {
      title: 'Account',
      items: [
        {
          icon: User,
          label: 'Profile',
          description: 'Edit your personal information',
          action: () => setShowProfileEdit(true),
        },
        {
          icon: Shield,
          label: 'Privacy & Security',
          description: 'Manage your privacy settings',
          action: () => setShowPrivacySecurity(true),
        },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          icon: Users,
          label: 'User Management',
          description: 'View and manage registered users',
          action: () => setShowUserManagement(!showUserManagement),
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: Bell,
          label: 'Notifications',
          description: 'Control your notification preferences',
          action: () => setNotifications(!notifications),
          toggle: true,
          value: notifications,
        },
        {
          icon: darkMode ? Moon : Sun,
          label: 'Appearance',
          description: darkMode ? 'Switch to light mode' : 'Switch to dark mode',
          action: () => setDarkMode(!darkMode),
          toggle: true,
          value: darkMode,
        },
        {
          icon: Palette,
          label: 'Theme',
          description: 'Customize app colors',
          action: () => alert('Theme customization coming soon!'),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: HelpCircle,
          label: 'Help & Support',
          description: 'Get help and contact support',
          action: () => alert('Help center coming soon!'),
        },
      ],
    },
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleProfileSave = async (updatedData: { name: string; email: string }) => {
    try {
      await updateProfile(updatedData);
      setShowProfileEdit(false);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile. Please try again.');
    }
  };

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
          <h1 className="text-xl font-semibold text-gray-900 ml-2">Settings</h1>
        </div>
      </div>

      <div className="p-6">
        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-semibold text-gray-900">{user?.name || 'User'}</h2>
              <p className="text-gray-600">{user?.email}</p>
              <p className="text-sm text-primary-600">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
              </p>
            </div>
          </div>
        </div>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">{group.title}</h3>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {group.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <button
                    key={itemIndex}
                    onClick={item.action}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                        <Icon className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.description}</p>
                      </div>
                    </div>
                    
                    {item.toggle && (
                      <div className={`w-12 h-6 rounded-full transition-colors ${
                        item.value ? 'bg-primary-500' : 'bg-gray-300'
                      }`}>
                        <div className={`w-5 h-5 bg-white rounded-full transition-transform mt-0.5 ${
                          item.value ? 'translate-x-6 ml-1' : 'translate-x-1'
                        }`} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Logout Button */}
        <div className="mt-8">
          <button
            onClick={handleLogout}
            className="w-full bg-red-50 border border-red-200 text-red-700 py-4 px-6 rounded-2xl font-semibold hover:bg-red-100 transition-colors flex items-center justify-center"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </button>
        </div>

        {/* User Management Panel */}
        {showUserManagement && (
          <div className="mt-8">
            <UserManagement />
          </div>
        )}

        {/* App Version */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">ExpenseTracker v1.0.0</p>
        </div>
      </div>

      {/* Modals */}
      {showProfileEdit && (
        <ProfileEdit
          onClose={() => setShowProfileEdit(false)}
          onSave={handleProfileSave}
        />
      )}

      {showPrivacySecurity && (
        <PrivacySecurity
          onClose={() => setShowPrivacySecurity(false)}
        />
      )}
    </div>
  );
};

export default SettingsPage;

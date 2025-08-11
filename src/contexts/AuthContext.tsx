import React, { createContext, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthContextType } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_START' }
  | { type: 'REGISTER_SUCCESS'; payload: User }
  | { type: 'REGISTER_FAILURE' };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
    case 'REGISTER_START':
      return { ...state, loading: true };
    
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
      };
    
    case 'LOGIN_FAILURE':
    case 'REGISTER_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
      };
    
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
      };
    
    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // User storage management
  const getStoredUsers = (): Array<{id: string, email: string, password: string, name: string, createdAt: string}> => {
    const users = localStorage.getItem('registeredUsers');
    return users ? JSON.parse(users) : [];
  };

  const storeUser = (user: {id: string, email: string, password: string, name: string, createdAt: string}) => {
    const users = getStoredUsers();
    users.push(user);
    localStorage.setItem('registeredUsers', JSON.stringify(users));
  };

  const findUser = (email: string): {id: string, email: string, password: string, name: string, createdAt: string} | null => {
    const users = getStoredUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  };

  const login = async (email: string, password: string) => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Check if user exists and password matches
      const existingUser = findUser(email);
      if (!existingUser) {
        throw new Error('Account not found. Please sign up first.');
      }

      if (existingUser.password !== password) {
        throw new Error('Incorrect password. Please try again.');
      }
      
      // Create user object for context
      const user: User = {
        id: existingUser.id,
        email: existingUser.email,
        name: existingUser.name,
        createdAt: new Date(existingUser.createdAt),
      };
      
      // Store current user session
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE' });
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string) => {
    dispatch({ type: 'REGISTER_START' });
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Validate input
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please enter a valid email address');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      if (!name.trim()) {
        throw new Error('Name is required');
      }

      // Check if user already exists
      const existingUser = findUser(email);
      if (existingUser) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }
      
      // Create new user
      const newUser = {
        id: Date.now().toString(),
        email: email.toLowerCase(),
        password: password, // In a real app, this would be hashed
        name: name.trim(),
        createdAt: new Date().toISOString(),
      };

      // Store user in "database"
      storeUser(newUser);
      
      // Create user object for context
      const user: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        createdAt: new Date(newUser.createdAt),
      };
      
      // Store current user session
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      dispatch({ type: 'REGISTER_SUCCESS', payload: user });
    } catch (error) {
      dispatch({ type: 'REGISTER_FAILURE' });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    dispatch({ type: 'LOGOUT' });
  };

  const updateProfile = async (updatedData: { name: string; email: string }): Promise<boolean> => {
    if (!state.user) return false;

    try {
      // Update in registered users
      const registeredUsers = getStoredUsers();
      const userIndex = registeredUsers.findIndex(u => u.id === state.user!.id);
      
      if (userIndex !== -1) {
        registeredUsers[userIndex] = {
          ...registeredUsers[userIndex],
          name: updatedData.name,
          email: updatedData.email,
        };
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
      }

      // Update current user session
      const updatedUser: User = {
        ...state.user,
        name: updatedData.name,
        email: updatedData.email,
      };
      
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      dispatch({ type: 'LOGIN_SUCCESS', payload: updatedUser });
      
      return true;
    } catch (error) {
      throw new Error('Failed to update profile');
    }
  };

  // Check for stored user session on mount
  React.useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        // Verify the user still exists in our "database"
        const registeredUser = findUser(user.email);
        if (registeredUser) {
          dispatch({ type: 'LOGIN_SUCCESS', payload: user });
        } else {
          // User was deleted, clear session
          localStorage.removeItem('currentUser');
        }
      } catch (error) {
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const value: AuthContextType = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

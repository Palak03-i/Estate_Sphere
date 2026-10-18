import React, {
  createContext,
  useContext,
  useState,
} from 'react';

import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('estateUser');

    try {
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      localStorage.removeItem('estateUser');
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // ============================================================
  // LOGIN
  // ============================================================
  const login = async (email, password) => {
    setLoading(true);

    try {
      const response = await api.post(
        '/users/login',
        {
          email,
          password,
        }
      );

      const loggedInUser = response.data;

      setUser(loggedInUser);

      localStorage.setItem(
        'estateUser',
        JSON.stringify(loggedInUser)
      );

      return {
        success: true,
        user: loggedInUser,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          'Login failed',
      };
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================
  const register = async (userData) => {
    setLoading(true);

    try {
      const response = await api.post(
        '/users/register',
        userData
      );

      /*
       * Registration does NOT log the user in.
       *
       * Backend creates the account with:
       * is_verified = false
       *
       * Backend sends an email verification link.
       *
       * Therefore we intentionally DO NOT:
       * - setUser()
       * - save anything to localStorage
       */

      return {
        success: true,
        message:
          response.data?.message ||
          'Registration successful. Please check your email to verify your account.',
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          'Registration failed',
      };
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================
  const logout = () => {
    setUser(null);

    localStorage.removeItem('estateUser');
  };

  // ============================================================
  // UPDATE USER (Sync profile updates without altering JWT token)
  // ============================================================
  const updateUser = (updatedFields) => {
    setUser((prev) => {
      if (!prev) return null;
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem('estateUser', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () =>
  useContext(AuthContext);
import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  api,
  setAuthToken,
  getAuthToken,
} from '../services/api';

export type UserRole =
  | 'ADMINISTRATOR'
  | 'HEADMASTER'
  | 'TEACHER'
  | 'DISCIPLINE_STAFF'
  | 'PARENT';

export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
}

// Define the registration form data structure matching your component
export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

export interface RegisterResult {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (data: RegisterData) => Promise<RegisterResult>;
}

interface ApiResponse<T> {
  data: T;
  meta?: {
    action?: string;
  };
}

interface AuthPayload {
  user: User;
  token?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
};

export const AuthProvider: React.FC<{
  children: ReactNode;
}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const [isInitializing, setIsInitializing] = useState(true);

  // Restore authentication after refreshing the application.
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const token = getAuthToken();

      if (!token) {
        if (mounted) {
          setIsInitializing(false);
        }
        return;
      }

      try {
        const response = await api.get<
          ApiResponse<{ user: User }> | { user: User }
        >('/auth/me');

        const payload = response.data;

        const authData =
          'data' in payload ? payload.data : payload;

        if (mounted && authData?.user) {
          setUser(authData.user);
        } else {
          setAuthToken(null);
        }
      } catch {
        setAuthToken(null);

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsInitializing(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  // Login.
  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      setIsLoading(true);

      try {
        const response = await api.post<
          ApiResponse<AuthPayload> | AuthPayload
        >('/auth/login', {
          email,
          password,
        });

        const payload = response.data;

        const authData =
          'data' in payload ? payload.data : payload;

        if (!authData?.user || !authData?.token) {
          throw new Error(
            'Invalid authentication response from server.'
          );
        }

        setAuthToken(authData.token);
        setUser(authData.user);
      } catch (error) {
        setAuthToken(null);
        setUser(null);

        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

 const register = useCallback(
    async (formData: RegisterData): Promise<RegisterResult> => {
      try {
        // Destructure and omit confirmPassword so the backend doesn't reject it
        const { confirmPassword, role, ...payloadData } = formData;

        const response = await api.post<ApiResponse<any> | any>(
          '/auth/register',
          {
            ...payloadData,
            roleName: role, // Map 'role' to 'roleName' as expected by your backend controller
          }
        );

        const payload = response.data;

        return {
          success: true,
          message: payload?.message || 'Registration successful.',
        };
      } catch (error: any) {
        console.error('Validation Error Details:', error.response?.data);

        const errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Registration failed. Please try again.';

        return {
          success: false,
          message: errorMessage,
        };
      }
    },
    []
  );
  // Logout.
  const logout = useCallback((): void => {
    setAuthToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isInitializing,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
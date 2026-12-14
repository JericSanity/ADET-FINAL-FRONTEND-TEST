import axios from '@/api/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

type User = {
  // Shape of the basic user record used in the app.
  id: number;
  name: string;
  email: string;
};

type AuthContextType = {
  // Current signed-in user, or null before login.
  user: User | null;
  // True while the app checks whether a saved token is valid.
  loading: boolean;
  // Reloads the current user from the backend.
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Store the logged-in user and initial authentication status.
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      // Ask Laravel for the account connected to the saved token.
      const response = await axios.get('/user');
      setUser(response.data.user);
    } catch (error: any) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        // A rejected token means the saved session is no longer valid.
        await AsyncStorage.removeItem('auth_token');
        setUser(null);
      }
      throw error;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Read the previous login token if it exists.
        const token = await AsyncStorage.getItem('auth_token');

        if (token) {
          // Verify that the token belongs to a valid account.
          await refreshUser();
        }
      } catch (error) {
        console.log('Authentication check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const contextValue: AuthContextType = {
    user,
    loading,
    refreshUser,
  };

  return React.createElement(
    AuthContext.Provider,
    { value: contextValue },
    children,
  );
}

export function useAuth() {
  // Read the shared authentication state from any child screen.
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}

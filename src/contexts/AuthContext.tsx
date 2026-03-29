import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "@/lib/supabase";

type AuthContextType = {
  user: any;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<any>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true); // ✅ NEW: Track initial load separately

  // Get session on load
  useEffect(() => {
    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        setUser(data.session?.user ?? null);
      } catch (err) {
        console.error("Session Error:", err);
      } finally {
        setIsLoading(false);
        setIsInitialLoading(false); // ✅ Initial load complete
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setIsInitialLoading(false); // ✅ Also complete on auth change
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Login
  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      const res = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      // ✅ User state will be updated by onAuthStateChange listener
      return res;
    } catch (err) {
      console.error("SignIn Error:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Register
  const signUp = async (
    email: string,
    password: string,
    fullName?: string
  ) => {
    try {
      setIsLoading(true);

      const res = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      // ✅ User state will be updated by onAuthStateChange listener
      return res;
    } catch (err) {
      console.error("SignUp Error:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const signOut = async () => {
    try {
      setIsLoading(true);
      await supabase.auth.signOut();
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signUp,
    signOut,
  };

  // ✅ FIXED: Only block rendering during INITIAL load, not all loading states
  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
import { createContext, useContext, useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
const AuthContext = createContext(undefined);
const AUTH_STORAGE_KEY = "user";
function getPersistedUser(userData) {
    if (!userData) {
        return null;
    }
    const { name, email, role } = userData;
    return { name, email, role };
}
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const login = (userData) => {
        // In a real app, this would involve API calls and token storage
        setUser(userData);
        // Store in localStorage for persistence
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(getPersistedUser(userData)));
    };
    const signup = (userData) => {
        // In a real app, this would create a new user via API
        setUser(userData);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(getPersistedUser(userData)));
    };
    const logout = () => {
        setUser(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
    };
    // Check for user in localStorage on initial load
    useEffect(() => {
        const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            }
            catch (e) {
                localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        }
        setIsInitialized(true);
    }, []);
    return (<AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isInitialized,
            login,
            signup,
            logout,
        }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
// AuthGuard component to protect routes and handle redirects
export function AuthGuard({ children }) {
    const { isAuthenticated, isInitialized } = useAuth();
    const location = useLocation();
    // Wait for auth initialization before deciding what to render
    if (!isInitialized) {
        return <div className="flex items-center justify-center h-screen">Loading...</div>;
    }
    if (!isAuthenticated) {
        // Redirect to login page but save the current location they were trying to access
        return <Navigate to="/login" state={{ from: location }} replace/>;
    }
    return <>{children}</>;
}

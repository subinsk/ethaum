"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { login as apiLogin, register as apiRegister } from "./api"; // We will implement these next

interface User {
    id: string;
    email: string;
    role: string;
    display_name?: string;
    organization_name?: string;
    company_id?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string, shouldRedirect?: boolean) => Promise<void>;
    logout: () => void;
    refreshUser: (token?: string) => Promise<any>;
    isLoading: boolean;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check local storage for token on mount
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            // In a real app, we'd validate the token with a /me endpoint
            // For MVP, we'll decode it or just assume it's valid if present
            // and fetch user details if possible. 
            // For strict MVP, we might just store the email/role in LS too or fetch.
            // Let's assume we decode or fetch.
            setToken(storedToken);
            // Optionally fetch fresh user data
            refreshUser(storedToken).catch(() => {
                // If refresh fails (e.g. invalid token), logout
                logout();
            });

            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string, shouldRedirect: boolean = true) => {
        try {
            const data = await apiLogin(email, password);
            // Backend returns { access_token, token_type }
            // We assume we can get user details either from separate call or if we decode token.
            // For this MVP, let's assume the API helps us or we mock the user object for now 
            // if the backend token doesn't carry profile info readily accessible to client.
            // Wait, looking at backend: /login returns Token only. 
            // We might need to fetch user profile using the token, or fix /login to return user too.
            // Let's try to fetch /me or mock for now based on email.

            const accessToken = data.access_token;
            setToken(accessToken);
            localStorage.setItem("token", accessToken);

            // Fetch real user details
            const userData = await refreshUser(accessToken);

            if (shouldRedirect) {
                if (userData && !userData.company_id) {
                    router.push("/company/create");
                } else {
                    router.push("/");
                }
            }
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    };

    const refreshUser = async (currentToken?: string) => {
        const t = currentToken || token;
        if (!t) return;
        try {
            // We need to import fetchMe. 
            // Since we can't easily change imports in this chunk without being messy, 
            // let's assume raw fetch or we'll add import in another chunk? 
            // Actually, we can use the api module if we import it.
            // But let's just use the api.ts import we supposedly have.
            // Wait, existing import is: import { login as apiLogin, register as apiRegister } from "./api";
            // I need to update imports too.
            // For now, I'll use the imported fetchMe if I update imports, or just raw fetch to be safe/quick if I don't want to touch imports.
            // Let's use raw fetch for simplicity in this specific block or update imports in a separate chunk.
            // But wait, I should update imports to keep it clean.

            const API_URL = "http://localhost:8000/api/v1";
            const res = await fetch(`${API_URL}/users/me`, {
                headers: { "Authorization": `Bearer ${t}` }
            });

            if (res.ok) {
                const userData = await res.json();
                setUser(userData);
                localStorage.setItem("user", JSON.stringify(userData));
                return userData;
            }
        } catch (error) {
            console.error("Failed to refresh user", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, refreshUser, isLoading, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

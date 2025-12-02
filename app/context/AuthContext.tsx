import { useRouter } from "expo-router";
import { createContext, useState, PropsWithChildren, useEffect } from "react";

type AuthState = {
    isLoggedIn: boolean;
    isReady: boolean;
    login: () => void;
    logout: () => void;
}

const authStorageKey = "auth-key";

export const AuthContext = createContext<AuthState>({
    isLoggedIn: false,
    isReady: false,
    login: () => {},
    logout: () => {},
});

export function AuthProvider({ children }: PropsWithChildren) {
    const [isReady, setIsReady] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    // const [user, setUser] = useState(false);
    const router = useRouter()

    const storeAuthState = async (newState: {isLoggedIn: boolean }) => {
        try {
            const jsonValue = JSON.stringify(newState);
            await AsyncStorage.setItem(authStorageKey, jsonValue);
        } catch (error) {
            console.log("Error saving", error);
        }
    }

    const login = () => {
        setIsLoggedIn(true);
        storeAuthState({ isLoggedIn: true });
        router.replace("/");
    };
    const logout = () => {
        setIsLoggedIn(false);
        storeAuthState({ isLoggedIn: false });
        router.replace("/login");
    };

    useEffect(() => {
        const getAuthFromStorage = async () => {
            try {
                const value = await AsyncStorage.getItem(authStorageKey);
                if (value !== null) {
                    const auth = JSON.parse(value);
                    setIsLoggedIn(auth.isLoggedIn)
                }
            } catch (error) {
                console.log("Error fetching from storage", error);
            }
            setIsReady(true)
        };
        getAuthFromStorage();
    }, [])

    // const contextData = { session, user, login, signout };
    return (
        <AuthContext.Provider value={{ isLoggedIn, isReady, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
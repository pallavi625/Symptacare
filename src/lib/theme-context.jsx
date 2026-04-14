import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext(undefined);
export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        // Try to get the theme from localStorage
        if (typeof window !== "undefined" && window.localStorage) {
            const storedTheme = window.localStorage.getItem("theme");
            if (storedTheme) {
                return storedTheme;
            }
        }
        // Default to system theme
        return "system";
    });
    // Update the theme class on the document element
    useEffect(() => {
        const root = window.document.documentElement;
        let resolvedTheme = "light";
        // Clear existing classes
        root.classList.remove("light", "dark");
        if (theme === "system") {
            // Check system preference
            const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            resolvedTheme = systemPrefersDark ? "dark" : "light";
        }
        else {
            resolvedTheme = theme;
        }
        root.classList.add(resolvedTheme);
        // Store the theme preference in localStorage
        localStorage.setItem("theme", theme);
    }, [theme]);
    // Listen for system theme changes
    useEffect(() => {
        if (theme === "system") {
            const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
            const handleChange = () => {
                const root = window.document.documentElement;
                const systemPrefersDark = mediaQuery.matches;
                root.classList.remove("light", "dark");
                root.classList.add(systemPrefersDark ? "dark" : "light");
            };
            mediaQuery.addEventListener("change", handleChange);
            return () => mediaQuery.removeEventListener("change", handleChange);
        }
    }, [theme]);
    return (<ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>);
}
export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}

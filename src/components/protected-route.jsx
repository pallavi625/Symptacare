import { AuthGuard } from "../lib/auth-context";
export function ProtectedRoute({ children }) {
    return <AuthGuard>{children}</AuthGuard>;
}

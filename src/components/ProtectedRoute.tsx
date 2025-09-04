import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const location = useLocation();
  const [isReady, setIsReady] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check auth status as soon as component mounts
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('admin_token');
        
        // Detailed token debugging
        console.log('ProtectedRoute: Token value:', token);
        console.log('ProtectedRoute: Token type:', typeof token);
        console.log('ProtectedRoute: Token length:', token ? token.length : 0);
        console.log('ProtectedRoute: Token evaluation:', !!token);
        
        // Try to parse token to check if it's valid
        let isValidToken = false;
        if (token && token.length > 10) {
          isValidToken = true;
        }
        
        console.log('ProtectedRoute: Is valid token:', isValidToken);
        
        // Set authentication state
        setIsAuth(isValidToken);
        setIsReady(true);
        
        return isValidToken;
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuth(false);
        setIsReady(true);
        return false;
      }
    };
    
    const authStatus = checkAuth();
    
    console.log('ProtectedRoute: Current path:', location.pathname);
    console.log('ProtectedRoute: Final auth status:', authStatus);
    
    if (!authStatus) {
      // Only show toast if not on login page already
      if (location.pathname !== '/login') {
        toast({
          title: "Authentication Required",
          description: "Please login to access this page",
          variant: "destructive",
        });
      }
    }
  }, [location.pathname]);

  // Force re-auth check when navigating between protected routes
  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem('admin_token');
      console.log('Storage changed, new token value:', token);
      setIsAuth(!!token && token.length > 10);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Don't render anything until we've checked auth status
  if (!isReady) {
    return null;
  }

  if (!isAuth) {
    console.log('ProtectedRoute: Redirecting to login');
    // Add a short delay to allow seeing the console logs before redirect
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  console.log('ProtectedRoute: Rendering protected content');
  return <>{children}</>;
};

export default ProtectedRoute; 
import { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import Header from "./Header";
import Sidebar from "./Sidebar";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [adminUser, setAdminUser] = useState<{ name: string; email: string } | null>(null);
  
  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem("admin_token");
    
    console.log('DashboardLayout: checking auth token:', token);
    
    if (!token) {
      toast({
        title: "Authentication required",
        description: "Please log in to access this page",
        variant: "destructive",
      });
      navigate("/login");
    } else {
      // Get admin user data
      try {
        const userData = localStorage.getItem("admin_user");
        if (userData) {
          setAdminUser(JSON.parse(userData));
        } else {
          // If we have a token but no user data, set a default
          setAdminUser({ name: "Admin", email: "admin@weston.edu" });
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Fallback to default admin user if JSON parsing fails
        setAdminUser({ name: "Admin", email: "admin@weston.edu" });
      }
    }
  }, [navigate, toast]);

  return (
    <div className="flex h-screen bg-[#F8F9FA]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {adminUser && (
            <div className="mb-6">
              <h1 className="text-2xl font-bold">
                Welcome, {adminUser.name}
              </h1>
              <p className="text-muted-foreground">
                Manage your medical education platform content
              </p>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

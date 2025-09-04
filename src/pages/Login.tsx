import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Stethoscope } from "lucide-react";
import { authService } from "@/services/auth.service";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.login({ email, password });
      console.log('Login successful:', response);
      
      // Verify token was stored correctly
      const storedToken = localStorage.getItem('admin_token');
      console.log('Stored token after login:', storedToken);
      
      // Force a re-render of the app to recognize the new authentication state
      window.dispatchEvent(new Event('storage'));
      
      toast({
        title: "Success",
        description: "You have successfully logged in.",
      });
      
      // Short timeout to ensure token is saved before redirecting
      setTimeout(() => {
        navigate("/dashboard");
      }, 100);
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: error?.message || "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <Stethoscope className="h-12 w-12 text-primary" />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Weston Admin Panel</h2>
          <p className="mt-2 text-gray-600">Medical Education Foundation of India</p>
        </div>
        
        <Card className="border-0 shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Sign in</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email" 
                  placeholder="admin@weston.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a 
                    className="text-sm text-primary hover:underline" 
                    href="#"
                  >
                    Forgot password?
                  </a>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button 
                className="w-full" 
                type="submit" 
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-sm text-gray-500">
              Demo credentials: admin@weston.org / admin123
            </p>
          </CardFooter>
        </Card>
      </div>
      
      <div className="hidden lg:block fixed right-0 top-0 bottom-0 w-1/3 bg-primary">
        <div className="flex items-center justify-center h-full p-12">
          <img 
            src="https://images.unsplash.com/photo-1504439468489-c8920d796a29?q=80&w=2071&auto=format&fit=crop" 
            alt="Medical Education" 
            className="rounded-lg shadow-xl max-h-[80vh] object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default Login;

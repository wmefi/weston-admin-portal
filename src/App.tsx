import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/pages/Login";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import DashboardOverview from "@/pages/Dashboard/Overview";
import SpecialitiesPage from "@/pages/Dashboard/Specialities";
import DoctorsPage from "@/pages/Dashboard/Doctors";
import DoctorsAnalyticsPage from "@/pages/Dashboard/DoctorsAnalytics";
import BannersPage from "@/pages/Dashboard/Banners";
import VideosPage from "@/pages/Dashboard/Videos";
import EventsPage from "@/pages/Dashboard/Events";
import CommunitiesPage from "@/pages/Dashboard/Communities";
import ForumsPage from "@/pages/Dashboard/Forums";
import ForumDetailPage from "@/pages/Dashboard/ForumDetail";
import CasesPage from "@/pages/Dashboard/Cases";
import ArticlesPage from "@/pages/Dashboard/Articles";
import SettingsPage from "@/pages/Dashboard/Settings";
import SurveysPage from "@/pages/Dashboard/Surveys";
import SurveyCreate from "@/pages/Dashboard/SurveyCreate";
import SurveyEdit from "@/pages/Dashboard/SurveyEdit";
import SurveyAccess from "@/pages/Dashboard/SurveyAccess";
import SurveyAnalytics from "@/pages/Dashboard/SurveyAnalytics";
import SurveyResponses from "@/pages/Dashboard/SurveyResponses";
import NotificationsPage from "@/pages/Dashboard/Notifications";
import NotificationForm from "@/pages/Dashboard/NotificationForm";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect } from "react";

function App() {
  // Add global event listener for debugging authentication
  useEffect(() => {
    const logAuth = () => {
      const token = localStorage.getItem('admin_token');
      console.log('Global auth check - token exists:', !!token);
    };
    
    // Check authentication status initially
    logAuth();
    
    // Listen for storage changes
    window.addEventListener('storage', logAuth);
    
    return () => {
      window.removeEventListener('storage', logAuth);
    };
  }, []);
  
  return (
    <BrowserRouter>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardOverview />} />
            <Route path="specialities" element={<SpecialitiesPage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="doctors-analytics" element={<DoctorsAnalyticsPage />} />
            <Route path="banners" element={<BannersPage />} />
            <Route path="videos" element={<VideosPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="communities" element={<CommunitiesPage />} />
            <Route path="forums" element={<ForumsPage />} />
            <Route path="forums/:id" element={<ForumDetailPage />} />
            <Route path="cases" element={<CasesPage />} />
            <Route path="articles" element={<ArticlesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            
            {/* Notification Routes */}
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="notifications/create" element={<NotificationForm />} />
            <Route path="notifications/:id" element={<NotificationForm />} />
            
            {/* Survey Routes */}
            <Route path="surveys" element={<SurveysPage />} />
            <Route path="surveys/create" element={<SurveyCreate />} />
            <Route path="surveys/:id" element={<SurveyEdit />} />
            <Route path="surveys/:id/access" element={<SurveyAccess />} />
            <Route path="surveys/:id/analytics" element={<SurveyAnalytics />} />
            <Route path="surveys/:id/responses" element={<SurveyResponses />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  );
}

export default App;

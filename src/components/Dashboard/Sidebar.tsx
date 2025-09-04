import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  BookOpen,
  Users,
  ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  Video,
  Calendar,
  Users2,
  MessagesSquare,
  FileText,
  FileEditIcon,
  FileQuestion,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface SidebarProps {
  className?: string;
}

const Sidebar = ({ className }: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Close sidebar when navigating on mobile
    if (isMobile && isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    window.location.href = "/login";
  };

  const sidebarItems = [
    {
      name: "Dashboard",
      icon: <BarChart3 className="h-5 w-5" />,
      path: "/dashboard",
    },
    {
      name: "Specialities",
      icon: <BookOpen className="h-5 w-5" />,
      path: "/dashboard/specialities",
    },
    {
      name: "Banners",
      icon: <ImageIcon className="h-5 w-5" />,
      path: "/dashboard/banners",
    },
    {
      name: "Videos",
      icon: <Video className="h-5 w-5" />,
      path: "/dashboard/videos",
    },
    {
      name: "Live Events",
      icon: <Calendar className="h-5 w-5" />,
      path: "/dashboard/events",
    },
    {
      name: "Communities",
      icon: <Users2 className="h-5 w-5" />,
      path: "/dashboard/communities",
    },
    {
      name: "Forums",
      icon: <MessagesSquare className="h-5 w-5" />,
      path: "/dashboard/forums",
    },
    {
      name: "Cases",
      icon: <FileText className="h-5 w-5" />,
      path: "/dashboard/cases",
    },
    {
      name: "Articles",
      icon: <FileEditIcon className="h-5 w-5" />,
      path: "/dashboard/articles",
    },
    {
      name: "Notifications",
      icon: <Bell className="h-5 w-5" />,
      path: "/dashboard/notifications",
    },
    {
      name: "Surveys",
      icon: <FileQuestion className="h-5 w-5" />,
      path: "/dashboard/surveys",
    },
    {
      name: "Doctors",
      icon: <Users className="h-5 w-5" />,
      path: "/dashboard/doctors",
    },
    {
      name: "Settings",
      icon: <Settings className="h-5 w-5" />,
      path: "/dashboard/settings",
    },
  ];

  // Mobile hamburger button - always visible on mobile
  const menuButton = (
    <Button
      variant="ghost"
      size="icon"
      className="lg:hidden fixed top-4 left-4 z-50"
      onClick={toggleSidebar}
    >
      {isSidebarOpen ? (
        <X className="h-6 w-6" />
      ) : (
        <Menu className="h-6 w-6" />
      )}
    </Button>
  );

  // Desktop sidebar toggle button
  const collapseButton = (
    <Button
      variant="ghost"
      size="icon"
      className="absolute right-2 top-2"
      onClick={toggleSidebar}
    >
      <Menu className="h-5 w-5" />
    </Button>
  );

  const sidebarContent = (
    <div
      className={cn(
        "flex flex-col h-full bg-white border-r border-gray-200",
        isMobile ? "w-64" : collapsed ? "w-16" : "w-64",
        className
      )}
    >
      <div className="flex items-center p-4 border-b border-gray-200">
        {!collapsed && (
          <>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-lg">W</span>
              </div>
              <div className="font-semibold text-lg truncate">Weston Admin</div>
            </div>
            {!isMobile && collapseButton}
          </>
        )}
        {collapsed && !isMobile && (
          <div
            className="w-8 h-8 rounded-md bg-primary flex items-center justify-center cursor-pointer"
            onClick={toggleSidebar}
          >
            <span className="text-white font-bold text-lg">W</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3">
        <nav className="space-y-1">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center px-3 py-2 rounded-md transition-colors",
                  isActive
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100",
                  collapsed && !isMobile ? "justify-center" : ""
                )
              }
            >
              {item.icon}
              {(!collapsed || isMobile) && (
                <span className="ml-3 truncate">{item.name}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-gray-200">
        <Button
          variant="ghost"
          className={cn(
            "flex items-center w-full px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-md",
            collapsed && !isMobile ? "justify-center" : ""
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          {(!collapsed || isMobile) && <span className="ml-3">Logout</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {menuButton}
      
      {/* Desktop sidebar */}
      {!isMobile && sidebarContent}
      
      {/* Mobile sidebar with overlay */}
      {isMobile && (
        <div
          className={cn(
            "fixed inset-0 z-40 transition-all transform",
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsSidebarOpen(false)} />
          <div className="relative z-50 h-full max-w-[250px]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;

// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  FileText, 
  Mic, 
  Ear, 
  LayoutDashboard, 
  FolderHeart, 
  Award, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  GraduationCap,
  ClipboardList
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  const isStudent = user?.role === 'STUDENT';

  // Navigation Links based on Roles
  const studentNavItems = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'Vocabulary', path: '/student/vocabulary', icon: FolderHeart },
    { name: 'Grammar', path: '/student/grammar', icon: BookOpen },
    { name: 'Listening Prep', path: '/student/practice/listening', icon: Ear },
    { name: 'Reading Prep', path: '/student/practice/reading', icon: BookOpen },
    { name: 'Writing Prep', path: '/student/practice/writing', icon: FileText },
    { name: 'Speaking Prep', path: '/student/practice/speaking', icon: Mic },
  ];

  const teacherNavItems = [
    { name: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
    { name: 'Grader Queue', path: '/teacher/grading/list', icon: ClipboardList },
    { name: 'Cohorts', path: '/teacher/cohorts/list', icon: GraduationCap },
  ];

  const navItems = isStudent ? studentNavItems : teacherNavItems;

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Core */}
      <aside
        className={cn(
          "fixed bottom-0 top-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-300 lg:sticky",
          sidebarCollapsed ? "w-20" : "w-64",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white font-semibold shadow-premium">
              IP
            </div>
            {!sidebarCollapsed && (
              <span className="font-sans text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                IELTS <span className="text-primary">Trainer</span>
              </span>
            )}
          </div>
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-slate-800 shadow-sm"
          >
            {sidebarCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center space-x-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-primary text-white shadow-premium"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span className="font-sans">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 space-y-1.5">
          {!sidebarCollapsed && user && (
            <div className="px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center space-x-3">
              <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0 uppercase">
                {user.firstName[0]}
                {user.lastName[0]}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-800 truncate leading-none mb-1">
                  {user.firstName} {user.lastName}
                </p>
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className={cn(
              "flex w-full items-center space-x-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors",
              sidebarCollapsed && "justify-center"
            )}
          >
            <LogOut className="h-5 w-5" />
            {!sidebarCollapsed && <span className="font-sans">Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

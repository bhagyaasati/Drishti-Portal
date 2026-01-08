import React, { useState, useRef, useEffect } from 'react';
import { UserRole, BroadcastMessage } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Bell, 
  LogOut, 
  Menu, 
  Clock, 
  Download, 
  Calendar, 
  Send, 
  DollarSign, 
  Building, 
  ShieldCheck,
  Sun,
  Moon,
  Library,
  GraduationCap,
  Activity,
  ClipboardList,
  Search,
  X,
  AlertTriangle,
  MessageSquarePlus,
  Award,
  User as UserIcon,
  Shield,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
  notifications?: {
    unreadBroadcasts: boolean;
    attendanceAlert: boolean;
    pendingDues: boolean;
    list: BroadcastMessage[];
  };
  onMarkNotificationSeen?: (id: number) => void;
  userSessionInfo?: {
    name: string;
    subtext: string;
    initial: string;
    id: string;
    email: string;
    dept: string;
    designation: string;
  };
}

interface NavButtonProps {
  item: { label: string; icon: any };
  isActive: boolean;
  onClick: (label: string) => void;
  alert?: boolean;
  warning?: boolean;
  themeColor: string;
}

const NavButton: React.FC<NavButtonProps> = ({ item, isActive, onClick, alert, warning, themeColor }) => (
  <button 
    onClick={() => onClick(item.label)}
    className={`w-full flex items-center justify-between px-6 py-4 text-sm font-medium transition-all group border-l-[3px] relative overflow-hidden ${
      isActive 
        ? `bg-zinc-800 ${themeColor.replace('text-', 'border-')} text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]` 
        : 'border-transparent text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
    }`}
  >
    {isActive && (
       <div className={`absolute inset-0 opacity-10 ${themeColor.replace('text-', 'bg-')}`}></div>
    )}
    <div className="flex items-center gap-3 relative z-10">
      <item.icon size={18} className={`${isActive ? themeColor : 'text-zinc-500 group-hover:text-zinc-300'} transition-colors duration-300`} />
      <span className="text-xs uppercase tracking-[0.15em] font-semibold">{item.label}</span>
    </div>
    <div className="flex items-center gap-2 relative z-10">
        {alert && (
        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse ring-2 ring-purple-500/30"></div>
        )}
        {warning && (
        <AlertTriangle size={14} className="text-amber-500 animate-pulse" />
        )}
    </div>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentRole, 
  onLogout,
  isDarkMode,
  onToggleDarkMode,
  currentView,
  onViewChange,
  notifications,
  onMarkNotificationSeen,
  userSessionInfo
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getRoleTheme = () => {
    switch (currentRole) {
        case UserRole.STUDENT: return { text: 'text-indigo-400', border: 'border-indigo-500', bg: 'bg-indigo-500' };
        case UserRole.TEACHER: return { text: 'text-emerald-400', border: 'border-emerald-500', bg: 'bg-emerald-500' };
        case UserRole.ADMIN: return { text: 'text-amber-400', border: 'border-amber-500', bg: 'bg-amber-500' };
        case UserRole.MANAGEMENT: return { text: 'text-slate-400', border: 'border-slate-500', bg: 'bg-slate-500' };
        default: return { text: 'text-zinc-400', border: 'border-zinc-500', bg: 'bg-zinc-500' };
    }
  };

  const theme = getRoleTheme();

  const getPrimaryNav = () => {
    switch (currentRole) {
      case UserRole.STUDENT:
        return [
          { label: 'Dashboard', icon: LayoutDashboard },
          { label: 'Academic Record', icon: BookOpen },
          { label: 'Attendance Log', icon: Clock },
          { label: 'DigiLocker', icon: Download },
          { label: 'Course Library', icon: Library },
          { label: 'Student Scholarship', icon: Award },
          { label: 'Faculty Feedback', icon: MessageSquarePlus },
        ];
      case UserRole.TEACHER:
        return [
          { label: 'Dashboard', icon: LayoutDashboard },
          { label: 'Class Details', icon: Users },
          { label: 'Timetable', icon: Calendar },
          { label: 'Research Lab', icon: Activity },
          { label: 'Broadcast', icon: Send },
        ];
      case UserRole.ADMIN:
        return [
          { label: 'Student Academic Dashboard', icon: LayoutDashboard },
          { label: 'Student Record', icon: GraduationCap },
          { label: 'Faculty Management', icon: Users },
        ];
      case UserRole.MANAGEMENT:
        return [
          { label: 'Executive Pulse', icon: LayoutDashboard },
          { label: 'Financial Ops', icon: DollarSign },
          { label: 'HR Registry', icon: Users },
        ];
      default:
        return [{ label: 'Dashboard', icon: LayoutDashboard }];
    }
  };

  const getControlNav = () => {
    switch (currentRole) {
      case UserRole.ADMIN:
        return [
          { label: 'Student Feedback', icon: MessageSquarePlus },
        ];
      case UserRole.MANAGEMENT:
        return [
          { label: 'Infrastructure', icon: Building },
          { label: 'Policy Center', icon: ClipboardList },
        ];
      default:
        return [];
    }
  };

  const primaryItems = getPrimaryNav();
  const controlItems = getControlNav();

  const handleNavClick = (label: string) => {
    onViewChange(label);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleNotificationClick = (n: BroadcastMessage) => {
    onMarkNotificationSeen?.(n.id);
  };

  const unseenCount = notifications?.list.filter(n => !n.isSeen).length || 0;

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 font-sans selection:bg-zinc-800 selection:text-white dark:selection:bg-zinc-200 dark:selection:text-black">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-zinc-950 text-white transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out border-r border-zinc-800 shadow-2xl flex flex-col`}>
        <div className="h-24 flex items-center px-6 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-4 w-full">
             <div className="shrink-0">
                <img 
                  src="https://raw.githubusercontent.com/bhagyaasati/image/refs/heads/main/Untitled%20design%20(5).png" 
                  alt="DRISHTI Logo" 
                  className="w-14 h-14 rounded-full object-contain shadow-md hover:scale-105 transition-transform duration-300" 
                />
             </div>
             <div className="flex flex-col justify-center animate-in fade-in duration-700">
               <span className="text-2xl font-serif font-bold tracking-wider text-white leading-none hover:text-zinc-200 transition-colors">DRISHTI</span>
               <span className="text-[11px] font-medium text-zinc-500 tracking-[0.2em] mt-1">Portal</span>
             </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden ml-auto text-zinc-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar py-8 space-y-10">
          <div>
            <div className="px-6 mb-3 flex items-center gap-2">
              <div className={`w-1 h-1 rounded-full ${theme.bg}`}></div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Academic Modules</p>
            </div>
            <nav className="space-y-0.5">
              {primaryItems.map((item, idx) => {
                 let hasAlert = false;
                 let hasWarning = false;
                 if (item.label === 'Attendance Log' && notifications?.attendanceAlert) hasWarning = true;
                 if (item.label === 'DigiLocker' && notifications?.pendingDues) hasWarning = true;

                 return (
                  <NavButton 
                    key={idx} 
                    item={item} 
                    isActive={currentView === item.label} 
                    onClick={handleNavClick} 
                    alert={hasAlert}
                    warning={hasWarning}
                    themeColor={theme.text}
                  />
                 );
              })}
              {currentRole === UserRole.STUDENT && (
                <NavButton 
                  item={{ label: 'Broadcast', icon: Send }} 
                  isActive={currentView === 'Broadcast'} 
                  onClick={handleNavClick}
                  alert={notifications?.unreadBroadcasts}
                  themeColor={theme.text}
                />
              )}
            </nav>
          </div>

          {controlItems.length > 0 && (
            <div>
              <div className="px-6 mb-3 flex items-center gap-2">
                <div className={`w-1 h-1 rounded-full ${theme.bg}`}></div>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Administration</p>
              </div>
              <nav className="space-y-0.5">
                {controlItems.map((item, idx) => (
                  <NavButton 
                    key={idx} 
                    item={item} 
                    isActive={currentView === item.label} 
                    onClick={handleNavClick}
                    themeColor={theme.text}
                  />
                ))}
              </nav>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-zinc-900 bg-zinc-950">
          <button onClick={onLogout} className="w-full flex items-center justify-between px-4 py-3.5 bg-zinc-900/50 hover:bg-red-950/20 border border-zinc-800 hover:border-red-500/30 transition-all text-zinc-400 hover:text-red-400 rounded-lg group active:scale-98">
            <div className="flex items-center gap-3">
              <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Sign Out</span>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-72 flex flex-col min-w-0 h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
        <header className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md h-20 px-8 flex items-center justify-between sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors duration-300">
           <div className="flex items-center gap-4">
             <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-white transition-colors">
               <Menu size={24} />
             </button>
             <div className="hidden lg:block animate-in fade-in slide-in-from-left-4 duration-500">
                <h2 className="text-xl font-serif font-bold text-zinc-800 dark:text-zinc-100 tracking-tight">{currentView}</h2>
                <div className="flex items-center gap-2 mt-0.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${theme.bg}`}></div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{currentRole} Portal</p>
                </div>
             </div>
           </div>

           <div className="flex items-center gap-6">
             {/* Search */}
             <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-full w-72 focus-within:ring-2 focus-within:ring-zinc-200 dark:focus-within:ring-zinc-700 transition-all hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <Search size={16} className="text-zinc-400" />
                <input type="text" placeholder="Search records..." className="bg-transparent border-none text-xs font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none w-full placeholder:text-zinc-500" />
             </div>

             <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-2"></div>

             {/* Theme Toggle */}
             <button 
                onClick={onToggleDarkMode} 
                className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all hover:text-zinc-900 dark:hover:text-zinc-100 active:scale-90"
             >
               {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             {/* Notifications */}
             <div className="relative" ref={notificationRef}>
                 <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className={`relative p-2.5 rounded-full transition-all active:scale-90 ${isNotificationOpen ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                 >
                   <Bell size={20} />
                   {unseenCount > 0 && (
                     <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse"></span>
                   )}
                 </button>

                 {isNotificationOpen && (
                   <div className="absolute right-0 mt-4 w-96 bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden ring-1 ring-black/5 animate-in slide-in-from-top-2 fade-in duration-200">
                      <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-sm">
                         <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Notifications</h3>
                         <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300`}>{notifications?.list.length}</span>
                      </div>
                      <div className="max-h-[400px] overflow-y-auto custom-scrollbar divide-y divide-zinc-100 dark:divide-zinc-800">
                        {notifications?.list.length ? (
                          notifications.list.map((n) => (
                            <div 
                              key={n.id} 
                              onClick={() => handleNotificationClick(n)}
                              className={`p-5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer relative group ${!n.isSeen ? 'bg-indigo-50/40 dark:bg-indigo-900/10' : ''}`}
                            >
                               {!n.isSeen && <div className={`absolute left-0 top-0 bottom-0 w-1 ${theme.bg}`}></div>}
                               <div className="flex justify-between items-start mb-1.5">
                                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">{n.sender}</span>
                                  <span className="text-[9px] font-mono text-zinc-400">{n.time}</span>
                               </div>
                               <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors">{n.message}</p>
                            </div>
                          ))
                        ) : (
                          <div className="p-12 text-center text-zinc-400 text-xs italic">All caught up.</div>
                        )}
                      </div>
                   </div>
                 )}
               </div>

             {/* Profile */}
             <div className="relative pl-2" ref={profileRef}>
                 <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 p-1.5 pr-4 rounded-full border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all active:scale-95 group"
                 >
                   <div className={`w-9 h-9 ${theme.bg} text-white rounded-full flex items-center justify-center text-sm font-bold font-serif shadow-md ring-2 ring-transparent group-hover:ring-white/20`}>
                     {userSessionInfo?.initial || 'U'}
                   </div>
                   <div className="hidden md:block text-left">
                      <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 leading-none group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{userSessionInfo?.name?.split(' ')[0]}</p>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-wider mt-0.5">{currentRole}</p>
                   </div>
                 </button>

                 {isProfileOpen && (
                   <div className="absolute right-0 mt-4 w-80 bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 z-50 overflow-hidden ring-1 ring-black/5 animate-in slide-in-from-top-2 fade-in duration-200">
                      <div className="p-6 bg-zinc-50/80 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 backdrop-blur-sm">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Authenticated User</p>
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white font-serif tracking-tight">{userSessionInfo?.name}</h3>
                        <p className="text-xs text-zinc-500 font-mono mt-0.5 tracking-wide">{userSessionInfo?.id}</p>
                      </div>
                      <div className="p-2 space-y-1">
                        <button className="w-full text-left px-4 py-3 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex items-center gap-3 transition-colors">
                           <UserIcon size={16} className="text-zinc-400" /> Profile Details
                        </button>
                        <button className="w-full text-left px-4 py-3 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex items-center gap-3 transition-colors">
                           <Shield size={16} className="text-zinc-400" /> Security Settings
                        </button>
                        <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-2 mx-4"></div>
                        <button onClick={onLogout} className="w-full text-left px-4 py-3 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg flex items-center gap-3 transition-colors">
                           <LogOut size={16} /> End Session
                        </button>
                      </div>
                   </div>
                 )}
             </div>
           </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-zinc-50 dark:bg-zinc-950 relative">
          {/* Background Pattern for Texture */}
          <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          <div className="max-w-7xl mx-auto relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

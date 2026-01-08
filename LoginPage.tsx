
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { SCHOOL_DATA } from '../constants';
import { Eye, EyeOff, Lock, ArrowRight, ShieldCheck, User, GraduationCap, Building2, CheckCircle2, Sun, Moon, CheckCircle } from 'lucide-react';

interface LoginPageProps {
  onLogin: (role: UserRole, email?: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const IS_DEV_MODE = true;

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, isDarkMode, onToggleDarkMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<UserRole>(UserRole.STUDENT);
  const [selectedStudentEmail, setSelectedStudentEmail] = useState('');

  const demoAccounts = [
    { role: UserRole.STUDENT, email: 'Select a Student ID', label: 'Student', icon: GraduationCap, color: 'text-purple-600', activeClass: 'ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300' },
    { role: UserRole.TEACHER, email: 'teacher@ietdavv.edu.in', label: 'Teacher', icon: User, color: 'text-emerald-600', activeClass: 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
    { role: UserRole.ADMIN, email: 'admin@ietdavv.edu.in', label: 'Admin', icon: ShieldCheck, color: 'text-amber-600', activeClass: 'ring-2 ring-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300' },
    { role: UserRole.MANAGEMENT, email: 'management@ietdavv.edu.in', label: 'Management', icon: Building2, color: 'text-blue-600', activeClass: 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
  ];

  useEffect(() => {
    if (IS_DEV_MODE) {
      const account = demoAccounts.find(acc => acc.role === activeTab);
      if (account) {
        if (activeTab === UserRole.STUDENT) {
           setEmail('');
           if (SCHOOL_DATA.login_portal.student_emails.length > 0) {
             setSelectedStudentEmail(SCHOOL_DATA.login_portal.student_emails[0]);
           }
        } else {
           setEmail(account.email);
        }
        setPassword('1234');
      }
    }
  }, [activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    let role = activeTab;
    if (role === UserRole.STUDENT) {
      onLogin(role, selectedStudentEmail);
    } else {
      onLogin(role, email);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      
      {/* Theme Toggle - Absolute Position */}
      <button 
        onClick={onToggleDarkMode}
        className="fixed top-6 right-6 z-50 p-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all shadow-sm"
      >
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Left Pane - Institutional Identity */}
      <div className="hidden lg:flex lg:w-5/12 bg-zinc-900 text-white relative flex-col justify-between p-12 overflow-hidden">
        {/* Background Texture */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-zinc-800 via-zinc-900 to-black"></div>
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>

        {/* Branding */}
        <div className="relative z-10">
           <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 shrink-0">
                 <img 
                   src="https://raw.githubusercontent.com/bhagyaasati/image/refs/heads/main/Untitled%20design%20(5).png" 
                   alt="DRISHTI Logo" 
                   className="w-full h-full rounded-full object-contain shadow-lg hover:scale-105 transition-transform duration-500" 
                 />
              </div>
              <div className="flex flex-col justify-center animate-in fade-in duration-700 slide-in-from-left-4">
                 <h1 className="text-5xl font-serif font-bold tracking-wide text-white leading-none">
                    DRISHTI
                 </h1>
                 <span className="text-sm text-zinc-400 font-medium tracking-[0.25em] mt-2 uppercase">Portal</span>
              </div>
           </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mt-12">
           <h2 className="text-5xl font-serif font-bold leading-tight mb-6 tracking-tight text-white">
             Academic <br/>
             Intelligence <br/>
             <span className="text-zinc-400 italic font-serif">Centralized.</span>
           </h2>
           <p className="text-zinc-400 text-sm leading-relaxed max-w-sm mb-12 border-l-2 border-zinc-700 pl-4">
             An integrated academic management environment facilitating real-time data transparency between faculty, students, and administration.
           </p>

           <div className="space-y-5">
              <div className="flex items-start gap-4 group">
                 <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
                    <CheckCircle2 size={18} className="text-emerald-500" />
                 </div>
                 <div>
                    <h4 className="text-sm font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors">Unified Data Architecture</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Eliminating silos across departments.</p>
                 </div>
              </div>
              <div className="flex items-start gap-4 group">
                 <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                    <CheckCircle2 size={18} className="text-purple-500" />
                 </div>
                 <div>
                    <h4 className="text-sm font-bold text-zinc-100 group-hover:text-purple-400 transition-colors">Live Academic Tracking</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Real-time attendance and grade monitoring.</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 pt-12">
        </div>
      </div>

      {/* Right Pane - Secure Access */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 lg:p-24 relative">
         <div className="w-full max-w-lg space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div>
               <h2 className="text-3xl font-serif font-bold text-zinc-900 dark:text-white mb-3">Secure Access</h2>
               <p className="text-zinc-500 dark:text-zinc-400 text-sm">Select your institutional role to proceed.</p>
            </div>

            {/* Role Grid */}
            <div className="grid grid-cols-2 gap-4">
               {demoAccounts.map((acc) => (
                 <button
                   key={acc.role}
                   onClick={() => setActiveTab(acc.role)}
                   className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all group ${
                       activeTab === acc.role
                       ? `${acc.activeClass} border-transparent shadow-sm`
                       : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm'
                   }`}
                 >
                   <div className={`p-2 rounded-lg transition-colors ${activeTab === acc.role ? 'bg-white/20' : 'bg-zinc-100 dark:bg-zinc-800 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700'}`}>
                       <acc.icon size={20} className={activeTab === acc.role ? 'text-inherit' : 'text-zinc-500 dark:text-zinc-400'} />
                   </div>
                   <span className="text-xs font-black uppercase tracking-widest">{acc.label}</span>
                 </button>
               ))}
            </div>

            {/* Login Form */}
            {activeTab === UserRole.MANAGEMENT ? (
               <div className="p-8 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900 text-center">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Building2 size={24} className="text-zinc-400" />
                  </div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-widest mb-2">Module Offline</h3>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">The management dashboard is currently under scheduled maintenance for upgrade v2.5.</p>
               </div>
            ) : (
                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                            {activeTab === UserRole.STUDENT ? 'Student Identity' : 'Institutional Email'}
                        </label>
                        <div className="relative group">
                            {activeTab === UserRole.STUDENT ? (
                                <select
                                value={selectedStudentEmail}
                                onChange={(e) => setSelectedStudentEmail(e.target.value)}
                                className="w-full px-4 py-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm font-medium focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent outline-none transition-all appearance-none cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700"
                                >
                                {SCHOOL_DATA.login_portal.student_emails.map((email) => (
                                    <option key={email} value={email}>{email}</option>
                                ))}
                                </select>
                            ) : (
                                <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm font-medium focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent outline-none transition-all placeholder:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                                required
                                />
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">Passkey</label>
                        <div className="relative group">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-sm font-medium focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent outline-none transition-all placeholder:text-zinc-400 font-mono tracking-widest hover:border-zinc-300 dark:hover:border-zinc-700"
                                placeholder="••••"
                                required
                            />
                            <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-black uppercase tracking-[0.2em] text-[11px] hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all transform active:scale-[0.98] shadow-lg flex items-center justify-center gap-2"
                    >
                        Authenticate <ArrowRight size={14} />
                    </button>
                </form>
            )}

            <div className="pt-8 border-t border-zinc-100 dark:border-zinc-800/50 text-center">
                 <p className="text-[9px] text-zinc-400 uppercase font-bold tracking-[0.2em]">
                    Authorized Use Only • IET DAVV Institutional Node
                 </p>
            </div>
         </div>
      </div>
    </div>
  );
};

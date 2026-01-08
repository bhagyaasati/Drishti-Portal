import React from 'react';
import { Building, DollarSign, Book, Home, Coffee, Users, ShieldCheck } from 'lucide-react';

export const ManagementDashboard: React.FC<{ activeView?: string }> = ({ activeView }) => {
  const cards = [
    { title: "Financial Ops", icon: DollarSign, stat: "92% Collected", sub: "₹45L Outstanding", color: "text-zinc-900 dark:text-zinc-100", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
    { title: "Hostel Systems", icon: Home, stat: "85% Occupancy", sub: "Block maintenance active", color: "text-amber-600 dark:text-amber-500", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
    { title: "Knowledge Asset", icon: Book, stat: "12,400 Units", sub: "Daily circulation peak", color: "text-indigo-600 dark:text-indigo-400", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
    { title: "Institutional Mess", icon: Coffee, stat: "Grade A Audit", sub: "850 Daily cycles", color: "text-emerald-600 dark:text-emerald-500", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
    { title: "Human Resources", icon: Users, stat: "127 Active Staff", sub: "Compliance verified", color: "text-purple-600 dark:text-purple-400", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
    { title: "Laboratories", icon: Building, stat: "12 Active Units", sub: "Equipment upgrade pending", color: "text-red-600 dark:text-red-400", bg: "bg-white dark:bg-zinc-900", border: "border-zinc-200 dark:border-zinc-800" },
  ];

  const handleDeepDive = (title: string) => {
    alert(`EXECUTIVE REPORT: Generating granular analytics for ${title}... \nEstablishing connection to Management Information System (MIS).`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-2">Institutional Administration</p>
          <h1 className="text-3xl font-serif font-bold text-zinc-900 dark:text-white">Operational Overview</h1>
          <p className="text-zinc-500 text-sm font-medium mt-1 uppercase tracking-widest">Infrastructure Status • Resource Allocation • Resource Monitoring</p>
        </div>
        <div className="hidden md:flex items-center gap-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 p-4 rounded-lg">
          <div className="text-right">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-wider">System Integrity</p>
            <p className="text-[9px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">Optimal</p>
          </div>
          <ShieldCheck className="text-emerald-500" size={24} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            onClick={() => handleDeepDive(card.title)}
            className={`${card.bg} p-6 rounded-lg shadow-sm border ${card.border} hover:border-zinc-400 dark:hover:border-zinc-600 transition-all group cursor-pointer active:scale-[0.98]`}
          >
            <div className="flex items-start justify-between mb-8">
              <div className={`p-3 rounded bg-zinc-50 dark:bg-zinc-950 shadow-sm group-hover:scale-110 transition-transform`}>
                <card.icon size={20} className={card.color} />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-zinc-400 text-[9px] font-black uppercase tracking-[0.2em]">Live Data</span>
              </div>
            </div>
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-1">{card.title}</h3>
            <p className="text-2xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight">{card.stat}</p>
            <p className="text-[11px] font-medium text-zinc-400 mt-2 italic border-l-2 border-zinc-200 dark:border-zinc-700 pl-3">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
         <div 
          onClick={() => handleDeepDive("Infrastructure Maintenance")}
          className="bg-zinc-50 dark:bg-zinc-900/50 p-12 rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col justify-center items-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
         >
           <Building size={40} className="mb-6 text-zinc-300 dark:text-zinc-700" />
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-center max-w-xs leading-loose">
             Infrastructure Maintenance Matrix <br />
             <span className="text-zinc-400 opacity-50">Authorized Personnel Access Only</span>
           </p>
         </div>
         <div 
          onClick={() => handleDeepDive("Asset Allocation")}
          className="bg-zinc-50 dark:bg-zinc-900/50 p-12 rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col justify-center items-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
         >
           <DollarSign size={40} className="mb-6 text-zinc-300 dark:text-zinc-700" />
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-center max-w-xs leading-loose">
             Asset Allocation Reports <br />
             <span className="text-zinc-400 opacity-50">Secure Ledger Synchronization</span>
           </p>
         </div>
      </div>
    </div>
  );
};
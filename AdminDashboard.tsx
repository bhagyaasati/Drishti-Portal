import React, { useState } from 'react';
import { ADMIN_STATS, MOCK_AT_RISK_STUDENTS } from '../constants';
import { BroadcastMessage, FeedbackSubmission } from '../types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Users, TrendingDown, Search, AlertOctagon, Radio, ShieldCheck } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DEPT_DATA = [
  { name: 'CS', attendance: 82, performance: 78 },
  { name: 'IT', attendance: 78, performance: 75 },
  { name: 'ETC', attendance: 72, performance: 70 },
  { name: 'MECH', attendance: 65, performance: 68 },
  { name: 'CIVIL', attendance: 70, performance: 65 },
];

interface AdminDashboardProps {
  activeView?: string;
  broadcasts?: BroadcastMessage[];
  feedbackData?: FeedbackSubmission[];
}

const SectionHeader = ({ title, icon: Icon, action, accentColor = "text-zinc-800 dark:text-zinc-200" }: { title: string, icon?: any, action?: React.ReactNode, accentColor?: string }) => (
  <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={16} className={accentColor} />}
      <h3 className="text-xs font-serif font-bold uppercase tracking-widest text-zinc-900 dark:text-zinc-100">{title}</h3>
    </div>
    {action}
  </div>
);

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ activeView, broadcasts = [], feedbackData = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskStudents] = useState(MOCK_AT_RISK_STUDENTS);
  
  const filteredRiskStudents = riskStudents.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const chartData = {
    labels: DEPT_DATA.map(d => d.name),
    datasets: [
      {
        label: 'Attendance (%)',
        data: DEPT_DATA.map(d => d.attendance),
        backgroundColor: '#4f46e5', // Indigo
        borderRadius: 4,
      },
      {
        label: 'Performance Index',
        data: DEPT_DATA.map(d => d.performance),
        backgroundColor: '#3f3f46', // Zinc-700
        borderRadius: 4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#71717a',
          font: { size: 10, weight: 'bold' as const }
        }
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        cornerRadius: 4,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { 
          color: '#71717a', 
          font: { size: 10, weight: 'bold' as const } 
        }
      },
      y: {
        display: false,
        grid: { display: false }
      }
    }
  };

  const handleMasterRegistry = () => {
    alert("SYSTEM: Initializing full student database fetch (1,240 records)... Please wait for secure encryption layer to resolve.");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { label: 'Total Enrollment', value: ADMIN_STATS.totalStudents, icon: Users, color: 'text-zinc-700 dark:text-zinc-300', bg: 'bg-white dark:bg-zinc-900', border: 'border-zinc-200 dark:border-zinc-800' },
          { label: 'Performance Interval', value: ADMIN_STATS.avgCGPA, icon: TrendingDown, color: 'text-indigo-600', bg: 'bg-white dark:bg-zinc-900', border: 'border-zinc-200 dark:border-zinc-800' },
          { label: 'Critical Alert', value: ADMIN_STATS.atRiskCount, icon: AlertOctagon, color: 'text-red-600', bg: 'bg-white dark:bg-zinc-900', border: 'border-red-200 dark:border-red-900/30' },
        ].map((stat, idx) => (
          <div key={idx} className={`${stat.bg} p-6 rounded-lg shadow-sm border ${stat.border} flex items-center justify-between`}>
            <div>
              <p className="text-zinc-500 dark:text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</p>
              <h3 className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1 tracking-tight">{stat.value}</h3>
            </div>
            <div className={`p-3 rounded bg-zinc-50 dark:bg-zinc-800`}>
              <stat.icon size={24} className={stat.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Live Broadcast Monitor */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <SectionHeader 
            title="Live Broadcast Monitor" 
            icon={Radio} 
            accentColor="text-red-600"
            action={<span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/10 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/20">{broadcasts.length} Active Feeds</span>} 
        />
        <div className="p-0">
          {broadcasts.length > 0 ? (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {broadcasts.map((msg, i) => (
                <div key={i} className="px-6 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors flex items-start gap-4">
                   <div className="w-8 h-8 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0 font-bold text-xs border border-zinc-200 dark:border-zinc-700">
                     {msg.sender.charAt(0)}
                   </div>
                   <div className="flex-1">
                      <div className="flex justify-between items-start">
                         <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{msg.sender} <span className="text-zinc-400 font-normal">• {msg.role}</span></h4>
                         <span className="text-[10px] font-mono text-zinc-400">{msg.time}</span>
                      </div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1 leading-snug">{msg.message}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[9px] font-black uppercase tracking-wider text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-2 py-0.5 rounded border border-zinc-100 dark:border-zinc-700">{msg.type}</span>
                        <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400">Target: {msg.subject}</span>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-zinc-400 text-xs italic">
              No active broadcasts detected in the network.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <SectionHeader title="Progress Analytics" icon={ShieldCheck} accentColor="text-zinc-600" />
          <div className="p-6 h-80 w-full relative">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-zinc-900">
            <h2 className="text-xs font-bold font-serif text-zinc-900 dark:text-zinc-100 uppercase tracking-widest flex items-center gap-2">
              <AlertOctagon className="text-red-600" size={16} /> High-Risk Student Log
            </h2>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={12} />
              <input 
                type="text" 
                placeholder="Search Database..." 
                className="pl-9 pr-4 py-1.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-[10px] font-bold uppercase tracking-widest w-full focus:outline-none focus:border-zinc-400 text-zinc-900 dark:text-zinc-100"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-auto max-h-96 custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 font-black border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3 uppercase tracking-widest text-[9px]">Description</th>
                  <th className="px-6 py-3 uppercase tracking-widest text-[9px]">Identity</th>
                  <th className="px-6 py-3 uppercase tracking-widest text-[9px]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredRiskStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 text-zinc-500 font-bold font-mono uppercase">{student.id.split('-').pop()}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-tight">{student.name}</p>
                      <p className="text-[9px] text-zinc-400 uppercase font-medium">{student.branch} Cohort</p>
                    </td>
                    <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${student.risk === 'High' ? 'bg-red-50 dark:bg-red-900/10 text-red-600 border-red-100 dark:border-red-900/30' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                         {student.risk}
                       </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-center">
             <button 
              onClick={handleMasterRegistry}
              className="text-[9px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 font-black uppercase tracking-[0.2em] transition-colors"
             >
               Review Master Logbook
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useMemo } from 'react';
import { MOCK_NOTICES, SCHOOL_DATA, getSubjectInfo, SUBJECT_MASTER, CURRICULUM_DATA } from '../constants';
import { Student, SubjectMarks, BroadcastMessage, FeedbackSubmission, FeedbackRating, TimetableSlot } from '../types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { 
  AlertTriangle, CheckCircle, Clock, BookOpen, 
  Award, Calendar, FileText, Download, 
  TrendingUp, User, MapPin, Radio, Megaphone, 
  MessageSquare, Check, ArrowRight,
  RadioReceiver, CheckCircle2, Users,
  RefreshCw, Shield, AlertOctagon, X,
  Info, ChevronDown, Award as AwardIcon, Star, MessageSquarePlus,
  GraduationCap, Lightbulb, Calculator, BarChart3, Upload, ShieldQuestion,
  SearchCode, File, ShieldCheck, Filter, Link as LinkIcon, FileCheck
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface StudentDashboardProps {
  activeView?: string;
  student: Student;
  broadcasts?: BroadcastMessage[];
  feedbackData?: FeedbackSubmission[];
  onFeedbackSubmit?: (submission: FeedbackSubmission) => void;
}

const SectionHeader = ({ title, icon: Icon, action, accentColor = "text-indigo-600 dark:text-indigo-400" }: { title: string, icon?: any, action?: React.ReactNode, accentColor?: string }) => (
  <div className="flex items-center justify-between gap-3 px-6 py-5 border-b-2 border-zinc-100 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 rounded-t-lg">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-zinc-50 dark:bg-zinc-800 rounded-md">
        {Icon && <Icon size={18} className={accentColor} />}
      </div>
      <h3 className="text-xs font-serif font-bold uppercase tracking-widest text-zinc-900 dark:text-zinc-100">{title}</h3>
    </div>
    {action}
  </div>
);

const formatEnrollment = (id: string) => {
  const num = id.split('-')[1] || '001';
  return `DE23${num.padStart(3, '0')}`;
};

const formatRollNumber = (roll: number) => {
  return `23-C-${(1000 + roll).toString()}`;
};

const getTeacherName = (id: string) => {
  const teacher = SCHOOL_DATA.teachers.find(t => t.teacher_id === id);
  return teacher ? teacher.full_name : id;
};

const getRoomNumber = (code: string) => {
  const info = getSubjectInfo(code);
  if (info.type === 'PC' && info.LTP?.includes('0-0')) {
      return "Comp Lab";
  }
  return "LH-1";
};

const processTimetable = (timetable: TimetableSlot[]) => {
   const now = new Date();
   const currentMins = now.getHours() * 60 + now.getMinutes();
   let hasLive = false;
   const processed = timetable.map((slot) => {
      const [start, end] = slot.time.split('-');
      const [sH, sM] = start.split(':').map(Number);
      const [eH, eM] = end.split(':').map(Number);
      const sTotal = sH * 60 + sM;
      const eTotal = eH * 60 + eM;
      let status = 'UPCOMING';
      if (currentMins >= sTotal && currentMins < eTotal) {
          status = 'LIVE';
          hasLive = true;
      } else if (currentMins >= eTotal) status = 'COMPLETED';
      return { ...slot, status, sTotal, eTotal };
   });
   if (!hasLive) {
      const nextIdx = processed.findIndex((s) => s.status === 'UPCOMING');
      if (nextIdx !== -1) processed[nextIdx].status = 'NEXT';
   }
   return processed;
};

const DashboardHome = ({ student, barData, chartOptions, timetableToday, broadcasts = [] }: any) => {
  const processedTimetable = processTimetable(timetableToday);
  const filteredBroadcasts = broadcasts.filter((b: BroadcastMessage) => 
    b.type === 'GROUP' || (b.type === 'DIRECT' && b.recipient === student.student_id)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Profile Banner */}
      <div className="bg-white dark:bg-zinc-900 border-l-4 border-l-indigo-500 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 p-8 flex flex-col md:flex-row justify-between items-start gap-8 relative overflow-hidden group hover:shadow-md transition-all duration-300">
        <div className="relative z-10 flex-1">
          <div className="flex items-center gap-3 mb-4">
             <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-[10px] font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-widest border border-indigo-100 dark:border-indigo-800">
               Student Node
             </span>
             <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Active Session
             </span>
          </div>
          <h1 className="text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-50 mb-2 tracking-tight">{student.full_name}</h1>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
            <GraduationCap size={18} className="text-zinc-400" /> Computer Science • Batch 2027
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8 pt-8 border-t-2 border-zinc-50 dark:border-zinc-800/50">
            {[
                { label: 'Enrollment', value: formatEnrollment(student.student_id) },
                { label: 'Roll No.', value: formatRollNumber(student.roll_number) },
                { label: 'Current Sem', value: 'Semester 6' }
            ].map((item, i) => (
                <div key={i}>
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">{item.label}</p>
                    <p className="text-base font-mono font-bold text-zinc-700 dark:text-zinc-200">{item.value}</p>
                </div>
            ))}
            <div>
               <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Status</p>
               <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-100 dark:border-emerald-900/30">
                 On Track
               </span>
            </div>
          </div>
        </div>
        <div className="shrink-0">
           <div className="w-32 h-32 rounded-xl border-4 border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 overflow-hidden shadow-inner relative group-hover:scale-105 transition-transform duration-500">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${student.student_id}`} alt="Profile" className="w-full h-full object-cover" />
           </div>
        </div>
      </div>
      
      {/* Insight Strip */}
      <div className="flex items-center gap-4 p-5 bg-amber-50 dark:bg-amber-900/10 border-l-4 border-amber-500 rounded-r-lg shadow-sm">
        <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-full">
            <Lightbulb className="text-amber-600 dark:text-amber-400" size={18} />
        </div>
        <p className="text-xs text-amber-900 dark:text-amber-200 leading-snug">
          <span className="font-bold uppercase tracking-wide mr-2">Fog Insight:</span>
          Based on MST-1 trends, you are in the <b>Top 15%</b> of your cohort. Focus on <i>Discrete Mathematics</i> lab components.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
            { 
                label: 'Attendance', 
                value: `${student.attendance_summary.attendance_percentage}%`, 
                sub: 'Target: 75%', 
                status: student.attendance_summary.attendance_percentage < 75 ? 'Critical' : 'Good Standing',
                icon: CheckCircle,
                color: 'text-emerald-500',
                border: 'border-emerald-500'
            },
            {
                label: 'Performance',
                value: student.academic_records?.["Semester_3"]?.GPA || "8.9",
                sub: 'Last Sem: 8.6',
                status: 'SGPA',
                icon: TrendingUp,
                color: 'text-indigo-500',
                border: 'border-indigo-500'
            },
            {
                label: 'Financial Ledger',
                value: `₹${student.fees_balance_inr.toLocaleString()}`,
                sub: 'Academic Year 2024-25',
                status: student.fees_balance_inr > 0 ? 'Dues Pending' : 'No Dues',
                icon: AlertOctagon,
                color: student.fees_balance_inr > 0 ? 'text-red-500' : 'text-zinc-400',
                border: 'border-red-500'
            }
        ].map((card, i) => (
            <div 
                key={i} 
                className={`bg-white dark:bg-zinc-900 rounded-lg shadow-sm border-2 border-zinc-100 dark:border-zinc-800 p-6 flex flex-col justify-between group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
                style={{ animationDelay: `${i * 100}ms` }}
            >
                <div className={`absolute top-0 left-0 w-full h-1 ${i===2 && student.fees_balance_inr <= 0 ? 'bg-zinc-300' : card.color.replace('text-', 'bg-')}`}></div>
                <div>
                    <div className="flex justify-between items-start mb-3">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">{card.label}</p>
                        <card.icon size={18} className={`${card.color} opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all`} />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-serif font-bold text-zinc-900 dark:text-white tracking-tight">{card.value}</span>
                    </div>
                </div>
                <div className="mt-6 pt-4 border-t-2 border-zinc-50 dark:border-zinc-800 flex justify-between items-center">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-zinc-50 dark:bg-zinc-800 ${card.color}`}>
                        {card.status}
                    </span>
                    <span className="text-[9px] text-zinc-400 font-mono">{card.sub}</span>
                </div>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-8">
          {/* Broadcasts */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 overflow-hidden shadow-sm">
            <SectionHeader title="Academic Broadcast" icon={Radio} accentColor="text-teal-600" action={<div className="flex items-center gap-2 px-2 py-1 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-900/30"><div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div><span className="text-[9px] font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">Live Feed</span></div>} />
            <div className="divide-y-2 divide-zinc-50 dark:divide-zinc-800/50">
              {filteredBroadcasts.map((broadcast: BroadcastMessage, i: number) => (
                <div key={broadcast.id} className="p-6 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors animate-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${i * 75}ms` }}>
                  <div className="flex items-start gap-5">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border-2 ${broadcast.type === 'DIRECT' ? 'bg-zinc-900 text-white border-zinc-700' : 'bg-white text-indigo-600 border-indigo-100 shadow-sm'}`}>
                       {broadcast.type === 'DIRECT' ? <User size={16} /> : <Users size={16} />}
                    </div>
                    <div className="flex-1">
                       <div className="flex justify-between items-start mb-1.5">
                          <h4 className="text-xs font-black uppercase text-zinc-900 dark:text-white tracking-wide">
                            {broadcast.sender}
                          </h4>
                          <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-2 py-0.5 rounded">{broadcast.time}</span>
                       </div>
                       <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium">{broadcast.message}</p>
                    </div>
                  </div>
                </div>
              ))}
              {filteredBroadcasts.length === 0 && <div className="p-12 text-center text-zinc-400 text-xs italic font-medium">No active broadcasts in the channel.</div>}
            </div>
          </div>
          
          {/* Analytics Chart */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm">
            <SectionHeader title="Performance Trend" icon={TrendingUp} accentColor="text-indigo-600" />
            <div className="p-8 h-[320px]">
              <Bar data={barData || { labels: [], datasets: [] }} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="lg:col-span-4 space-y-8">
          {/* Timetable Widget */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
             <div className="px-6 py-4 border-b-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                   <Calendar size={16} className="text-indigo-500" />
                   <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-widest">Schedule</h3>
                </div>
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-wider bg-white dark:bg-zinc-800 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700">{new Date().toLocaleDateString('en-US', { weekday: 'short' })}</span>
             </div>
             
             <div className="relative p-2">
               <div className="absolute left-8 top-4 bottom-4 w-0.5 bg-zinc-100 dark:bg-zinc-800 z-0"></div>
               <div className="relative z-10 space-y-2">
                 {processedTimetable.length > 0 ? processedTimetable.map((slot: any, i: number) => (
                     <div key={i} className={`group relative p-3 rounded-lg border-2 transition-all duration-300 ${slot.status === 'LIVE' ? 'bg-white dark:bg-zinc-900 border-indigo-500 shadow-md translate-x-1' : 'bg-transparent border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:border-zinc-200 dark:hover:border-zinc-700'}`}>
                       <div className="flex items-stretch gap-4">
                          <div className="flex flex-col items-center justify-start shrink-0 min-w-[3rem] pt-1">
                             <div className={`w-2.5 h-2.5 rounded-full mb-2 ring-4 ring-white dark:ring-zinc-900 ${slot.status === 'LIVE' ? 'bg-indigo-500 animate-pulse' : slot.status === 'COMPLETED' ? 'bg-zinc-300' : 'bg-indigo-200'}`}></div>
                             <span className="text-[9px] font-black text-zinc-400 uppercase tracking-wider">{slot.time.split('-')[0]}</span>
                          </div>
                          <div className="flex-1">
                             {slot.status === 'LIVE' && <span className="inline-block mb-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Now Active</span>}
                             <h4 className={`text-xs font-bold leading-tight mb-1.5 ${slot.status === 'COMPLETED' ? 'text-zinc-400 line-through' : 'text-zinc-900 dark:text-zinc-100'}`}>{getSubjectInfo(slot.code).name}</h4>
                             <div className="flex items-center gap-3 text-[9px] font-bold text-zinc-500 uppercase tracking-wide">
                               <span className="flex items-center gap-1"><MapPin size={10} /> {getRoomNumber(slot.code)}</span>
                             </div>
                          </div>
                       </div>
                     </div>
                 )) : (
                   <div className="text-center text-xs text-zinc-400 italic py-12">No classes scheduled.</div>
                 )}
               </div>
             </div>
          </div>

          {/* Notices Widget */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm">
            <SectionHeader title="Notice Board" icon={Megaphone} accentColor="text-zinc-600" />
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
              {MOCK_NOTICES.map((notice, i) => (
                <div key={i} className="p-5 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${notice.type === 'Urgent' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-zinc-100 text-zinc-500 border-zinc-200'}`}>{notice.type}</span>
                    <span className="text-[9px] text-zinc-400 font-mono font-bold">{notice.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-1 group-hover:text-indigo-600 transition-colors line-clamp-2">{notice.title}</h4>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AcademicRecordView = ({ student, barData, chartOptions }: any) => {
  const [selectedSemester, setSelectedSemester] = useState<string>("Semester_3");
  const assessmentData = student.academic_records[selectedSemester] || {};

  // Helper for generating detailed scores (Mock logic)
  const generateDetailedMarks = (subjectCode: string, overallPerformance: number) => {
    // Deterministic mock data generation
    const seed = subjectCode.charCodeAt(0) + overallPerformance;
    const m1 = Math.min(20, Math.floor(overallPerformance * 0.2 + (seed % 5)));
    const m2 = Math.min(20, Math.floor(overallPerformance * 0.2 + ((seed + 1) % 5)));
    const m3 = Math.min(20, Math.floor(overallPerformance * 0.18 + ((seed + 2) % 6)));
    const est = overallPerformance - Math.max(m1, m2) - Math.max(m2, m3) + 20; // Rough adjustment
    return { msts: [m1, m2, m3], est: Math.min(60, Math.floor(overallPerformance * 0.6)), theoryTotal: overallPerformance };
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      
      {/* Control Bar */}
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg shadow-sm">
         <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400">
              <TrendingUp size={24} />
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-white uppercase tracking-tight">Performance Index</h2>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Detailed breakdown of academic scores</p>
            </div>
         </div>
         <div className="relative">
            <select 
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="appearance-none pl-5 pr-12 py-3 bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-black text-zinc-700 dark:text-zinc-200 uppercase tracking-wider focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all cursor-pointer hover:border-zinc-300"
            >
               <option value="Semester_1">Semester 1</option>
               <option value="Semester_2">Semester 2</option>
               <option value="Semester_3">Semester 3</option>
            </select>
            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-zinc-900 text-white p-8 rounded-lg shadow-lg border border-zinc-800 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 rounded-full blur-[60px] opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Semester SGPA</p>
                <div className="flex items-end gap-3 mt-4 relative z-10">
                   <h3 className="text-5xl font-serif font-bold tracking-tighter">{student.academic_records?.[selectedSemester]?.GPA || "8.9"}</h3>
                   <span className="text-sm font-bold text-zinc-500 mb-2">/ 10.0</span>
                </div>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-sm border-2 border-zinc-100 dark:border-zinc-800 flex items-center justify-between group hover:border-zinc-300 transition-colors">
                <div>
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Enrollment ID</p>
                  <h3 className="text-2xl font-mono font-bold text-zinc-900 dark:text-white mt-2">{formatEnrollment(student.student_id)}</h3>
                </div>
                <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-full group-hover:scale-110 transition-transform">
                    <AwardIcon size={32} className="text-zinc-300 dark:text-zinc-600 group-hover:text-indigo-500 transition-colors" />
                </div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 p-8">
             <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest mb-8">Subject-wise Marks Distribution</h4>
             <div className="h-[280px]">
                <Bar 
                  data={{ 
                    labels: Object.keys(assessmentData).filter(k => k !== 'GPA'), 
                    datasets: [ 
                        { label: 'Obtained', data: Object.keys(assessmentData).filter(k => k !== 'GPA').map(sub => (assessmentData[sub] as SubjectMarks).marks_obtained), backgroundColor: '#6366f1', borderRadius: 4, barThickness: 40 }, 
                        { label: 'Maximum', data: Object.keys(assessmentData).filter(k => k !== 'GPA').map(() => 100), backgroundColor: '#f4f4f5', borderRadius: 4, barThickness: 40 } 
                    ] 
                  }} 
                  options={{
                    ...chartOptions,
                    scales: {
                      ...chartOptions.scales,
                      y: { ...chartOptions.scales.y, grid: { color: '#f4f4f5' } },
                      x: { ...chartOptions.scales.x, grid: { display: false } }
                    }
                  }} 
                />
             </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg p-8 sticky top-24">
            <div className="flex items-center gap-3 mb-8 pb-6 border-b-2 border-zinc-100 dark:border-zinc-800">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded">
                <Calculator className="text-indigo-500" size={20} />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-white">Grading Schema</h3>
            </div>
            <div className="space-y-8">
              <div>
                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-2">Formative Assessment (40%)</p>
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 leading-relaxed">Best of 3 Mid-Semester Tests (MSTs) are considered. Each MST is scaled to 20 marks.</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-2">Summative Assessment (60%)</p>
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 leading-relaxed">End Semester Theory (EST) examination contributes the remaining 60 marks.</p>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg border-2 border-zinc-100 dark:border-zinc-800">
                <p className="font-mono text-[10px] text-zinc-600 dark:text-zinc-300 font-bold text-center tracking-wide">Final = (Best 2 MST) + EST</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
         <div className="px-8 py-6 border-b-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50">
            <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest">Detailed Scorecard</h3>
         </div>
         <div className="overflow-x-auto">
           <table className="w-full text-left text-xs">
             <thead className="bg-white dark:bg-zinc-900 border-b-2 border-zinc-100 dark:border-zinc-800">
               <tr>
                 <th className="px-8 py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Code</th>
                 <th className="px-8 py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Subject</th>
                 <th className="px-6 py-4 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">MST 1</th>
                 <th className="px-6 py-4 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">MST 2</th>
                 <th className="px-6 py-4 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">EST</th>
                 <th className="px-8 py-4 text-right font-black text-zinc-400 uppercase tracking-widest text-[10px]">Total</th>
                 <th className="px-8 py-4 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">Grade</th>
               </tr>
             </thead>
             <tbody className="divide-y-2 divide-zinc-50 dark:divide-zinc-800">
                {Object.entries(assessmentData).map(([subjectCode, data]: any, idx) => {
                   if (subjectCode === 'GPA') return null;
                   const details = generateDetailedMarks(subjectCode, data.marks_obtained);
                   return (
                     <tr key={subjectCode} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors animate-in fade-in" style={{ animationDelay: `${idx * 50}ms` }}>
                       <td className="px-8 py-5 font-mono font-bold text-indigo-600 dark:text-indigo-400">{subjectCode}</td>
                       <td className="px-8 py-5 font-bold text-zinc-900 dark:text-zinc-100 uppercase text-[10px] tracking-wide">{getSubjectInfo(subjectCode).name}</td>
                       <td className="px-6 py-5 text-center font-mono text-zinc-500 font-medium">{details.msts[0]}</td>
                       <td className="px-6 py-5 text-center font-mono text-zinc-500 font-medium">{details.msts[1]}</td>
                       <td className="px-6 py-5 text-center font-mono text-zinc-900 dark:text-white font-bold">{details.est}</td>
                       <td className="px-8 py-5 text-right font-mono font-black text-zinc-900 dark:text-white text-sm">{data.marks_obtained}</td>
                       <td className="px-8 py-5 text-center">
                         <span className={`px-2.5 py-1 rounded text-[10px] font-black ${data.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-600'}`}>{data.grade}</span>
                       </td>
                     </tr>
                   );
                })}
             </tbody>
           </table>
         </div>
      </div>
    </div>
  );
};

// --- ATTENDANCE LOG VIEW ---
const AttendanceLogView = ({ student }: { student: Student }) => {
  const [selectedMonth, setSelectedMonth] = useState('December');
  
  // Deterministic Mock Data Generation for Attendance
  const attendanceData = useMemo(() => {
    const subjects = Object.keys(student.subject_teacher_ids || {});
    return subjects.map((code, index) => {
      const info = getSubjectInfo(code);
      // Seed random with code length + index for consistency
      const seed = code.length + index; 
      const conducted = 40 + (seed % 10);
      const attended = Math.floor(conducted * (0.65 + ((seed % 40) / 100))); // Random between 65% and 100%
      const percentage = Math.round((attended / conducted) * 100);
      return {
        code,
        name: info.name,
        conducted,
        attended,
        percentage
      };
    });
  }, [student]);

  const chartData = useMemo(() => {
    return {
      labels: attendanceData.map(d => d.code),
      datasets: [{
        label: 'Attendance %',
        data: attendanceData.map(d => d.percentage),
        backgroundColor: attendanceData.map(d => {
          if (d.percentage >= 75) return '#10b981'; // Emerald 500
          if (d.percentage >= 60) return '#f59e0b'; // Amber 500
          return '#ef4444'; // Red 500
        }),
        borderRadius: 4,
        barThickness: 30,
      }]
    };
  }, [attendanceData]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 10,
        cornerRadius: 4,
        displayColors: false,
      }
    },
    scales: {
      y: { 
        min: 0, 
        max: 100, 
        grid: { color: '#27272a20' },
        ticks: { font: { size: 10 } }
      },
      x: { 
        grid: { display: false },
        ticks: { font: { size: 10, family: 'monospace' } }
      }
    }
  };

  const monthlyBreakdown = attendanceData.slice(0, 3); // Just show first 3 for the sidebar demo

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      
      {/* Header */}
      <div className="flex flex-col gap-2 mb-8 bg-white dark:bg-zinc-900 p-6 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm">
        <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">Attendance Log</h2>
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/10 px-2.5 py-1 rounded border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Live Sync Pulse
           </span>
           <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono border-l-2 border-zinc-200 pl-3">Integrity: Verified Institutional Node</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Main Content (Table + Chart) */}
         <div className="lg:col-span-8 space-y-8">
            
            {/* Table */}
            <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm overflow-hidden">
               <div className="px-8 py-5 border-b-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center gap-3">
                 <div className="p-2 bg-white dark:bg-zinc-900 rounded border border-zinc-200 dark:border-zinc-700">
                    <BookOpen size={16} className="text-zinc-500" />
                 </div>
                 <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest">Subject-Wise Cumulative Ledger</h3>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead className="bg-white dark:bg-zinc-900 border-b-2 border-zinc-100 dark:border-zinc-800">
                     <tr>
                       <th className="px-8 py-5 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Course Code</th>
                       <th className="px-8 py-5 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Instructional Units</th>
                       <th className="px-6 py-5 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">Conducted</th>
                       <th className="px-6 py-5 text-center font-black text-zinc-400 uppercase tracking-widest text-[10px]">Attended</th>
                       <th className="px-8 py-5 text-right font-black text-zinc-400 uppercase tracking-widest text-[10px]">Percentage</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y-2 divide-zinc-50 dark:divide-zinc-800">
                     {attendanceData.map((row, i) => (
                       <tr key={row.code} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors animate-in fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                         <td className="px-8 py-5 font-mono font-bold text-indigo-600 dark:text-indigo-400">{row.code}</td>
                         <td className="px-8 py-5 font-bold text-zinc-900 dark:text-zinc-100 uppercase text-[10px] tracking-wide">{row.name}</td>
                         <td className="px-6 py-5 text-center font-mono text-zinc-500 font-medium">{row.conducted}</td>
                         <td className="px-6 py-5 text-center font-mono text-zinc-900 dark:text-white font-bold">{row.attended}</td>
                         <td className="px-8 py-5 text-right">
                           <span className={`px-2.5 py-1 rounded text-[10px] font-black ${
                             row.percentage >= 75 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/10' :
                             row.percentage >= 60 ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/10' :
                             'text-red-600 bg-red-50 dark:bg-red-900/10'
                           }`}>
                             {row.percentage.toFixed(1)}%
                           </span>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
               <div className="px-6 py-3 bg-zinc-50 dark:bg-zinc-950 border-t-2 border-zinc-100 dark:border-zinc-800 text-center">
                 <p className="text-[9px] text-zinc-400 uppercase tracking-widest flex items-center justify-center gap-2 font-bold">
                   <Info size={12} /> Data visibility is synchronized with faculty input records.
                 </p>
               </div>
            </div>

            {/* Chart */}
            <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm p-8">
               <div className="flex items-center gap-3 mb-8">
                 <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded">
                    <BarChart3 size={16} className="text-zinc-500" />
                 </div>
                 <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest">Scholastic Attendance Matrix</h3>
               </div>
               <div className="h-[300px] w-full">
                 <Bar data={chartData} options={chartOptions} />
               </div>
            </div>
         </div>

         {/* Sidebar Widgets */}
         <div className="lg:col-span-4 space-y-8">
            
            {/* Matrix Archives */}
            <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm p-6">
               <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-zinc-100 dark:border-zinc-800">
                  <Clock size={18} className="text-zinc-400" />
                  <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest">Matrix Archives</h3>
               </div>
               <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-2">Retrieval Period (Month)</label>
                    <div className="relative">
                       <select 
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider focus:outline-none focus:border-zinc-400 appearance-none transition-colors"
                       >
                         <option>January</option>
                         <option>February</option>
                         <option>November</option>
                         <option>December</option>
                       </select>
                       <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    </div>
                  </div>
                  <button className="w-full py-3.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg">
                    <RefreshCw size={14} /> Retrieve Data
                  </button>
               </div>
            </div>

            {/* Monthly Breakdown */}
            <div className="bg-white dark:bg-zinc-900 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm p-6">
               <div className="mb-6">
                  <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Monthly Breakdown: {selectedMonth}</h3>
               </div>
               <div className="space-y-4">
                  {monthlyBreakdown.map((item, i) => (
                    <div key={item.code} className="p-4 bg-zinc-50 dark:bg-zinc-950/50 border-l-[3px] border-zinc-200 dark:border-zinc-800 rounded-r-lg relative overflow-hidden group hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors animate-in slide-in-from-right-4" style={{ animationDelay: `${i * 100}ms` }}>
                       <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'} transition-all group-hover:w-1.5`}></div>
                       <div className="flex justify-between items-start mb-2">
                          <span className="text-[9px] font-mono font-bold text-zinc-400">{item.code}</span>
                          <span className={`text-[10px] font-black ${item.percentage >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>{item.percentage.toFixed(1)}%</span>
                       </div>
                       <h4 className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wide truncate mb-3">{item.name}</h4>
                       
                       <div className="flex justify-between items-end text-[9px] text-zinc-500 font-mono mb-1.5">
                          <span>Units: {Math.floor(item.conducted * 0.2)}</span> 
                          <span>Attended: {Math.floor(item.attended * 0.2)}</span>
                       </div>
                       <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div className={`h-full ${item.percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${item.percentage}%` }}></div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

         </div>
      </div>
    </div>
  );
};

// --- COURSE LIBRARY VIEW ---
const CourseLibraryView = () => {
  const [selectedBranch, setSelectedBranch] = useState("IT");
  const [selectedSemester, setSelectedSemester] = useState("Semester_1");

  const branches = Object.keys(CURRICULUM_DATA);
  const semesters = Object.keys(CURRICULUM_DATA[selectedBranch as keyof typeof CURRICULUM_DATA] || {});
  
  const currentModules = (CURRICULUM_DATA as any)[selectedBranch]?.[selectedSemester] || [];

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-zinc-900 p-8 rounded-lg border-2 border-zinc-100 dark:border-zinc-800 shadow-sm">
         <div>
            <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white mb-2">Course Library</h2>
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Institutional Curriculum Registry</p>
         </div>
         <div className="flex gap-4">
            <div className="relative">
               <select 
                 value={selectedBranch}
                 onChange={(e) => { setSelectedBranch(e.target.value); setSelectedSemester("Semester_1"); }}
                 className="appearance-none pl-5 pr-12 py-3 bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-black text-zinc-700 dark:text-zinc-300 uppercase tracking-wider focus:outline-none focus:border-indigo-500 hover:border-zinc-300 cursor-pointer transition-colors"
               >
                 {branches.map(b => <option key={b} value={b}>{b} Engineering</option>)}
               </select>
               <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>
            <div className="relative">
               <select 
                 value={selectedSemester}
                 onChange={(e) => setSelectedSemester(e.target.value)}
                 className="appearance-none pl-5 pr-12 py-3 bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-black text-zinc-700 dark:text-zinc-300 uppercase tracking-wider focus:outline-none focus:border-indigo-500 hover:border-zinc-300 cursor-pointer transition-colors"
               >
                 <option value="Semester_1">Semester 1</option>
                 <option value="Semester_2">Semester 2</option>
                 <option value="Semester_3">Semester 3</option>
                 <option value="Semester_4">Semester 4</option>
               </select>
               <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>
         </div>
      </div>

      {/* Module List */}
      <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg overflow-hidden shadow-sm">
         <div className="px-8 py-5 border-b-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 flex justify-between items-center">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded">
                 <BookOpen size={16} className="text-zinc-500" />
               </div>
               <h3 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-widest">Registry: {selectedBranch} - {selectedSemester.replace('_', ' ')}</h3>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full border border-zinc-200 dark:border-zinc-700">
               <span className="text-[9px] font-black uppercase text-zinc-600 dark:text-zinc-400">{currentModules.length} Modules Active</span>
            </div>
         </div>

         <div className="divide-y-2 divide-zinc-50 dark:divide-zinc-800/50">
            {currentModules.map((module: any, i: number) => (
              <div key={module.code} className="p-8 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-in fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                 <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                       <span className="text-xs font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest bg-amber-50 dark:bg-amber-900/10 px-2 py-0.5 rounded border border-amber-100 dark:border-amber-900/30">{module.code}</span>
                       <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700 uppercase tracking-wider">{module.type}</span>
                       <span className="text-[10px] font-mono font-bold text-zinc-400">LTP: {module.LTP}</span>
                    </div>
                    <h4 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{module.name}</h4>
                 </div>
                 
                 <div className="flex items-center gap-4 shrink-0">
                    <span className="px-4 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800/30">
                       {module.credits} Credits
                    </span>
                    <a 
                       href="https://www.ietdavv.edu.in/index.php/academics/syllabus/cbcs-scheme"
                       target="_blank"
                       rel="noopener noreferrer"
                       className="flex items-center gap-2 px-6 py-2 rounded-lg border-2 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 dark:hover:bg-zinc-100 dark:hover:text-zinc-900 dark:hover:border-zinc-100 text-[10px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95"
                    >
                       <FileText size={14} /> Syllabus
                    </a>
                 </div>
              </div>
            ))}
            {currentModules.length === 0 && (
               <div className="p-16 text-center text-zinc-400 italic text-sm font-medium">
                  Curriculum data for this semester is currently being indexed by the administration.
               </div>
            )}
         </div>
      </div>
    </div>
  );
};

// --- DIGILOCKER VIEW ---
const DigiLockerView = ({ student }: { student: Student }) => {
  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 border-l-[6px] border-l-amber-500 rounded-lg shadow-sm overflow-hidden">
        <SectionHeader title="Verified Institutional Repository" icon={FileText} />
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {student.documents.length > 0 ? student.documents.map((doc: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-6 border-2 border-zinc-100 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-600 transition-all group cursor-pointer bg-zinc-50/50 dark:bg-zinc-950/50 rounded-xl hover:shadow-md hover:-translate-y-1 duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white dark:bg-zinc-800 flex items-center justify-center rounded-full border-2 border-zinc-200 dark:border-zinc-700 shadow-sm group-hover:border-amber-400 transition-colors">
                  <File className="text-zinc-400 group-hover:text-amber-500 transition-colors" size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-500 transition-colors">{doc.file_name}</h4>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mt-0.5">{doc.uploaded_at} • {doc.type}</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all">
                  <Download size={14} />
              </div>
            </div>
          )) : (
            <div className="col-span-2 p-12 text-center text-zinc-400 text-xs italic border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/50">
              No records retrieved from the vault.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- STUDENT SCHOLARSHIP VIEW ---
const StudentScholarshipView = ({ student }: { student: Student }) => {
  const [docs, setDocs] = useState([
    { id: '1', name: 'Income Certificate', type: 'DigiLocker', status: 'Verified', date: '2025-01-15' },
    { id: '2', name: 'Caste Certificate', type: 'Manual', status: 'Verified', date: '2025-01-16' },
  ]);
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [queryForm, setQueryForm] = useState({ subject: '', description: '' });

  const scholarshipDetails = {
    name: 'Post-Matric SC/ST/OBC Merit Scholarship',
    purpose: 'Financial aid for students with academic excellence in higher education under the State Scholarship Portal (SSP).',
    status: 'Verified',
    sanctionedAmount: '₹45,000'
  };

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newDoc = {
        id: Date.now().toString(),
        name: file.name,
        type: 'Manual',
        status: 'Under Verification',
        date: new Date().toISOString().split('T')[0]
      };
      setDocs(prev => [newDoc, ...prev]);
      alert("Document uploaded. Triggering verification process with Scholarship Admin.");
    }
  };

  const handleDigiLocker = () => {
    const newDoc = {
      id: Date.now().toString(),
      name: 'Residential Certificate (DigiLocker)',
      type: 'DigiLocker',
      status: 'Verified',
      date: new Date().toISOString().split('T')[0]
    };
    setDocs(prev => [newDoc, ...prev]);
    alert("DigiLocker Integration: Document retrieved and auto-verified.");
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Scholarship query submitted to Admin Section.\n\nSubject: ${queryForm.subject}`);
    setQueryForm({ subject: '', description: '' });
    setIsQueryModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300 relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Repository */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Repository Actions */}
          <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden">
             <SectionHeader title="Scholarship Repository" icon={FileCheck} />
             <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                   <button
                     onClick={handleDigiLocker}
                     className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-amber-200 dark:border-amber-900/30 hover:border-amber-400 dark:hover:border-amber-600 bg-amber-50 dark:bg-amber-900/5 rounded-2xl transition-all group"
                   >
                      <div className="w-14 h-14 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center mb-5 shadow-sm group-hover:scale-110 transition-transform ring-4 ring-amber-100 dark:ring-amber-900/20">
                         <Download className="text-amber-500" size={24} />
                      </div>
                      <span className="text-xs font-black uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Pull via DigiLocker</span>
                      <p className="text-[9px] text-zinc-500 mt-2 uppercase font-bold tracking-wide">Instant Auto-Verification</p>
                   </button>

                   <div className="relative">
                      <label className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 bg-zinc-50 dark:bg-zinc-800/30 rounded-2xl transition-all cursor-pointer group h-full">
                         <div className="w-14 h-14 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center mb-5 shadow-sm group-hover:scale-110 transition-transform ring-4 ring-zinc-100 dark:ring-zinc-700">
                            <Upload className="text-zinc-500" size={24} />
                         </div>
                         <span className="text-xs font-black uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Manual Document Upload</span>
                         <p className="text-[9px] text-zinc-500 mt-2 uppercase font-bold text-center tracking-wide">PDF/JPG • Status: Under Verification</p>
                         <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleManualUpload} />
                      </label>
                   </div>
                </div>

                <div className="space-y-4">
                   <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest border-b-2 border-zinc-100 dark:border-zinc-800 pb-2">Submitted Documents</p>
                   {docs.map(doc => (
                     <div key={doc.id} className="flex items-center justify-between p-5 bg-zinc-50 dark:bg-zinc-950/50 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg group hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                        <div className="flex items-center gap-4">
                           <div className={`w-10 h-10 rounded-lg flex items-center justify-center border-2 ${doc.type === 'DigiLocker' ? 'bg-zinc-900 border-zinc-700 text-amber-400' : 'bg-white border-zinc-200 text-zinc-500'}`}>
                              {doc.type === 'DigiLocker' ? <ShieldCheck size={20} /> : <FileText size={20} />}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{doc.name}</p>
                              <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">{doc.type} • {doc.date}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <span className={`px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${doc.status === 'Verified' ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' : 'bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'}`}>
                              {doc.status}
                           </span>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* Right Column: Profile & Actions */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden sticky top-24">
              <SectionHeader title="Scholarship Profile" icon={ShieldQuestion} />
              <div className="p-6">
                 <div className="space-y-8">
                    <div className="p-5 bg-zinc-50 dark:bg-zinc-950 border-l-4 border-zinc-400 dark:border-zinc-600 rounded-r-lg">
                       <p className="text-[10px] font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-widest mb-1.5">Institutional Status: Pre-Sanctioned</p>
                       <p className="text-[9px] text-zinc-500 italic font-medium">Entered by Scholarship Administration Node.</p>
                    </div>
                    
                    <div className="space-y-4">
                       <div>
                          <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-2">Scholarship Scheme</label>
                          <p className="text-sm font-serif font-bold text-zinc-900 dark:text-white leading-tight">{scholarshipDetails.name}</p>
                       </div>
                       <div>
                          <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-2">Purpose / Details</label>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">{scholarshipDetails.purpose}</p>
                       </div>
                    </div>

                    <div className="pt-6 border-t-2 border-zinc-100 dark:border-zinc-800">
                       <button
                         onClick={() => setIsQueryModalOpen(true)}
                         className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95"
                       >
                          <MessageSquare size={14} /> Generate Query
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </div>

      </div>

      {/* Query Modal */}
      {isQueryModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800 scale-95 animate-in zoom-in-95 duration-300">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                 <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                    <RadioReceiver size={16} className="text-teal-600"/> Admin Communication Node
                 </h3>
                 <button onClick={() => setIsQueryModalOpen(false)} className="text-zinc-400 hover:text-red-500 transition-colors p-1"><X size={18} /></button>
              </div>
              <form onSubmit={handleQuerySubmit} className="p-8 space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Query Subject</label>
                    <input 
                      type="text"
                      required
                      value={queryForm.subject}
                      onChange={(e) => setQueryForm({...queryForm, subject: e.target.value})}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 px-4 py-3 text-sm focus:border-teal-500 outline-none rounded-lg font-medium text-zinc-900 dark:text-zinc-100 transition-colors"
                      placeholder="e.g. Delay in Fund Sanction"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Detailed Description</label>
                    <textarea 
                      required
                      value={queryForm.description}
                      onChange={(e) => setQueryForm({...queryForm, description: e.target.value})}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border-2 border-zinc-200 dark:border-zinc-800 px-4 py-3 text-sm h-32 focus:border-teal-500 outline-none rounded-lg font-medium text-zinc-900 dark:text-zinc-100 resize-none transition-colors"
                      placeholder="Explain your concern regarding the scholarship..."
                    ></textarea>
                 </div>
                 <button type="submit" className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black uppercase tracking-[0.2em] text-[10px] rounded-lg hover:opacity-90 transition-all shadow-md active:scale-95">
                    Dispatch to Scholarship Section
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

// --- FACULTY FEEDBACK VIEW ---
const FacultyFeedbackView = ({ student, feedbackData = [], onSubmit }: { student: Student, feedbackData?: FeedbackSubmission[], onSubmit?: (sub: FeedbackSubmission) => void }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [ratings, setRatings] = useState<FeedbackRating>({ clarity: 0, explanation: 0, punctuality: 0, timeliness: 0, engagement: 0 });
  
  const subjectList = Object.keys(student.subject_teacher_ids || {});

  const parameters = [ 
    { key: 'clarity', label: 'Instructional Clarity' }, 
    { key: 'explanation', label: 'Conceptual Rigor' }, 
    { key: 'punctuality', label: 'Academic Discipline' }, 
    { key: 'timeliness', label: 'Assessment Turnover' }, 
    { key: 'engagement', label: 'Peer Engagement' } 
  ];

  const handleRating = (key: keyof FeedbackRating, score: number) => {
    setRatings(prev => ({ ...prev, [key]: score }));
  };

  const isSubmitted = (subj: string) => {
    return feedbackData.some(fb => fb.studentId === student.student_id && fb.subject === subj);
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubject(e.target.value);
    setRatings({ clarity: 0, explanation: 0, punctuality: 0, timeliness: 0, engagement: 0 });
  };

  const submitFeedback = () => {
    if (!selectedSubject || !onSubmit) return;
    const teacherId = student.subject_teacher_ids[selectedSubject];
    const submission: FeedbackSubmission = {
      id: Date.now().toString(),
      studentId: student.student_id,
      teacherId,
      subject: selectedSubject,
      ratings: { ...ratings },
      timestamp: new Date().toISOString()
    };
    onSubmit(submission);
  };

  const canSubmit = selectedSubject && (Object.values(ratings) as number[]).every(r => r > 0) && !isSubmitted(selectedSubject);

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden">
        <SectionHeader title="Faculty Quality Audit" icon={MessageSquarePlus} />
        <div className="p-10">
          <div className="max-w-2xl mx-auto">
            
            {/* Subject Selection */}
            <div className="mb-10">
              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-3">Select Target Course</label>
              <div className="relative">
                <select 
                  value={selectedSubject} 
                  onChange={handleSubjectChange}
                  className="w-full pl-5 pr-10 py-4 rounded-lg border-2 border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-amber-500 text-sm text-zinc-900 dark:text-white font-bold appearance-none transition-colors cursor-pointer"
                >
                  <option value="" className="bg-zinc-50 dark:bg-zinc-950">-- Choose Module --</option>
                  {subjectList.map(subj => (
                    <option key={subj} value={subj} className="bg-zinc-50 dark:bg-zinc-950">
                      {subj} - {getSubjectInfo(subj).name} {isSubmitted(subj) ? '(Audit Logged)' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={16} />
              </div>
              {selectedSubject && (
                <p className="mt-3 text-xs text-zinc-500 flex items-center gap-2 animate-in fade-in">
                  Resource: <span className="font-bold text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">{getTeacherName(student.subject_teacher_ids[selectedSubject])}</span>
                </p>
              )}
            </div>

            {/* Content Area */}
            {selectedSubject && isSubmitted(selectedSubject) && (
              <div className="bg-emerald-50 dark:bg-emerald-900/10 border-2 border-emerald-100 dark:border-emerald-900/30 p-8 rounded-xl text-center animate-in fade-in zoom-in-95 duration-300">
                <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
                <h3 className="text-xl font-bold text-emerald-800 dark:text-emerald-400">Audit Protocol Logged</h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-2 font-medium">Thank you for ensuring institutional transparency.</p>
              </div>
            )}

            {selectedSubject && !isSubmitted(selectedSubject) && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                {parameters.map((param, i) => (
                  <div key={param.key} className="bg-zinc-50 dark:bg-zinc-950/50 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700" style={{ animationDelay: `${i * 50}ms` }}>
                    <p className="text-xs font-black text-zinc-700 dark:text-zinc-300 mb-4 uppercase tracking-wide">{param.label}</p>
                    <div className="flex gap-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          key={star} 
                          onClick={() => handleRating(param.key as keyof FeedbackRating, star)}
                          className={`p-2 rounded-lg transition-all transform active:scale-90 ${
                            ratings[param.key as keyof FeedbackRating] >= star 
                              ? 'text-amber-500 bg-amber-500/10 ring-2 ring-amber-500/20' 
                              : 'text-zinc-300 dark:text-zinc-700 hover:text-amber-500/50'
                          }`}
                        >
                          <Star size={24} fill={ratings[param.key as keyof FeedbackRating] >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                
                <div className="pt-6 border-t-2 border-zinc-100 dark:border-zinc-800 flex justify-end">
                  <button 
                    onClick={submitFeedback}
                    disabled={!canSubmit}
                    className={`px-10 py-4 rounded-lg font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 ${
                      canSubmit 
                        ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-xl active:scale-95' 
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed opacity-70'
                    }`}
                  >
                    Submit Entry <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

// --- BROADCAST VIEW ---
const BroadcastView = ({ studentId, broadcasts = [] }: { studentId: string, broadcasts?: BroadcastMessage[] }) => {
  const filteredBroadcasts = broadcasts.filter(b =>
    b.type === 'GROUP' || (b.type === 'DIRECT' && b.recipient === studentId) || (b.type === 'SCHOLARSHIP_RESPONSE' && b.recipient === studentId)
  );

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-300">
      <div className="bg-white dark:bg-zinc-900 border-2 border-zinc-100 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden">
        <SectionHeader title="Channel Communication" icon={Radio} />
        <div className="divide-y-2 divide-zinc-50 dark:divide-zinc-800/50">
          {filteredBroadcasts.length > 0 ? filteredBroadcasts.map((broadcast, i) => (
            <div key={broadcast.id} className="p-8 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-all group animate-in fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-widest border rounded-md ${
                    broadcast.type === 'DIRECT' || broadcast.type === 'SCHOLARSHIP_RESPONSE'
                      ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'
                  }`}>
                    {broadcast.type === 'DIRECT' ? 'Private' : broadcast.type === 'SCHOLARSHIP_RESPONSE' ? 'Scholarship' : 'General'}
                  </span>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider">
                    {broadcast.sender}
                  </span>
                  {broadcast.role && (
                     <span className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase hidden sm:inline-block font-medium">
                       • {broadcast.role}
                     </span>
                  )}
                </div>
                <span className="text-[10px] font-mono font-bold text-zinc-400 whitespace-nowrap bg-zinc-50 dark:bg-zinc-800 px-2 py-0.5 rounded">{broadcast.time}</span>
              </div>
              <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100 mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {broadcast.subject}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-4xl font-medium">
                {broadcast.message}
              </p>
            </div>
          )) : (
            <div className="p-16 text-center text-zinc-400 text-sm italic font-medium">
              No communication logs detected in the active channel.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ activeView = 'Dashboard', student, broadcasts = [], feedbackData = [], onFeedbackSubmit }) => {
  const termData = student.academic_records?.["Semester_3"];
  const subjects = termData ? Object.keys(termData).filter(k => k !== 'GPA') : [];
  
  const barData = useMemo(() => ({ 
    labels: subjects,
    datasets: [ 
      { label: 'Marks', data: subjects.map(sub => (termData?.[sub] as SubjectMarks)?.marks_obtained || 0), backgroundColor: '#6366f1', borderRadius: 6, barThickness: 40 }, 
    ] 
  }), [subjects, termData]);

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { max: 100 } } };
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }); 
  const displayDay = (student.timetable && student.timetable[today]) ? today : "Monday"; 
  const timetableToday = student.timetable?.[displayDay] || [];

  return (
    <div className="w-full">
        {activeView === 'Dashboard' && <DashboardHome student={student} barData={barData} chartOptions={chartOptions} timetableToday={timetableToday} broadcasts={broadcasts} />}
        {activeView === 'Academic Record' && <AcademicRecordView student={student} barData={barData} chartOptions={chartOptions} />}
        {activeView === 'Attendance Log' && <AttendanceLogView student={student} />}
        {activeView === 'Course Library' && <CourseLibraryView />}
        {activeView === 'DigiLocker' && <DigiLockerView student={student} />}
        {activeView === 'Student Scholarship' && <StudentScholarshipView student={student} />}
        {activeView === 'Faculty Feedback' && <FacultyFeedbackView student={student} feedbackData={feedbackData} onSubmit={onFeedbackSubmit} />}
        {activeView === 'Broadcast' && <BroadcastView studentId={student.student_id} broadcasts={broadcasts} />}
        
        {activeView !== 'Dashboard' && activeView !== 'Academic Record' && activeView !== 'Attendance Log' && activeView !== 'Course Library' && activeView !== 'DigiLocker' && activeView !== 'Student Scholarship' && activeView !== 'Faculty Feedback' && activeView !== 'Broadcast' && (
           <div className="p-12 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg text-center bg-zinc-50/50 dark:bg-zinc-800/20 animate-in fade-in">
              <p className="text-zinc-500 dark:text-zinc-400 text-sm font-serif italic">The view "{activeView}" is currently being optimized for the new design system.</p>
           </div>
        )}
    </div>
  );
};

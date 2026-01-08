import React, { useState, useMemo } from 'react';
import { SCHOOL_DATA } from '../constants';
import { FeedbackSubmission } from '../types';
import { Star, Clock, Users, Filter, ChevronDown, ArrowUpDown, ChevronUp } from 'lucide-react';

interface FacultyControlProps {
  feedbackData?: FeedbackSubmission[];
}

interface FacultyAggregate {
  teacherId: string;
  name: string;
  subject: string;
  avgRating: number;
  count: number;
  lastUpdate: string;
  breakdown: {
    clarity: number;
    explanation: number;
    punctuality: number;
    timeliness: number;
    engagement: number;
  };
}

export const FacultyControl: React.FC<FacultyControlProps> = ({ feedbackData = [] }) => {
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);
  const [feedbackSort, setFeedbackSort] = useState<'rating' | 'count' | 'recent'>('rating');
  const [feedbackSubjectFilter, setFeedbackSubjectFilter] = useState<string>('All');

  const allSubjects = useMemo(() => Array.from(new Set(feedbackData.map(f => f.subject))), [feedbackData]);

  const processedFeedback = useMemo(() => {
    let filtered = feedbackData;
    if (feedbackSubjectFilter !== 'All') {
      filtered = filtered.filter(f => f.subject === feedbackSubjectFilter);
    }
    
    const grouped: Record<string, FeedbackSubmission[]> = {};
    filtered.forEach(fb => {
        const key = `${fb.teacherId}_${fb.subject}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(fb);
    });

    const aggregates: FacultyAggregate[] = [];
    Object.keys(grouped).forEach(key => {
        const submissions = grouped[key];
        const teacherId = submissions[0].teacherId;
        const teacherName = SCHOOL_DATA.teachers.find(t => t.teacher_id === teacherId)?.full_name || teacherId;
        const subject = submissions[0].subject;

        let totalScore = 0;
        const breakdownTotal = { clarity: 0, explanation: 0, punctuality: 0, timeliness: 0, engagement: 0 };
        
        submissions.forEach(sub => {
           const subAvg = (sub.ratings.clarity + sub.ratings.explanation + sub.ratings.punctuality + sub.ratings.timeliness + sub.ratings.engagement) / 5;
           totalScore += subAvg;
           breakdownTotal.clarity += sub.ratings.clarity;
           breakdownTotal.explanation += sub.ratings.explanation;
           breakdownTotal.punctuality += sub.ratings.punctuality;
           breakdownTotal.timeliness += sub.ratings.timeliness;
           breakdownTotal.engagement += sub.ratings.engagement;
        });

        const count = submissions.length;
        const sortedSubs = [...submissions].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        const lastUpdate = sortedSubs[0].timestamp; 

        aggregates.push({
            teacherId, name: teacherName, subject,
            avgRating: totalScore / count, count, lastUpdate,
            breakdown: {
                clarity: breakdownTotal.clarity / count,
                explanation: breakdownTotal.explanation / count,
                punctuality: breakdownTotal.punctuality / count,
                timeliness: breakdownTotal.timeliness / count,
                engagement: breakdownTotal.engagement / count,
            }
        });
    });

    return aggregates.sort((a, b) => {
        if (feedbackSort === 'rating') return b.avgRating - a.avgRating;
        if (feedbackSort === 'count') return b.count - a.count;
        if (feedbackSort === 'recent') return new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime();
        return 0;
    });

  }, [feedbackData, feedbackSubjectFilter, feedbackSort]);

  const topFaculty = processedFeedback.slice(0, 10);
  const lowRatedFaculty = processedFeedback.filter(f => f.avgRating < 3.0);

  const lastIngestion = feedbackData.length > 0 
    ? new Date(Math.max(...feedbackData.map(f => new Date(f.timestamp).getTime()))).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})
    : 'N/A';

  const getRatingColor = (rating: number) => {
    if (rating >= 4.0) return 'text-emerald-600 dark:text-emerald-400';
    if (rating >= 3.0) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getBarColor = (rating: number) => {
    if (rating >= 4.0) return 'bg-emerald-500';
    if (rating >= 3.0) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6 animate-in fade-in">
       <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-zinc-900 gap-4">
           <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                <Star className="text-amber-500 fill-amber-500" size={16} /> Faculty Feedback Analytics
              </h2>
              <div className="flex items-center gap-4 mt-2">
                 <span className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                   <Clock size={12} /> Last Ingestion: {lastIngestion}
                 </span>
                 <span className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                   <Users size={12} /> Total Responses: {feedbackData.length}
                 </span>
              </div>
           </div>
           
           <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={12} />
                <select 
                  value={feedbackSubjectFilter}
                  onChange={(e) => setFeedbackSubjectFilter(e.target.value)}
                  className="pl-9 pr-8 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-[10px] font-bold text-zinc-900 dark:text-zinc-100 focus:border-zinc-400 outline-none appearance-none shadow-sm"
                >
                  <option value="All">All Subjects</option>
                  {allSubjects.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={12} />
              </div>

              <div className="relative">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={12} />
                <select 
                  value={feedbackSort}
                  onChange={(e) => setFeedbackSort(e.target.value as any)}
                  className="pl-9 pr-8 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-[10px] font-bold text-zinc-900 dark:text-zinc-100 focus:border-zinc-400 outline-none appearance-none shadow-sm"
                >
                  <option value="rating">Sort: Rating</option>
                  <option value="count">Sort: Responses</option>
                  <option value="recent">Sort: Recent</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={12} />
              </div>
           </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-zinc-200 dark:divide-zinc-800">
          <div className="p-6 bg-white dark:bg-zinc-900">
             <h3 className="text-[11px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-6 pb-3 border-b border-zinc-100 dark:border-zinc-800">
               Top 10 Faculty (by Average Rating)
             </h3>
             <div className="space-y-4">
               {topFaculty.map((fac) => (
                 <div key={`${fac.teacherId}-${fac.subject}`} className="border border-zinc-200 dark:border-zinc-800 rounded p-5 bg-zinc-50 dark:bg-zinc-950/30 hover:shadow-sm transition-shadow">
                    <div className="flex justify-between items-start cursor-pointer" onClick={() => setExpandedFeedbackId(expandedFeedbackId === fac.teacherId ? null : fac.teacherId)}>
                       <div>
                         <h4 className="font-serif font-bold text-zinc-900 dark:text-white text-sm">{fac.name}</h4>
                         <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">{fac.subject}</p>
                         <div className="flex items-center gap-2 mt-2">
                           <span className="text-[9px] text-zinc-400 font-mono">
                             Updated: {new Date(fac.lastUpdate).toLocaleDateString()}
                           </span>
                           {expandedFeedbackId === fac.teacherId ? <ChevronUp size={12} className="text-zinc-500" /> : <ChevronDown size={12} className="text-zinc-400" />}
                         </div>
                       </div>
                       <div className="text-right">
                         <div className={`flex items-center justify-end gap-1 font-black text-xl ${getRatingColor(fac.avgRating)}`}>
                           {fac.avgRating.toFixed(1)} <Star size={16} fill="currentColor" />
                         </div>
                         <p className="text-[9px] text-zinc-400 mt-1">{fac.count} Responses</p>
                       </div>
                    </div>
                    {expandedFeedbackId === fac.teacherId && (
                      <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3 animate-in slide-in-from-top-2">
                        {Object.entries(fac.breakdown).map(([key, val]) => (
                          <div key={key} className="flex items-center gap-3">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase w-24">{key}</span>
                            <div className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                              <div className={`h-full ${getBarColor(val as number)}`} style={{ width: `${((val as number) / 5) * 100}%` }}></div>
                            </div>
                            <span className="text-[9px] font-mono text-zinc-900 dark:text-white w-6 text-right">{(val as number).toFixed(1)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                 </div>
               ))}
               {topFaculty.length === 0 && <p className="text-xs text-zinc-400 italic text-center py-8">No data available.</p>}
             </div>
          </div>

          <div className="p-6 bg-red-50 dark:bg-red-900/5">
             <h3 className="text-[11px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest mb-6 pb-3 border-b border-red-100 dark:border-red-900/20">
               Faculty Below Rating Threshold (&lt; 3.0)
             </h3>
             <div className="space-y-4">
               {lowRatedFaculty.map((fac) => (
                 <div key={`${fac.teacherId}-${fac.subject}`} className="border border-red-200 dark:border-red-900/30 rounded p-5 bg-white dark:bg-zinc-900 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                       <div>
                         <div className="flex items-center gap-2">
                            <h4 className="font-bold text-zinc-900 dark:text-white text-sm">{fac.name}</h4>
                            <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/40 text-[8px] font-black text-red-600 dark:text-red-300 uppercase rounded tracking-wider flex items-center gap-1">
                              Alert
                            </span>
                         </div>
                         <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">{fac.subject}</p>
                         <span className="text-[9px] text-zinc-400 font-mono block mt-2">
                           Updated: {new Date(fac.lastUpdate).toLocaleDateString()}
                         </span>
                       </div>
                       <div className="text-right">
                         <div className="flex items-center justify-end gap-1 font-black text-xl text-red-600 dark:text-red-400">
                           {fac.avgRating.toFixed(1)} <Star size={16} fill="currentColor" />
                         </div>
                         <p className="text-[9px] text-zinc-400 mt-1">{fac.count} Responses</p>
                       </div>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-red-50 dark:border-zinc-800">
                       {Object.entries(fac.breakdown).map(([key, val]) => (
                          <div key={key} className="flex items-center gap-3">
                             <span className="text-[8px] font-bold text-zinc-400 uppercase w-20 truncate">{key}</span>
                             <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                <div className={`h-full ${(val as number) < 3 ? 'bg-red-500' : 'bg-zinc-300 dark:bg-zinc-600'}`} style={{ width: `${((val as number) / 5) * 100}%` }}></div>
                             </div>
                             <span className={`text-[8px] font-mono w-4 text-right ${(val as number) < 3 ? 'text-red-600 font-bold' : 'text-zinc-400'}`}>{(val as number).toFixed(1)}</span>
                          </div>
                       ))}
                    </div>
                 </div>
               ))}
               {lowRatedFaculty.length === 0 && <p className="text-xs text-zinc-400 italic text-center py-8">No faculty below threshold.</p>}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
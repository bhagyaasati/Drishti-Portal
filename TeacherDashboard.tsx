
import React, { useState, useMemo, useRef } from 'react';
import { MOCK_TEACHER, SCHOOL_DATA, MOCK_FACULTY_TIMETABLE } from '../constants';
import { Calendar, Send, Clock, AlertCircle, X, CheckCircle2, MapPin, FlaskConical, MessageSquare, Plus, Edit2, Users, FileText, Upload, ClipboardCheck, ChevronDown, FileSpreadsheet, Save } from 'lucide-react';
import { BroadcastMessage, FacultyTimetableSlot, FacultyTimetable } from '../types';
import { driveSync, DriveModule } from '../services/StorageService';

interface TeacherDashboardProps {
  activeView?: string;
  onBroadcast?: (broadcast: BroadcastMessage) => void;
  onViewChange?: (view: string) => void;
  broadcasts?: BroadcastMessage[];
  timetable?: FacultyTimetable;
  onTimetableUpdate?: (timetable: FacultyTimetable) => void;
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

const formatEnrollment = (id: string) => {
  if (!id) return 'DE23000';
  const num = id.split('-')[1] || '001';
  return `DE23${num.padStart(3, '0')}`;
};

const formatRollNumber = (roll: number) => {
  if (roll === undefined || roll === null) return '23-C-0000';
  return `23-C-${(1000 + roll).toString()}`;
};

const formatAcademicTime = (timeRange: string) => {
  if (!timeRange || !timeRange.includes('-')) return '00:00 AM - 00:00 AM';
  const [start, end] = timeRange.split('-');
  const formatTime = (t: string) => {
    if (!t || !t.includes(':')) return '00:00 AM';
    const [hStr, mStr] = t.split(':');
    const h = parseInt(hStr) || 0;
    const m = parseInt(mStr) || 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${ampm}`;
  };
  return `${formatTime(start)} - ${formatTime(end)}`;
};

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  activeView, 
  onBroadcast, 
  onViewChange, 
  broadcasts = [],
  timetable = MOCK_FACULTY_TIMETABLE,
  onTimetableUpdate
}) => {
  const rawTeacher = SCHOOL_DATA.teachers[0]; 
  
  const teacherClasses = [
    { id: 'c1', className: 'BE-CS-A', subject: 'Mathematics', semester: '6th' },
    { id: 'c2', className: 'BE-CS-B', subject: 'Computer Science', semester: '6th' },
    { id: 'c3', className: 'BE-IT-A', subject: 'Data Structures', semester: '4th' },
  ];

  const today = useMemo(() => new Date().toLocaleDateString('en-US', { weekday: 'long' }), []);
  const todaySlots = useMemo(() => {
    return timetable.slots
      .filter(slot => slot.day === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [timetable, today]);

  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [recipientType, setRecipientType] = useState<any>('Class');
  const [recipientValue, setRecipientValue] = useState('');

  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [isLabEditModalOpen, setIsLabEditModalOpen] = useState(false);
  
  // Attendance & Marks State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [isMarksDropdownOpen, setIsMarksDropdownOpen] = useState(false);
  const [marksConfig, setMarksConfig] = useState<{ type: 'MST' | 'END_SEM', no?: number }>({ type: 'MST', no: 1 });
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkAttendance, setBulkAttendance] = useState<Record<string, 'present'|'absent'|'leave'>>({});
  const [bulkMarks, setBulkMarks] = useState<Record<string, { obtained: string, max: string }>>({});
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [labForm, setLabForm] = useState({
    block: 'A',
    classBatch: 'BE-CS-A',
    subject: 'Advanced Physics Lab',
    day: today as any,
    time: '09:00-10:00',
    remarks: ''
  });
  const [labBroadcastAudience, setLabBroadcastAudience] = useState('All Students');
  const [labBroadcastMessage, setLabBroadcastMessage] = useState('');

  const getStudentsForClass = (classId: string) => {
    return SCHOOL_DATA.students.slice(0, 8).map(s => ({
      ...s,
      attendance: s.attendance_summary.attendance_percentage,
      mstMarks: Math.floor(Math.random() * 20) + 15,
      estMarks: Math.floor(Math.random() * 60) + 35,
    }));
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleDispatchNotice = () => {
    if (!noticeTitle.trim() || !noticeContent.trim()) {
      showToast("Validation Failed: Notice requires both a header and content.", 'error');
      return;
    }

    const isToAdmin = recipientType === 'Admin';
    const isToIndividual = recipientType === 'Individual';

    const newBroadcast: BroadcastMessage = {
      id: Date.now(),
      sender: rawTeacher.full_name,
      senderId: rawTeacher.teacher_id,
      role: "Faculty", 
      type: isToAdmin ? "FACULTY_TO_ADMIN" : (isToIndividual ? "DIRECT" : "GROUP"),
      subject: noticeTitle,
      message: noticeContent,
      time: "Just Now",
      isNew: true,
      recipient: isToAdmin ? 'Admin' : (recipientValue || 'GROUP_ALL'),
      targetType: recipientType
    };

    if (onBroadcast) {
      onBroadcast(newBroadcast);
    }
    
    showToast(isToAdmin ? "Query dispatched to College Admin." : isToIndividual ? "Direct message sent to student." : `Notice Broadcasted: "${noticeTitle}" is now live.`);
    setNoticeTitle('');
    setNoticeContent('');
  };

  const handleLabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onTimetableUpdate) {
      const [start, end] = labForm.time.split('-');
      const newSlot: FacultyTimetableSlot = {
        id: `lab-${Date.now()}`,
        day: labForm.day,
        startTime: start || '09:00',
        endTime: end || '10:00',
        activityType: 'Lab',
        subjectName: labForm.subject,
        roomNumber: '402-A',
        className: labForm.classBatch
      };
      onTimetableUpdate({
        ...timetable,
        slots: [...timetable.slots, newSlot]
      });
    }
    showToast(`Lab Session updated for Block ${labForm.block}. Changes synchronized with master timetable.`);
    setIsLabEditModalOpen(false);
  };

  const handleAttendanceSync = async () => {
    setIsAttendanceModalOpen(false);
    
    // Cloud Sync: Attendance Log
    const selectedClass = teacherClasses.find(c => c.id === selectedClassId);
    await driveSync.syncToDrive({
      module: DriveModule.ATTENDANCE,
      identifier: `${selectedClass?.className}_${attendanceDate}`,
      data: {
        class: selectedClass,
        date: attendanceDate,
        records: bulkAttendance
      },
      format: 'SHEET',
      action: 'UPDATE'
    });

    setTimeout(() => {
        showToast("Saved locally — syncing in background.", 'success');
    }, 500);
  };

  const handleMarksUpload = async () => {
    setIsMarksModalOpen(false);
    const selectedClass = teacherClasses.find(c => c.id === selectedClassId);
    const identifier = `${selectedClass?.className}_${marksConfig.type}${marksConfig.no || ''}`;

    // Cloud Sync: Academic Analysis / Marks
    await driveSync.syncToDrive({
      module: DriveModule.ANALYSIS,
      identifier: identifier,
      data: {
        class: selectedClass,
        type: marksConfig.type,
        marks: bulkMarks,
        uploadedAt: new Date().toISOString()
      },
      format: 'SHEET',
      action: 'CREATE'
    });

    if (uploadedFile) {
        showToast(`File "${uploadedFile.name}" processed successfully. Marks registry updated.`, 'success');
    } else {
        showToast(`Marks for ${marksConfig.type === 'MST' ? `MST ${marksConfig.no}` : 'End Semester'} submitted. Excel sheet generation queued.`, 'success');
    }
  };

  const openMarksModal = (type: 'MST' | 'END_SEM', no?: number) => {
    setMarksConfig({ type, no });
    setIsMarksModalOpen(true);
    setIsMarksDropdownOpen(false);
    // Reset inputs
    setBulkMarks({});
    setUploadedFile(null);
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      showToast(`File "${file.name}" staged for upload.`, 'success');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadedFile(file);
      showToast(`File "${file.name}" staged for upload.`, 'success');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttendanceDate(e.target.value);
    // Simulate reloading attendance state for the selected date
    setBulkAttendance({});
  };

  const handleMarkAllPresent = () => {
    if (!selectedClassId) return;
    const students = getStudentsForClass(selectedClassId);
    const newAttendance: Record<string, 'present'|'absent'|'leave'> = {};
    students.forEach(s => {
        newAttendance[s.student_id] = 'present';
    });
    setBulkAttendance(newAttendance);
  };

  const handleViewExcel = () => {
    const dateObj = new Date(attendanceDate);
    const month = dateObj.toLocaleString('default', { month: 'long' });
    const year = dateObj.getFullYear();
    // Simulate opening the sheet
    alert(`Opening Authoritative Excel Sheet:\n\nClass: ${teacherClasses.find(c => c.id === selectedClassId)?.className}\nMonth: ${month} ${year}\n\nSync Status: Live`);
  };

  const renderBroadcastView = () => {
    const relevantBroadcasts = broadcasts.filter(b => 
      (b.type === 'ADMIN_REPLY' && b.recipient === rawTeacher.teacher_id) ||
      (b.senderId === rawTeacher.teacher_id)
    );

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800">
          <SectionHeader title="Dispatch Notice" icon={Send} accentColor="text-teal-600" />
          <div className="p-6 md:p-8">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
               <div className="space-y-6">
                 <div>
                   <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Recipient Category</label>
                   <div className="relative">
                     <select 
                       value={recipientType}
                       onChange={(e) => {setRecipientType(e.target.value); setRecipientValue('');}}
                       className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                     >
                       <option value="Individual">Individual Student</option>
                       <option value="Department">Department-wise</option>
                       <option value="Year">Year-wise</option>
                       <option value="Branch">Branch-wise</option>
                       <option value="Class">Class-wise</option>
                       <option value="Admin">College Admin</option>
                     </select>
                   </div>
                 </div>

                 {recipientType !== 'Admin' && (
                   <div className="animate-in fade-in slide-in-from-top-2">
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Select {recipientType}</label>
                      <select value={recipientValue} onChange={(e) => setRecipientValue(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none">
                         <option value="">-- Search --</option>
                         {recipientType === 'Class' && teacherClasses.map(c => <option key={c.id} value={c.id}>{c.className} ({c.subject})</option>)}
                         {recipientType === 'Individual' && SCHOOL_DATA.students.map(s => <option key={s.student_id} value={s.student_id}>{s.full_name}</option>)}
                      </select>
                   </div>
                 )}
               </div>

               <div className="space-y-6">
                 <div>
                   <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Subject Header</label>
                   <input 
                     type="text" 
                     value={noticeTitle}
                     onChange={(e) => setNoticeTitle(e.target.value)}
                     className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none" 
                     placeholder="e.g. Makeup Class Schedule" 
                   />
                 </div>
               </div>
             </div>

             <div className="space-y-4">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Message Body</label>
                <textarea 
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg h-32 text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none resize-none"
                  placeholder="Compose your academic communication..."
                ></textarea>
                <div className="flex justify-end">
                  <button onClick={handleDispatchNotice} className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded font-black text-[10px] uppercase tracking-[0.2em] shadow-md active:scale-95 transition-all">
                    Dispatch Communication
                  </button>
                </div>
             </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
           <SectionHeader title="Communication Ledger" icon={MessageSquare} accentColor="text-zinc-500" />
           <div className="p-0">
             {relevantBroadcasts.length > 0 ? (
               <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                 {relevantBroadcasts.map((msg, i) => (
                    <div key={i} className="p-6 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                       <div className="flex justify-between items-start mb-2">
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded border ${
                            msg.type === 'ADMIN_REPLY' 
                            ? 'bg-purple-50 dark:bg-purple-900/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800' 
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                          }`}>
                            {msg.type === 'ADMIN_REPLY' ? 'Admin Reply' : msg.recipient === 'Admin' ? 'Sent to Admin' : 'Sent Box'}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-400">{msg.time}</span>
                       </div>
                       <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-2 font-serif">{msg.senderId === rawTeacher.teacher_id ? '' : 'Re: '}{msg.subject}</h4>
                       <p className="text-sm text-zinc-600 dark:text-zinc-300 italic">"{msg.message}"</p>
                    </div>
                 ))}
               </div>
             ) : (
               <div className="p-12 text-center text-zinc-400 text-xs italic">No messages in your ledger.</div>
             )}
           </div>
        </div>
      </div>
    );
  };

  const renderResearchLab = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
       <div className="bg-zinc-900 text-white p-8 rounded-lg shadow-lg relative overflow-hidden border-l-4 border-amber-500">
          <div className="relative z-10">
             <div className="flex justify-between items-start">
               <div className="flex items-center gap-3 mb-6">
                  <FlaskConical className="text-amber-500" size={24} />
                  <span className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">Advanced Research Module</span>
               </div>
               <button 
                onClick={() => setIsLabEditModalOpen(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-900 rounded font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-colors"
               >
                 <Edit2 size={14} /> Edit / Insert
               </button>
             </div>
             <h2 className="text-3xl font-serif font-bold tracking-tight mb-2">Advanced Physics Lab</h2>
             <div className="flex flex-wrap gap-8 mt-8 pt-8 border-t border-white/10">
                <div className="flex items-center gap-3">
                   <MapPin size={18} className="text-amber-500" />
                   <div>
                      <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Block Name</p>
                      <p className="text-base font-bold">A Block</p>
                   </div>
                </div>
                <div className="flex items-center gap-3">
                   <Clock size={18} className="text-amber-500" />
                   <div>
                      <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Room Number</p>
                      <p className="text-base font-bold">402-A (IV Floor)</p>
                   </div>
                </div>
             </div>
          </div>
       </div>

       <div className="bg-white dark:bg-zinc-900 rounded-lg p-8 border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center text-center">
          <MessageSquare size={40} className="text-zinc-300 dark:text-zinc-700 mb-6" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight mb-3">Laboratory Pulse</h3>
          <p className="text-xs text-zinc-500 max-w-md mb-8 leading-relaxed">Maintain seamless communication with lab assistants and student batches regarding equipment status or shift timings.</p>
          <button 
            onClick={() => setIsBroadcastModalOpen(true)}
            className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
          >
            Broadcast Update/Query
          </button>
       </div>

       {isBroadcastModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                   <h3 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300">Lab Broadcast</h3>
                   <button onClick={() => setIsBroadcastModalOpen(false)}><X size={18} className="text-zinc-400" /></button>
                </div>
                <div className="p-6 space-y-6">
                   <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Target Audience</label>
                      <select value={labBroadcastAudience} onChange={(e) => setLabBroadcastAudience(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-amber-500">
                         <option>Lab Assistants</option>
                         <option>All Students (Physics Batch)</option>
                         <option>College Admin</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Message</label>
                      <textarea value={labBroadcastMessage} onChange={(e) => setLabBroadcastMessage(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded h-24 text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-amber-500" placeholder="Type your lab query..."></textarea>
                   </div>
                   <button onClick={() => {showToast("Lab update dispatched successfully."); setIsBroadcastModalOpen(false);}} className="w-full py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black uppercase tracking-widest text-[10px] rounded hover:opacity-90">Send Broadcast</button>
                </div>
             </div>
          </div>
       )}

       {isLabEditModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                   <h3 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300">Lab Registry: Edit / Insert</h3>
                   <button onClick={() => setIsLabEditModalOpen(false)}><X size={18} className="text-zinc-400" /></button>
                </div>
                <form onSubmit={handleLabSubmit} className="p-8 space-y-6">
                   <div className="grid grid-cols-2 gap-6">
                      <div>
                         <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Target Lab Block</label>
                         <select value={labForm.block} onChange={(e) => setLabForm({...labForm, block: e.target.value})} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none">
                            <option value="A">Block A</option>
                            <option value="B">Block B</option>
                         </select>
                      </div>
                      <div>
                         <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Class / Batch</label>
                         <input type="text" required value={labForm.classBatch} onChange={(e) => setLabForm({...labForm, classBatch: e.target.value})} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none" placeholder="e.g. BE-CS-A" />
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div>
                         <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Day</label>
                         <select value={labForm.day} onChange={(e) => setLabForm({...labForm, day: e.target.value})} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none">
                            <option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option>
                         </select>
                      </div>
                      <div>
                         <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Time Slot</label>
                         <input type="text" required value={labForm.time} onChange={(e) => setLabForm({...labForm, time: e.target.value})} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none" placeholder="e.g. 10:00-11:00" />
                      </div>
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Lab Title / Subject</label>
                      <input type="text" required value={labForm.subject} onChange={(e) => setLabForm({...labForm, subject: e.target.value})} className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none" placeholder="e.g. Quantum Physics Experiment" />
                   </div>
                   <div className="flex justify-end pt-4 border-t border-zinc-100 dark:border-zinc-800">
                      <button type="submit" className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] shadow-lg flex items-center gap-2">
                        <Plus size={14} /> Synchronize to Timetable
                      </button>
                   </div>
                </form>
             </div>
          </div>
       )}
    </div>
  );

  const renderClassDetails = () => {
    const selectedClass = teacherClasses.find(c => c.id === selectedClassId);
    const students = selectedClassId ? getStudentsForClass(selectedClassId) : [];

    const headerActions = selectedClassId ? (
      <div className="flex items-center gap-3">
        <button 
          onClick={() => setIsAttendanceModalOpen(true)}
          className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-2"
        >
          <ClipboardCheck size={14} /> Mark Attendance
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setIsMarksDropdownOpen(!isMarksDropdownOpen)}
            className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 rounded font-black text-[10px] uppercase tracking-widest hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all flex items-center gap-2"
          >
            <Upload size={14} /> Upload Marks <ChevronDown size={12} />
          </button>
          
          {isMarksDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded shadow-xl z-50 py-1 animate-in fade-in zoom-in-95">
              <button onClick={() => openMarksModal('MST', 1)} className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800">MST → MST 1</button>
              <button onClick={() => openMarksModal('MST', 2)} className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800">MST → MST 2</button>
              <button onClick={() => openMarksModal('MST', 3)} className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800">MST → MST 3</button>
              <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-1"></div>
              <button onClick={() => openMarksModal('END_SEM')} className="w-full text-left px-4 py-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800">End Semester</button>
            </div>
          )}
        </div>
      </div>
    ) : null;

    return (
      <div className="space-y-6 animate-in fade-in duration-500 relative">
        {/* Attendance Modal */}
        {isAttendanceModalOpen && selectedClassId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[85vh]">
                <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                   <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                        <ClipboardCheck size={16} /> Batch Attendance
                      </h3>
                      <p className="text-[10px] text-zinc-500 font-bold mt-1 uppercase tracking-wide">{selectedClass?.className} • {selectedClass?.subject}</p>
                      
                      {/* Excel Sheet Button */}
                      <button 
                        onClick={handleViewExcel}
                        className="mt-2 text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline flex items-center gap-1"
                      >
                        <FileSpreadsheet size={12} /> View Excel Sheet
                      </button>
                      
                      {/* P/A/L Legend */}
                      <p className="text-[9px] font-medium text-zinc-400 mt-1 flex items-center gap-2">
                        <span><span className="font-bold text-emerald-600">P</span>: Present</span> •
                        <span><span className="font-bold text-red-600">A</span>: Absent</span> •
                        <span><span className="font-bold text-amber-500">L</span>: Leave</span>
                      </p>
                   </div>
                   <button onClick={() => setIsAttendanceModalOpen(false)}><X size={18} className="text-zinc-400" /></button>
                </div>
                
                <div className="p-6 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-end gap-4">
                   <div className="w-full md:w-auto flex-1">
                       <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Academic Date</label>
                       <input 
                         type="date" 
                         value={attendanceDate}
                         onChange={handleDateChange}
                         className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-400"
                       />
                   </div>
                   
                   {/* Mark All Present Button */}
                   <button 
                     onClick={handleMarkAllPresent}
                     className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded border border-indigo-100 dark:border-indigo-800/30 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors whitespace-nowrap h-[38px]"
                   >
                     Mark All Present
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-0">
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-zinc-50 dark:bg-zinc-950 sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800">
                         <tr>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest">Roll No.</th>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest">Student</th>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest text-center">Status</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                         {students.map(s => {
                           const status = bulkAttendance[s.student_id] || 'present';
                           return (
                             <tr key={s.student_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20">
                                <td className="px-6 py-4 font-mono text-xs font-bold text-zinc-400">{formatRollNumber(s.roll_number)}</td>
                                <td className="px-6 py-4 text-xs font-bold text-zinc-900 dark:text-white uppercase">{s.full_name}</td>
                                <td className="px-6 py-4 flex justify-center gap-2">
                                   {['present', 'absent', 'leave'].map((opt) => (
                                     <button
                                       key={opt}
                                       title={opt === 'present' ? 'Present' : opt === 'absent' ? 'Absent' : 'Leave'}
                                       onClick={() => setBulkAttendance(prev => ({ ...prev, [s.student_id]: opt as any }))}
                                       className={`px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest border transition-all ${
                                         status === opt 
                                           ? (opt === 'present' ? 'bg-emerald-600 text-white border-emerald-600' : opt === 'absent' ? 'bg-red-600 text-white border-red-600' : 'bg-amber-50 text-white border-amber-500')
                                           : 'bg-white dark:bg-zinc-900 text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                                       }`}
                                     >
                                       {opt === 'present' ? 'P' : opt === 'absent' ? 'A' : 'L'}
                                     </button>
                                   ))}
                                </td>
                             </tr>
                           );
                         })}
                      </tbody>
                   </table>
                </div>

                <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex justify-between items-center">
                   <p className="text-[9px] text-zinc-400 font-medium">Auto-sync enabled for Excel Sheet: <span className="font-mono">Attendance_{new Date().toLocaleString('default', { month: 'short' })}.xlsx</span></p>
                   <button onClick={handleAttendanceSync} className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:opacity-90 flex items-center gap-2">
                      <Save size={14} /> Save & Sync
                   </button>
                </div>
             </div>
          </div>
        )}

        {/* Marks Modal */}
        {isMarksModalOpen && selectedClassId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[85vh]">
                <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                   <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                        <FileSpreadsheet size={16} /> Upload Marks Registry
                      </h3>
                      <p className="text-[10px] text-zinc-500 font-bold mt-1 uppercase tracking-wide">
                        {marksConfig.type === 'MST' ? `Mid-Semester Test ${marksConfig.no}` : 'End Semester Examination'} • {selectedClass?.className}
                      </p>
                   </div>
                   <div className="flex items-center gap-4">
                      <button 
                        onClick={() => alert(`Opening Authoritative Examination Results Sheet...\n\nClass: ${selectedClass?.className}\nScope: MST 1, MST 2, MST 3, End Semester\nSync Status: Live (Updates reflecting immediately)`)}
                        className="text-sm font-bold text-indigo-500 hover:text-indigo-600 transition-colors"
                      >
                        Examination Result
                      </button>
                      <button onClick={() => setIsMarksModalOpen(false)}><X size={18} className="text-zinc-400 hover:text-red-500 transition-colors" /></button>
                   </div>
                </div>

                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                   <input 
                      type="file" 
                      ref={fileInputRef}
                      className="hidden"
                      accept=".csv, .xlsx, .xls"
                      onChange={handleFileChange}
                   />
                   <div 
                      onClick={triggerFileInput}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer group"
                   >
                      <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                         <Upload size={20} className="text-zinc-400" />
                      </div>
                      {uploadedFile ? (
                        <div className="animate-in fade-in zoom-in-95">
                           <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{uploadedFile.name}</p>
                           <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wide font-medium">Ready to process</p>
                        </div>
                      ) : (
                        <>
                           <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Drag & drop CSV / Excel file</p>
                           <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wide font-medium">or click to browse</p>
                        </>
                      )}
                   </div>
                   <div className="mt-6 flex items-center gap-4">
                      <div className="h-px bg-zinc-200 dark:bg-zinc-800 flex-1"></div>
                      <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">OR Enter Manually</span>
                      <div className="h-px bg-zinc-200 dark:bg-zinc-800 flex-1"></div>
                   </div>
                </div>

                <div className="flex-1 overflow-y-auto p-0">
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-zinc-50 dark:bg-zinc-950 sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800">
                         <tr>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest">Roll No.</th>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest">Student</th>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest w-24">Max</th>
                            <th className="px-6 py-3 text-[9px] font-black text-zinc-500 uppercase tracking-widest w-24">Obtained</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                         {students.map(s => (
                           <tr key={s.student_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20">
                              <td className="px-6 py-3 font-mono text-xs font-bold text-zinc-400">{formatRollNumber(s.roll_number)}</td>
                              <td className="px-6 py-3 text-xs font-bold text-zinc-900 dark:text-white uppercase">{s.full_name}</td>
                              <td className="px-6 py-3">
                                 <input 
                                   type="number" 
                                   className="w-16 px-2 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded text-xs font-mono text-center outline-none focus:border-zinc-400"
                                   placeholder={marksConfig.type === 'MST' ? "20" : "100"}
                                   value={bulkMarks[s.student_id]?.max || ''}
                                   onChange={(e) => setBulkMarks(prev => ({...prev, [s.student_id]: { ...prev[s.student_id], max: e.target.value }}))}
                                 />
                              </td>
                              <td className="px-6 py-3">
                                 <input 
                                   type="number" 
                                   className="w-16 px-2 py-1 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 rounded text-xs font-mono text-center font-bold outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                   placeholder="0"
                                   value={bulkMarks[s.student_id]?.obtained || ''}
                                   onChange={(e) => setBulkMarks(prev => ({...prev, [s.student_id]: { ...prev[s.student_id], obtained: e.target.value }}))}
                                 />
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>

                <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex justify-end items-center">
                   <button onClick={handleMarksUpload} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-black text-[10px] uppercase tracking-[0.2em] shadow-lg flex items-center gap-2 transition-all">
                      <Save size={14} /> Submit Marks
                   </button>
                </div>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {teacherClasses.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className={`p-6 rounded-lg border-2 text-left transition-all group relative overflow-hidden ${
                selectedClassId === cls.id 
                  ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' 
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className={`text-[10px] font-black uppercase tracking-widest ${selectedClassId === cls.id ? 'text-zinc-400' : 'text-zinc-400'}`}>
                  {cls.semester} Semester
                </span>
                <Users size={16} className={selectedClassId === cls.id ? 'text-white' : 'text-zinc-400'} />
              </div>
              <h3 className={`text-xl font-bold font-serif tracking-tight ${selectedClassId === cls.id ? 'text-white' : 'text-zinc-900 dark:text-zinc-100'}`}>
                {cls.className}
              </h3>
              <p className={`text-xs font-medium mt-1 ${selectedClassId === cls.id ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {cls.subject}
              </p>
            </button>
          ))}
        </div>

        {selectedClassId && (
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 animate-in slide-in-from-top duration-400">
            <SectionHeader title={`Students: ${selectedClass?.className}`} icon={Users} accentColor="text-indigo-600" action={headerActions} />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider text-[9px]">
                  <tr>
                    <th className="px-6 py-4 font-black">Roll</th>
                    <th className="px-6 py-4 font-black">Student Name</th>
                    <th className="px-6 py-4 font-black">Enrollment No.</th>
                    <th className="px-6 py-4 font-black text-center">Attendance (%)</th>
                    <th className="px-6 py-4 font-black text-center">MST Marks</th>
                    <th className="px-6 py-4 font-black text-center">EST Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {students.map((stu) => (
                    <tr key={stu.student_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group">
                      <td className="px-6 py-4 font-mono font-bold text-zinc-400">{formatRollNumber(stu.roll_number)}</td>
                      <td className="px-6 py-4 font-bold uppercase text-zinc-900 dark:text-zinc-100">{stu.full_name}</td>
                      <td className="px-6 py-4 font-mono text-zinc-500">{formatEnrollment(stu.student_id)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${stu.attendance < 75 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {stu.attendance}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-zinc-700 dark:text-zinc-300">{stu.mstMarks}</td>
                      <td className="px-6 py-4 text-center font-bold text-zinc-700 dark:text-zinc-300">{stu.estMarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTimetable = () => {
    const daysArr: FacultyTimetableSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const hoursArr = Array.from({ length: 9 }, (_, i) => `${(i + 9).toString().padStart(2, '0')}:00`);
    const getSlot = (day: string, time: string) => timetable.slots.find(s => s.day === day && s.startTime === time);
    const getSlotColor = (type?: string) => {
      switch (type) {
        case 'Lecture': return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border-indigo-100 dark:border-indigo-800';
        case 'Lab': return 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 border-teal-100 dark:border-teal-800';
        case 'Office Hours': return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-800';
        case 'Lunch Break': return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700';
        default: return 'bg-zinc-50 dark:bg-zinc-900/50 border-transparent';
      }
    };

    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-in fade-in duration-500">
        <SectionHeader title="Academic Matrix" icon={Calendar} accentColor="text-indigo-600" />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-zinc-900 text-white">
                <th className="p-4 border border-zinc-800 text-[10px] uppercase font-black tracking-widest">Time</th>
                {daysArr.map(day => <th key={day} className="p-4 border border-zinc-800 text-[10px] uppercase font-black tracking-widest">{day}</th>)}
              </tr>
            </thead>
            <tbody>
              {hoursArr.map(hour => (
                <tr key={hour}>
                  <td className="p-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[10px] font-black text-center text-zinc-500">{hour}</td>
                  {daysArr.map(day => {
                    const slot = getSlot(day, hour);
                    return (
                      <td key={`${day}-${hour}`} className="p-1 border border-zinc-200 dark:border-zinc-800 min-w-[140px]">
                        {slot ? (
                          <div className={`p-3 rounded border-l-4 h-full flex flex-col justify-between ${getSlotColor(slot.activityType)}`}>
                            <div>
                               <p className="text-[8px] font-black uppercase tracking-widest opacity-70 mb-1">{slot.activityType}</p>
                               <p className="text-xs font-bold uppercase truncate leading-tight">{slot.subjectName || '-'}</p>
                               {slot.className && <p className="text-[9px] font-medium opacity-60 uppercase">{slot.className}</p>}
                            </div>
                            {slot.roomNumber && (
                              <div className="flex items-center gap-1.5 mt-2 opacity-80">
                                <MapPin size={10} />
                                <span className="text-[9px] font-bold">{slot.roomNumber}</span>
                              </div>
                            )}
                          </div>
                        ) : <div className="h-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded flex items-center justify-center"><span className="text-[8px] font-bold text-zinc-300 uppercase">Empty</span></div>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {toast && (
        <div className="fixed top-24 right-8 z-[70] animate-in slide-in-from-right duration-300">
          <div className={`flex items-center gap-3 px-6 py-4 rounded shadow-2xl border ${
            toast.type === 'success' ? 'bg-zinc-900 text-white border-zinc-700' : 'bg-red-600 text-white border-red-500'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} className="text-emerald-400" /> : <AlertCircle size={16} />}
            <p className="text-[11px] font-black uppercase tracking-[0.15em]">{toast.message}</p>
          </div>
        </div>
      )}

      {activeView !== 'Timetable' && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
             <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] mb-2">Authenticated Faculty</p>
             <h1 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">{rawTeacher.full_name}</h1>
             <p className="text-zinc-500 text-xs uppercase tracking-widest font-medium mt-1">{rawTeacher.primary_subject} • {rawTeacher.teacher_id}</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => onViewChange?.('Timetable')}
              className="px-6 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-900 dark:text-white rounded font-bold text-[10px] uppercase tracking-widest transition-all"
            >
              My Schedule
            </button>
          </div>
        </div>
      )}

      {activeView === 'Class Details' && renderClassDetails()}
      {activeView === 'Timetable' && renderTimetable()}
      {activeView === 'Research Lab' && renderResearchLab()}
      {activeView === 'Broadcast' && renderBroadcastView()}
      
      {activeView === 'Dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
             <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
               <SectionHeader title="Sequence of Day" icon={Calendar} accentColor="text-zinc-600" />
               <div className="relative border-l-2 border-zinc-100 dark:border-zinc-800 ml-3 space-y-8 pl-8 py-4 mt-4">
                 {todaySlots.length > 0 ? todaySlots.map((slot, i) => (
                   <div key={i} className="relative">
                     <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white dark:bg-zinc-900 border-2 border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
                       <div className="w-2 h-2 rounded-full bg-zinc-400"></div>
                     </div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.15em] mb-1">{formatAcademicTime(`${slot.startTime}-${slot.endTime}`)}</p>
                     <p className="font-bold text-zinc-900 dark:text-white text-sm uppercase font-serif">
                       {slot.subjectName} <span className="text-[10px] font-sans font-normal text-zinc-500 ml-1">({slot.className || 'N/A'})</span>
                     </p>
                     <div className="flex items-center gap-2 mt-1">
                       <MapPin size={12} className="text-zinc-400" />
                       <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{slot.roomNumber || 'Room TBD'}</p>
                     </div>
                   </div>
                 )) : (
                   <div className="py-4 text-center">
                     <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest italic">No scheduled classes for today.</p>
                   </div>
                 )}
               </div>
             </div>
          </div>
          <div className="lg:col-span-2">
             <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 h-full">
                <SectionHeader title="Recent Academic Activities" icon={Clock} accentColor="text-zinc-600" />
                <div className="p-12 text-center text-zinc-400 text-xs italic">Activity log analysis in progress...</div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

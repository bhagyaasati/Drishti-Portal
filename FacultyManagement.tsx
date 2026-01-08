import React, { useState } from 'react';
import { SCHOOL_DATA, MOCK_FACULTY_TIMETABLE } from '../constants';
import { Teacher, FacultyTimetable, FacultyTimetableSlot, FacultyActivityType, BroadcastMessage } from '../types';
import { Search, Calendar, ChevronRight, X, Save, Trash2, Plus, MapPin, MessageSquare, Send, ArrowRight } from 'lucide-react';

interface FacultyManagementProps {
  facultyBroadcasts?: BroadcastMessage[];
  onAdminReply?: (original: BroadcastMessage, message: string) => void;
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

export const FacultyManagement: React.FC<FacultyManagementProps> = ({ 
  facultyBroadcasts = [], 
  onAdminReply,
  timetable = MOCK_FACULTY_TIMETABLE,
  onTimetableUpdate
}) => {
  const [view, setView] = useState<'LIST' | 'DETAIL'>('LIST');
  const [selectedFaculty, setSelectedFaculty] = useState<Teacher | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingSlot, setEditingSlot] = useState<FacultyTimetableSlot | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<BroadcastMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [modalForm, setModalForm] = useState<Partial<FacultyTimetableSlot>>({});

  const handleViewTimetable = (faculty: Teacher) => {
    setSelectedFaculty(faculty);
    setView('DETAIL');
  };

  const openEditModal = (slot: FacultyTimetableSlot) => {
    if (!isEditMode) return;
    setEditingSlot(slot);
    setModalForm(slot);
    setIsModalOpen(true);
  };

  const openAddModal = (day: FacultyTimetableSlot['day'], startTime: string) => {
    if (!isEditMode) return;
    const endTime = `${(parseInt(startTime.split(':')[0]) + 1).toString().padStart(2, '0')}:00`;
    setEditingSlot(null);
    setModalForm({ day, startTime, endTime, activityType: 'Lecture' });
    setIsModalOpen(true);
  };

  const saveSlot = () => {
    if (!onTimetableUpdate) return;
    if (editingSlot) {
      onTimetableUpdate({
        ...timetable,
        slots: timetable.slots.map(s => s.id === editingSlot.id ? { ...s, ...modalForm } as FacultyTimetableSlot : s)
      });
    } else {
      const newSlot: FacultyTimetableSlot = { ...modalForm, id: `s-${Date.now()}` } as FacultyTimetableSlot;
      onTimetableUpdate({ ...timetable, slots: [...timetable.slots, newSlot] });
    }
    setIsModalOpen(false);
  };

  const removeSlot = () => {
    if (editingSlot && onTimetableUpdate) {
      onTimetableUpdate({ ...timetable, slots: timetable.slots.filter(s => s.id !== editingSlot.id) });
      setIsModalOpen(false);
    }
  };

  const handleReplySubmit = () => {
    if (onAdminReply && replyingTo && replyText.trim()) {
      onAdminReply(replyingTo, replyText);
      setIsReplyModalOpen(false);
      setReplyText('');
      setReplyingTo(null);
    }
  };

  const days: FacultyTimetableSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hours = Array.from({ length: 9 }, (_, i) => `${(i + 9).toString().padStart(2, '0')}:00`);

  const getSlotColor = (type?: FacultyActivityType) => {
    switch (type) {
      case 'Lecture': return 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border-indigo-100 dark:border-indigo-800';
      case 'Lab': return 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 border-teal-100 dark:border-teal-800';
      case 'Office Hours': return 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-800';
      case 'Lunch Break': return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700';
      case 'Weekly Off': return 'bg-zinc-50 dark:bg-zinc-950/30 text-zinc-400 border-transparent cursor-not-allowed';
      default: return 'bg-zinc-50 dark:bg-zinc-900/50 border-transparent';
    }
  };

  if (view === 'LIST') {
    return (
      <div className="space-y-6 animate-in fade-in">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4">
           <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest">Faculty Registry</h3>
           <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
              <input type="text" placeholder="Search Faculty..." className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs outline-none focus:border-zinc-400" />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SCHOOL_DATA.teachers.map((t) => (
            <div key={t.teacher_id} className="bg-white dark:bg-zinc-900 p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all shadow-sm">
               <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center text-zinc-500 dark:text-zinc-400 font-serif font-bold text-xl">
                    {t.first_name[0]}{t.last_name[0]}
                  </div>
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t.teacher_id}</span>
               </div>
               <h4 className="text-lg font-serif font-bold text-zinc-900 dark:text-white">{t.full_name}</h4>
               <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">{t.primary_subject}</p>
               
               <button 
                onClick={() => handleViewTimetable(t)}
                className="w-full mt-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black text-[10px] uppercase tracking-[0.2em] rounded hover:opacity-90 transition-all flex items-center justify-center gap-2"
               >
                 <Calendar size={14} /> Timetable Matrix
               </button>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
           <SectionHeader title="Faculty Broadcasts" icon={MessageSquare} accentColor="text-zinc-600" />
           <div className="p-0">
             {facultyBroadcasts.length > 0 ? (
               <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                 {facultyBroadcasts.map((msg, i) => (
                    <div key={i} className="p-6 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                       <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-zinc-900 dark:text-zinc-100 uppercase">{msg.sender}</span>
                            <span className="text-[8px] text-zinc-400 px-1.5 py-0.5 border border-zinc-200 dark:border-zinc-700 rounded uppercase">Faculty Query</span>
                          </div>
                          <span className="text-[10px] font-mono text-zinc-400">{msg.time}</span>
                       </div>
                       <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-2">{msg.subject}</h4>
                       <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-4 leading-relaxed">{msg.message}</p>
                       <button 
                        onClick={() => {setReplyingTo(msg); setIsReplyModalOpen(true);}}
                        className="px-4 py-1.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[9px] uppercase tracking-widest flex items-center gap-2"
                       >
                         <Send size={12} /> Reply to Faculty
                       </button>
                    </div>
                 ))}
               </div>
             ) : (
               <div className="p-12 text-center text-zinc-400 text-xs italic">No faculty queries pending in the queue.</div>
             )}
           </div>
        </div>

        {isReplyModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
             <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                   <h3 className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Compose Admin Reply</h3>
                   <button onClick={() => setIsReplyModalOpen(false)}><X size={18} className="text-zinc-400" /></button>
                </div>
                <div className="p-8 space-y-6">
                   <div>
                      <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1">Replying to</p>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">{replyingTo?.sender}</p>
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Reply Message</label>
                      <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded h-32 text-sm focus:border-zinc-400 outline-none" placeholder="Type your response..."></textarea>
                   </div>
                   <button onClick={handleReplySubmit} className="w-full py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black uppercase tracking-[0.2em] text-[10px] rounded flex items-center justify-center gap-2 hover:opacity-90">
                     Submit Response <ArrowRight size={14} />
                   </button>
                </div>
             </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in relative">
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-md overflow-hidden">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950">
                 <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest">{editingSlot ? 'Update Academic Slot' : 'Create New Slot'}</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-red-500"><X size={18}/></button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Activity Protocol</label>
                    <select value={modalForm.activityType} onChange={(e) => setModalForm({...modalForm, activityType: e.target.value as FacultyActivityType})} className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none focus:border-zinc-400">
                      <option value="Lecture">Lecture</option>
                      <option value="Lab">Lab</option>
                      <option value="Office Hours">Office Hours</option>
                      <option value="Lunch Break">Lunch Break</option>
                    </select>
                 </div>
                 {modalForm.activityType !== 'Lunch Break' && (
                   <>
                     <div>
                        <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Class / Section</label>
                        <input type="text" value={modalForm.className || ''} onChange={(e) => setModalForm({...modalForm, className: e.target.value})} className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none focus:border-zinc-400" placeholder="e.g. BE-CS-A" />
                     </div>
                     <div>
                        <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Subject Context</label>
                        <input type="text" value={modalForm.subjectName || ''} onChange={(e) => setModalForm({...modalForm, subjectName: e.target.value})} className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none focus:border-zinc-400" placeholder="e.g. Data Structures" />
                     </div>
                     <div>
                        <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Resource Node (Room)</label>
                        <input type="text" value={modalForm.roomNumber || ''} onChange={(e) => setModalForm({...modalForm, roomNumber: e.target.value})} className="w-full p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-sm outline-none focus:border-zinc-400" placeholder="e.g. 201" />
                     </div>
                   </>
                 )}
              </div>
              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex justify-between bg-zinc-50 dark:bg-zinc-950">
                 {editingSlot ? <button onClick={removeSlot} className="flex items-center gap-2 text-red-500 font-bold uppercase text-[10px] tracking-widest"><Trash2 size={14} /> Remove Class</button> : <div></div>}
                 <div className="flex gap-3">
                   <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-zinc-500 font-bold uppercase text-[10px] tracking-widest hover:text-zinc-800">Cancel</button>
                   <button onClick={saveSlot} className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black uppercase text-[10px] tracking-[0.2em] rounded shadow-lg hover:opacity-90">Commit Slot</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
           <button onClick={() => setView('LIST')} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"><ChevronRight size={24} className="rotate-180 text-zinc-500" /></button>
           <div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-2">Managing Curriculum for</p>
              <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">{selectedFaculty?.full_name}</h2>
              <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium mt-1">Department: CS • ID: {selectedFaculty?.teacher_id}</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 mr-4">
              <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Edit Mode</span>
              <button onClick={() => setIsEditMode(!isEditMode)} className={`w-12 h-6 rounded-full relative transition-colors ${isEditMode ? 'bg-indigo-600' : 'bg-zinc-200 dark:bg-zinc-700'}`}><div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isEditMode ? 'right-1' : 'left-1'}`}></div></button>
           </div>
           <button className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black text-[10px] uppercase tracking-[0.2em] rounded shadow-lg active:scale-95 transition-all flex items-center gap-2 hover:opacity-90"><Save size={14} /> Synchronize Matrix</button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-zinc-900 text-white">
                <th className="p-4 border border-zinc-800 text-[10px] uppercase font-black tracking-widest">Interval</th>
                {days.map(day => <th key={day} className="p-4 border border-zinc-800 text-[10px] uppercase font-black tracking-widest">{day}</th>)}
              </tr>
            </thead>
            <tbody>
              {hours.map(hour => (
                <tr key={hour}>
                  <td className="p-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-[10px] font-black text-center text-zinc-500">{hour}</td>
                  {days.map(day => {
                    const slot = timetable.slots.find(s => s.day === day && s.startTime === hour);
                    const isWeekend = day === 'Saturday' || day === 'Sunday';
                    return (
                      <td key={`${day}-${hour}`} className={`p-1 border border-zinc-200 dark:border-zinc-800 transition-all min-w-[140px] h-24 ${isWeekend ? 'bg-zinc-50 dark:bg-zinc-950/20 cursor-not-allowed' : isEditMode ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/30' : ''}`} onClick={() => !isWeekend && isEditMode && (slot ? openEditModal(slot) : openAddModal(day, hour))}>
                        {slot ? (
                          <div className={`p-3 rounded border-l-4 h-full flex flex-col justify-between ${getSlotColor(slot.activityType)}`}>
                             <div>
                               <p className="text-[8px] font-black uppercase tracking-widest opacity-70 mb-1">{slot.activityType}</p>
                               <p className="text-xs font-bold uppercase truncate">{slot.subjectName || '-'}</p>
                               {slot.className && <p className="text-[9px] font-medium opacity-60 uppercase">{slot.className}</p>}
                             </div>
                             {slot.roomNumber && <div className="flex items-center gap-1.5 mt-2 opacity-80"><MapPin size={10} /><span className="text-[9px] font-bold">{slot.roomNumber}</span></div>}
                          </div>
                        ) : isEditMode && !isWeekend ? <div className="h-full border border-dashed border-zinc-200 dark:border-zinc-800 rounded flex items-center justify-center group"><Plus size={16} className="text-zinc-300 group-hover:text-zinc-500 transition-colors" /></div> : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
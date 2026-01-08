
import React, { useState, useEffect } from 'react';
import { SCHOOL_DATA } from '../constants';
import { Student, Alumni, EnrollmentFormData } from '../types';
import { driveSync, DriveModule } from '../services/StorageService';
import { 
  Users, GraduationCap, UserPlus, Search, 
  Printer, Trophy, FileText, X, 
  User, ChevronDown, Loader2,
  Plus, Save, ShieldCheck, UserCircle2, FileBadge, Trash2, AlertTriangle, Eye
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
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

const TabButton = ({ active, label, icon: Icon, onClick }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-[0.15em] transition-all border-b-2 ${
      active 
        ? 'bg-zinc-900 text-white border-white dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-900' 
        : 'bg-white dark:bg-zinc-900 text-zinc-500 border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800'
    }`}
  >
    <Icon size={14} className={active ? 'text-zinc-400 dark:text-zinc-600' : ''} />
    {label}
  </button>
);

const InputGroup = ({ label, name, type = "text", placeholder, half = false, value, onChange, disabled = false, required = false }: any) => (
  <div className={half ? "col-span-1" : "col-span-2"}>
    <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">{label}</label>
    <input 
      type={type} 
      name={name} 
      placeholder={placeholder}
      value={value || ''}
      onChange={onChange}
      disabled={disabled}
      required={required}
      className="w-full px-4 py-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 transition-all disabled:opacity-50"
    />
  </div>
);

const SectionHeader = ({ title, icon: Icon, action, accentColor = "text-zinc-800 dark:text-zinc-200" }: { title: string, icon?: any, action?: React.ReactNode, accentColor?: string }) => (
  <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
    <div className="flex items-center gap-2">
      {Icon && <Icon size={16} className={accentColor} />}
      <h3 className="text-xs font-serif font-bold uppercase tracking-widest text-zinc-900 dark:text-zinc-100">{title}</h3>
    </div>
    {action}
  </div>
);

interface ExistingStudentsViewProps {
  initialSearch?: string;
  students: Student[];
  onAddToAlumni: (studentId: string) => void;
  onCancelEnrollment: (studentId: string) => void;
}

const ExistingStudentsView: React.FC<ExistingStudentsViewProps> = ({ initialSearch = '', students, onAddToAlumni, onCancelEnrollment }) => {
  const [enrollmentSearch, setEnrollmentSearch] = useState(initialSearch);
  const [rollSearch, setRollSearch] = useState('');
  const [nameSearch, setNameSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedYear, setSelectedYear] = useState('All');

  useEffect(() => {
    if (initialSearch) {
      setEnrollmentSearch(initialSearch);
      setTimeout(() => performSearch(initialSearch, '', ''), 100);
    }
  }, [initialSearch]);

  const performSearch = (enrollment: string, roll: string, name: string) => {
    const found = students.find(s => {
      const matchId = enrollment ? s.student_id?.toLowerCase().includes(enrollment.toLowerCase()) : true;
      const matchRoll = roll ? s.roll_number?.toString() === roll : true;
      const matchName = name ? s.full_name?.toLowerCase().includes(name.toLowerCase()) : true;
      return matchId && matchRoll && matchName;
    });

    if (found) {
        setSelectedStudent(found);
    } else {
        if (!initialSearch) alert("No active records found matching the criteria.");
        setSelectedStudent(null);
    }
  };

  const handleSearch = () => {
    if (!enrollmentSearch && !rollSearch && !nameSearch) {
      alert("Please enter Enrollment Number, Roll Number, or Name");
      return;
    }
    performSearch(enrollmentSearch, rollSearch, nameSearch);
  };

  const handleCancelEnrollmentRequest = (stu: Student) => {
    if (window.confirm("This action will permanently delete the student’s data from the system. Do you want to proceed?")) {
      onCancelEnrollment(stu.student_id);
      if (selectedStudent?.student_id === stu.student_id) setSelectedStudent(null);
    }
  };

  const performanceData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'],
    datasets: [
      {
        label: 'SGPA',
        data: [7.8, 8.1, 8.4, 8.2, 8.6, 8.9],
        borderColor: '#4f46e5',
        backgroundColor: '#4f46e5',
        tension: 0.3,
        pointBackgroundColor: '#18181b',
        pointBorderColor: '#fff',
        pointRadius: 6,
        borderWidth: 2,
      },
      {
        label: 'Class Average',
        data: [7.2, 7.4, 7.5, 7.3, 7.6, 7.8],
        borderColor: '#a1a1aa',
        backgroundColor: '#a1a1aa',
        borderDash: [5, 5],
        tension: 0.3,
        pointRadius: 0,
        borderWidth: 2,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { font: { size: 10, weight: 'bold' as const }, color: '#71717a' } },
    },
    scales: {
      y: { min: 0, max: 10, grid: { color: '#f4f4f5' }, ticks: { color: '#71717a' } },
      x: { grid: { display: false }, ticks: { color: '#71717a' } }
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
         <SectionHeader title="Student Identification" icon={Search} accentColor="text-zinc-500" />
         <div className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div className="flex bg-zinc-100 dark:bg-zinc-800 rounded p-1 border border-zinc-200 dark:border-zinc-700">
                    {['All', '1st Year', '2nd Year', '3rd Year', '4th Year'].map((year) => (
                    <button
                        key={year}
                        onClick={() => setSelectedYear(year)}
                        className={`px-4 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded transition-all ${
                        selectedYear === year 
                            ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm' 
                            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                        }`}
                    >
                        {year}
                    </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Student Name</label>
                <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
                    <input 
                    type="text" 
                    placeholder="e.g. Aakash" 
                    className="w-full pl-9 pr-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-zinc-400 text-sm font-medium text-zinc-900 dark:text-white"
                    value={nameSearch}
                    onChange={(e) => setNameSearch(e.target.value)}
                    />
                </div>
                </div>
                <div className="flex-1 w-full">
                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Enrollment Number</label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
                    <input 
                    type="text" 
                    placeholder="e.g. std-001" 
                    className="w-full pl-9 pr-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-zinc-400 text-sm font-medium text-zinc-900 dark:text-white uppercase font-mono"
                    value={enrollmentSearch}
                    onChange={(e) => setEnrollmentSearch(e.target.value)}
                    />
                </div>
                </div>
                <div className="flex-1 w-full">
                <label className="block text-[9px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Roll Number</label>
                <input 
                    type="text" 
                    placeholder="e.g. 1" 
                    className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-zinc-400 text-sm font-medium text-zinc-900 dark:text-white font-mono"
                    value={rollSearch}
                    onChange={(e) => setRollSearch(e.target.value)}
                />
                </div>
                <button 
                    onClick={handleSearch}
                    className="w-full md:w-auto px-8 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-md"
                >
                Locate Record
                </button>
            </div>
         </div>
      </div>

      {selectedStudent ? (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-zinc-900 text-white p-6 rounded-lg shadow-lg relative overflow-hidden flex flex-col justify-between">
               <div className="absolute -right-6 -top-6 text-zinc-800 opacity-20">
                 <User size={120} />
               </div>
               
               <div className="relative z-10">
                   <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4 border border-zinc-700">
                      <span className="text-2xl font-serif font-bold text-zinc-200">{selectedStudent.first_name[0]}{selectedStudent.last_name[0]}</span>
                   </div>
                   <h2 className="text-xl font-serif font-bold">{selectedStudent.full_name}</h2>
                   <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-6 font-mono">{formatEnrollment(selectedStudent.student_id)} • {formatRollNumber(selectedStudent.roll_number)}</p>
                   
                   <div className="space-y-4 border-t border-zinc-800 pt-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Semester</span>
                        <span className="text-sm font-bold bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded">6th</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Branch</span>
                        <span className="text-sm font-bold">Comp. Sci</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Section</span>
                        <span className="text-sm font-bold">{selectedStudent.section}</span>
                      </div>
                   </div>
               </div>

               <div className="mt-8 space-y-4">
                 <div>
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-1">Cumulative GPA</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-serif font-bold">{((selectedStudent.academic_records?.["Semester_3"] as any)?.GPA as number) || 0.0}</span>
                        <span className="text-xs text-zinc-500">/ 10.0</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 gap-2">
                  <button 
                    onClick={() => {
                      onAddToAlumni(selectedStudent.student_id);
                      setSelectedStudent(null);
                    }}
                    className="w-full py-3 bg-zinc-100 text-zinc-900 rounded font-black text-[10px] uppercase tracking-widest hover:bg-white transition-colors flex items-center justify-center gap-2"
                  >
                      <FileBadge size={14} /> Add to Alumni
                  </button>
                  <button 
                    onClick={() => handleCancelEnrollmentRequest(selectedStudent)}
                    className="w-full py-3 bg-red-950/40 text-red-500 border border-red-500/30 rounded font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                      <Trash2 size={14} /> Cancel Enrollment
                  </button>
                 </div>
               </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden">
              <SectionHeader title="Scholastic Performance Analytics" icon={Trophy} accentColor="text-indigo-600" />
              <div className="flex-1 min-h-[220px] p-6">
                <Line data={performanceData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-in fade-in">
           <SectionHeader title="Existing Student Registry" icon={Users} accentColor="text-zinc-500" />
           <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                 <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider font-bold text-[9px]">
                    <tr>
                       <th className="px-6 py-4">Enrollment Number</th>
                       <th className="px-6 py-4">Full Name</th>
                       <th className="px-6 py-4">Branch / Section</th>
                       <th className="px-6 py-4">Roll Number</th>
                       <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {students.length > 0 ? students.map((s) => (
                      <tr key={s.student_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group">
                         <td className="px-6 py-4 font-mono font-bold text-zinc-400">{formatEnrollment(s.student_id)}</td>
                         <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white uppercase tracking-tight">{s.full_name}</td>
                         <td className="px-6 py-4">
                            <span className="text-zinc-600 dark:text-zinc-400 font-medium">Computer Science • {s.section}</span>
                         </td>
                         <td className="px-6 py-4 font-mono font-bold text-zinc-500">{formatRollNumber(s.roll_number)}</td>
                         <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                               <button 
                                 onClick={() => setSelectedStudent(s)}
                                 className="p-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-900 hover:text-white dark:hover:bg-zinc-100 dark:hover:text-zinc-900 rounded transition-all"
                                 title="View Details"
                               >
                                  <Eye size={14} />
                               </button>
                               <button 
                                 onClick={() => handleCancelEnrollmentRequest(s)}
                                 className="p-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-red-600 hover:text-white rounded transition-all text-red-500"
                                 title="Cancel Enrollment"
                               >
                                  <Trash2 size={14} />
                               </button>
                            </div>
                         </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-zinc-400 italic text-sm">No student records matching the current parameters.</td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
        </div>
      )}
    </div>
  );
};

const AlumniArchiveView = ({ alumni, onAddManualAlumni }: { alumni: Alumni[], onAddManualAlumni: (data: any) => void }) => {
  const [selectedAlumni, setSelectedAlumni] = useState<Alumni | null>(null);
  const [isManualFormOpen, setIsManualFormOpen] = useState(false);

  const [formData, setFormData] = useState<any>({
    firstName: '', lastName: '', enrollment_number: '', degree: 'B.Tech', branch: 'CS', passoutYear: '2025', cgpa: ''
  });

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddManualAlumni(formData);
    setIsManualFormOpen(false);
    setFormData({ firstName: '', lastName: '', enrollment_number: '', degree: 'B.Tech', branch: 'CS', passoutYear: '2025', cgpa: '' });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      {selectedAlumni && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-4xl rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-zinc-200 dark:border-zinc-800">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
               <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                 <UserCircle2 className="text-zinc-500" size={18} /> Archived Profile
               </h3>
               <button onClick={() => setSelectedAlumni(null)} className="text-zinc-400 hover:text-red-500 transition-colors"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-1 space-y-6">
                    <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded flex items-center justify-center text-3xl font-serif font-bold text-zinc-400 dark:text-zinc-500">
                      {selectedAlumni.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xl font-serif font-bold text-zinc-900 dark:text-white uppercase">{selectedAlumni.name}</h4>
                      <p className="text-xs text-zinc-500 font-mono mt-1">{selectedAlumni.enrollment_number}</p>
                    </div>
                    <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                      <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Institutional Status</p>
                      <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded uppercase tracking-widest border border-emerald-100 dark:border-emerald-900/20">Alumni / Graduated</span>
                    </div>
                  </div>
                  <div className="md:col-span-2 grid grid-cols-2 gap-6">
                     {['Degree Program', 'Branch Code', 'Completion Year', 'Final Performance Index'].map((label, idx) => {
                       const vals = [selectedAlumni.degree, selectedAlumni.branch, selectedAlumni.passoutYear, selectedAlumni.cgpa + ' CGPA'];
                       return (
                        <div key={label} className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded border border-zinc-200 dark:border-zinc-800">
                            <p className="text-[9px] font-black text-zinc-400 uppercase mb-1">{label}</p>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white">{vals[idx]}</p>
                        </div>
                       );
                     })}
                     <div className="col-span-2 p-6 border-t border-dashed border-zinc-200 dark:border-zinc-800 mt-4 text-center">
                        <p className="text-xs text-zinc-400 italic">"Historical record retrieved from Alumni Archives."</p>
                     </div>
                  </div>
               </div>
            </div>
            <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-3">
               <button onClick={() => window.print()} className="px-6 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:opacity-90">
                 <Printer size={16} /> Print Full Record
               </button>
            </div>
          </div>
        </div>
      )}

      {isManualFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                 <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-100">Manual Alumni Registration</h3>
                 <button onClick={() => setIsManualFormOpen(false)} className="text-zinc-400 hover:text-red-500"><X size={18} /></button>
              </div>
              <form onSubmit={handleManualSubmit} className="p-8 grid grid-cols-2 gap-6">
                 <InputGroup label="First Name" half value={formData.firstName} onChange={(e: any) => setFormData({...formData, firstName: e.target.value})} placeholder="Given Name" />
                 <InputGroup label="Last Name" half value={formData.lastName} onChange={(e: any) => setFormData({...formData, lastName: e.target.value})} placeholder="Surname" />
                 <InputGroup label="Enrollment Number" value={formData.enrollment_number} onChange={(e: any) => setFormData({...formData, enrollment_number: e.target.value})} placeholder="DE-YY-BR-XXX" />
                 <div className="col-span-1">
                    <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">Degree</label>
                    <div className="relative">
                      <select 
                        value={formData.degree} 
                        onChange={(e: any) => setFormData({...formData, degree: e.target.value})} 
                        className="w-full px-4 py-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#2C2C2C] text-sm text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-400 appearance-none"
                      >
                         <option className="bg-white dark:bg-[#2C2C2C]">B.Tech</option>
                         <option className="bg-white dark:bg-[#2C2C2C]">M.Tech</option>
                         <option className="bg-white dark:bg-[#2C2C2C]">MCA</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={16} />
                    </div>
                 </div>
                 <div className="col-span-1">
                    <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">Branch</label>
                    <div className="relative">
                      <select 
                        value={formData.branch} 
                        onChange={(e: any) => setFormData({...formData, branch: e.target.value})} 
                        className="w-full px-4 py-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#2C2C2C] text-sm text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-400 appearance-none"
                      >
                         <option value="CS" className="bg-white dark:bg-[#2C2C2C]">Computer Science</option>
                         <option value="IT" className="bg-white dark:bg-[#2C2C2C]">Information Technology</option>
                         <option value="ETC" className="bg-white dark:bg-[#2C2C2C]">Electronics</option>
                         <option value="ME" className="bg-white dark:bg-[#2C2C2C]">Mechanical</option>
                         <option value="CE" className="bg-white dark:bg-[#2C2C2C]">Civil</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={16} />
                    </div>
                 </div>
                 <InputGroup label="Pass Out Year" half value={formData.passoutYear} onChange={(e: any) => setFormData({...formData, passoutYear: e.target.value})} placeholder="2025" />
                 <InputGroup label="Final CGPA" half value={formData.cgpa} onChange={(e: any) => setFormData({...formData, cgpa: e.target.value})} placeholder="0.00" />
                 <div className="col-span-2 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-3">
                   <button type="button" onClick={() => setIsManualFormOpen(false)} className="px-6 py-2 text-zinc-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded">Cancel</button>
                   <button type="submit" className="px-8 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-90">Archive Alumni</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
         <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
            <Trophy className="text-amber-500" size={18} /> Graduated Alumni Registry
         </h3>
         <button 
           onClick={() => setIsManualFormOpen(true)}
           className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-sm"
         >
            <Plus size={14} /> Add Alumni
         </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
         <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
               <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider font-bold text-[9px]">
                  <tr>
                     <th className="px-6 py-4">Enrollment Number</th>
                     <th className="px-6 py-4">Alumni Name</th>
                     <th className="px-6 py-4">Degree / Branch</th>
                     <th className="px-6 py-4 text-center">Pass Out Year</th>
                     <th className="px-6 py-4 text-center">CGPA</th>
                     <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {alumni.length > 0 ? alumni.map((person) => (
                    <tr key={person.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group">
                       <td className="px-6 py-4 font-mono font-bold text-zinc-400">{person.enrollment_number}</td>
                       <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white uppercase tracking-tight">{person.name}</td>
                       <td className="px-6 py-4">
                         <div className="flex flex-col">
                            <span className="font-bold text-zinc-700 dark:text-zinc-300">{person.degree}</span>
                            <span className="text-[9px] text-zinc-400 uppercase font-black">{person.branch}</span>
                         </div>
                       </td>
                       <td className="px-6 py-4 text-center font-bold text-zinc-500">{person.passoutYear}</td>
                       <td className="px-6 py-4 text-center">
                          <span className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded font-mono font-black text-zinc-700 dark:text-zinc-300">{person.cgpa}</span>
                       </td>
                       <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                             <button 
                               onClick={() => setSelectedAlumni(person)}
                               className="p-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 rounded transition-all"
                               title="Show Details"
                             >
                                <Users size={14} />
                             </button>
                             <button 
                               className="p-2 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 rounded transition-all"
                               title="Print Marksheet"
                             >
                                <FileText size={14} />
                             </button>
                          </div>
                       </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-zinc-400 italic text-sm">No alumni records archived in the institutional node.</td>
                    </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

const NewEnrollmentView = ({ onSuccess }: { onSuccess: (id: string) => void }) => {
  const [formData, setFormData] = useState<EnrollmentFormData>({
    firstName: '', lastName: '', dob: '', gender: 'Male', mobile: '', parentMobile: '', email: '', jeeRollNo: '', crl: '', dteAppNo: '', board10Roll: '', board10Marks: '', board12Roll: '', board12Marks: '', allocatedBranch: 'CS'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Core Identity Binding: Check for duplicate email
    const emailExists = SCHOOL_DATA.students.some(s => s.email.toLowerCase() === formData.email.toLowerCase());
    if (emailExists) {
        alert(`SECURITY BREACH: Email ID "${formData.email}" is already bound to an active student node. Update existing record or use a unique identifier.`);
        return;
    }

    setIsSubmitting(true);
    setTimeout(async () => {
      const nextIdNum = SCHOOL_DATA.students.length + 1;
      const newId = `std-${nextIdNum.toString().padStart(3, '0')}`;
      
      const newStudent: Student = {
        student_id: newId, 
        first_name: formData.firstName, 
        last_name: formData.lastName, 
        full_name: `${formData.firstName} ${formData.lastName}`, 
        email: formData.email, 
        phone: formData.mobile, 
        dob: formData.dob, 
        gender: formData.gender, 
        grade: "1", 
        section: "A", 
        roll_number: nextIdNum, 
        admission_date: new Date().toISOString().split('T')[0], 
        enrollment_status: "active", 
        class_teacher_id: "tchr-001", 
        subject_teacher_ids: {
            "3RIBS1": "tchr-001", 
            "3RIPC1": "tchr-005", 
            "3RIPC2": "tchr-005"
        }, 
        address: { line1: "Institutional Onboarding", city: "Indore", state: "MP", pincode: "452001" }, 
        guardian: { name: "Guardian TBD", relation: "Father", phone: formData.parentMobile }, 
        emergency_contact: { name: "Contact TBD", relation: "Emergency", phone: formData.parentMobile }, 
        fees_balance_inr: 0, 
        attendance_summary: { total_working_days: 0, days_present: 0, days_absent: 0, attendance_percentage: 0 }, 
        recent_attendance: [], 
        academic_records: {
            "Semester_1": { GPA: 0 }
        }, 
        assignments: [], 
        behavior_notes: [], 
        medical_info: { blood_group: "Unknown", allergies: [], notes: "" }, 
        extracurriculars: [], 
        documents: [], 
        timetable: {
            "Monday": [
                { code: "3RIBS1", time: "09:00-10:00", room: "LH-1" }
            ]
        }, 
        login: { username: formData.email.split('@')[0], account_status: "active", last_login: "" }, 
        jee_roll_number: formData.jeeRollNo, 
        dte_app_id: formData.dteAppNo
      };

      // Cloud Sync: Store New Enrollment
      await driveSync.syncToDrive({
        module: DriveModule.STUDENT,
        identifier: newId,
        data: newStudent,
        format: 'JSON',
        action: 'CREATE'
      });

      // Propagation Logic: commit to master registry
      SCHOOL_DATA.students.push(newStudent);
      setIsSubmitting(false);
      alert(`PROBABILISTIC ENROLLMENT SUCCESSFUL: Student Node ${newId} (Identity: ${formData.email}) is now active across all matrices.`);
      onSuccess(newId);
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-8 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-serif font-bold text-zinc-900 dark:text-white uppercase tracking-tight">Student Enrollment Node</h2>
          <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest">Digital Onboarding Protocol</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-lg">
           <ShieldCheck size={16} className="text-emerald-500" />
           <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em]">Secure Entry</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-3">
              <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">Personal Identity</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputGroup label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required />
                <InputGroup label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required />
                <div className="col-span-1">
                    <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">Gender</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-400">
                       <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                    </select>
                 </div>
              </div>
           </div>

           <div className="lg:col-span-3 border-t border-zinc-100 dark:border-zinc-800 pt-8">
              <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">Communication & Contact</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputGroup label="Email ID" name="email" type="email" value={formData.email} onChange={handleChange} required />
                <InputGroup label="Mobile Number" name="mobile" value={formData.mobile} onChange={handleChange} required />
                <InputGroup label="Parent's Mobile" name="parentMobile" value={formData.parentMobile} onChange={handleChange} required />
              </div>
           </div>

           <div className="lg:col-span-3 border-t border-zinc-100 dark:border-zinc-800 pt-8">
              <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">Academic Credentials</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <InputGroup label="JEE Roll No" name="jeeRollNo" value={formData.jeeRollNo} onChange={handleChange} />
                <InputGroup label="CRL Rank" name="crl" value={formData.crl} onChange={handleChange} />
                <InputGroup label="DTE App No" name="dteAppNo" value={formData.dteAppNo} onChange={handleChange} />
                <div className="col-span-1">
                    <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">Allocated Branch</label>
                    <select name="allocatedBranch" value={formData.allocatedBranch} onChange={handleChange} className="w-full px-4 py-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-400">
                       <option value="CS">Computer Science</option><option value="IT">Information Technology</option><option value="ETC">Electronics</option><option value="ME">Mechanical</option><option value="CE">Civil</option>
                    </select>
                 </div>
              </div>
           </div>
        </div>

        <div className="pt-8 border-t border-zinc-100 dark:border-zinc-800 flex justify-end items-center gap-4">
           <p className="text-[9px] text-zinc-400 italic font-medium uppercase tracking-widest">Authorized data entry only</p>
           <button type="submit" disabled={isSubmitting} className="px-12 py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded font-black text-[10px] uppercase tracking-[0.2em] shadow-lg flex items-center gap-3 transition-all active:scale-95 disabled:opacity-50">
             {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Processing Enrollment...</> : <><Save size={16} /> Commit to Registry</>}
           </button>
        </div>
      </form>
    </div>
  );
};

export const StudentManagement = () => {
  const [activeTab, setActiveTab] = useState<'EXISTING' | 'ALUMNI' | 'ENROLLMENT'>('EXISTING');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [students, setStudents] = useState<Student[]>(SCHOOL_DATA.students);
  const [alumni, setAlumni] = useState<Alumni[]>([
    { id: 'AL-2023-001', name: 'Rohan Mehta', batch: '2023', degree: 'B.Tech', branch: 'Computer Science', enrollment_number: 'DE23001', cgpa: 8.9, status: 'Graduated', passoutYear: '2023' },
    { id: 'AL-2023-002', name: 'Sanya Gupta', batch: '2023', degree: 'B.Tech', branch: 'Information Technology', enrollment_number: 'DE23045', cgpa: 9.1, status: 'Graduated', passoutYear: '2023' },
  ]);

  const handleEnrollmentSuccess = (id: string) => {
    setSearchQuery(id);
    setStudents([...SCHOOL_DATA.students]);
    setActiveTab('EXISTING');
  };

  const handleAddToAlumni = async (studentId: string) => {
    const student = students.find(s => s.student_id === studentId);
    if (!student) return;

    if (window.confirm(`Transfer ${student.full_name} (${formatEnrollment(studentId)}) to Alumni Archive?`)) {
        const newAlumni: Alumni = {
            id: `AL-${new Date().getFullYear()}-${student.student_id}`,
            name: student.full_name,
            batch: new Date().getFullYear().toString(),
            degree: 'B.Tech', branch: 'CS',
            enrollment_number: formatEnrollment(student.student_id),
            cgpa: ((student.academic_records?.["Semester_3"] as any)?.GPA as number) || 0.0,
            status: 'Graduated', passoutYear: new Date().getFullYear().toString(),
            fullData: { ...student }
        };

        // Cloud Sync: Migration
        await driveSync.syncToDrive({
          module: DriveModule.ALUMNI,
          identifier: newAlumni.id,
          data: newAlumni,
          format: 'JSON',
          action: 'CREATE'
        });

        await driveSync.syncToDrive({
          module: DriveModule.STUDENT,
          identifier: student.student_id,
          data: null,
          format: 'JSON',
          action: 'DELETE'
        });

        setAlumni(prev => [newAlumni, ...prev]);
        setStudents(prev => prev.filter(s => s.student_id !== studentId));
        const idx = SCHOOL_DATA.students.findIndex(s => s.student_id === studentId);
        if (idx !== -1) SCHOOL_DATA.students.splice(idx, 1);
        alert("Record Migrated: Student archived in Alumni Repository.");
    }
  };

  const handleCancelEnrollment = async (studentId: string) => {
      const student = students.find(s => s.student_id === studentId);
      if (!student) return;

      // Internal Deletion Log simulation
      console.log(`[DELETION LOG] Admin ID: AD-ROOT-001 | Timestamp: ${new Date().toISOString()} | Target Enrollment: ${formatEnrollment(studentId)}`);

      // Cloud Sync: Permanent Removal
      await driveSync.syncToDrive({
        module: DriveModule.STUDENT,
        identifier: studentId,
        data: null,
        format: 'JSON',
        action: 'DELETE'
      });

      // Permanent Deletion Logic from all accessible modules/states
      const updatedStudents = students.filter(s => s.student_id !== studentId);
      setStudents(updatedStudents);
      
      // Update master registry (simulating propagation to Teacher/Academic Modules)
      const masterIdx = SCHOOL_DATA.students.findIndex(s => s.student_id === studentId);
      if (masterIdx !== -1) {
          SCHOOL_DATA.students.splice(masterIdx, 1);
      }
      
      alert(`Enrollment cancelled and student data permanently removed.`);
  };

  const handleManualAlumni = async (data: any) => {
    const newAlumni: Alumni = {
        id: `AL-M-${Date.now()}`,
        name: `${data.firstName} ${data.lastName}`,
        batch: data.passoutYear, degree: data.degree, branch: data.branch, enrollment_number: data.enrollment_number, cgpa: parseFloat(data.cgpa) || 0.0, status: 'Graduated', passoutYear: data.passoutYear
    };
    
    // Cloud Sync
    await driveSync.syncToDrive({
      module: DriveModule.ALUMNI,
      identifier: newAlumni.id,
      data: newAlumni,
      format: 'JSON',
      action: 'CREATE'
    });

    setAlumni(prev => [newAlumni, ...prev]);
    alert("Official Record Archiving Protocol Successful.");
  };

  return (
    <div className="space-y-8 animate-in fade-in">
       <div className="flex items-center border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto">
         <TabButton active={activeTab === 'EXISTING'} label="Existing Students" icon={Users} onClick={() => setActiveTab('EXISTING')} />
         <TabButton active={activeTab === 'ALUMNI'} label="Alumni Archive" icon={GraduationCap} onClick={() => setActiveTab('ALUMNI')} />
         <TabButton active={activeTab === 'ENROLLMENT'} label="New Enrollment" icon={UserPlus} onClick={() => setActiveTab('ENROLLMENT')} />
         <div className="flex-1"></div>
       </div>

       <div className="min-h-[600px]">
          {activeTab === 'EXISTING' && (
            <ExistingStudentsView 
                initialSearch={searchQuery} 
                students={students} 
                onAddToAlumni={handleAddToAlumni}
                onCancelEnrollment={handleCancelEnrollment}
            />
          )}
          {activeTab === 'ALUMNI' && <AlumniArchiveView alumni={alumni} onAddManualAlumni={handleManualAlumni} />}
          {activeTab === 'ENROLLMENT' && <NewEnrollmentView onSuccess={handleEnrollmentSuccess} />}
       </div>
    </div>
  );
};

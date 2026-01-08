
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  ADMIN = 'ADMIN',
  MANAGEMENT = 'MANAGEMENT'
}

export interface Address {
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Guardian {
  name: string;
  relation: string;
  email?: string;
  phone: string;
  occupation?: string;
}

export interface Assignment {
  assignment_id: string;
  subject: string;
  title: string;
  due_date: string;
  submitted: boolean;
  score: number;
  max_score: number;
  feedback: string;
}

export interface Document {
  type: string;
  file_name: string;
  uploaded_at: string;
}

export interface SubjectMarks {
  marks_obtained: number;
  max_marks: number;
  grade: string;
}

export interface AcademicTerm {
  [subject: string]: SubjectMarks | number | string; // GPA is a number, subjects are objects
}

export interface BroadcastMessage {
  id: number;
  sender: string;
  senderId?: string;
  role: string;
  type: 'GROUP' | 'DIRECT' | 'FACULTY_TO_ADMIN' | 'ADMIN_REPLY' | 'SCHOLARSHIP_QUERY' | 'SCHOLARSHIP_RESPONSE';
  subject: string;
  message: string;
  time: string;
  isNew: boolean;
  isSeen?: boolean;
  recipient?: string;
  targetType?: 'Individual' | 'Department' | 'Year' | 'Branch' | 'Class' | 'Admin' | 'Management';
}

export interface TimetableSlot {
  code: string;
  time: string; // Format: "HH:MM-HH:MM"
  room?: string;
}

export interface Student {
  student_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  grade: string;
  section: string;
  roll_number: number;
  admission_date: string;
  enrollment_status: string;
  class_teacher_id: string;
  subject_teacher_ids: { [subjectCode: string]: string };
  address: Address;
  guardian: Guardian;
  emergency_contact: Guardian;
  fees_balance_inr: number;
  attendance_summary: {
    total_working_days: number;
    days_present: number;
    days_absent: number;
    attendance_percentage: number;
  };
  recent_attendance: { date: string; status: string }[];
  academic_records: {
    [term: string]: AcademicTerm;
  };
  assignments: Assignment[];
  behavior_notes: { date: string; note: string }[];
  medical_info: {
    blood_group: string;
    allergies: string[];
    notes: string;
  };
  extracurriculars: string[];
  documents: Document[];
  timetable: {
    [day: string]: TimetableSlot[];
  };
  login: {
    username: string;
    account_status: string;
    last_login: string;
  };
  created_at?: string;
  updated_at?: string;
  profileImage?: string;
  jee_roll_number?: string;
  dte_app_id?: string;
}

export interface Teacher {
  teacher_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  hire_date: string;
  role: string;
  primary_subject: string;
  secondary_subjects: string[];
  qualifications: string[];
  address: Address;
  salary_inr: number;
  leave_balance: {
    casual: number;
    sick: number;
    earned: number;
  };
  students_assigned: string[];
  performance_evaluations: { year: number; rating: number; notes: string }[];
  timetable: {
    [day: string]: string[];
  };
  documents: Document[];
  login: {
    username: string;
    account_status: string;
    last_login: string;
  };
  notes?: string;
}

export interface Notice {
  id: string;
  title: string;
  date: string;
  type: 'Academic' | 'Event' | 'Holiday' | 'Urgent';
  content: string;
}

export interface DashboardStats {
  totalStudents: number;
  avgAttendance: number;
  avgCGPA: number;
  atRiskCount: number;
}

export interface FeedbackRating {
  clarity: number;
  explanation: number;
  punctuality: number;
  timeliness: number;
  engagement: number;
}

export interface FeedbackSubmission {
  id: string;
  studentId: string;
  teacherId: string;
  subject: string;
  ratings: FeedbackRating;
  timestamp: string;
}

export interface Alumni {
  id: string;
  name: string;
  batch: string;
  degree: string;
  branch: string;
  enrollment_number: string;
  cgpa: number;
  status: string;
  passoutYear: string;
  fullData?: Student;
}

export interface EnrollmentFormData {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  mobile: string;
  parentMobile: string;
  email: string;
  jeeRollNo: string;
  crl: string;
  dteAppNo: string;
  board10Roll: string;
  board10Marks: string;
  board12Roll: string;
  board12Marks: string;
  allocatedBranch: string;
}

export type FacultyActivityType = 'Lecture' | 'Lab' | 'Office Hours' | 'Lunch Break' | 'Weekly Off';

export interface FacultyTimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  activityType: FacultyActivityType;
  subjectName?: string;
  roomNumber?: string;
  className?: string;
}

export interface FacultyTimetable {
  facultyId: string;
  slots: FacultyTimetableSlot[];
}

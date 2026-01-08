
import { Student, Teacher, Notice, DashboardStats, FeedbackSubmission, FacultyTimetable } from './types';

// --- NEW CURRICULUM DATA SOURCE (SSOT) ---
export const CURRICULUM_DATA = {
  "IT": {
    "Semester_1": [
      { "code": "1RABS1", "name": "Applied Mathematics-I", "type": "BS", "LTP": "3-1-0", "credits": 4 },
      { "code": "1RABS2", "name": "Applied Chemistry and Environment Science", "type": "BS", "LTP": "2-1-2", "credits": 4 },
      { "code": "1RMES3", "name": "General Mechanical Engineering", "type": "ES", "LTP": "2-1-2", "credits": 4 },
      { "code": "1RTES4", "name": "Basic Electronics", "type": "ES", "LTP": "2-1-2", "credits": 4 },
      { "code": "1RMES5", "name": "Workshop Practice", "type": "ES", "LTP": "0-0-4", "credits": 2 },
      { "code": "1RAHS6", "name": "Technical English", "type": "HS", "LTP": "2-1-0", "credits": 3 }
    ],
    "Semester_3": [
      { "code": "3RIBS1", "name": "Discrete Mathematics", "type": "BS", "LTP": "3-1-0", "credits": 4 },
      { "code": "3RIPC1", "name": "Object Oriented Programming", "type": "PC", "LTP": "3-1-1", "credits": 5 },
      { "code": "3RIPC2", "name": "Data Structures", "type": "PC", "LTP": "3-1-1", "credits": 5 },
      { "code": "3RIPC3", "name": "Digital Electronics", "type": "PC", "LTP": "3-1-1", "credits": 5 },
      { "code": "3RIPC4", "name": "Computer Organization & Architecture", "type": "GE", "LTP": "3-1-0", "credits": 4 },
      { "code": "3RIPC5", "name": "Advance IoT Lab", "type": "PC", "LTP": "0-0-1", "credits": 1 },
      { "code": "3RIIK1", "name": "Introduction to Indian Knowledge System", "type": "IK", "LTP": "2-0-0", "credits": 2 }
    ]
  },
  "CE": {
    "Semester_3": [
      { "code": "3RCBS1", "name": "Discrete Mathematics", "type": "BS", "LTP": "40-0-50", "credits": 3 },
      { "code": "3RCPC1", "name": "Data Structures", "type": "PC", "LTP": "40-20-60", "credits": 4 },
      { "code": "3RCPC2", "name": "Object Oriented Programming", "type": "PC", "LTP": "40-20-60", "credits": 4 },
      { "code": "3RCPC3", "name": "Software Engineering & Agile Development", "type": "PC", "LTP": "40-20-60", "credits": 4 },
      { "code": "3RCPC4", "name": "Digital Logic & Computer Organization", "type": "PC", "LTP": "40-0-50", "credits": 3 },
      { "code": "3RCIK1", "name": "Introduction to Indian Knowledge System", "type": "IK", "LTP": "20-0-40", "credits": 2 },
      { "code": "3RCPC5", "name": "Python Programming", "type": "PC", "LTP": "0-40-20", "credits": 2 }
    ]
  }
};

// Flatten curriculum for O(1) Lookup
const buildSubjectMaster = () => {
  const master: Record<string, any> = {};
  Object.values(CURRICULUM_DATA).forEach((branch: any) => {
    Object.values(branch).forEach((sem: any) => {
      sem.forEach((subj: any) => {
        master[subj.code] = subj;
      });
    });
  });
  return master;
};

export const SUBJECT_MASTER = buildSubjectMaster();

// Utility to get subject details
export const getSubjectInfo = (code: string) => {
  return SUBJECT_MASTER[code] || {
    code: code,
    name: code, // Fallback to code if name not found
    type: "ES",
    credits: 3,
    ltp: "3-0-0"
  };
};

export const SCHOOL_DATA = {
  "metadata": {
    "dataset_name": "school_e2e_dummy_dataset",
    "version": "2.0",
    "created_at": "2025-12-31T13:00:00+05:30",
    "description": "Comprehensive relational JSON dataset updated with IT/CE Curriculum."
  },
  "login_portal": {
    "student_emails": [
      "aakash.patel@schooldemo.edu", "neha.singh@schooldemo.edu"
    ]
  },
  "teachers": [
    {
      "teacher_id": "tchr-001", "first_name": "Rakesh", "last_name": "Sharma", "full_name": "Rakesh Sharma", "email": "rakesh.sharma@schooldemo.edu", "phone": "+91-9876500101", "hire_date": "2015-06-10", "role": "Class Teacher", "primary_subject": "Discrete Mathematics", "secondary_subjects": ["Computer Science"], "qualifications": ["MSc Mathematics", "BEd"], "address": { "line1": "12 Rosewood", "city": "Mumbai", "state": "MH", "pincode": "400001" }, "salary_inr": 720000, "leave_balance": { "casual": 8, "sick": 6, "earned": 5 }, "students_assigned": ["std-001"], "performance_evaluations": [], "timetable": { "Monday": ["3RIBS1:08:30-09:30"] }, "documents": [], "login": { "username": "rakesh.sharma", "account_status": "active", "last_login": "2025-12-30" }
    },
    {
      "teacher_id": "tchr-002", "first_name": "Anjali", "last_name": "Rao", "full_name": "Anjali Rao", "email": "anjali.rao@schooldemo.edu", "phone": "+91-9876500102", "hire_date": "2018-01-20", "role": "Subject Teacher", "primary_subject": "Digital Electronics", "secondary_subjects": [], "qualifications": ["MTech Electronics"], "address": { "line1": "44 Maple", "city": "Pune", "state": "MH", "pincode": "411001" }, "salary_inr": 650000, "leave_balance": { "casual": 10, "sick": 4, "earned": 3 }, "students_assigned": ["std-001"], "performance_evaluations": [], "timetable": { "Tuesday": ["3RIPC3:09:00-10:00"] }, "documents": [], "login": { "username": "anjali.rao", "account_status": "active", "last_login": "2025-12-29" }
    },
    {
      "teacher_id": "tchr-003", "first_name": "Vikram", "last_name": "Joshi", "full_name": "Vikram Joshi", "email": "vikram.joshi@schooldemo.edu", "phone": "+91-9876500103", "hire_date": "2012-09-05", "role": "Senior Teacher", "primary_subject": "IKS", "secondary_subjects": [], "qualifications": ["PhD"], "address": { "line1": "Delhi", "city": "Delhi", "state": "DL", "pincode": "110001" }, "salary_inr": 780000, "leave_balance": { "casual": 6, "sick": 7, "earned": 10 }, "students_assigned": ["std-001"], "performance_evaluations": [], "timetable": {}, "documents": [], "login": { "username": "vikram.joshi", "account_status": "active", "last_login": "2025-12-31" }
    },
    {
      "teacher_id": "tchr-004", "first_name": "Meera", "last_name": "Iyer", "full_name": "Meera Iyer", "email": "meera.iyer@schooldemo.edu", "phone": "+91-9876500104", "hire_date": "2019-07-01", "role": "Subject Teacher", "primary_subject": "COA", "secondary_subjects": [], "qualifications": ["MTech CS"], "address": { "line1": "Bangalore", "city": "Bangalore", "state": "KA", "pincode": "560001" }, "salary_inr": 630000, "leave_balance": { "casual": 9, "sick": 5, "earned": 2 }, "students_assigned": ["std-001"], "performance_evaluations": [], "timetable": { "Tuesday": ["3RIPC4:10:00-11:00"] }, "documents": [], "login": { "username": "meera.iyer", "account_status": "active", "last_login": "2025-12-30" }
    },
    {
      "teacher_id": "tchr-005", "first_name": "Arun", "last_name": "Kumar", "full_name": "Arun Kumar", "email": "arun.kumar@schooldemo.edu", "phone": "+91-9876500105", "hire_date": "2017-03-12", "role": "HOD", "primary_subject": "OOP & Data Structures", "secondary_subjects": [], "qualifications": ["MTech CS", "PhD"], "address": { "line1": "Hyderabad", "city": "Hyd", "state": "TS", "pincode": "500001" }, "salary_inr": 700000, "leave_balance": { "casual": 7, "sick": 6, "earned": 4 }, "students_assigned": ["std-001"], "performance_evaluations": [], "timetable": { "Monday": ["3RIPC1:10:00-11:00", "3RIPC2:11:00-12:00"] }, "documents": [], "login": { "username": "arun.kumar", "account_status": "active", "last_login": "2025-12-28" }
    }
  ] as Teacher[],
  "students": [
    {
      "student_id": "std-001", "first_name": "Aakash", "last_name": "Patel", "full_name": "Aakash Patel", "email": "aakash.patel@schooldemo.edu", "phone": "+91-9000100001", "dob": "2011-02-14", "gender": "Male", "grade": "6", "section": "A", "roll_number": 1, "admission_date": "2023-04-02", "enrollment_status": "active", "class_teacher_id": "tchr-001",
      "subject_teacher_ids": { 
        "3RIBS1": "tchr-001", 
        "3RIPC1": "tchr-005", 
        "3RIPC2": "tchr-005", 
        "3RIPC3": "tchr-002", 
        "3RIPC4": "tchr-004", 
        "3RIPC5": "tchr-005", 
        "3RIIK1": "tchr-003"
      },
      "address": { "line1": "Flat 5, Ashoka Residency", "city": "Surat", "state": "Gujarat", "pincode": "395001" },
      "guardian": { "name": "Mr. Pradeep Patel", "relation": "Father", "email": "pradeep.patel@example.com", "phone": "+91-9000200001", "occupation": "Store Manager" },
      "emergency_contact": { "name": "Mrs. Sunita Patel", "relation": "Mother", "phone": "+91-9000300001" },
      "fees_balance_inr": 0,
      "attendance_summary": { "total_working_days": 200, "days_present": 188, "days_absent": 12, "attendance_percentage": 94 },
      "recent_attendance": [{ "date": "2025-12-22", "status": "present" }, { "date": "2025-12-23", "status": "present" }],
      "academic_records": { 
        "Semester_1": {
          "1RABS1": { "marks_obtained": 78, "max_marks": 100, "grade": "B+" },
          "1RABS2": { "marks_obtained": 85, "max_marks": 100, "grade": "A" },
          "1RMES3": { "marks_obtained": 82, "max_marks": 100, "grade": "A-" },
          "1RTES4": { "marks_obtained": 75, "max_marks": 100, "grade": "B" },
          "1RMES5": { "marks_obtained": 90, "max_marks": 100, "grade": "A+" },
          "1RAHS6": { "marks_obtained": 88, "max_marks": 100, "grade": "A" },
          "GPA": 8.1
        },
        "Semester_3": { 
          "3RIBS1": { "marks_obtained": 88, "max_marks": 100, "grade": "A" }, 
          "3RIPC1": { "marks_obtained": 82, "max_marks": 100, "grade": "A-" }, 
          "3RIPC2": { "marks_obtained": 79, "max_marks": 100, "grade": "B+" }, 
          "3RIPC3": { "marks_obtained": 85, "max_marks": 100, "grade": "A" }, 
          "3RIPC4": { "marks_obtained": 90, "max_marks": 100, "grade": "A+" }, 
          "3RIPC5": { "marks_obtained": 95, "max_marks": 100, "grade": "A+" }, 
          "3RIIK1": { "marks_obtained": 85, "max_marks": 100, "grade": "A" },
          "GPA": 8.9 
        } 
      },
      "assignments": [],
      "behavior_notes": [],
      "medical_info": { "blood_group": "B+", "allergies": ["Penicillin"], "notes": "None" },
      "extracurriculars": ["Coding Club"],
      "documents": [],
      "timetable": { 
        "Monday": [
          { "code": "3RIBS1", "time": "09:00-10:00", "room": "LH-1" },
          { "code": "3RIPC1", "time": "10:00-11:00", "room": "LH-1" },
          { "code": "3RIPC2", "time": "11:00-12:00", "room": "LH-1" }
        ],
        "Tuesday": [
          { "code": "3RIPC3", "time": "09:00-10:00", "room": "LH-2" },
          { "code": "3RIPC4", "time": "10:00-11:00", "room": "LH-2" }
        ],
        "Wednesday": [
           { "code": "3RIPC5", "time": "09:00-11:00", "room": "IoT Lab" },
           { "code": "3RIIK1", "time": "11:00-12:00", "room": "LH-1" }
        ],
        "Thursday": [
           { "code": "3RIPC1", "time": "09:00-10:00", "room": "LH-1" },
           { "code": "3RIPC2", "time": "10:00-11:00", "room": "LH-1" }
        ],
        "Friday": [
           { "code": "3RIPC3", "time": "14:00-15:00", "room": "LH-1" }
        ]
      },
      "login": { "username": "aakash.patel", "account_status": "active", "last_login": "2025-12-31T08:45:00+05:30" }
    }
  ] as Student[]
};

export const MOCK_FACULTY_TIMETABLE: FacultyTimetable = {
  facultyId: "tchr-001",
  slots: [
    { id: 's1', day: 'Monday', startTime: '09:00', endTime: '10:00', activityType: 'Lecture', subjectName: 'Discrete Mathematics', roomNumber: '101', className: 'BE-CS-A' },
    { id: 's2', day: 'Monday', startTime: '10:00', endTime: '11:00', activityType: 'Lecture', subjectName: 'Discrete Mathematics', roomNumber: '101', className: 'BE-CS-B' },
    { id: 's3', day: 'Tuesday', startTime: '11:00', endTime: '12:00', activityType: 'Lecture', subjectName: 'Discrete Mathematics', roomNumber: '204', className: 'BE-CS-A' },
    { id: 's4', day: 'Wednesday', startTime: '09:00', endTime: '10:00', activityType: 'Lecture', subjectName: 'Discrete Mathematics', roomNumber: '101', className: 'BE-IT-A' },
    { id: 's5', day: 'Thursday', startTime: '14:00', endTime: '15:00', activityType: 'Lab', subjectName: 'Mathematics Lab', roomNumber: 'Comp Lab 1', className: 'BE-CS-A' }
  ]
};

export const MOCK_STUDENT = SCHOOL_DATA.students[0] as Student;
export const MOCK_TEACHER = SCHOOL_DATA.teachers[0] as Teacher;

export const MOCK_NOTICES: Notice[] = [
  { id: "1", title: "MST-1 Schedule Announced", date: "2025-02-28", type: "Urgent", content: "MST-1 for 3rd Sem starts next Monday." },
  { id: "2", title: "IoT Workshop", date: "2025-02-20", type: "Event", content: "Hands-on session on Raspberry Pi." }
];

export const ADMIN_STATS: DashboardStats = {
  totalStudents: SCHOOL_DATA.students.length,
  avgAttendance: 94,
  avgCGPA: 8.9,
  atRiskCount: 0
};

export const MOCK_AT_RISK_STUDENTS = [];

export const INITIAL_FEEDBACK_DATA: FeedbackSubmission[] = [
  {
    id: "fb-001", studentId: "std-001", teacherId: "tchr-005", subject: "3RIPC1",
    ratings: { clarity: 5, explanation: 5, punctuality: 5, timeliness: 5, engagement: 5 },
    timestamp: "2025-12-30T10:00:00"
  },
  {
    id: "fb-002", studentId: "std-001", teacherId: "tchr-001", subject: "3RIBS1",
    ratings: { clarity: 4, explanation: 5, punctuality: 4, timeliness: 5, engagement: 4 },
    timestamp: "2025-12-29T14:00:00"
  }
];

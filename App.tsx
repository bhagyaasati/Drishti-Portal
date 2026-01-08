
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { LoginPage } from './components/LoginPage';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ManagementDashboard } from './components/ManagementDashboard';
import { StudentManagement } from './components/StudentManagement';
import { FacultyControl } from './components/FacultyControl';
import { FacultyManagement } from './components/FacultyManagement';
import { UserRole, Student, BroadcastMessage, FeedbackSubmission, FacultyTimetable } from './types';
import { SCHOOL_DATA, MOCK_STUDENT as DEFAULT_STUDENT, INITIAL_FEEDBACK_DATA, MOCK_FACULTY_TIMETABLE } from './constants';
import { driveSync, DriveModule } from './services/StorageService';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.STUDENT);
  const [currentView, setCurrentView] = useState('Dashboard');
  const [currentStudent, setCurrentStudent] = useState<Student>(DEFAULT_STUDENT);
  const [facultyTimetable, setFacultyTimetable] = useState<FacultyTimetable>(MOCK_FACULTY_TIMETABLE);
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('drishti-theme');
    return saved ? saved === 'dark' : false;
  });

  // Cloud Sync: Initialize Existing Data
  useEffect(() => {
    const initSync = async () => {
      await driveSync.syncInitialState(SCHOOL_DATA);
    };
    initSync();
  }, []);

  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([
    {
      id: 1,
      sender: "Prof. Rakesh Sharma",
      senderId: "tchr-001",
      role: "Class Teacher",
      type: "GROUP",
      subject: "Mathematics",
      message: "Math Lab shifted to Room 204 for today's session. Please bring your geometry sets.",
      time: "10m ago",
      isNew: true,
      isSeen: false,
      targetType: 'Class'
    }
  ]);

  const [feedbackData, setFeedbackData] = useState<FeedbackSubmission[]>(INITIAL_FEEDBACK_DATA);

  const handleFeedbackSubmit = (submission: FeedbackSubmission) => {
    setFeedbackData(prev => [submission, ...prev]);
    // Real-time Cloud Storage Commit
    driveSync.syncToDrive({
      module: DriveModule.FEEDBACK,
      identifier: `FB-${submission.studentId}-${submission.teacherId}`,
      data: submission,
      format: 'JSON',
      action: 'CREATE'
    });
  };

  const handleBroadcast = (newBroadcast: BroadcastMessage) => {
    setBroadcasts(prev => [{ ...newBroadcast, isSeen: false }, ...prev]);
    // Real-time Cloud Storage Commit
    driveSync.syncToDrive({
      module: DriveModule.NOTIFICATIONS,
      identifier: `MSG-${newBroadcast.id}`,
      data: newBroadcast,
      format: 'JSON',
      action: 'CREATE'
    });
  };

  const handleAdminReply = (original: BroadcastMessage, message: string) => {
    const reply: BroadcastMessage = {
      id: Date.now(),
      sender: "College Admin",
      senderId: "ADMIN_ROOT",
      role: "Administration",
      type: 'ADMIN_REPLY',
      subject: original.subject,
      message: message,
      time: "Just Now",
      isNew: true,
      isSeen: false,
      recipient: original.senderId // Target the specific faculty
    };
    setBroadcasts(prev => [reply, ...prev]);
    // Real-time Cloud Storage Commit
    driveSync.syncToDrive({
      module: DriveModule.NOTIFICATIONS,
      identifier: `REPLY-${reply.id}`,
      data: reply,
      format: 'JSON',
      action: 'CREATE'
    });
  };

  const formatRollNumber = (roll: number) => {
    if (roll === undefined || roll === null) return '23-C-0000';
    return `23-C-${(1000 + roll).toString()}`;
  };

  // Filtered notifications based on user context
  const filteredNotifications = useMemo(() => {
    return broadcasts.filter(b => {
      if (currentRole === UserRole.STUDENT) {
        return (
          (b.type === 'GROUP' && (b.targetType === 'Class' || b.targetType === 'Department' || b.targetType === 'Branch')) ||
          (b.type === 'DIRECT' && b.recipient === currentStudent.student_id) ||
          (b.type === 'SCHOLARSHIP_RESPONSE' && b.recipient === currentStudent.student_id)
        );
      }
      if (currentRole === UserRole.TEACHER) {
        const teacherId = SCHOOL_DATA.teachers[0].teacher_id; // Defaulting for demo
        return (
          (b.type === 'DIRECT' && b.recipient === teacherId) ||
          (b.type === 'ADMIN_REPLY' && b.recipient === teacherId)
        );
      }
      if (currentRole === UserRole.ADMIN) {
        return (
          b.type === 'FACULTY_TO_ADMIN' ||
          b.type === 'SCHOLARSHIP_QUERY' ||
          (b.type === 'GROUP' && b.targetType === 'Admin')
        );
      }
      if (currentRole === UserRole.MANAGEMENT) {
        return (
          b.type === 'GROUP' && b.targetType === 'Management'
        );
      }
      return false;
    });
  }, [broadcasts, currentRole, currentStudent]);

  const markNotificationAsSeen = (id: number) => {
    setBroadcasts(prev => prev.map(b => b.id === id ? { ...b, isSeen: true } : b));
  };

  const notificationsSummary = useMemo(() => ({
    unreadBroadcasts: filteredNotifications.some(n => !n.isSeen),
    attendanceAlert: currentRole === UserRole.STUDENT && currentStudent.attendance_summary.attendance_percentage < 75,
    pendingDues: currentRole === UserRole.STUDENT && currentStudent.fees_balance_inr > 0,
    list: filteredNotifications
  }), [filteredNotifications, currentRole, currentStudent]);

  const userSessionInfo = useMemo(() => {
    if (currentRole === UserRole.STUDENT) {
      return {
        name: currentStudent.full_name,
        subtext: formatRollNumber(currentStudent.roll_number),
        initial: currentStudent.first_name?.[0]?.toUpperCase() || 'S',
        id: formatRollNumber(currentStudent.roll_number),
        email: currentStudent.email,
        dept: "Computer Engineering",
        designation: "Undergraduate Student"
      };
    } else if (currentRole === UserRole.TEACHER) {
      const t = SCHOOL_DATA.teachers[0]; // Demo fallback
      return {
        name: t.full_name,
        subtext: t.teacher_id,
        initial: t.first_name?.[0]?.toUpperCase() || 'T',
        id: t.teacher_id,
        email: t.email,
        dept: "Applied Sciences",
        designation: "Professor"
      };
    } else if (currentRole === UserRole.ADMIN) {
      return {
        name: "Senior Administrator",
        subtext: "AD-ROOT-001",
        initial: "A",
        id: "AD-ROOT-001",
        email: "admin@ietdavv.edu.in",
        dept: "General Administration",
        designation: "Senior Administrator"
      };
    }
    return undefined;
  }, [currentRole, currentStudent]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('drishti-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('drishti-theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogin = (role: UserRole, email?: string) => {
    setCurrentRole(role);
    if (role === UserRole.STUDENT && email) {
      const foundStudent = SCHOOL_DATA.students.find(s => s.email === email);
      if (foundStudent) setCurrentStudent(foundStudent);
    }
    setIsAuthenticated(true);
    setCurrentView(role === UserRole.ADMIN ? 'Student Academic Dashboard' : 'Dashboard');
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    switch (role) {
        case UserRole.ADMIN: setCurrentView('Student Academic Dashboard'); break;
        case UserRole.MANAGEMENT: setCurrentView('Executive Pulse'); break;
        default: setCurrentView('Dashboard');
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentRole(UserRole.STUDENT);
    setCurrentView('Dashboard');
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const renderDashboard = () => {
    switch (currentRole) {
      case UserRole.STUDENT: {
        const studentMessages = broadcasts.filter(b => 
          b.type === 'GROUP' || (b.type === 'DIRECT' && b.recipient === currentStudent.student_id)
        );
        return (
          <StudentDashboard 
            activeView={currentView} 
            student={currentStudent} 
            broadcasts={studentMessages} 
            feedbackData={feedbackData} 
            onFeedbackSubmit={handleFeedbackSubmit} 
          />
        );
      }
      case UserRole.TEACHER: {
        const teacherId = SCHOOL_DATA.teachers[0].teacher_id;
        const teacherMessages = broadcasts.filter(b => 
          b.type === 'GROUP' || 
          b.senderId === teacherId || 
          b.recipient === teacherId
        );
        return (
          <TeacherDashboard 
            activeView={currentView} 
            onBroadcast={handleBroadcast} 
            onViewChange={setCurrentView} 
            broadcasts={teacherMessages}
            timetable={facultyTimetable}
            onTimetableUpdate={setFacultyTimetable}
          />
        );
      }
      case UserRole.ADMIN: {
        if (currentView === 'Student Record') return <StudentManagement />;
        if (currentView === 'Faculty Management') {
          return (
            <FacultyManagement 
              facultyBroadcasts={broadcasts.filter(b => b.type === 'FACULTY_TO_ADMIN')} 
              onAdminReply={handleAdminReply} 
              timetable={facultyTimetable}
              onTimetableUpdate={setFacultyTimetable}
            />
          );
        }
        if (currentView === 'Student Feedback') return <FacultyControl feedbackData={feedbackData} />;
        const globalFeed = broadcasts.filter(b => b.type === 'GROUP');
        return <AdminDashboard activeView={currentView} broadcasts={globalFeed} feedbackData={feedbackData} />;
      }
      case UserRole.MANAGEMENT:
        return <ManagementDashboard activeView={currentView} />;
      default:
        return <StudentDashboard activeView={currentView} student={currentStudent} broadcasts={broadcasts} />;
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} isDarkMode={isDarkMode} onToggleDarkMode={toggleDarkMode} />;
  }

  return (
    <Layout 
      currentRole={currentRole} 
      onRoleChange={handleRoleChange} 
      onLogout={handleLogout} 
      isDarkMode={isDarkMode} 
      onToggleDarkMode={toggleDarkMode} 
      currentView={currentView} 
      onViewChange={setCurrentView} 
      notifications={notificationsSummary}
      onMarkNotificationSeen={markNotificationAsSeen}
      userSessionInfo={userSessionInfo}
    >
      <div className="max-w-7xl mx-auto">{renderDashboard()}</div>
    </Layout>
  );
}

export default App;

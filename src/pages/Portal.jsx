import React, { useState, useEffect, Component } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import StudentDashboard from '../components/portal/StudentDashboard';
import TeacherDashboard from '../components/portal/TeacherDashboard';
import BursarDashboard from '../components/portal/BursarDashboard';
import AdminDashboard from '../components/portal/AdminDashboard';
import PortalLogin from '../components/portal/PortalLogin';
import {
  PORTAL_LOGIN_ROUTE,
  getRouteForRole,
  normalizePortalRole,
  usePortalRoute,
} from '../components/portal/PortalRouter';
import DeveloperEasterEgg from '../components/DeveloperEasterEgg';
import { initialPortalData, demoPortalData } from '../data/mockPortalData';
import { generateDefaultSchoolTimetable } from '../data/defaultTimetableData';
import { API_URL } from '../config/api';

class DashboardErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Portal Component Exception:', error, errorInfo);
  }

  handleRefresh = () => {
    localStorage.removeItem('nshs_portal_data');
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7F6] flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl p-8 border border-[#E4EAE7] text-center space-y-4 max-w-md w-full">
            <div className="w-11 h-11 bg-[#EAF5EF] text-[#06452C] rounded-xl flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-[18px] font-bold text-[#18221D]">Workspace Ready to Reload</h3>
            <p className="text-[13px] text-[#5C6963]">
              A fresh data sync is available. Reload to continue to your dashboard.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
              <button
                onClick={this.handleRefresh}
                className="px-5 py-2.5 rounded-xl bg-[#06452C] hover:bg-[#0B5D3B] text-white font-bold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Workspace</span>
              </button>
              <button
                onClick={this.props.onLogout}
                className="px-5 py-2.5 rounded-xl bg-[#F2F6F4] hover:bg-[#E6ECE9] text-[#18221D] font-bold text-[13px] transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const DATA_VERSION = 'v2026.12.07.v14_unified_router_shell';

const resolveLocalStaffRole = (staffRecord) => {
  const roleStr = String(staffRecord?.role || '').toLowerCase();
  const idStr = String(staffRecord?.staffId || '').toUpperCase();
  if (
    roleStr.includes('principal') ||
    roleStr.includes('admin') ||
    roleStr.includes('registrar') ||
    idStr.startsWith('ADMIN')
  ) {
    return 'admin';
  }
  if (
    roleStr.includes('bursar') ||
    roleStr.includes('finance') ||
    roleStr.includes('account') ||
    idStr.startsWith('BURSAR')
  ) {
    return 'bursar';
  }
  return 'teacher';
};

export default function Portal({ onNavigate }) {
  // Clear stale cached data on schema version bump
  if (typeof window !== 'undefined' && localStorage.getItem('nshs_data_version') !== DATA_VERSION) {
    localStorage.removeItem('nshs_portal_data');
    localStorage.setItem('nshs_data_version', DATA_VERSION);
  }

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('nshs_is_logged_in') === 'true';
  });
  const [activeRole, setActiveRole] = useState(() => {
    return normalizePortalRole(localStorage.getItem('nshs_active_role') || 'student');
  });
  const [loginCreds, setLoginCreds] = useState({ identifier: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [portalData, setPortalData] = useState(() => {
    const saved = localStorage.getItem('nshs_portal_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed.timetable) || !parsed.timetable.some((t) => t?.className)) {
          parsed.timetable = generateDefaultSchoolTimetable();
        }
        return parsed;
      } catch (e) {
        console.warn('Error parsing cached portal data:', e);
      }
    }
    return {
      ...initialPortalData,
      timetable: generateDefaultSchoolTimetable(),
    };
  });

  const [currentStudentId, setCurrentStudentId] = useState(() => {
    return localStorage.getItem('nshs_current_student_id') || 'NSHS/2026/001';
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nshs_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showEasterEgg, setShowEasterEgg] = useState(false);

  // Role-based URL router & route guard
  const { authorizedRole, navigatePortal } = usePortalRoute(isLoggedIn, activeRole);

  const getAuthHeaders = (tokenOverride = null) => {
    const token = tokenOverride || localStorage.getItem('nshs_auth_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const fetchPortalData = async (tokenOverride = null) => {
    try {
      const res = await fetch(`${API_URL}/data`, {
        headers: getAuthHeaders(tokenOverride),
      });
      if (res.ok) {
        const data = await res.json();
        const hydrated = {
          ...data,
          timetable:
            Array.isArray(data?.timetable) && data.timetable.some((t) => t?.className)
              ? data.timetable
              : generateDefaultSchoolTimetable(),
        };
        setPortalData(hydrated);
        localStorage.setItem('nshs_portal_data', JSON.stringify(hydrated));
      }
    } catch (err) {
      console.warn('Backend unavailable, using local cached data:', err);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchPortalData();
    }
  }, [isLoggedIn, activeRole]);

  const establishSession = ({ role, user, token = null, redirectTo = null, dataOverride = null }) => {
    const canonicalRole = normalizePortalRole(role);
    if (dataOverride) {
      setPortalData(dataOverride);
      localStorage.setItem('nshs_portal_data', JSON.stringify(dataOverride));
    }
    if (token) {
      localStorage.setItem('nshs_auth_token', token);
    }
    if (canonicalRole === 'student' && user?.id) {
      setCurrentStudentId(user.id);
      localStorage.setItem('nshs_current_student_id', user.id);
    }
    setActiveRole(canonicalRole);
    setCurrentUser(user);
    setLoginError('');
    setIsLoggedIn(true);
    localStorage.setItem('nshs_is_logged_in', 'true');
    localStorage.setItem('nshs_active_role', canonicalRole);
    localStorage.setItem('nshs_current_user', JSON.stringify(user));

    const targetPath = redirectTo || getRouteForRole(canonicalRole);
    navigatePortal(targetPath);

    if (token) {
      fetchPortalData(token);
    }
  };

  // Unified Single-Page Auto-Role Login Handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const identifier = (loginCreds.identifier || '').trim();
    const password = (loginCreds.password || '').trim();
    setLoginError('');

    if (!identifier || !password) {
      setLoginError('Please enter your ID / Email and Password / PIN.');
      return;
    }

    setIsLoggingIn(true);

    // 1. Explicit Demo / Test Personas (PIN: 1234)
    const lowerId = identifier.toLowerCase();
    if (password === '1234') {
      const demoMap = {
        'test': { role: 'student', user: demoPortalData.students[0] },
        'test-student': { role: 'student', user: demoPortalData.students[0] },
        'test-teacher': { role: 'teacher', user: demoPortalData.staff[0] },
        'test-class': { role: 'teacher', user: demoPortalData.staff[0] },
        'test-subject': { role: 'teacher', user: demoPortalData.staff[1] },
        'test-subj': { role: 'teacher', user: demoPortalData.staff[1] },
        'test-bursar': { role: 'bursar', user: demoPortalData.staff[2] },
        'test-admin': { role: 'admin', user: demoPortalData.staff[3] },
      };

      if (demoMap[lowerId]) {
        const demoEntry = demoMap[lowerId];
        establishSession({
          role: demoEntry.role,
          user: demoEntry.user,
          dataOverride: {
            ...demoPortalData,
            timetable: generateDefaultSchoolTimetable(),
          },
        });
        setIsLoggingIn(false);
        return;
      }
    }

    // 2. Primary Cloud Authentication (MongoDB + JWT Auto-Role Detection)
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : null;

      if (res.ok && payload?.role && payload?.user) {
        establishSession({
          role: payload.role,
          user: payload.user,
          token: payload.token || null,
          redirectTo: payload.redirectTo || getRouteForRole(payload.role),
        });
        setIsLoggingIn(false);
        return;
      }

      // If backend explicitly rejected credentials (400 / 401 / 403 / 429), show error immediately
      if (res.status >= 400 && res.status < 500) {
        setLoginError(payload?.error || 'Invalid ID, Email, or Password / PIN.');
        setIsLoggingIn(false);
        return;
      }
    } catch (err) {
      console.warn('Cloud login endpoint unavailable, checking local cache fallback:', err);
    }

    // 3. Resilient Local Fallback (only if cloud API is unreachable or returns 5xx)
    const fallbackStaff =
      Array.isArray(portalData?.staff) && portalData.staff.length > 0
        ? portalData.staff
        : initialPortalData.staff || [];

    const matchedStaff = fallbackStaff.find(
      (s) =>
        (s.email && s.email.toLowerCase() === lowerId) ||
        (s.staffId && s.staffId.toLowerCase() === lowerId) ||
        (s.name && s.name.toLowerCase() === lowerId)
    );

    if (matchedStaff) {
      const expectedPin = String(matchedStaff.password || matchedStaff.portalPin || '1234').trim().toLowerCase();
      if (password.toLowerCase() !== expectedPin) {
        setLoginError('Invalid ID, Email, or Password / PIN.');
        setIsLoggingIn(false);
        return;
      }
      const detectedRole = resolveLocalStaffRole(matchedStaff);
      establishSession({
        role: detectedRole,
        user: {
          ...matchedStaff,
          isClassTeacher: Boolean(matchedStaff.classAssigned || matchedStaff.isClassTeacher),
        },
      });
      setIsLoggingIn(false);
      return;
    }

    const fallbackStudents =
      Array.isArray(portalData?.students) && portalData.students.length > 0
        ? portalData.students
        : initialPortalData.students || [];

    const compactId = lowerId.replace(/\s+/g, '');
    const matchedStudent = fallbackStudents.find(
      (s) =>
        (s.id && s.id.trim().toLowerCase() === lowerId) ||
        (s.email && s.email.trim().toLowerCase() === lowerId) ||
        (s.guardianEmail && s.guardianEmail.trim().toLowerCase() === lowerId) ||
        (s.applicationId && s.applicationId.trim().toLowerCase() === lowerId) ||
        (s.guardianPhone && s.guardianPhone.replace(/\s+/g, '') === compactId) ||
        (s.name && s.name.trim().toLowerCase() === lowerId)
    );

    if (matchedStudent) {
      const storedPin = String(matchedStudent.password || matchedStudent.portalPin || '').trim().toUpperCase();
      if (password.toUpperCase() !== storedPin) {
        setLoginError('Invalid ID, Email, or Password / PIN.');
        setIsLoggingIn(false);
        return;
      }
      establishSession({
        role: 'student',
        user: matchedStudent,
      });
      setIsLoggingIn(false);
      return;
    }

    setLoginError('Account not found or incorrect Password / PIN.');
    setIsLoggingIn(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setLoginCreds({ identifier: '', password: '' });
    setLoginError('');
    localStorage.removeItem('nshs_is_logged_in');
    localStorage.removeItem('nshs_active_role');
    localStorage.removeItem('nshs_current_user');
    localStorage.removeItem('nshs_current_student_id');
    localStorage.removeItem('nshs_auth_token');
    navigatePortal(PORTAL_LOGIN_ROUTE, { replace: true });
  };

  // ==================== DATA HANDLERS (MongoDB Cloud Sync) ====================
  const handleUploadReceipt = async (newPayment) => {
    const paymentRecord = {
      id: newPayment.paymentId || `RCP-${Date.now()}`,
      paymentId: newPayment.paymentId || `RCP-${Date.now()}`,
      studentId: newPayment.studentId || currentStudentId,
      studentName: newPayment.studentName || 'Student',
      amount: newPayment.amount?.startsWith('₦')
        ? newPayment.amount
        : `₦${Number(newPayment.amount || 125000).toLocaleString()}`,
      bankName: newPayment.bankName || 'First Bank Nigeria',
      reference: newPayment.reference || `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
      dateSubmitted: newPayment.dateSubmitted || new Date().toISOString().split('T')[0],
      status: 'Pending',
      receiptImage: newPayment.receiptImage || null,
    };

    setPortalData((prev) => {
      const existingPayments = Array.isArray(prev.feePayments) ? prev.feePayments : [];
      const updatedPayments = [paymentRecord, ...existingPayments];
      const updatedStudents = (Array.isArray(prev.students) ? prev.students : []).map((s) =>
        s.id === paymentRecord.studentId
          ? { ...s, feeStatus: 'Pending', feeAmount: paymentRecord.amount }
          : s
      );
      const nextState = { ...prev, feePayments: updatedPayments, students: updatedStudents };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/payments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(paymentRecord),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.warn('Payment receipt stored locally (API offline):', err);
    }
  };

  const handleApprovePayment = async (paymentId) => {
    setPortalData((prev) => {
      const existingPayments =
        Array.isArray(prev.feePayments) && prev.feePayments.length > 0
          ? prev.feePayments
          : initialPortalData.feePayments;

      const updatedPayments = existingPayments.map((p) =>
        p.id === paymentId || p.paymentId === paymentId || p.reference === paymentId
          ? { ...p, status: 'Approved' }
          : p
      );

      const targetPayment = existingPayments.find(
        (p) => p.id === paymentId || p.paymentId === paymentId || p.reference === paymentId
      );
      let updatedStudents = Array.isArray(prev.students) ? prev.students : [];

      if (targetPayment) {
        updatedStudents = updatedStudents.map((s) => {
          const isIdMatch = targetPayment.studentId && s.id === targetPayment.studentId;
          const isNameMatch =
            targetPayment.studentName &&
            s.name &&
            s.name.toLowerCase().includes(targetPayment.studentName.toLowerCase());
          if (isIdMatch || isNameMatch) {
            return {
              ...s,
              feeStatus: 'Approved',
              paidAmount: targetPayment.amount || s.feeAmount || '₦125,000',
            };
          }
          return s;
        });
      }

      const nextState = { ...prev, feePayments: updatedPayments, students: updatedStudents };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/payments/${paymentId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ action: 'approve' }),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.warn('Payment approval recorded locally:', err);
    }
  };

  const handleRejectPayment = async (paymentId) => {
    setPortalData((prev) => {
      const existingPayments =
        Array.isArray(prev.feePayments) && prev.feePayments.length > 0
          ? prev.feePayments
          : initialPortalData.feePayments;

      const updatedPayments = existingPayments.map((p) =>
        p.id === paymentId || p.paymentId === paymentId || p.reference === paymentId
          ? { ...p, status: 'Declined' }
          : p
      );

      const targetPayment = existingPayments.find(
        (p) => p.id === paymentId || p.paymentId === paymentId || p.reference === paymentId
      );
      let updatedStudents = Array.isArray(prev.students) ? prev.students : [];

      if (targetPayment) {
        updatedStudents = updatedStudents.map((s) => {
          const isIdMatch = targetPayment.studentId && s.id === targetPayment.studentId;
          const isNameMatch =
            targetPayment.studentName &&
            s.name &&
            s.name.toLowerCase().includes(targetPayment.studentName.toLowerCase());
          if (isIdMatch || isNameMatch) {
            return { ...s, feeStatus: 'Declined' };
          }
          return s;
        });
      }

      const nextState = { ...prev, feePayments: updatedPayments, students: updatedStudents };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/payments/${paymentId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ action: 'reject' }),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.warn('Payment decline recorded locally:', err);
    }
  };

  const handleSaveScore = async (studentId, newScore) => {
    setPortalData((prev) => {
      const existingResults = prev.results || {};
      const studentCurrentScores = existingResults[studentId] || [];
      const scoreTotal = Number(newScore.ca1 || 0) + Number(newScore.ca2 || 0) + Number(newScore.exam || 0);
      const scoreGrade =
        scoreTotal >= 75 ? 'A1' : scoreTotal >= 70 ? 'B2' : scoreTotal >= 65 ? 'B3' :
        scoreTotal >= 60 ? 'C4' : scoreTotal >= 55 ? 'C5' : scoreTotal >= 50 ? 'C6' :
        scoreTotal >= 45 ? 'D7' : scoreTotal >= 40 ? 'E8' : 'F9';
      const scoreRemark =
        scoreTotal >= 75 ? 'Distinction' : scoreTotal >= 70 ? 'Very Good' :
        scoreTotal >= 65 ? 'Good' : scoreTotal >= 50 ? 'Credit' : scoreTotal >= 40 ? 'Pass' : 'Fail';

      const enrichedScore = {
        subject: newScore.subject,
        ca1: Number(newScore.ca1 || 0),
        ca2: Number(newScore.ca2 || 0),
        exam: Number(newScore.exam || 0),
        total: scoreTotal,
        grade: scoreGrade,
        remark: scoreRemark,
        ...newScore,
      };

      const updatedScores = [
        ...studentCurrentScores.filter((s) => s.subject !== newScore.subject),
        enrichedScore,
      ];

      const nextState = {
        ...prev,
        results: { ...existingResults, [studentId]: updatedScores },
      };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/results`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ studentId, result: newScore, teacherId: currentUser?._id }),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to save score:', err);
    }
  };

  const handleSavePastTermScores = async (studentId, subject, { term1, term2 }) => {
    let payloadToSave = null;

    setPortalData((prev) => {
      const existingResults = prev.results || {};
      const studentCurrentScores = existingResults[studentId] || [];
      const matchIndex = studentCurrentScores.findIndex(
        (s) => s.subject?.toLowerCase() === subject?.toLowerCase()
      );

      let updatedScores;
      if (matchIndex >= 0) {
        const existing = studentCurrentScores[matchIndex];
        const updated = {
          ...existing,
          term1: term1 !== undefined && term1 !== '' ? Number(term1) : Number(existing.term1 || 0),
          term2: term2 !== undefined && term2 !== '' ? Number(term2) : Number(existing.term2 || 0),
        };
        payloadToSave = updated;
        updatedScores = [...studentCurrentScores];
        updatedScores[matchIndex] = updated;
      } else {
        const newEntry = {
          subject,
          ca1: 0,
          ca2: 0,
          exam: 0,
          total: 0,
          term1: Number(term1 || 0),
          term2: Number(term2 || 0),
          grade: 'Pending',
          remark: 'Pending Collation',
        };
        payloadToSave = newEntry;
        updatedScores = [...studentCurrentScores, newEntry];
      }

      const nextState = {
        ...prev,
        results: { ...existingResults, [studentId]: updatedScores },
      };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    if (payloadToSave) {
      try {
        await fetch(`${API_URL}/results`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            studentId,
            result: payloadToSave,
            teacherId: currentUser?._id || currentUser?.staffId,
          }),
        });
      } catch (err) {
        console.warn('Past term scores saved in local cache, network fallback:', err);
      }
    }
  };

  const handleAddAssignment = async (asn) => {
    setPortalData((prev) => {
      const existingAssignments = Array.isArray(prev.assignments) ? prev.assignments : [];
      const updatedAssignments = [
        asn,
        ...existingAssignments.filter((a) => (a.id || a._id) !== (asn.id || asn._id)),
      ];
      const nextState = { ...prev, assignments: updatedAssignments };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/assignments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(asn),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to add assignment:', err);
    }
  };

  const handleUploadMaterial = (mat) => {
    setPortalData((prev) => {
      const existing = Array.isArray(prev.learningMaterials) ? prev.learningMaterials : [];
      const updated = [mat, ...existing.filter((m) => (m.id || m._id) !== (mat.id || mat._id))];
      const nextState = { ...prev, learningMaterials: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });
  };

  const handleSaveAttendance = async (attendanceRecord) => {
    setPortalData((prev) => {
      const existing = Array.isArray(prev.attendance) ? prev.attendance : [];
      const updated = [attendanceRecord, ...existing.filter((a) => a.id !== attendanceRecord.id)];
      const nextState = { ...prev, attendance: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      await fetch(`${API_URL}/attendance`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(attendanceRecord),
      });
    } catch (err) {
      console.warn('Attendance record saved locally in portal storage:', err);
    }
  };

  const handleAddAnnouncement = async (anc) => {
    setPortalData((prev) => {
      const existing = prev.announcements || [];
      const updated = [
        anc,
        ...existing.filter((a) => (a.id || a.announcementId) !== (anc.id || anc.announcementId)),
      ];
      const nextState = { ...prev, announcements: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/announcements`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(anc),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to add announcement:', err);
    }
  };

  const handleAddStudent = async (std) => {
    setPortalData((prev) => {
      const existing = prev.students || [];
      const updated = [std, ...existing.filter((s) => s.id !== std.id)];
      const nextState = { ...prev, students: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/students`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(std),
      });
      if (res.ok) {
        const savedStudent = await res.json();
        setPortalData((prev) => {
          const existing = prev.students || [];
          const updated = existing.map((s) => (s.id === std.id ? savedStudent : s));
          const nextState = { ...prev, students: updated };
          localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
          return nextState;
        });
        fetchPortalData();
      }
    } catch (err) {
      console.error('Failed to register student on backend:', err);
    }
  };

  const handleUpdateApplication = async (applicationId, status) => {
    setPortalData((prev) => {
      const existing = Array.isArray(prev.applications) ? prev.applications : [];
      const updated = existing.map((app) => {
        const matches =
          app.applicationId === applicationId ||
          app.id === applicationId ||
          app._id === applicationId ||
          (app.studentName && app.studentName === applicationId);
        return matches ? { ...app, status } : app;
      });
      const nextState = { ...prev, applications: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/applications/${applicationId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to update application status on backend:', err);
    }
  };

  const handleUpdateStaff = async (staffIdOrEmail, updates) => {
    setPortalData((prev) => {
      const existingStaff = prev.staff || [];
      const updatedStaff = existingStaff.map((s) => {
        if (
          s.email?.toLowerCase() === staffIdOrEmail?.toLowerCase() ||
          s.staffId === staffIdOrEmail ||
          s._id === staffIdOrEmail
        ) {
          const isClassTeacher =
            updates.classAssigned !== undefined ? Boolean(updates.classAssigned) : s.isClassTeacher;
          return { ...s, ...updates, isClassTeacher };
        }
        return s;
      });
      const nextState = { ...prev, staff: updatedStaff };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    if (
      currentUser &&
      (currentUser.email?.toLowerCase() === staffIdOrEmail?.toLowerCase() ||
        currentUser.staffId === staffIdOrEmail ||
        currentUser._id === staffIdOrEmail)
    ) {
      setCurrentUser((prev) => {
        const isClassTeacher =
          updates.classAssigned !== undefined ? Boolean(updates.classAssigned) : prev.isClassTeacher;
        const updated = { ...prev, ...updates, isClassTeacher };
        localStorage.setItem('nshs_current_user', JSON.stringify(updated));
        return updated;
      });
    }

    try {
      const res = await fetch(`${API_URL}/staff/${encodeURIComponent(staffIdOrEmail)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to update staff allocation:', err);
    }
  };

  const handleAddStaff = async (newStaffMember) => {
    setPortalData((prev) => {
      const existing = prev.staff || [];
      const updated = [...existing.filter((s) => s.email !== newStaffMember.email), newStaffMember];
      const nextState = { ...prev, staff: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/staff`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newStaffMember),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.error('Failed to add staff record:', err);
    }
  };

  const handleUpdateSessionInfo = async (newSessionSettings) => {
    setPortalData((prev) => {
      const nextState = {
        ...prev,
        sessionInfo: { ...prev.sessionInfo, ...newSessionSettings },
      };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/session-settings`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newSessionSettings),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.warn('Backend offline, session updated locally:', err);
    }
  };

  const handleUpdateTeacherApplication = async (applicationId, newStatus) => {
    setPortalData((prev) => {
      const existing = prev.teacherApplications || initialPortalData.teacherApplications || [];
      const updated = existing.map((app) =>
        app.id === applicationId ? { ...app, status: newStatus } : app
      );
      const nextState = { ...prev, teacherApplications: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      const res = await fetch(`${API_URL}/teacher-applications/${encodeURIComponent(applicationId)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchPortalData();
    } catch (err) {
      console.warn('Backend offline, teacher application updated locally:', err);
    }
  };

  const handleSaveTimetableSlot = async (slotData) => {
    setPortalData((prev) => {
      const existing = Array.isArray(prev.timetable) ? prev.timetable : [];
      let updated;
      if (slotData.id && existing.some((s) => s.id === slotData.id)) {
        updated = existing.map((s) => (s.id === slotData.id ? { ...s, ...slotData } : s));
      } else {
        const newSlot = {
          id: slotData.id || `TT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          ...slotData,
        };
        updated = [...existing, newSlot];
      }
      const nextState = { ...prev, timetable: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      await fetch(`${API_URL}/timetable`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(slotData),
      });
    } catch (err) {
      console.warn('Timetable saved locally:', err);
    }
  };

  const handleDeleteTimetableSlot = async (slotId) => {
    setPortalData((prev) => {
      const existing = Array.isArray(prev.timetable) ? prev.timetable : [];
      const updated = existing.filter((s) => s.id !== slotId);
      const nextState = { ...prev, timetable: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });

    try {
      await fetch(`${API_URL}/timetable/${slotId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      console.warn('Timetable slot deleted locally:', err);
    }
  };

  const handleResetClassTimetable = (className) => {
    const defaultFull = generateDefaultSchoolTimetable();
    setPortalData((prev) => {
      const existing = Array.isArray(prev.timetable) ? prev.timetable : [];
      let updated;
      if (!className || className === 'ALL') {
        updated = defaultFull;
      } else {
        const otherClasses = existing.filter((s) => s.className !== className);
        const classDefaults = defaultFull.filter((s) => s.className === className);
        updated = [...otherClasses, ...classDefaults];
      }
      const nextState = { ...prev, timetable: updated };
      localStorage.setItem('nshs_portal_data', JSON.stringify(nextState));
      return nextState;
    });
  };

  const handleNavigateHome = () => {
    if (onNavigate) onNavigate('home');
  };

  if (!isLoggedIn) {
    return (
      <>
        <PortalLogin
          identifier={loginCreds.identifier}
          password={loginCreds.password}
          onIdentifierChange={(val) => {
            setLoginCreds((prev) => ({ ...prev, identifier: val }));
            if (loginError) setLoginError('');
          }}
          onPasswordChange={(val) => {
            setLoginCreds((prev) => ({ ...prev, password: val }));
            if (loginError) setLoginError('');
          }}
          onSubmit={handleLoginSubmit}
          isLoggingIn={isLoggingIn}
          loginError={loginError}
          onNavigateHome={handleNavigateHome}
        />
        <DeveloperEasterEgg isOpen={showEasterEgg} onClose={() => setShowEasterEgg(false)} />
      </>
    );
  }

  const shellProps = {
    user: currentUser,
    role: authorizedRole,
    sessionInfo: portalData?.sessionInfo,
    announcements: portalData?.announcements,
    onLogout: handleLogout,
    onNavigateHome: handleNavigateHome,
  };

  return (
    <>
      <DashboardErrorBoundary onLogout={handleLogout}>
        {authorizedRole === 'student' && (
          <StudentDashboard
            data={portalData}
            onUploadReceipt={handleUploadReceipt}
            currentStudentId={currentStudentId}
            currentUser={currentUser}
            shellProps={shellProps}
          />
        )}

        {authorizedRole === 'teacher' && (
          <TeacherDashboard
            data={portalData}
            currentUser={currentUser}
            onSaveScore={handleSaveScore}
            onAddAssignment={handleAddAssignment}
            onUploadMaterial={handleUploadMaterial}
            onSaveAttendance={handleSaveAttendance}
            onSavePastTermScores={handleSavePastTermScores}
            shellProps={shellProps}
          />
        )}

        {authorizedRole === 'bursar' && (
          <BursarDashboard
            data={portalData}
            onApprovePayment={handleApprovePayment}
            onRejectPayment={handleRejectPayment}
            shellProps={shellProps}
          />
        )}

        {authorizedRole === 'admin' && (
          <AdminDashboard
            data={portalData}
            onAddAnnouncement={handleAddAnnouncement}
            onAddStudent={handleAddStudent}
            onUpdateApplication={handleUpdateApplication}
            onUpdateTeacherApplication={handleUpdateTeacherApplication}
            onUpdateStaff={handleUpdateStaff}
            onAddStaff={handleAddStaff}
            onUpdateSessionInfo={handleUpdateSessionInfo}
            onSaveTimetableSlot={handleSaveTimetableSlot}
            onDeleteTimetableSlot={handleDeleteTimetableSlot}
            onResetClassTimetable={handleResetClassTimetable}
            shellProps={shellProps}
          />
        )}
      </DashboardErrorBoundary>

      <DeveloperEasterEgg isOpen={showEasterEgg} onClose={() => setShowEasterEgg(false)} />
    </>
  );
}

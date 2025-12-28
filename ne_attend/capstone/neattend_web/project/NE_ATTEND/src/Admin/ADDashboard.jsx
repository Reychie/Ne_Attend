import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import logo from "../assets/Logologin.png";
import "bootstrap-icons/font/bootstrap-icons.css";
import { logout } from "../utils/auth";
import { useTablePagination } from "./hooks/useTablePagination";
import { useTableSort } from "./hooks/useTableSort";
import { useDebounce } from "./hooks/useDebounce";
import ConfirmDialog from "./components/ConfirmDialog";
import BulkActions from "./components/BulkActions";
import Pagination from "./components/Pagination";
import TableSkeleton from "./components/TableSkeleton";
import AnalyticsCharts from "./components/AnalyticsCharts";
import EditUserModal from "./components/EditUserModal";
import ViewUserModal from "./components/ViewUserModal";
import { exportUsersToCSV, exportToPDF, exportAnalyticsToCSV } from "./utils/exportUtils";
import { showSuccess, showError, showWarning, toastMessages } from "./utils/toastUtils";
const DASHBOARD_ALERT_KEY = 'adminAccountStatus';
import { generateAnalyticsData } from "./constants/adminConfig";

const ADDashboard = () => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState({});
  const [filterRole, setFilterRole] = useState("Instructor");
  const [searchInstructor, setSearchInstructor] = useState("");
  const [searchStudent, setSearchStudent] = useState("");
  const [filterSchoolYear, setFilterSchoolYear] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterYearLevel, setFilterYearLevel] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterInstructorDepartment, setFilterInstructorDepartment] = useState("");
  const [filterInstructorStatus, setFilterInstructorStatus] = useState("");
  const [filterSubjectCount, setFilterSubjectCount] = useState("");
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showActivityLog, setShowActivityLog] = useState(false);
  const [showSystemMgmt, setShowSystemMgmt] = useState(false);
  const [expandedStudents, setExpandedStudents] = useState({});
  const [expandedInstructors, setExpandedInstructors] = useState({});
  
  // New states for enhanced features
  const [isLoading, setIsLoading] = useState(false);
  const [selectedInstructors, setSelectedInstructors] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    variant: 'danger'
  });
  const [sortColumn, setSortColumn] = useState(null);
  
  useEffect(() => {
    const stored = sessionStorage.getItem(DASHBOARD_ALERT_KEY);
    if (!stored) return;
    sessionStorage.removeItem(DASHBOARD_ALERT_KEY);
    try {
      const payload = JSON.parse(stored);
      if (!payload?.message) return;
      if (payload.type === 'success') {
        showSuccess(payload.message, { autoClose: 4000 });
      } else {
        showError(payload.message, { autoClose: 4000 });
      }
    } catch (error) {
      console.warn('Failed to parse dashboard alert payload', error);
    }
  }, []);

  // Edit modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingUserType, setEditingUserType] = useState(null);
  
  // View modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);
  const [viewingUserType, setViewingUserType] = useState(null);

  const instructors = [
    {
      id: "202230557",
      name: "John Smith",
      email: "johnsmith@gmail.com",
      phone: "+63 917 123 4567",
      password: "instructor123",
      department: "IT",
      course: "BSIT",
      officeLocation: "Room 301, IT Building",
      officeHours: "Mon-Fri: 10:00 AM - 12:00 PM",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      education: "Master of Science in Information Technology",
      experience: "10 years",
      specialization: "Web Development, Database Management, Network Security",
      bio: "Experienced IT instructor with a passion for teaching web development and database management. Committed to helping students achieve their full potential in the field of information technology.",
      profile: "https://i.pravatar.cc/40?u=johnsmith",
      active: "Active",
      subjects: [
        {
          name: "Web Systems",
          sections: [
            {
              name: "BSIT 3A",
              students: [
                { name: "Peter Chan", profile: "https://i.pravatar.cc/40?u=peterchan" },
                { name: "Sarah Lim", profile: "https://i.pravatar.cc/40?u=sarahl" },
              ],
            },
            {
              name: "BSIT 3B",
              students: [
                { name: "Juan Dela Cruz", profile: "https://i.pravatar.cc/40?u=juan" },
              ],
            },
          ],
        },
        {
          name: "Machine Learning",
          sections: [
            {
              name: "BSIT 4A",
              students: [
                { name: "Devon Dumapias", profile: "https://i.pravatar.cc/40?u=devon" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "202230558",
      name: "Mary Cruz",
      email: "marycruz@gmail.com",
      phone: "+63 918 234 5678",
      password: "mary456",
      department: "IT",
      course: "BSIT",
      officeLocation: "Room 305, IT Building",
      officeHours: "Mon-Wed: 01:00 PM - 04:00 PM",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      education: "PhD in Computer Science",
      experience: "15 years",
      specialization: "Database Systems, Data Analytics, SQL Programming",
      bio: "Dedicated educator specializing in database systems and data analytics. Focuses on practical applications and industry-relevant skills for students.",
      profile: "https://i.pravatar.cc/40?u=marycruz",
      active: "Inactive",
      subjects: [
        {
          name: "Database Systems",
          sections: [
            {
              name: "BSIT 3C",
              students: [
                { name: "Lara Mae", profile: "https://i.pravatar.cc/40?u=lara" },
                { name: "Rico David", profile: "https://i.pravatar.cc/40?u=rico" },
                { name: "Angelo Cruz", profile: "https://i.pravatar.cc/40?u=angelo" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "202230562",
      name: "Dr. Maria Santos",
      email: "maria@gmail.com",
      phone: "+63 919 345 6789",
      password: "maria789",
      department: "IT",
      course: "BSIT",
      officeLocation: "Room 201, IT Building",
      officeHours: "Tue-Thu: 09:00 AM - 11:00 AM",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      education: "Doctor of Philosophy in Information Technology",
      experience: "12 years",
      specialization: "Programming, Software Engineering, Algorithm Design",
      bio: "Accomplished IT professional with extensive experience in programming and software engineering. Passionate about fostering critical thinking and problem-solving skills in students.",
      profile: "https://i.pravatar.cc/40?u=maria",
      active: "Active",
      subjects: [
        {
          name: "Introduction to Programming",
          sections: [
            {
              name: "BSCS 1A",
              students: [
                { name: "Alice Johnson", profile: "https://i.pravatar.cc/40?u=alice" },
                { name: "Bob Wilson", profile: "https://i.pravatar.cc/40?u=bob" },
                { name: "Carol Davis", profile: "https://i.pravatar.cc/40?u=carol" },
              ],
            },
            {
              name: "BSCS 1B",
              students: [
                { name: "David Brown", profile: "https://i.pravatar.cc/40?u=david" },
                { name: "Eva Garcia", profile: "https://i.pravatar.cc/40?u=eva" },
              ],
            },
          ],
        },
        {
          name: "Software Engineering",
          sections: [
            {
              name: "BSCS 3A",
              students: [
                { name: "Frank Miller", profile: "https://i.pravatar.cc/40?u=frank" },
                { name: "Grace Lee", profile: "https://i.pravatar.cc/40?u=grace" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "202230563",
      name: "Prof. Robert Lee",
      email: "robert@gmail.com",
      phone: "+63 920 456 7890",
      password: "robert123",
      department: "IT",
      course: "BSIT",
      officeLocation: "Room 310, IT Building",
      officeHours: "Mon-Fri: 02:00 PM - 05:00 PM",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      education: "Master of Information Technology",
      experience: "8 years",
      specialization: "Data Structures, Algorithms, Mobile Development",
      bio: "Innovative instructor focusing on data structures and mobile development. Encourages students to explore cutting-edge technologies and develop practical solutions.",
      profile: "https://i.pravatar.cc/40?u=robert",
      active: "Inactive",
      subjects: [
        {
          name: "Data Structures",
          sections: [
            {
              name: "BSIT 2A",
              students: [
                { name: "Henry Taylor", profile: "https://i.pravatar.cc/40?u=henry" },
                { name: "Ivy Chen", profile: "https://i.pravatar.cc/40?u=ivy" },
              ],
            },
          ],
        },
      ],
    },
  ];

  const students = [
    {
      id: "202230556",
      name: "Peter Chan",
      email: "peterchan@gmail.com",
      phone: "+63 912 345 6789",
      dateOfBirth: "2003-05-15",
      address: "123 Main Street, Quezon City, Metro Manila",
      guardianName: "Jane Chan",
      guardianPhone: "+63 912 345 6790",
      guardianRelation: "Mother",
      emergencyContact: "Jane Chan",
      emergencyPhone: "+63 912 345 6790",
      password: "student123",
      department: "IT",
      course: "BSIT",
      section: "BSIT 3A",
      yearLevel: "3rd Year - BSIT 3A",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      gpa: "3.75",
      units: "21",
      profile: "https://i.pravatar.cc/40?u=peterchan",
      active: "Active",
      subjects: [
        {
          name: "Database Systems",
          sections: [
            {
              name: "BSIT 3C",
              instructor: [{ name: "Mary Cruz", profile: "https://i.pravatar.cc/40?u=marycruz" }],
            },
          ],
        },
        {
          name: "Web Development",
          sections: [
            {
              name: "BSIT 3A",
              instructor: [{ name: "John Smith", profile: "https://i.pravatar.cc/40?u=johnsmith" }],
            },
          ],
        },
        {
          name: "Software Engineering",
          sections: [
            {
              name: "BSIT 3A",
              instructor: [{ name: "Dr. Maria Santos", profile: "https://i.pravatar.cc/40?u=maria" }],
            },
          ],
        },
      ],
    },
    {
      id: "202230559",
      name: "Sarah Lim",
      email: "sarahl@gmail.com",
      phone: "+63 913 456 7890",
      dateOfBirth: "2003-08-20",
      address: "456 Oak Avenue, Makati City, Metro Manila",
      guardianName: "Robert Lim",
      guardianPhone: "+63 913 456 7891",
      guardianRelation: "Father",
      emergencyContact: "Robert Lim",
      emergencyPhone: "+63 913 456 7891",
      password: "sarah789",
      department: "IT",
      course: "BSIT",
      section: "BSIT 3A",
      yearLevel: "3rd Year - BSIT 3A",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      gpa: "3.50",
      units: "18",
      profile: "https://i.pravatar.cc/40?u=sarahl",
      active: "Inactive",
      subjects: [
        {
          name: "Machine Learning",
          sections: [
            {
              name: "BSIT 4A",
              instructor: [{ name: "John Smith", profile: "https://i.pravatar.cc/40?u=johnsmith" }],
            },
          ],
        },
        {
          name: "Data Structures",
          sections: [
            {
              name: "BSIT 3A",
              instructor: [{ name: "Prof. Robert Lee", profile: "https://i.pravatar.cc/40?u=robert" }],
            },
          ],
        },
      ],
    },
    {
      id: "202230560",
      name: "Juan Dela Cruz",
      email: "juan@gmail.com",
      phone: "+63 914 567 8901",
      dateOfBirth: "2006-03-10",
      address: "789 Rizal Street, Manila City, Metro Manila",
      guardianName: "Maria Dela Cruz",
      guardianPhone: "+63 914 567 8902",
      guardianRelation: "Mother",
      emergencyContact: "Maria Dela Cruz",
      emergencyPhone: "+63 914 567 8902",
      password: "juan123",
      department: "IT",
      course: "BSIT",
      section: "BSIT 1A",
      yearLevel: "1st Year - BSIT 1A",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      gpa: "3.25",
      units: "24",
      profile: "https://i.pravatar.cc/40?u=juan",
      active: "Active",
      subjects: [
        {
          name: "Introduction to Programming",
          sections: [
            {
              name: "BSIT 1A",
              instructor: [{ name: "Dr. Maria Santos", profile: "https://i.pravatar.cc/40?u=maria" }],
            },
          ],
        },
      ],
    },
    {
      id: "202230561",
      name: "Lara Mae",
      email: "lara@gmail.com",
      phone: "+63 915 678 9012",
      dateOfBirth: "2002-11-25",
      address: "321 Luna Street, Pasig City, Metro Manila",
      guardianName: "Jose Mae",
      guardianPhone: "+63 915 678 9013",
      guardianRelation: "Father",
      emergencyContact: "Jose Mae",
      emergencyPhone: "+63 915 678 9013",
      password: "lara456",
      department: "IT",
      course: "BSIT",
      section: "BSIT 4B",
      yearLevel: "4th Year - BSIT 4B",
      schoolYear: "2025-2026",
      semester: "2nd Semester",
      gpa: "3.90",
      units: "15",
      profile: "https://i.pravatar.cc/40?u=lara",
      active: "Active",
      subjects: [
        {
          name: "Capstone Project",
          sections: [
            {
              name: "BSIT 4B",
              instructor: [{ name: "Prof. Robert Lee", profile: "https://i.pravatar.cc/40?u=robert" }],
            },
          ],
        },
      ],
    },
  ];

  const handleLogout = () => logout(navigate);

  const toggleExpand = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleStudentExpand = (studentId) => {
    setExpandedStudents((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const toggleInstructorExpand = (instructorId) => {
    setExpandedInstructors((prev) => ({ ...prev, [instructorId]: !prev[instructorId] }));
  };

  // Debounced search values
  const debouncedInstructorSearch = useDebounce(searchInstructor, 300);
  const debouncedStudentSearch = useDebounce(searchStudent, 300);

  // Memoized filtered data
  const filteredInstructors = useMemo(() => instructors.filter((inst) => {
    const nameMatch = inst.name.toLowerCase().includes(debouncedInstructorSearch.toLowerCase());
    const schoolYearMatch = !filterSchoolYear || inst.schoolYear === filterSchoolYear;
    const semesterMatch = !filterSemester || inst.semester === filterSemester;
    const departmentMatch = !filterInstructorDepartment || inst.department === filterInstructorDepartment;
    const statusMatch = !filterInstructorStatus || inst.active === filterInstructorStatus;
    
    // Calculate total subjects count
    const totalSubjects = inst.subjects.length;
    let subjectCountMatch = true;
    if (filterSubjectCount) {
      switch (filterSubjectCount) {
        case "1-2":
          subjectCountMatch = totalSubjects >= 1 && totalSubjects <= 2;
          break;
        case "3-4":
          subjectCountMatch = totalSubjects >= 3 && totalSubjects <= 4;
          break;
        case "5+":
          subjectCountMatch = totalSubjects >= 5;
          break;
        default:
          subjectCountMatch = true;
      }
    }
    
    return nameMatch && schoolYearMatch && semesterMatch && departmentMatch && statusMatch && subjectCountMatch;
  }), [instructors, debouncedInstructorSearch, filterSchoolYear, filterSemester, filterInstructorDepartment, filterInstructorStatus, filterSubjectCount]);
  
  const filteredStudents = useMemo(() => students.filter((stud) => {
    const nameMatch = stud.name.toLowerCase().includes(debouncedStudentSearch.toLowerCase());
    const schoolYearMatch = !filterSchoolYear || stud.schoolYear === filterSchoolYear;
    const semesterMatch = !filterSemester || stud.semester === filterSemester;
    const yearLevelMatch = !filterYearLevel || stud.yearLevel === filterYearLevel;
    const departmentMatch = !filterDepartment || stud.department === filterDepartment;
    const statusMatch = !filterStatus || stud.active === filterStatus;
    return nameMatch && schoolYearMatch && semesterMatch && yearLevelMatch && departmentMatch && statusMatch;
  }), [students, debouncedStudentSearch, filterSchoolYear, filterSemester, filterYearLevel, filterDepartment, filterStatus]);

  // Sorting hooks
  const { sortedData: sortedInstructors, handleSort: handleInstructorSort, sortKey: instructorSortKey, sortDirection: instructorSortDirection } = useTableSort(filteredInstructors);
  const { sortedData: sortedStudents, handleSort: handleStudentSort, sortKey: studentSortKey, sortDirection: studentSortDirection } = useTableSort(filteredStudents);

  // Pagination hooks
  const instructorPagination = useTablePagination(sortedInstructors, 10);
  const studentPagination = useTablePagination(sortedStudents, 10);

  // Reset pagination when filters change
  useEffect(() => {
    instructorPagination.resetPagination();
  }, [filterSchoolYear, filterSemester, filterInstructorDepartment, filterInstructorStatus, filterSubjectCount, debouncedInstructorSearch]);

  useEffect(() => {
    studentPagination.resetPagination();
  }, [filterSchoolYear, filterSemester, filterYearLevel, filterDepartment, filterStatus, debouncedStudentSearch]);

  // Bulk selection handlers
  const handleSelectInstructor = useCallback((instructorId) => {
    setSelectedInstructors(prev => 
      prev.includes(instructorId) 
        ? prev.filter(id => id !== instructorId)
        : [...prev, instructorId]
    );
  }, []);

  const handleSelectAllInstructors = useCallback((checked) => {
    if (checked) {
      setSelectedInstructors(instructorPagination.paginatedData.map(inst => inst.id));
    } else {
      setSelectedInstructors([]);
    }
  }, [instructorPagination.paginatedData]);

  const handleSelectStudent = useCallback((studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  }, []);

  const handleSelectAllStudents = useCallback((checked) => {
    if (checked) {
      setSelectedStudents(studentPagination.paginatedData.map(stud => stud.id));
    } else {
      setSelectedStudents([]);
    }
  }, [studentPagination.paginatedData]);

  // Action handlers
  const handleActivateUser = useCallback((user, userType) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Activate User',
      message: `Are you sure you want to activate ${user.name}?`,
      variant: 'info',
      onConfirm: () => {
        // Simulate action
        showSuccess(toastMessages.userActivated(user.name));
      }
    });
  }, []);

  const handleDeactivateUser = useCallback((user, userType) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Deactivate User',
      message: `Are you sure you want to deactivate ${user.name}?`,
      variant: 'warning',
      onConfirm: () => {
        // Simulate action
        showSuccess(toastMessages.userDeactivated(user.name));
      }
    });
  }, []);

  const handleBulkActivate = useCallback((userType) => {
    const selected = userType === 'instructor' ? selectedInstructors : selectedStudents;
    if (selected.length === 0) {
      showWarning(toastMessages.noSelection());
      return;
    }
    setConfirmDialog({
      isOpen: true,
      title: 'Activate Users',
      message: `Are you sure you want to activate ${selected.length} user(s)?`,
      variant: 'info',
      onConfirm: () => {
        showSuccess(toastMessages.usersActivated(selected.length));
        if (userType === 'instructor') {
          setSelectedInstructors([]);
        } else {
          setSelectedStudents([]);
        }
      }
    });
  }, [selectedInstructors, selectedStudents]);

  const handleBulkDeactivate = useCallback((userType) => {
    const selected = userType === 'instructor' ? selectedInstructors : selectedStudents;
    if (selected.length === 0) {
      showWarning(toastMessages.noSelection());
      return;
    }
    setConfirmDialog({
      isOpen: true,
      title: 'Deactivate Users',
      message: `Are you sure you want to deactivate ${selected.length} user(s)?`,
      variant: 'warning',
      onConfirm: () => {
        showSuccess(toastMessages.usersDeactivated(selected.length));
        if (userType === 'instructor') {
          setSelectedInstructors([]);
        } else {
          setSelectedStudents([]);
        }
      }
    });
  }, [selectedInstructors, selectedStudents]);

  const handleBulkDelete = useCallback((userType) => {
    const selected = userType === 'instructor' ? selectedInstructors : selectedStudents;
    if (selected.length === 0) {
      showWarning(toastMessages.noSelection());
      return;
    }
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Users',
      message: `Are you sure you want to delete ${selected.length} user(s)? This action cannot be undone.`,
      variant: 'danger',
      onConfirm: () => {
        showSuccess(toastMessages.usersDeleted(selected.length));
        if (userType === 'instructor') {
          setSelectedInstructors([]);
        } else {
          setSelectedStudents([]);
        }
      }
    });
  }, [selectedInstructors, selectedStudents]);

  // Export handlers
  const handleExportCSV = useCallback(() => {
    const data = filterRole === 'Instructor' ? sortedInstructors : sortedStudents;
    const userType = filterRole.toLowerCase();
    exportUsersToCSV(data, userType);
    showSuccess(toastMessages.exportSuccess('csv'));
  }, [filterRole, sortedInstructors, sortedStudents]);

  const handleExportPDF = useCallback(() => {
    const data = filterRole === 'Instructor' ? sortedInstructors : sortedStudents;
    exportToPDF({ users: data, dateRange: `${filterSchoolYear} - ${filterSemester}` });
    showSuccess(toastMessages.exportSuccess('pdf'));
  }, [filterRole, sortedInstructors, sortedStudents, filterSchoolYear, filterSemester]);

  const handleExportAnalytics = useCallback(() => {
    const analyticsData = generateAnalyticsData();
    exportAnalyticsToCSV(analyticsData);
    showSuccess(toastMessages.exportSuccess('csv'));
  }, []);

  // Edit user handlers
  const handleEditUser = useCallback((user, userType) => {
    setEditingUser(user);
    setEditingUserType(userType);
    setEditModalOpen(true);
  }, []);

  const handleCloseEditModal = useCallback(() => {
    setEditModalOpen(false);
    setEditingUser(null);
    setEditingUserType(null);
  }, []);

  const handleSaveUserChanges = useCallback((updatedUser) => {
    // Here you would typically make an API call to update the user
    // For now, we'll just show a success message
    showSuccess(`User ${updatedUser.name} updated successfully!`);
    
    // In a real implementation, you'd update the local state or refetch data
    console.log('Updated user data:', updatedUser);
  }, []);

  // View user handlers
  const handleViewUser = useCallback((user, userType) => {
    setViewingUser(user);
    setViewingUserType(userType);
    setViewModalOpen(true);
  }, []);

  const handleCloseViewModal = useCallback(() => {
    setViewModalOpen(false);
    setViewingUser(null);
    setViewingUserType(null);
  }, []);

  // Sort icon helper
  const getSortIcon = (columnKey, currentSortKey, currentSortDirection) => {
    if (columnKey !== currentSortKey) {
      return <i className="bi bi-arrow-down-up" style={{ marginLeft: 4, fontSize: 12, opacity: 0.3 }}></i>;
    }
    return currentSortDirection === 'asc' 
      ? <i className="bi bi-arrow-up" style={{ marginLeft: 4, fontSize: 12 }}></i>
      : <i className="bi bi-arrow-down" style={{ marginLeft: 4, fontSize: 12 }}></i>;
  };

  return (
    <>
      {/* Toast Notifications */}
      <ToastContainer />
      
      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        variant={confirmDialog.variant}
      />

      {/* Edit User Modal */}
      <EditUserModal
        isOpen={editModalOpen}
        onClose={handleCloseEditModal}
        user={editingUser}
        userType={editingUserType}
        onSave={handleSaveUserChanges}
      />

      {/* View User Modal */}
      <ViewUserModal
        isOpen={viewModalOpen}
        onClose={handleCloseViewModal}
        user={viewingUser}
        userType={viewingUserType}
      />

      <style>
        {`
          .action-toggle-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 12px rgba(0,0,0,0.25) !important;
          }
          .action-edit-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 12px rgba(35, 34, 92, 0.4) !important;
            background: #35348a !important;
          }
          .action-toggle-btn:active {
            transform: scale(0.95);
          }
          .action-edit-btn:active {
            transform: scale(0.95);
          }
          .view-details-btn:hover {
            transform: scale(1.1);
            box-shadow: 0 4px 12px rgba(23, 162, 184, 0.5) !important;
            background: #138496 !important;
          }
          .view-details-btn:active {
            transform: scale(0.95);
          }
          @media (max-width: 1200px) {
            .admin-dashboard-container {
              flex-direction: column !important;
              gap: 20px !important;
              padding: 20px !important;
            }
            .admin-dashboard-left {
              flex: 1 1 100% !important;
              width: 100% !important;
            }
            .admin-dashboard-right {
              flex: 1 1 100% !important;
              width: 100% !important;
              min-width: auto !important;
              align-self: stretch !important;
            }
          }
          @media (max-width: 768px) {
            .admin-dashboard-table {
              padding: 16px !important;
              border-radius: 12px !important;
            }
            .admin-dashboard-table table {
              min-width: 800px !important;
            }
            .admin-dashboard-table th,
            .admin-dashboard-table td {
              padding: 8px 12px !important;
              font-size: 13px !important;
            }
            .admin-dashboard-filters {
              flex-direction: column !important;
              gap: 10px !important;
            }
            .admin-dashboard-filter-group {
              min-width: auto !important;
              flex: 1 1 100% !important;
            }
            .admin-dashboard-tabs {
              flex-direction: column !important;
              gap: 4px !important;
            }
            .admin-dashboard-analytics {
              grid-template-columns: 1fr !important;
              gap: 12px !important;
            }
            .admin-dashboard-reports {
              flex-direction: column !important;
              align-items: stretch !important;
              gap: 8px !important;
            }
            .admin-dashboard-subjects-grid {
              grid-template-columns: 1fr !important;
              gap: 12px !important;
            }
          }
        `}
      </style>
      <div style={styles.mainContainer}>
      {/* Header */}
      <div style={styles.header}>
        <img src={logo} alt="Logo" style={styles.logo} />
        <div style={styles.adminControls}>
          <span style={{...styles.adminText, cursor: 'pointer'}} onClick={() => navigate('/admin-profile')}>ADMIN</span>
          <button onClick={handleLogout} style={styles.logoutButton}>
            <i className="bi bi-box-arrow-right" style={{ marginRight: 8 }}></i>LOGOUT
          </button>
        </div>
      </div>

      <div style={styles.contentContainer} className="admin-dashboard-container">
        <div style={styles.leftSection} className="admin-dashboard-left">
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>User Management</h2>
            <button 
              onClick={() => navigate('/admin/create-account')}
              style={styles.createAccountButton}
            >
              <i className="bi bi-person-plus-fill" style={{ marginRight: 8 }}></i>
              CREATE ACCOUNT
            </button>
          </div>

          {/* Toggle Buttons */}
          <div style={styles.toggleWrapper}>
            <button
              onClick={() => setFilterRole("Instructor")}
              style={{
                ...styles.toggleButton,
                background: filterRole === "Instructor" ? "#23225c" : "#e6e6e6",
                color: filterRole === "Instructor" ? "#fff" : "#23225c",
              }}
            >
              Instructors
            </button>
            <button
              onClick={() => setFilterRole("Student")}
              style={{
                ...styles.toggleButton,
                background: filterRole === "Student" ? "#23225c" : "#e6e6e6",
                color: filterRole === "Student" ? "#fff" : "#23225c",
              }}
            >
              Students
            </button>
          </div>

          {/* Filters */}
          <div style={styles.filtersWrapper} className="admin-dashboard-filters">
            <div style={styles.filterGroup} className="admin-dashboard-filter-group">
              <select
                value={filterSchoolYear}
                onChange={(e) => setFilterSchoolYear(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="">All School Years</option>
                <option value="2025-2026">2025-2026</option>
              </select>
            </div>
            <div style={styles.filterGroup}>
              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="">All Semesters</option>
                <option value="2nd Semester">2nd Semester</option>
              </select>
            </div>
            {filterRole === "Student" && (
              <>
                <div style={styles.filterGroup} className="admin-dashboard-filter-group">
                  <select
                    value={filterYearLevel}
                    onChange={(e) => setFilterYearLevel(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Year Levels</option>
                    <option value="1st Year - BSIT 1A">1st Year - BSIT 1A</option>
                    <option value="2nd Year - BSIT 2A">2nd Year - BSIT 2A</option>
                    <option value="3rd Year - BSIT 3A">3rd Year - BSIT 3A</option>
                    <option value="4th Year - BSIT 4A">4th Year - BSIT 4A</option>
                  </select>
                </div>
                <div style={styles.filterGroup}>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Departments</option>
                    <option value="IT">IT</option>
                  </select>
                </div>
                <div style={styles.filterGroup}>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </>
            )}
            {filterRole === "Instructor" && (
              <>
                <div style={styles.filterGroup} className="admin-dashboard-filter-group">
                  <select
                    value={filterInstructorDepartment}
                    onChange={(e) => setFilterInstructorDepartment(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Departments</option>
                    <option value="IT">IT</option>
                  </select>
                </div>
                <div style={styles.filterGroup} className="admin-dashboard-filter-group">
                  <select
                    value={filterInstructorStatus}
                    onChange={(e) => setFilterInstructorStatus(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div style={styles.filterGroup} className="admin-dashboard-filter-group">
                  <select
                    value={filterSubjectCount}
                    onChange={(e) => setFilterSubjectCount(e.target.value)}
                    style={styles.filterSelect}
                  >
                    <option value="">All Subject Counts</option>
                    <option value="1-2">1-2 Subjects</option>
                    <option value="3-4">3-4 Subjects</option>
                    <option value="5+">5+ Subjects</option>
                  </select>
                </div>
              </>
            )}
            <div style={styles.filterGroup}>
              <button
                onClick={() => {
                  setFilterSchoolYear("");
                  setFilterSemester("");
                  setFilterYearLevel("");
                  setFilterDepartment("");
                  setFilterStatus("");
                  setFilterInstructorDepartment("");
                  setFilterInstructorStatus("");
                  setFilterSubjectCount("");
                }}
                style={styles.clearFiltersButton}
              >
                <i className="bi bi-x-circle" style={{ marginRight: 6 }}></i>
                Clear All Filters
              </button>
            </div>
          </div>

          {/* Search */}
          <div style={styles.searchWrapper}>
            <input
              type="text"
              placeholder={`Search ${filterRole} name...`}
              value={filterRole === "Instructor" ? searchInstructor : searchStudent}
              onChange={(e) =>
                filterRole === "Instructor"
                  ? setSearchInstructor(e.target.value)
                  : setSearchStudent(e.target.value)
              }
              style={styles.searchInput}
            />
          </div>

          {/* Instructor Table */}
          {filterRole === "Instructor" && (
            <div style={styles.tableWrapper} className="admin-dashboard-table">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={styles.tableTitle}>Instructors</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={handleExportCSV} style={styles.exportSmallButton} aria-label="Export to CSV">
                    <i className="bi bi-file-earmark-spreadsheet" style={{ marginRight: 4 }}></i>
                    CSV
                  </button>
                  <button onClick={handleExportPDF} style={styles.exportSmallButton} aria-label="Export to PDF">
                    <i className="bi bi-file-earmark-pdf" style={{ marginRight: 4 }}></i>
                    PDF
                  </button>
                </div>
              </div>

              {/* Bulk Actions */}
              <BulkActions
                selectedCount={selectedInstructors.length}
                onActivate={() => handleBulkActivate('instructor')}
                onDeactivate={() => handleBulkDeactivate('instructor')}
                onDelete={() => handleBulkDelete('instructor')}
                onClearSelection={() => setSelectedInstructors([])}
              />

              {isLoading ? (
                <TableSkeleton rows={5} columns={13} />
              ) : (
                <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>
                      <input 
                        type="checkbox"
                        onChange={(e) => handleSelectAllInstructors(e.target.checked)}
                        checked={selectedInstructors.length === instructorPagination.paginatedData.length && instructorPagination.paginatedData.length > 0}
                        aria-label="Select all instructors"
                      />
                    </th>
                    <th style={{...styles.th, textAlign: 'center'}}>View</th>
                    <th style={styles.th}>Profile</th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleInstructorSort('id')}>
                      ID {getSortIcon('id', instructorSortKey, instructorSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleInstructorSort('name')}>
                      Name {getSortIcon('name', instructorSortKey, instructorSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleInstructorSort('email')}>
                      Email {getSortIcon('email', instructorSortKey, instructorSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleInstructorSort('department')}>
                      Department {getSortIcon('department', instructorSortKey, instructorSortDirection)}
                    </th>
                    <th style={styles.th}>S.Y.</th>
                    <th style={styles.th}>Semester</th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleInstructorSort('active')}>
                      Active {getSortIcon('active', instructorSortKey, instructorSortDirection)}
                    </th>
                    <th style={styles.th}>Subjects</th>
                    <th style={styles.th}>Students</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {instructorPagination.paginatedData.map((inst, i) => {
                    // Calculate total students across all subjects and sections
                    const totalStudents = inst.subjects.reduce((total, subject) => {
                      return total + subject.sections.reduce((sectionTotal, section) => {
                        return sectionTotal + (section.students ? section.students.length : 0);
                      }, 0);
                    }, 0);

                    return (
                      <React.Fragment key={i}>
                        <tr style={styles.tr}>
                          <td style={styles.td}>
                            <input 
                              type="checkbox"
                              checked={selectedInstructors.includes(inst.id)}
                              onChange={() => handleSelectInstructor(inst.id)}
                              aria-label={`Select ${inst.name}`}
                            />
                          </td>
                          <td style={{...styles.td, textAlign: 'center'}}>
                            <button
                              onClick={() => handleViewUser(inst, 'instructor')}
                              style={styles.viewButton}
                              className="view-details-btn"
                              title="View Details"
                            >
                              <i className="bi bi-eye-fill"></i>
                            </button>
                          </td>
                          <td style={styles.td}>
                            <img src={inst.profile} alt="" style={styles.avatar} />
                          </td>
                      <td style={styles.td}>{inst.id}</td>
                      <td style={styles.td}>{inst.name}</td>
                      <td style={styles.td}>{inst.email}</td>
                      <td style={styles.td}>{inst.department}</td>
                      <td style={styles.td}>{inst.schoolYear}</td>
                      <td style={styles.td}>{inst.semester}</td>
                      <td
                        style={{
                          ...styles.td,
                          color: inst.active === "Active" ? "#28a745" : "#dc3545",
                          fontWeight: 600,
                        }}
                      >
                        {inst.active}
                      </td>

                      {/* Subjects Count Column */}
                      <td style={styles.td}>
                        <span style={styles.subjectCount}>{inst.subjects.length} subjects</span>
                      </td>

                      {/* Total Students Column */}
                      <td style={styles.td}>
                        <span style={styles.studentCount}>{totalStudents} students</span>
                      </td>

                      <td style={{...styles.td, whiteSpace: 'nowrap'}}>
                        <div style={styles.actionButtonsContainer}>
                          <button 
                            className="action-toggle-btn"
                            style={{
                              ...styles.actionToggleButton,
                              background: inst.active === "Active" ? "#dc3545" : "#28a745",
                              color: "#fff"
                            }}
                            onClick={() => inst.active === "Active" ? handleDeactivateUser(inst, 'instructor') : handleActivateUser(inst, 'instructor')}
                            aria-label={inst.active === "Active" ? `Deactivate ${inst.name}` : `Activate ${inst.name}`}
                            title={inst.active === "Active" ? "Deactivate User" : "Activate User"}
                          >
                            <i className={`bi ${inst.active === "Active" ? "bi-pause-fill" : "bi-play-fill"}`}></i>
                          </button>
                          <button 
                            className="action-edit-btn"
                            style={styles.actionEditButton} 
                            aria-label={`Edit ${inst.name}`}
                            onClick={() => handleEditUser(inst, 'instructor')}
                            title="Edit User Information"
                          >
                            <i className="bi bi-pencil-fill"></i>
                          </button>
                        </div>
                      </td>
                      </tr>
                    </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
              )}
              
              {/* Pagination */}
              {!isLoading && instructorPagination.totalRecords > 0 && (
                <Pagination
                  currentPage={instructorPagination.currentPage}
                  totalPages={instructorPagination.totalPages}
                  onPageChange={instructorPagination.goToPage}
                  startRecord={instructorPagination.startRecord}
                  endRecord={instructorPagination.endRecord}
                  totalRecords={instructorPagination.totalRecords}
                  pageSize={instructorPagination.pageSize}
                  onPageSizeChange={instructorPagination.changePageSize}
                />
              )}
            </div>
          )}

          {/* Student Table */}
          {filterRole === "Student" && (
            <div style={styles.tableWrapper} className="admin-dashboard-table">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={styles.tableTitle}>Students</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={handleExportCSV} style={styles.exportSmallButton} aria-label="Export to CSV">
                    <i className="bi bi-file-earmark-spreadsheet" style={{ marginRight: 4 }}></i>
                    CSV
                  </button>
                  <button onClick={handleExportPDF} style={styles.exportSmallButton} aria-label="Export to PDF">
                    <i className="bi bi-file-earmark-pdf" style={{ marginRight: 4 }}></i>
                    PDF
                  </button>
                </div>
              </div>

              {/* Bulk Actions */}
              <BulkActions
                selectedCount={selectedStudents.length}
                onActivate={() => handleBulkActivate('student')}
                onDeactivate={() => handleBulkDeactivate('student')}
                onDelete={() => handleBulkDelete('student')}
                onClearSelection={() => setSelectedStudents([])}
              />

              {isLoading ? (
                <TableSkeleton rows={5} columns={12} />
              ) : (
                <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>
                      <input 
                        type="checkbox"
                        onChange={(e) => handleSelectAllStudents(e.target.checked)}
                        checked={selectedStudents.length === studentPagination.paginatedData.length && studentPagination.paginatedData.length > 0}
                        aria-label="Select all students"
                      />
                    </th>
                    <th style={{...styles.th, textAlign: 'center'}}>View</th>
                    <th style={styles.th}>Profile</th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleStudentSort('id')}>
                      ID {getSortIcon('id', studentSortKey, studentSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleStudentSort('name')}>
                      Name {getSortIcon('name', studentSortKey, studentSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleStudentSort('email')}>
                      Email {getSortIcon('email', studentSortKey, studentSortDirection)}
                    </th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleStudentSort('department')}>
                      Course {getSortIcon('department', studentSortKey, studentSortDirection)}
                    </th>
                    <th style={styles.th}>Section</th>
                    <th style={styles.th}>Year Level</th>
                    <th style={{ ...styles.th, cursor: 'pointer' }} onClick={() => handleStudentSort('active')}>
                      Active {getSortIcon('active', studentSortKey, studentSortDirection)}
                    </th>
                    <th style={styles.th}>Subjects</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {studentPagination.paginatedData.map((stud, i) => (
                    <React.Fragment key={i}>
                      <tr style={styles.tr}>
                        <td style={styles.td}>
                          <input 
                            type="checkbox"
                            checked={selectedStudents.includes(stud.id)}
                            onChange={() => handleSelectStudent(stud.id)}
                            aria-label={`Select ${stud.name}`}
                          />
                        </td>
                        <td style={{...styles.td, textAlign: 'center'}}>
                          <button
                            onClick={() => handleViewUser(stud, 'student')}
                            style={styles.viewButton}
                            className="view-details-btn"
                            title="View Details"
                          >
                            <i className="bi bi-eye-fill"></i>
                          </button>
                        </td>
                        <td style={styles.td}>
                          <img src={stud.profile} alt="" style={styles.avatar} />
                        </td>
                      <td style={styles.td}>{stud.id}</td>
                      <td style={styles.td}>{stud.name}</td>
                      <td style={styles.td}>{stud.email}</td>
                      <td style={styles.td}>{stud.department}</td>
                      <td style={styles.td}>{stud.section}</td>
                      <td style={styles.td}>
                        <span style={styles.yearLevelBadge}>{stud.yearLevel}</span>
                      </td>
                      <td
                        style={{
                          ...styles.td,
                          color: stud.active === "Active" ? "#28a745" : "#dc3545",
                          fontWeight: 600,
                        }}
                      >
                        {stud.active}
                      </td>
                      <td style={styles.td}>
                        <span style={styles.subjectCount}>{stud.subjects.length} subjects</span>
                      </td>
                      <td style={{...styles.td, whiteSpace: 'nowrap'}}>
                        <div style={styles.actionButtonsContainer}>
                          <button 
                            className="action-toggle-btn"
                            style={{
                              ...styles.actionToggleButton,
                              background: stud.active === "Active" ? "#dc3545" : "#28a745",
                              color: "#fff"
                            }}
                            onClick={() => stud.active === "Active" ? handleDeactivateUser(stud, 'student') : handleActivateUser(stud, 'student')}
                            aria-label={stud.active === "Active" ? `Deactivate ${stud.name}` : `Activate ${stud.name}`}
                            title={stud.active === "Active" ? "Deactivate User" : "Activate User"}
                          >
                            <i className={`bi ${stud.active === "Active" ? "bi-pause-fill" : "bi-play-fill"}`}></i>
                          </button>
                          <button 
                            className="action-edit-btn"
                            style={styles.actionEditButton} 
                            aria-label={`Edit ${stud.name}`}
                            onClick={() => handleEditUser(stud, 'student')}
                            title="Edit User Information"
                          >
                            <i className="bi bi-pencil-fill"></i>
                          </button>
                        </div>
                      </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              )}
              
              {/* Pagination */}
              {!isLoading && studentPagination.totalRecords > 0 && (
                <Pagination
                  currentPage={studentPagination.currentPage}
                  totalPages={studentPagination.totalPages}
                  onPageChange={studentPagination.goToPage}
                  startRecord={studentPagination.startRecord}
                  endRecord={studentPagination.endRecord}
                  totalRecords={studentPagination.totalRecords}
                  pageSize={studentPagination.pageSize}
                  onPageSizeChange={studentPagination.changePageSize}
                />
              )}
            </div>
          )}
        </div>

        {/* Enhanced Admin Panel */}
        <div style={styles.rulesSection} className="admin-dashboard-right">
          <div style={styles.adminPanelTabs} className="admin-dashboard-tabs">
            <button 
              onClick={() => {
                setShowAnalytics(false);
                setShowNotifications(false);
                setShowActivityLog(false);
                setShowSystemMgmt(false);
              }}
              style={{
                ...styles.tabButton,
                background: !showAnalytics && !showNotifications && !showActivityLog && !showSystemMgmt ? "#23225c" : "#f8f9fa",
                color: !showAnalytics && !showNotifications && !showActivityLog && !showSystemMgmt ? "#fff" : "#23225c"
              }}
            >
              <i className="bi bi-gear-fill" style={{ marginRight: 8 }}></i>
              Rules
            </button>
            <button 
              onClick={() => {
                setShowAnalytics(true);
                setShowNotifications(false);
                setShowActivityLog(false);
                setShowSystemMgmt(false);
              }}
              style={{
                ...styles.tabButton,
                background: showAnalytics ? "#23225c" : "#f8f9fa",
                color: showAnalytics ? "#fff" : "#23225c"
              }}
            >
              <i className="bi bi-graph-up" style={{ marginRight: 8 }}></i>
              Analytics
            </button>
            <button 
              onClick={() => {
                setShowAnalytics(false);
                setShowNotifications(true);
                setShowActivityLog(false);
                setShowSystemMgmt(false);
              }}
              style={{
                ...styles.tabButton,
                background: showNotifications ? "#23225c" : "#f8f9fa",
                color: showNotifications ? "#fff" : "#23225c"
              }}
            >
              <i className="bi bi-bell-fill" style={{ marginRight: 8 }}></i>
              Notifications
            </button>
            <button 
              onClick={() => {
                setShowAnalytics(false);
                setShowNotifications(false);
                setShowActivityLog(true);
                setShowSystemMgmt(false);
              }}
              style={{
                ...styles.tabButton,
                background: showActivityLog ? "#23225c" : "#f8f9fa",
                color: showActivityLog ? "#fff" : "#23225c"
              }}
            >
              <i className="bi bi-clock-history" style={{ marginRight: 8 }}></i>
              Activity Log
            </button>
            <button 
              onClick={() => {
                setShowAnalytics(false);
                setShowNotifications(false);
                setShowActivityLog(false);
                setShowSystemMgmt(true);
              }}
              style={{
                ...styles.tabButton,
                background: showSystemMgmt ? "#23225c" : "#f8f9fa",
                color: showSystemMgmt ? "#fff" : "#23225c"
              }}
            >
              <i className="bi bi-shield-check" style={{ marginRight: 8 }}></i>
              System
            </button>
          </div>

          {/* Rules Panel */}
          {!showAnalytics && !showNotifications && !showActivityLog && !showSystemMgmt && (
            <div style={styles.panelContent}>
              <h3 style={styles.ruleTitle}>Set Rule</h3>
              <div style={styles.ruleForm}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Absent Rule</label>
                  <select style={styles.select}>
                    <option>3 consecutive absent = D/F</option>
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Late Rule</label>
                  <select style={styles.select}>
                    <option>3 consecutive Late = 1 Absent</option>
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Notify Students</label>
                  <div style={styles.notifyCheckbox}>
                    <input type="checkbox" id="notifyStudent" />
                    <label htmlFor="notifyStudent">Send notifications to students</label>
                  </div>
                </div>
                <div style={styles.policyNote}>
                  <h4 style={styles.policyTitle}>Policy Note</h4>
                  <p style={styles.policyText}>• 3 Lates = 1 Absent</p>
                  <p style={styles.policyText}>• 3 Consecutive Absents = D/F</p>
                </div>
                <button style={styles.postButton}>Post</button>
              </div>
            </div>
          )}

          {/* Analytics Panel */}
          {showAnalytics && (
            <div style={styles.panelContent}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={styles.ruleTitle}>Analytics Dashboard</h3>
                <button onClick={handleExportAnalytics} style={styles.exportSmallButton} aria-label="Export Analytics">
                  <i className="bi bi-download" style={{ marginRight: 4 }}></i>
                  Export CSV
                </button>
              </div>
               <div style={styles.analyticsGrid} className="admin-dashboard-analytics">
                <div style={styles.statCard}>
                  <div style={styles.statNumber}>156</div>
                  <div style={styles.statLabel}>Total Users</div>
                </div>
                <div style={styles.statCard}>
                  <div style={styles.statNumber}>23</div>
                  <div style={styles.statLabel}>Active Sessions</div>
                </div>
                <div style={styles.statCard}>
                  <div style={styles.statNumber}>89%</div>
                  <div style={styles.statLabel}>Attendance Rate</div>
                </div>
                <div style={styles.statCard}>
                  <div style={styles.statNumber}>12</div>
                  <div style={styles.statLabel}>Late Today</div>
                </div>
              </div>

              {/* Analytics Charts */}
              <AnalyticsCharts instructors={instructors} students={students} />

              <div style={styles.reportSection}>
                <h4 style={styles.subSectionTitle}>Generate Report</h4>
                 <div style={styles.reportControls} className="admin-dashboard-reports">
                  <input type="date" style={styles.dateInput} />
                  <span style={styles.dateSeparator}>to</span>
                  <input type="date" style={styles.dateInput} />
                  <button onClick={handleExportPDF} style={styles.exportButton} aria-label="Export Report as PDF">
                    <i className="bi bi-download" style={{ marginRight: 6 }}></i>
                    Export PDF
                  </button>
                  <button onClick={handleExportCSV} style={styles.exportButton} aria-label="Export Report as CSV">
                    <i className="bi bi-file-earmark-spreadsheet" style={{ marginRight: 6 }}></i>
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Panel */}
          {showNotifications && (
            <div style={styles.panelContent}>
              <h3 style={styles.ruleTitle}>Email Notifications</h3>
              <div style={styles.notificationSettings}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Late Alert</label>
                  <div style={styles.toggleSwitch}>
                    <input type="checkbox" id="lateAlert" defaultChecked />
                    <label htmlFor="lateAlert">Send alerts for late arrivals</label>
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Absence Warning</label>
                  <div style={styles.toggleSwitch}>
                    <input type="checkbox" id="absenceWarning" defaultChecked />
                    <label htmlFor="absenceWarning">Send warnings for absences</label>
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Account Creation</label>
                  <div style={styles.toggleSwitch}>
                    <input type="checkbox" id="accountCreation" defaultChecked />
                    <label htmlFor="accountCreation">Notify on new account creation</label>
                  </div>
                </div>
                <div style={styles.emailTemplate}>
                  <h4 style={styles.subSectionTitle}>Email Template</h4>
                  <textarea 
                    style={styles.templateTextarea}
                    placeholder="Enter email template..."
                    defaultValue="Dear {student_name},\n\nYour attendance for {subject} on {date} has been recorded as {status}.\n\nBest regards,\nAdmin"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Activity Log Panel */}
          {showActivityLog && (
            <div style={styles.panelContent}>
              <h3 style={styles.ruleTitle}>Activity Log</h3>
              <div style={styles.logControls}>
                <input type="text" placeholder="Search logs..." style={styles.logSearch} />
                <select style={styles.logFilter}>
                  <option>All Actions</option>
                  <option>User Management</option>
                  <option>Attendance</option>
                  <option>System</option>
                </select>
              </div>
              <div style={styles.logList}>
                <div style={styles.logItem}>
                  <div style={styles.logTime}>2024-01-15 14:30:25</div>
                  <div style={styles.logAction}>Admin activated user "Peter Chan"</div>
                  <div style={styles.logUser}>admin@system.com</div>
                </div>
                <div style={styles.logItem}>
                  <div style={styles.logTime}>2024-01-15 14:25:10</div>
                  <div style={styles.logAction}>Attendance report generated for IT Elective</div>
                  <div style={styles.logUser}>admin@system.com</div>
                </div>
                <div style={styles.logItem}>
                  <div style={styles.logTime}>2024-01-15 14:20:05</div>
                  <div style={styles.logAction}>New student "Sarah Lim" registered</div>
                  <div style={styles.logUser}>admin@system.com</div>
                </div>
              </div>
            </div>
          )}

          {/* System Management Panel */}
          {showSystemMgmt && (
            <div style={styles.panelContent}>
              <h3 style={styles.ruleTitle}>System Management</h3>
              <div style={styles.backupSection}>
                <h4 style={styles.subSectionTitle}>Data Backup</h4>
                <div style={styles.backupInfo}>
                  <div style={styles.backupStatus}>
                    <i className="bi bi-check-circle-fill" style={{ color: "#28a745", marginRight: 8 }}></i>
                    Last backup: 2024-01-15 12:00:00
                  </div>
                  <button style={styles.backupButton}>
                    <i className="bi bi-download" style={{ marginRight: 6 }}></i>
                    Create Backup
                  </button>
                </div>
                <div style={styles.restoreSection}>
                  <h4 style={styles.subSectionTitle}>Restore Data</h4>
                  <select style={styles.backupSelect}>
                    <option>Select backup to restore...</option>
                    <option>Backup_2024-01-15_12-00-00</option>
                    <option>Backup_2024-01-14_12-00-00</option>
                    <option>Backup_2024-01-13_12-00-00</option>
                  </select>
                  <button style={styles.restoreButton}>
                    <i className="bi bi-arrow-clockwise" style={{ marginRight: 6 }}></i>
                    Restore
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

// === Styles ===
const styles = {
  mainContainer: {
    minHeight: "100vh",
    background: "#f4f6fb",
    fontFamily: "Segoe UI, sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "#23225c",
    padding: "20px 40px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: { height: 60 },
  adminControls: { display: "flex", alignItems: "center", gap: 24 },
  adminText: { color: "#fff", fontSize: 24, fontWeight: 700 },
  logoutButton: {
    display: "flex",
    alignItems: "center",
    padding: "10px 20px",
    background: "transparent",
    border: "2px solid #fff",
    borderRadius: 8,
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  contentContainer: { 
    display: "flex", 
    gap: 40, 
    padding: 40,
    flexWrap: "wrap"
  },
  leftSection: { 
    flex: 3, 
    display: "flex", 
    flexDirection: "column", 
    gap: 20,
    minWidth: 0
  },
  rulesSection: {
    flex: 0.8,
    background: "#fff",
    borderRadius: 16,
    padding: 28,
    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
    alignSelf: "flex-start",
    height: "fit-content",
    minWidth: 350
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  createAccountButton: {
    display: "flex",
    alignItems: "center",
    padding: "10px 20px",
    background: "#23225c",
    border: "none",
    borderRadius: 8,
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 14,
  },
  sectionTitle: { fontSize: 24, fontWeight: 700, color: "#23225c" },
  toggleWrapper: { display: "flex", gap: 10, marginTop: 10 },
  toggleButton: {
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
  },
  filtersWrapper: {
    display: "flex",
    gap: 15,
    marginTop: 15,
    flexWrap: "wrap"
  },
  filterGroup: {
    flex: 1,
    minWidth: 180
  },
  filterSelect: {
    width: "100%",
    padding: "10px 16px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 15,
    background: "#f9f9f9",
    color: "#333",
  },
  searchWrapper: { marginTop: 15 },
  searchInput: {
    width: "100%",
    padding: "10px 16px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 15,
    background: "#f9f9f9",
    color: "#333",
  },
  tableWrapper: {
    background: "#fff",
    borderRadius: 16,
    padding: 24,
    boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
    overflow: "auto"
  },
  tableTitle: { color: "#23225c", marginBottom: 10 },
  table: { 
    width: "100%", 
    borderCollapse: "collapse",
    minWidth: 900
  },
  th: {
    padding: "12px 20px",
    background: "#f8f9fa",
    color: "#23225c",
    fontWeight: 700,
    borderBottom: "2px solid #eee",
    textAlign: "left",
    whiteSpace: "nowrap"
  },
  tr: { borderBottom: "1px solid #eee" },
  td: { 
    padding: "12px 20px", 
    color: "#444", 
    fontSize: 15, 
    verticalAlign: "top",
    whiteSpace: "nowrap"
  },
  avatar: { width: 40, height: 40, borderRadius: "50%" },
  passwordText: { fontFamily: "monospace", color: "#555" },
  phoneText: { color: "#555", fontSize: 14 },
  officeText: { color: "#555", fontSize: 13 },
  officeHoursText: { color: "#555", fontSize: 13, fontStyle: "italic" },
  dateText: { color: "#555", fontSize: 14 },
  guardianText: { color: "#555", fontSize: 14, fontWeight: 500 },
  subjectContainer: {
    background: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
    padding: 8,
  },
  subjectHeader: { display: "flex", alignItems: "center", cursor: "pointer", gap: 8 },
  icon: { marginRight: 6, color: "#23225c" },
  subjectName: { fontWeight: 600, color: "#23225c" },
  studentCount: { marginLeft: 6, color: "#555", fontSize: 13 },
  sectionList: { marginTop: 6, marginLeft: 16 },
  studentList: { listStyle: "none", padding: 0, marginTop: 6 },
  studentItem: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 },
  studentAvatar: { width: 28, height: 28, borderRadius: "50%" },
  sectionContainer: { marginBottom: 6 },
  editButton: {
    background: "#23225c",
    color: "#fff",
    border: "none",
    padding: 8,
    borderRadius: 6,
    cursor: "pointer",
  },
  ruleTitle: { color: "#23225c", fontWeight: 700, marginBottom: 12 },
  ruleForm: { display: "flex", flexDirection: "column", gap: 16 },
  formGroup: { display: "flex", flexDirection: "column" },
  label: { color: "#23225c", fontWeight: 600, marginBottom: 6 },
  select: {
    padding: 10,
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 15,
  },
  notifyCheckbox: { display: "flex", alignItems: "center", gap: 8 },
  policyNote: {
    background: "#f4f6fb",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  policyTitle: { color: "#23225c", fontWeight: 600, marginBottom: 4 },
  policyText: { color: "#555", margin: 0 },
  postButton: {
    background: "#23225c",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 10,
  },
  // New styles for enhanced features
  adminPanelTabs: {
    display: "flex",
    gap: 8,
    marginBottom: 20,
    borderBottom: "2px solid #eee",
    paddingBottom: 10,
    flexWrap: "wrap"
  },
  tabButton: {
    padding: "10px 16px",
    borderRadius: 8,
    border: "1px solid #ddd",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    transition: "all 0.2s",
  },
  panelContent: {
    minHeight: 400,
  },
  analyticsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 16,
    marginBottom: 24
  },
  statCard: {
    background: "#f8f9fa",
    padding: 20,
    borderRadius: 12,
    textAlign: "center",
    border: "1px solid #e9ecef",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 700,
    color: "#23225c",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: 600,
  },
  reportSection: {
    background: "#f8f9fa",
    padding: 20,
    borderRadius: 12,
    border: "1px solid #e9ecef",
  },
  subSectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: "#23225c",
    marginBottom: 16,
  },
  reportControls: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap"
  },
  dateInput: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
  },
  dateSeparator: {
    color: "#666",
    fontWeight: 600,
  },
  exportButton: {
    background: "#28a745",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
  },
  notificationSettings: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  toggleSwitch: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  emailTemplate: {
    background: "#f8f9fa",
    padding: 16,
    borderRadius: 8,
    border: "1px solid #e9ecef",
  },
  templateTextarea: {
    width: "100%",
    minHeight: 120,
    padding: 12,
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
    fontFamily: "monospace",
    resize: "vertical",
  },
  logControls: {
    display: "flex",
    gap: 12,
    marginBottom: 16,
  },
  logSearch: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
  },
  logFilter: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
    minWidth: 150,
  },
  logList: {
    maxHeight: 300,
    overflowY: "auto",
    border: "1px solid #e9ecef",
    borderRadius: 8,
  },
  logItem: {
    padding: 12,
    borderBottom: "1px solid #f0f0f0",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  logTime: {
    fontSize: 12,
    color: "#666",
    fontWeight: 600,
  },
  logAction: {
    fontSize: 14,
    color: "#333",
    fontWeight: 500,
  },
  logUser: {
    fontSize: 12,
    color: "#888",
  },
  backupSection: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  backupInfo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f8f9fa",
    padding: 16,
    borderRadius: 8,
    border: "1px solid #e9ecef",
  },
  backupStatus: {
    display: "flex",
    alignItems: "center",
    fontSize: 14,
    color: "#28a745",
    fontWeight: 600,
  },
  backupButton: {
    background: "#23225c",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
  },
  restoreSection: {
    background: "#f8f9fa",
    padding: 16,
    borderRadius: 8,
    border: "1px solid #e9ecef",
  },
  backupSelect: {
    width: "100%",
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ddd",
    fontSize: 14,
    marginBottom: 12,
  },
  restoreButton: {
    background: "#dc3545",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
  },
  yearLevelBadge: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "4px 8px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
  actionButtons: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  actionButtonsContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "4px 0"
  },
  actionToggleButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px 12px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 16,
    transition: "all 0.2s ease",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    minWidth: 40,
    height: 40
  },
  actionEditButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#23225c",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 16,
    transition: "all 0.2s ease",
    boxShadow: "0 2px 6px rgba(35, 34, 92, 0.3)",
    minWidth: 40,
    height: 40
  },
  clearFiltersButton: {
    background: "#6c757d",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
  },
  // Expandable rows styles
  expandButton: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: 4,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    color: "#23225c",
    transition: "all 0.2s",
    "&:hover": {
      background: "#f0f0f0",
    },
  },
  viewButton: {
    background: "#17a2b8",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    padding: "8px 12px",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    transition: "all 0.2s ease",
    boxShadow: "0 2px 6px rgba(23, 162, 184, 0.3)",
    minWidth: 40,
    height: 40
  },
  expandedCell: {
    padding: 0,
    background: "#f8f9fa",
    borderLeft: "4px solid #23225c",
  },
  subjectsContainer: {
    padding: 20,
  },
  subjectsTitle: {
    color: "#23225c",
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 16,
    textAlign: "center",
  },
  subjectsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 16,
    "@media (max-width: 768px)": {
      gridTemplateColumns: "1fr",
    },
  },
  subjectCard: {
    background: "#fff",
    border: "1px solid #e0e0e0",
    borderRadius: 12,
    padding: 16,
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    transition: "transform 0.2s, box-shadow 0.2s",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
    },
  },
  subjectCardTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "#23225c",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottom: "2px solid #e0e0e0",
  },
  subjectDetails: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  sectionInfo: {
    background: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #e9ecef",
  },
  sectionName: {
    fontSize: 14,
    fontWeight: 600,
    color: "#495057",
    marginBottom: 8,
  },
  instructorInfo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 8,
    background: "#fff",
    borderRadius: 6,
    border: "1px solid #e9ecef",
  },
  instructorAvatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "2px solid #23225c",
  },
  instructorName: {
    fontSize: 14,
    fontWeight: 600,
    color: "#23225c",
  },
  subjectCount: {
    background: "#e3f2fd",
    color: "#1976d2",
    padding: "4px 8px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
  subjectStudentCount: {
    background: "#e8f5e8",
    color: "#2e7d32",
    padding: "4px 8px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
  studentsList: {
    marginTop: 8,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  exportSmallButton: {
    background: "#23225c",
    color: "#fff",
    padding: "6px 12px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 12,
    display: "flex",
    alignItems: "center",
    transition: "all 0.2s",
  },
  // Expanded info section styles
  expandedInfoSection: {
    background: "#fff",
    border: "2px solid #23225c",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  expandedInfoTitle: {
    color: "#23225c",
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 16,
    paddingBottom: 8,
    borderBottom: "2px solid #e0e0e0",
  },
  expandedInfoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 16,
  },
  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  infoValue: {
    fontSize: 15,
    fontWeight: 600,
    color: "#23225c",
  },
};

export default ADDashboard;

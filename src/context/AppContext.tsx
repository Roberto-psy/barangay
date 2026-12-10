import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Folder,
  BarangayFile,
  SitrepDoc,
  SitrepRow,
  AppNotification,
  UserRole,
  ChatMessage,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_FOLDERS,
  INITIAL_FILES,
  INITIAL_SITREP_DOCUMENT,
  INITIAL_NOTIFICATIONS,
  INITIAL_MESSAGES,
} from '../data/initialData';

export const ADMIN_UNIT_KEY = 'MDRRMO Lakewood Central Command';

export const getUserUnitKey = (user: Pick<User, 'role' | 'barangay'> | null): string => {
  if (!user) return '';
  return user.role === 'admin' ? ADMIN_UNIT_KEY : user.barangay;
};

export const getDmThreadId = (unitA: string, unitB: string): string => {
  return `dm::${[unitA, unitB].sort().join('::')}`;
};

export const canUserAccessThread = (
  threadId: string,
  user: Pick<User, 'role' | 'barangay'> | null
): boolean => {
  if (!user) return false;
  if (threadId === 'channel-general') return true;
  if (user.role === 'admin') return true;
  const unitKey = getUserUnitKey(user);
  if (threadId.startsWith('dm::')) {
    const parts = threadId.split('::').slice(1);
    return parts.includes(unitKey);
  }
  return false;
};

interface AppContextType {
  currentUser: User | null;
  users: User[];
  folders: Folder[];
  files: BarangayFile[];
  sitrep: SitrepDoc;
  notifications: AppNotification[];
  messages: ChatMessage[];
  activeTab: string;
  selectedFolderId: string | null;
  selectedThreadId: string;
  previewFile: BarangayFile | null;
  unreadCount: number;
  unreadMessageCount: number;

  // Navigation & UI
  setActiveTab: (tab: string) => void;
  setSelectedFolderId: (id: string | null) => void;
  setSelectedThreadId: (threadId: string) => void;
  setPreviewFile: (file: BarangayFile | null) => void;

  // Auth & Profile Management
  login: (identifier: string, password?: string) => { success: boolean; message?: string };
  signUp: (data: {
    username: string;
    password?: string;
    name: string;
    email: string;
    role: UserRole;
    barangay: string;
    position: string;
    contactNumber?: string;
  }) => { success: boolean; message?: string };
  switchUser: (userId: string) => void;
  updateUserCredentials: (data: {
    userId: string;
    username: string;
    password?: string;
    name?: string;
    contactNumber?: string;
  }) => { success: boolean; message?: string };
  updateUserBranding: (
    userId: string,
    updates: { customLogoUrl?: string; customBgUrl?: string }
  ) => void;
  deleteUserAccount: (userId: string) => { success: boolean; message?: string };
  logout: () => void;

  // Folder Operations (Admin add, edit, delete)
  createFolder: (folder: Omit<Folder, 'id' | 'isSystemDefault'>) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;

  // File Operations
  uploadFile: (data: {
    folderId: string;
    fileName: string;
    originalFileName: string;
    fileType: 'pdf' | 'doc' | 'sheet' | 'image' | 'video' | 'other';
    fileSize: string;
    fileDataUrl?: string;
    referenceNo: string;
    remarks: string;
    targetBarangay?: string;
  }) => void;
  downloadFile: (file: BarangayFile) => void;
  updateFileStatus: (fileId: string, status: BarangayFile['status'], adminFeedback?: string) => void;
  deleteFile: (fileId: string) => void;

  // Collaborative Climate & Disaster SITREP Operations
  updateSitrepRow: (rowId: string, updates: Partial<SitrepRow>) => void;
  addSitrepRow: (row: Omit<SitrepRow, 'id' | 'lastUpdated' | 'updatedBy'>) => void;
  deleteSitrepRow: (rowId: string) => void;
  saveSitrepChanges: (customNotes?: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Messaging
  sendMessage: (data: {
    threadId: string;
    recipientLabel: string;
    text: string;
    priority?: 'normal' | 'urgent';
    attachmentName?: string;
    attachmentDataUrl?: string;
    attachmentType?: 'image' | 'file';
  }) => void;
  markThreadAsRead: (threadId: string) => void;
  deleteMessage: (messageId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('lakewood_users_v3');
    if (!saved) return INITIAL_USERS;
    // Reset the admin hotline if it still holds a previous default (e.g. with the removed 0975-693-2745 number)
    const OLD_DEFAULT_HOTLINES = ['0917-889-4321 / (062) 925-1020 / 0975-693-2745'];
    const defaultAdmin = INITIAL_USERS.find((u) => u.id === 'user-admin');
    return (JSON.parse(saved) as User[]).map((u) =>
      u.id === 'user-admin' && OLD_DEFAULT_HOTLINES.includes(u.contactNumber ?? '') && defaultAdmin
        ? { ...u, contactNumber: defaultAdmin.contactNumber }
        : u
    );
  });

  // Start with null if not logged in yet so Login/SignUp interface appears first
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lakewood_current_user_v3');
    return saved ? JSON.parse(saved) : null;
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('lakewood_folders_v3');
    return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
  });

  const [files, setFiles] = useState<BarangayFile[]>(() => {
    const saved = localStorage.getItem('lakewood_files_v3');
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });

  const [sitrep, setSitrep] = useState<SitrepDoc>(() => {
    const saved = localStorage.getItem('lakewood_sitrep_doc_v3');
    return saved ? JSON.parse(saved) : INITIAL_SITREP_DOCUMENT;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('lakewood_notifications_v3');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('lakewood_messages_v3');
    return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string>('channel-general');
  const [previewFile, setPreviewFile] = useState<BarangayFile | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('lakewood_users_v3', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('lakewood_current_user_v3', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('lakewood_current_user_v3');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('lakewood_folders_v3', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('lakewood_files_v3', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem('lakewood_sitrep_doc_v3', JSON.stringify(sitrep));
  }, [sitrep]);

  useEffect(() => {
    localStorage.setItem('lakewood_notifications_v3', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('lakewood_messages_v3', JSON.stringify(messages));
  }, [messages]);

  // Listen for cross-tab storage updates so separate logged-in browser tabs stay synced
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'lakewood_messages_v3' && e.newValue) {
        setMessages(JSON.parse(e.newValue));
      } else if (e.key === 'lakewood_notifications_v3' && e.newValue) {
        setNotifications(JSON.parse(e.newValue));
      } else if (e.key === 'lakewood_files_v3' && e.newValue) {
        setFiles(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const unreadMessageCount = currentUser
    ? messages.filter(
        (m) =>
          canUserAccessThread(m.threadId, currentUser) &&
          m.senderId !== currentUser.id &&
          !m.readBy.includes(currentUser.id)
      ).length
    : 0;

  const addNotification = (
    title: string,
    message: string,
    type: AppNotification['type'],
    targetFolderId?: string,
    targetFileId?: string,
    barangay?: string
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      timestamp: 'Just now',
      read: false,
      type,
      targetFolderId,
      targetFileId,
      barangay: barangay || currentUser?.barangay,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Auth: Login with username/email and password
  const login = (
    identifier: string,
    password?: string
  ): { success: boolean; message?: string } => {
    const cleanIdent = identifier.trim().toLowerCase();
    const cleanPass = (password || '').trim();

    const matchedUser = users.find(
      (u) =>
        u.username.toLowerCase() === cleanIdent ||
        u.email.toLowerCase() === cleanIdent
    );

    if (!matchedUser) {
      return {
        success: false,
        message: 'Account not found. Please verify your username or sign up.',
      };
    }

    // Check password if set on user
    const expectedPass = matchedUser.password || '12345';
    if (cleanPass && cleanPass !== expectedPass) {
      return {
        success: false,
        message: 'Incorrect password. Please try again.',
      };
    }

    setCurrentUser(matchedUser);
    setActiveTab('dashboard');
    return { success: true };
  };

  // Auth: Sign Up with automatic direct login
  const signUp = (data: {
    username: string;
    password?: string;
    name: string;
    email: string;
    role: UserRole;
    barangay: string;
    position: string;
    contactNumber?: string;
  }): { success: boolean; message?: string } => {
    const cleanUsername = data.username.trim();
    const cleanEmail = data.email.trim();

    const existing = users.find(
      (u) =>
        u.username.toLowerCase() === cleanUsername.toLowerCase() ||
        u.email.toLowerCase() === cleanEmail.toLowerCase()
    );

    if (existing) {
      return {
        success: false,
        message: 'Username or email already in use. Please choose another.',
      };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      username: cleanUsername,
      password: data.password || '12345',
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      barangay: data.role === 'admin' ? 'MDRRMO Lakewood Central Command' : data.barangay,
      position: data.position.trim(),
      contactNumber: data.contactNumber,
    };

    setUsers((prev) => [...prev, newUser]);
    // As requested: Once sign up finishes, direct log in immediately!
    setCurrentUser(newUser);
    setActiveTab('dashboard');

    addNotification(
      'New User Registered',
      `${newUser.name} registered as ${newUser.position} for ${newUser.barangay}.`,
      'system',
      undefined,
      undefined,
      newUser.barangay
    );

    return { success: true };
  };

  const switchUser = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
    }
  };

  // Admin Profile / Credential Update (Username and Password)
  const updateUserCredentials = (data: {
    userId: string;
    username: string;
    password?: string;
    name?: string;
    contactNumber?: string;
  }): { success: boolean; message?: string } => {
    const cleanUser = data.username.trim();
    if (!cleanUser) {
      return { success: false, message: 'Username cannot be blank.' };
    }

    // Check if new username collides with other user
    const conflict = users.find(
      (u) => u.id !== data.userId && u.username.toLowerCase() === cleanUser.toLowerCase()
    );
    if (conflict) {
      return { success: false, message: 'That username is already taken by another account.' };
    }

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === data.userId) {
          return {
            ...u,
            username: cleanUser,
            password: data.password !== undefined ? data.password : u.password,
            name: data.name || u.name,
            contactNumber: data.contactNumber !== undefined ? data.contactNumber : u.contactNumber,
          };
        }
        return u;
      })
    );

    if (currentUser && currentUser.id === data.userId) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              username: cleanUser,
              password: data.password !== undefined ? data.password : prev.password,
              name: data.name || prev.name,
              contactNumber: data.contactNumber !== undefined ? data.contactNumber : prev.contactNumber,
            }
          : null
      );
    }

    addNotification(
      'Account Credentials Updated',
      `Login credentials for ${cleanUser} have been updated successfully. Use these new credentials for next login.`,
      'system'
    );

    return { success: true };
  };

  // Barangay Dashboard Customization (Logo & Background)
  const updateUserBranding = (
    userId: string,
    updates: { customLogoUrl?: string; customBgUrl?: string }
  ) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            customLogoUrl: updates.customLogoUrl !== undefined ? updates.customLogoUrl : u.customLogoUrl,
            customBgUrl: updates.customBgUrl !== undefined ? updates.customBgUrl : u.customBgUrl,
          };
        }
        return u;
      })
    );

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              customLogoUrl: updates.customLogoUrl !== undefined ? updates.customLogoUrl : prev.customLogoUrl,
              customBgUrl: updates.customBgUrl !== undefined ? updates.customBgUrl : prev.customBgUrl,
            }
          : null
      );
    }

    addNotification(
      'Dashboard Customization Updated',
      'Custom barangay seal/logo and dashboard background saved successfully.',
      'system'
    );
  };

  // Admin: Delete Barangay Account
  const deleteUserAccount = (userId: string): { success: boolean; message?: string } => {
    const target = users.find((u) => u.id === userId);
    if (!target) {
      return { success: false, message: 'Account not found.' };
    }
    if (target.username === 'MDRRMO LAKEWOOD' || target.id === 'user-admin' || target.role === 'admin') {
      return { success: false, message: 'Cannot delete the master MDRRMO Lakewood Administrator account.' };
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId));

    if (currentUser && currentUser.id === userId) {
      setCurrentUser(null);
    }

    addNotification(
      'Barangay Account Removed',
      `Administrator deleted the account for ${target.name} (${target.barangay}).`,
      'system'
    );

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Folder Operations (Admin Add, Edit, Delete)
  const createFolder = (folderData: Omit<Folder, 'id' | 'isSystemDefault'>) => {
    const newFolder: Folder = {
      ...folderData,
      id: `folder-${Date.now()}`,
      isSystemDefault: false,
    };
    setFolders((prev) => [...prev, newFolder]);

    addNotification(
      'New Folder Created by Administrator',
      `MDRRMO Lakewood Admin created folder "${newFolder.name}". Now active for barangay document uploads.`,
      'broadcast',
      newFolder.id
    );
  };

  const updateFolder = (id: string, updates: Partial<Folder>) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  };

  const deleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setFiles((prev) => prev.filter((file) => file.folderId !== id));
  };

  // File Operations (Supports documents, images, and videos)
  const uploadFile = (data: {
    folderId: string;
    fileName: string;
    originalFileName: string;
    fileType: 'pdf' | 'doc' | 'sheet' | 'image' | 'video' | 'other';
    fileSize: string;
    fileDataUrl?: string;
    referenceNo: string;
    remarks: string;
    targetBarangay?: string;
  }) => {
    if (!currentUser) return;

    const isAdm = currentUser.role === 'admin';
    const targetFolder = folders.find((f) => f.id === data.folderId);

    const now = new Date();
    const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const assignedBarangay = isAdm
      ? (data.targetBarangay || 'All Barangays')
      : currentUser.barangay;

    const newFile: BarangayFile = {
      id: `file-${Date.now()}`,
      folderId: data.folderId,
      fileName: data.fileName,
      originalFileName: data.originalFileName,
      fileType: data.fileType,
      fileSize: data.fileSize,
      fileDataUrl: data.fileDataUrl,
      uploadedBy: isAdm ? 'MDRRMO LAKEWOOD (Admin)' : `${currentUser.name} (${currentUser.position})`,
      uploadedByRole: currentUser.role,
      barangay: assignedBarangay,
      uploadedAt: formattedDate,
      status: isAdm ? 'Official Directive' : 'Pending Review',
      referenceNo: data.referenceNo || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      remarks: data.remarks,
    };

    setFiles((prev) => [newFile, ...prev]);

    if (isAdm) {
      addNotification(
        `Official File Sent by MDRRMO Lakewood to ${assignedBarangay}`,
        `MDRRMO Lakewood sent "${data.fileName}" to ${assignedBarangay} in folder "${targetFolder?.name || 'Documents'}".`,
        'broadcast',
        data.folderId,
        newFile.id,
        'MDRRMO Lakewood Central Command'
      );
    } else {
      addNotification(
        `New Submission from ${currentUser.barangay}`,
        `${currentUser.barangay} uploaded "${data.fileName}" into "${targetFolder?.name || 'Documents'}".`,
        'upload',
        data.folderId,
        newFile.id,
        currentUser.barangay
      );
    }
  };

  const downloadFile = (file: BarangayFile) => {
    if (file.fileDataUrl && file.fileDataUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = file.fileDataUrl;
      link.download = file.originalFileName || `${file.fileName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const content = `REPUBLIC OF THE PHILIPPINES
PROVINCE OF ZAMBOANGA DEL SUR
MUNICIPALITY OF LAKEWOOD
MDRRMO & BARANGAY MANAGEMENT INFORMATION SYSTEM
============================================================
OFFICIAL BARANGAY RECORD / PUBLIC DOCUMENT TRANSCRIPTION
============================================================

Document Title:         ${file.fileName}
Original File Name:     ${file.originalFileName}
Reference Control No.:  ${file.referenceNo}
Originating Barangay:   ${file.barangay}
Uploaded By:            ${file.uploadedBy}
Upload Timestamp:       ${file.uploadedAt}
Status:                 ${file.status}

DETAILS AND REMARKS:
${file.remarks || 'No additional remarks provided.'}

${file.adminFeedback ? `ADMIN REVIEW FEEDBACK & AUDIT NOTES:\n${file.adminFeedback}\n` : ''}

------------------------------------------------------------
Verified and downloaded from BarangayConnect Portal
Municipality of Lakewood, Zamboanga del Sur.
Downloaded Timestamp: ${new Date().toLocaleString()}
============================================================
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${file.fileName.replace(/[/\\?%*:|"<>]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const updateFileStatus = (
    fileId: string,
    status: BarangayFile['status'],
    adminFeedback?: string
  ) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileId
          ? {
              ...f,
              status,
              adminFeedback: adminFeedback || f.adminFeedback,
            }
          : f
      )
    );
  };

  const deleteFile = (fileId: string) => {
    const targetFile = files.find((f) => f.id === fileId);
    if (!targetFile) return;

    // Security check: Only admin or the uploading barangay user can delete
    const isAdm = currentUser?.role === 'admin';
    const isOwner =
      currentUser &&
      (currentUser.barangay === targetFile.barangay ||
        (currentUser.name && targetFile.uploadedBy.includes(currentUser.name)));

    if (!isAdm && !isOwner) {
      alert('Access Restricted: You cannot delete files uploaded by other barangays.');
      return;
    }

    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    addNotification(
      'Document Deleted',
      `Document "${targetFile.fileName}" was removed from ${targetFile.barangay} archives.`,
      'system'
    );
  };

  // SITREP Collaborative Climate Matrix Operations
  const updateSitrepRow = (rowId: string, updates: Partial<SitrepRow>) => {
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setSitrep((prev) => {
      const updatedRows = prev.rows.map((r) => {
        if (r.id === rowId) {
          return {
            ...r,
            ...updates,
            lastUpdated: formatted,
            updatedBy: currentUser ? `${currentUser.name} (${currentUser.barangay})` : 'Barangay Officer',
          };
        }
        return r;
      });
      return {
        ...prev,
        lastModified: formatted,
        rows: updatedRows,
      };
    });
  };

  const addSitrepRow = (row: Omit<SitrepRow, 'id' | 'lastUpdated' | 'updatedBy'>) => {
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newRowItem: SitrepRow = {
      ...row,
      id: `row-${Date.now()}`,
      lastUpdated: formatted,
      updatedBy: currentUser ? `${currentUser.name} (${currentUser.barangay})` : 'Barangay Officer',
    };

    setSitrep((prev) => ({
      ...prev,
      lastModified: formatted,
      rows: [newRowItem, ...prev.rows],
    }));
  };

  const deleteSitrepRow = (rowId: string) => {
    setSitrep((prev) => ({
      ...prev,
      rows: prev.rows.filter((r) => r.id !== rowId),
    }));
  };

  const saveSitrepChanges = (customNotes?: string) => {
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setSitrep((prev) => ({
      ...prev,
      lastModified: formatted,
    }));

    const author = currentUser ? `${currentUser.barangay} (${currentUser.name})` : 'Barangay Officer';

    addNotification(
      'SITREP Climate & Incident Report Updated',
      `${author} updated situational climate observations. All barangays and MDRRMO Lakewood can view the live status. ${customNotes || ''}`,
      'sheet_update',
      'folder-sitrep-collab',
      undefined,
      currentUser?.barangay
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Messaging Actions
  const sendMessage = (data: {
    threadId: string;
    recipientLabel: string;
    text: string;
    priority?: 'normal' | 'urgent';
    attachmentName?: string;
    attachmentDataUrl?: string;
    attachmentType?: 'image' | 'file';
  }) => {
    if (!currentUser) return;
    if (!data.text.trim() && !data.attachmentDataUrl) return;

    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const senderUnit = getUserUnitKey(currentUser);

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      threadId: data.threadId,
      senderId: currentUser.id,
      senderUsername: currentUser.username,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderBarangay: senderUnit,
      recipientLabel: data.recipientLabel,
      text: data.text.trim(),
      timestamp: formatted,
      readBy: [currentUser.id],
      priority: data.priority || 'normal',
      attachmentName: data.attachmentName,
      attachmentDataUrl: data.attachmentDataUrl,
      attachmentType: data.attachmentType,
    };

    setMessages((prev) => [...prev, newMsg]);

    // Trigger notification for recipient awareness
    const isUrgent = data.priority === 'urgent';
    const senderLabel = currentUser.role === 'admin' ? 'MDRRMO Lakewood' : currentUser.barangay;
    const notifTitle = isUrgent
      ? `Urgent Message from ${senderLabel}`
      : `New Message from ${senderLabel}`;
    const previewBody = data.text.trim()
      ? data.text.trim().slice(0, 120) + (data.text.trim().length > 120 ? '...' : '')
      : `Sent attachment: ${data.attachmentName}`;

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: notifTitle,
      message: `${previewBody} (To: ${data.recipientLabel})`,
      timestamp: 'Just now',
      read: false,
      type: 'message',
      targetThreadId: data.threadId,
      barangay: senderLabel,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markThreadAsRead = (threadId: string) => {
    if (!currentUser) return;
    setMessages((prev) => {
      let changed = false;
      const next = prev.map((m) => {
        if (m.threadId === threadId && !m.readBy.includes(currentUser.id)) {
          changed = true;
          return { ...m, readBy: [...m.readBy, currentUser.id] };
        }
        return m;
      });
      return changed ? next : prev;
    });
  };

  const deleteMessage = (messageId: string) => {
    if (!currentUser) return;
    const target = messages.find((m) => m.id === messageId);
    if (!target) return;
    const isAdm = currentUser.role === 'admin';
    const isSender = target.senderId === currentUser.id;
    if (!isAdm && !isSender) return;
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        folders,
        files,
        sitrep,
        notifications,
        messages,
        activeTab,
        selectedFolderId,
        selectedThreadId,
        previewFile,
        unreadCount,
        unreadMessageCount,
        setActiveTab,
        setSelectedFolderId,
        setSelectedThreadId,
        setPreviewFile,
        login,
        signUp,
        switchUser,
        updateUserCredentials,
        updateUserBranding,
        deleteUserAccount,
        logout,
        createFolder,
        updateFolder,
        deleteFolder,
        uploadFile,
        downloadFile,
        updateFileStatus,
        deleteFile,
        updateSitrepRow,
        addSitrepRow,
        deleteSitrepRow,
        saveSitrepChanges,
        markNotificationRead,
        markAllNotificationsRead,
        sendMessage,
        markThreadAsRead,
        deleteMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

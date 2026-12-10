export type UserRole = 'admin' | 'barangay';

export interface User {
  id: string;
  username: string; // Used for login (e.g. "MDRRMO LAKEWOOD")
  password?: string; // Stored securely in client storage (default "12345" for admin)
  name: string;
  email: string;
  role: UserRole;
  barangay: string; // e.g. "Barangay Poblacion", "MDRRMO Lakewood Operations Center"
  position: string; // e.g. "MDRRMO Officer", "Barangay Secretary", "Punong Barangay"
  contactNumber?: string;
  avatarUrl?: string;
  customLogoUrl?: string; // Custom logo/seal for the barangay
  customBgUrl?: string; // Custom dashboard background image for the barangay
}

export type FolderCategory = 'uploadable' | 'broadcast' | 'collaborative_sheet';

export interface Folder {
  id: string;
  name: string;
  description: string;
  category: FolderCategory;
  iconName: string; // Lucide icon identifier
  color: string;
  allowedTypes: string[];
  isSystemDefault: boolean;
  itemCount?: number;
  lastUpdated?: string;
}

export interface BarangayFile {
  id: string;
  folderId: string;
  fileName: string; // Custom title given by user (e.g. "Barangay Certification - Carlos Mendoza")
  originalFileName: string;
  fileType: 'pdf' | 'doc' | 'sheet' | 'image' | 'video' | 'other';
  fileSize: string;
  fileDataUrl?: string;
  uploadedBy: string;
  uploadedByRole: UserRole;
  barangay: string;
  uploadedAt: string;
  status: 'Approved' | 'Pending Review' | 'Needs Revision' | 'Official Directive';
  referenceNo: string;
  remarks: string;
  adminFeedback?: string;
}

export interface SitrepRow {
  id: string;
  barangay: string;
  timeObserved: string; // e.g. "08:30 AM" or datetime
  weatherCondition: string; // e.g. "Heavy Continuous Rainfall", "Thunderstorm", "Fair / Cloudy"
  severityLevel: 'Normal' | 'Advisory' | 'Moderate / Alert' | 'Heavy / Critical';
  locationPurok: string; // Affected Purok / Sitio
  incidentDescription: string; // What happened, rain intensity, flood depth, etc.
  waterLevelStatus: 'Normal' | 'Alert Level' | 'Critical / Overflow';
  roadPassability: 'Passable to All Vehicles' | 'Passable to Heavy Only' | 'Not Passable / Blocked';
  affectedFamiliesCount: number;
  evacuationStatus: string; // e.g. "No evacuation", "15 families in Gym"
  actionsTaken: string; // e.g. "BDRRMC dispatched rescue tanods, alerted residents"
  lastUpdated: string;
  updatedBy: string;
}

export interface SitrepDoc {
  id: string;
  title: string;
  description: string;
  incidentType: string;
  dateIssued: string;
  lastModified: string;
  rows: SitrepRow[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'upload' | 'broadcast' | 'sheet_update' | 'system' | 'message';
  targetFolderId?: string;
  targetFileId?: string;
  targetThreadId?: string;
  barangay?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderUsername: string;
  senderName: string;
  senderRole: UserRole;
  senderBarangay: string;
  recipientLabel: string;
  text: string;
  timestamp: string;
  readBy: string[];
  priority?: 'normal' | 'urgent';
  attachmentName?: string;
  attachmentDataUrl?: string;
  attachmentType?: 'image' | 'file';
}

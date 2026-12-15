export type PageRoute =
  | 'dashboard'
  | 'requests'
  | 'follow-up'
  | 'history'
  | 'team';

export type RequestCategory =
  | 'Public Complaint'
  | 'Partnership Request'
  | 'Media Relations'
  | 'Public Information'
  | 'Event & Invitation'
  | 'Internal Communication'
  | 'Other';

export type CommunicationChannel =
  | 'WhatsApp'
  | 'Email'
  | 'Phone Call'
  | 'Direct Meeting'
  | 'Social Media'
  | 'Other';

export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Urgent';

export type RequestStatus =
  | 'New Request'
  | 'Under Review'
  | 'In Progress'
  | 'Waiting for Approval'
  | 'Waiting for External Response'
  | 'Completed';

export type ProgressStage =
  | 'Permintaan Diterima'
  | 'Ditinjau Tim Humas'
  | 'Didistribusikan ke Lead/Backup PIC'
  | 'Proses Tindak Lanjut'
  | 'Menunggu Persetujuan'
  | 'Respons Dikirim'
  | 'Selesai';

export type DeadlineHealth = 'Aman' | 'Mendekati Tenggat' | 'Terlambat' | 'Selesai';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialization: RequestCategory;
  email: string;
  phone: string;
}

export type FollowUpActionType =
  | 'Permintaan Dibuat'
  | 'Catatan Tindak Lanjut'
  | 'Pembaruan Tahap'
  | 'Perubahan Status'
  | 'Penugasan PIC'
  | 'Serah Terima Backup PIC'
  | 'Penyelesaian Kasus';

export interface FollowUpLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorRole: 'Lead PIC' | 'Backup PIC' | 'Koordinator';
  actionType: FollowUpActionType;
  stage: ProgressStage;
  note: string;
}

export interface PRRequest {
  id: string; // Format: PR-001
  title: string;
  requesterName: string;
  organization: string;
  contactInfo: string;
  category: RequestCategory;
  channel: CommunicationChannel;
  description: string;
  priority: PriorityLevel;
  leadPicIds: string[];
  backupPicIds: string[];
  createdAt: string; // ISO datetime
  deadline: string; // ISO datetime
  status: RequestStatus;
  progressStage: ProgressStage;
  completedAt?: string;
  resolutionSummary?: string;
  followUpLogs: FollowUpLog[];
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export const REQUEST_CATEGORIES: {
  value: RequestCategory;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    value: 'Public Complaint',
    label: 'Public Complaint (Pengaduan Publik)',
    shortLabel: 'Public Complaint',
    description: 'Pengaduan mahasiswa, alumni, masyarakat, atau layanan akademik',
  },
  {
    value: 'Partnership Request',
    label: 'Partnership Request (Kerja Sama Eksternal)',
    shortLabel: 'Partnership Request',
    description: 'Pengajuan MoU, sponsor, kolaborasi industri, atau institusi luar',
  },
  {
    value: 'Media Relations',
    label: 'Media Relations (Hubungan Media)',
    shortLabel: 'Media Relations',
    description: 'Permintaan wawancara, konferensi pers, dan klarifikasi redaksi',
  },
  {
    value: 'Public Information',
    label: 'Public Information (Informasi Publik)',
    shortLabel: 'Public Information',
    description: 'Permohonan data terbuka, PPID, profil institusi, dan statistik resmi',
  },
  {
    value: 'Event & Invitation',
    label: 'Event & Invitation (Undangan & Acara)',
    shortLabel: 'Event & Invitation',
    description: 'Undangan seremonial, narasumber pimpinan, dan liputan kegiatan',
  },
  {
    value: 'Internal Communication',
    label: 'Internal Communication (Komunikasi Internal)',
    shortLabel: 'Internal Communication',
    description: 'Surat edaran internal, koordinasi antar unit, dan pengumuman resmi',
  },
  {
    value: 'Other',
    label: 'Other (Lainnya)',
    shortLabel: 'Other',
    description: 'Permintaan komunikasi khusus di luar kategori standar',
  },
];

export const COMMUNICATION_CHANNELS: {
  value: CommunicationChannel;
  label: string;
}[] = [
  { value: 'WhatsApp', label: 'WhatsApp Resmi' },
  { value: 'Email', label: 'Email Humas' },
  { value: 'Phone Call', label: 'Telepon / Hotline' },
  { value: 'Direct Meeting', label: 'Pertemuan Langsung' },
  { value: 'Social Media', label: 'Media Sosial' },
  { value: 'Other', label: 'Kanal Lainnya' },
];

export const PRIORITY_LEVELS: {
  value: PriorityLevel;
  label: string;
}[] = [
  { value: 'Urgent', label: 'Urgent (Mendesak)' },
  { value: 'High', label: 'High (Tinggi)' },
  { value: 'Medium', label: 'Medium (Sedang)' },
  { value: 'Low', label: 'Low (Rendah)' },
];

export const REQUEST_STATUSES: {
  value: RequestStatus;
  label: string;
}[] = [
  { value: 'New Request', label: 'New Request (Permintaan Baru)' },
  { value: 'Under Review', label: 'Under Review (Sedang Ditinjau)' },
  { value: 'In Progress', label: 'In Progress (Sedang Diproses)' },
  { value: 'Waiting for Approval', label: 'Waiting for Approval (Menunggu Persetujuan)' },
  { value: 'Waiting for External Response', label: 'Waiting for External Response (Menunggu Pihak Luar)' },
  { value: 'Completed', label: 'Completed (Selesai)' },
];

export const PROGRESS_STAGES: ProgressStage[] = [
  'Permintaan Diterima',
  'Ditinjau Tim Humas',
  'Didistribusikan ke Lead/Backup PIC',
  'Proses Tindak Lanjut',
  'Menunggu Persetujuan',
  'Respons Dikirim',
  'Selesai',
];

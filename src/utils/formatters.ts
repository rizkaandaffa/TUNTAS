import {
  DeadlineHealth,
  PRRequest,
  PriorityLevel,
  RequestCategory,
  RequestStatus,
  TeamMember,
} from '../types/tuntas';

export function formatDateTimeID(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateOnlyID(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function toDateTimeLocalValue(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getDeadlineHealth(request: PRRequest, nowMs = Date.now()): DeadlineHealth {
  if (request.status === 'Completed') {
    return 'Selesai';
  }
  const deadlineMs = new Date(request.deadline).getTime();
  if (Number.isNaN(deadlineMs)) return 'Aman';

  const diffHours = (deadlineMs - nowMs) / (1000 * 60 * 60);
  if (diffHours < 0) return 'Terlambat';
  if (diffHours <= 48) return 'Mendekati Tenggat';
  return 'Aman';
}

export function formatRelativeDeadline(request: PRRequest, nowMs = Date.now()): string {
  if (request.status === 'Completed') return 'Selesai';
  const deadlineMs = new Date(request.deadline).getTime();
  if (Number.isNaN(deadlineMs)) return '-';

  const diffMs = deadlineMs - nowMs;
  const absHours = Math.abs(diffMs) / (1000 * 60 * 60);
  const days = Math.floor(absHours / 24);
  const hours = Math.floor(absHours % 24);

  if (diffMs < 0) {
    if (days > 0) return `Lewat ${days}h ${hours}j`;
    return `Lewat ${Math.max(1, Math.floor(absHours))} jam`;
  }
  if (days > 0) return `${days}h ${hours}j lagi`;
  return `${Math.max(1, Math.floor(absHours))} jam lagi`;
}

export function formatResolutionDuration(createdAt: string, completedAt?: string): string {
  if (!completedAt) return '-';
  const start = new Date(createdAt).getTime();
  const end = new Date(completedAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '-';

  const totalHours = Math.floor((end - start) / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  if (days === 0) return `${Math.max(1, hours)} jam`;
  if (hours === 0) return `${days} hari`;
  return `${days} hari ${hours} jam`;
}

export function getCategoryLabel(category: RequestCategory): string {
  switch (category) {
    case 'Public Complaint':
      return 'Pengaduan Publik';
    case 'Partnership Request':
      return 'Kerja Sama Eksternal';
    case 'Media Relations':
      return 'Hubungan Media';
    case 'Public Information':
      return 'Informasi Publik';
    case 'Event & Invitation':
      return 'Undangan & Acara';
    case 'Internal Communication':
      return 'Komunikasi Internal';
    case 'Other':
      return 'Lainnya';
  }
}

export function getStatusLabelID(status: RequestStatus): string {
  switch (status) {
    case 'New Request':
      return 'New Request';
    case 'Under Review':
      return 'Under Review';
    case 'In Progress':
      return 'In Progress';
    case 'Waiting for Approval':
      return 'Waiting for Approval';
    case 'Waiting for External Response':
      return 'Waiting External';
    case 'Completed':
      return 'Completed';
  }
}

export function getPriorityStyle(priority: PriorityLevel): {
  text: string;
  bg: string;
  border: string;
  label: string;
} {
  switch (priority) {
    case 'Urgent':
      return {
        text: 'text-[#D94E00]',
        bg: 'bg-[#FFF1E8]',
        border: 'border-[#FFC4A3]',
        label: 'Urgent',
      };
    case 'High':
      return {
        text: 'text-[#B91C1C]',
        bg: 'bg-[#FEF2F2]',
        border: 'border-[#FECACA]',
        label: 'High',
      };
    case 'Medium':
      return {
        text: 'text-[#1E29D8]',
        bg: 'bg-[#EEF3FF]',
        border: 'border-[#C7D7FE]',
        label: 'Medium',
      };
    case 'Low':
      return {
        text: 'text-slate-600',
        bg: 'bg-slate-100',
        border: 'border-[#E8ECF4]',
        label: 'Low',
      };
  }
}

export function getStatusStyle(status: RequestStatus): {
  text: string;
  bg: string;
  border: string;
} {
  switch (status) {
    case 'New Request':
      return {
        text: 'text-[#1E29D8]',
        bg: 'bg-[#E0EEFF]',
        border: 'border-[#B8D6FE]',
      };
    case 'Under Review':
      return {
        text: 'text-indigo-700',
        bg: 'bg-indigo-50',
        border: 'border-indigo-200',
      };
    case 'In Progress':
      return {
        text: 'text-[#2538E6]',
        bg: 'bg-[#EEF3FF]',
        border: 'border-[#C7D7FE]',
      };
    case 'Waiting for Approval':
      return {
        text: 'text-amber-800',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
      };
    case 'Waiting for External Response':
      return {
        text: 'text-[#D94E00]',
        bg: 'bg-[#FFF1E8]',
        border: 'border-[#FFC4A3]',
      };
    case 'Completed':
      return {
        text: 'text-emerald-700',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
      };
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getMemberNameById(team: TeamMember[], id: string): string {
  return team.find((m) => m.id === id)?.name ?? 'Anggota Tidak Ditemukan';
}

export function generateNextRequestId(requests: PRRequest[]): string {
  let maxNum = 0;
  for (const req of requests) {
    const match = req.id.match(/^PR-(\d+)$/i);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  return `PR-${String(maxNum + 1).padStart(3, '0')}`;
}

export function exportResolutionHistoryToCSV(
  requests: PRRequest[],
  team: TeamMember[]
): void {
  const headers = [
    'Nomor Case',
    'Judul Permintaan',
    'Kategori',
    'Nama Pemohon',
    'Instansi / Unit',
    'Kontak',
    'Kanal Komunikasi',
    'Prioritas',
    'Lead PIC',
    'Backup PIC',
    'Tanggal Masuk',
    'Tanggal Selesai',
    'Durasi Penyelesaian',
    'Ringkasan Hasil Penyelesaian',
  ];

  const escapeCSV = (val: string): string => {
    const safe = val.replace(/"/g, '""');
    return `"${safe}"`;
  };

  const rows = requests.map((req) => {
    const leadNames = req.leadPicIds.map((id) => getMemberNameById(team, id)).join('; ');
    const backupNames =
      req.backupPicIds.length > 0
        ? req.backupPicIds.map((id) => getMemberNameById(team, id)).join('; ')
        : '-';
    return [
      req.id,
      req.title,
      `${req.category} (${getCategoryLabel(req.category)})`,
      req.requesterName,
      req.organization,
      req.contactInfo,
      req.channel,
      req.priority,
      leadNames,
      backupNames,
      formatDateTimeID(req.createdAt),
      req.completedAt ? formatDateTimeID(req.completedAt) : '-',
      formatResolutionDuration(req.createdAt, req.completedAt),
      req.resolutionSummary || '-',
    ]
      .map(escapeCSV)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `TUNTAS_Arsip_Penyelesaian_${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

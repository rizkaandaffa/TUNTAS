import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import {
  DeadlineHealth,
  PriorityLevel,
  RequestStatus,
} from '../types/tuntas';
import { getPriorityStyle, getStatusStyle } from '../utils/formatters';

export function PriorityTag({ priority }: { priority: PriorityLevel }) {
  const style = getPriorityStyle(priority);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${style.bg} ${style.text} ${style.border}`}
    >
      {priority === 'Urgent' && <Flame className="h-3 w-3 shrink-0" />}
      {priority === 'High' && <AlertTriangle className="h-3 w-3 shrink-0" />}
      <span>{style.label}</span>
    </span>
  );
}

export function StatusTag({ status }: { status: RequestStatus }) {
  const style = getStatusStyle(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${style.bg} ${style.text} ${style.border}`}
    >
      {status === 'Completed' && <CheckCircle2 className="h-3 w-3 shrink-0" />}
      <span>{status}</span>
    </span>
  );
}

export function DeadlineHealthTag({ health }: { health: DeadlineHealth }) {
  if (health === 'Terlambat') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 whitespace-nowrap shrink-0">
        <AlertCircle className="h-3 w-3 shrink-0" />
        <span>Terlambat / Overdue</span>
      </span>
    );
  }
  if (health === 'Mendekati Tenggat') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FFC4A3] bg-[#FFF1E8] px-2 py-0.5 text-xs font-medium text-[#D94E00] whitespace-nowrap shrink-0">
        <Clock className="h-3 w-3 shrink-0 text-[#FF7A2F]" />
        <span>Mendekati Tenggat</span>
      </span>
    );
  }
  if (health === 'Selesai') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
        <span>Selesai</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
      <ShieldCheck className="h-3 w-3 shrink-0" />
      <span>Aman</span>
    </span>
  );
}

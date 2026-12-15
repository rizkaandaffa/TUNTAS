import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Inbox,
  Plus,
  X,
} from 'lucide-react';
import { useTuntas } from '../context/TuntasContext';
import {
  PRIORITY_LEVELS,
  PRRequest,
  REQUEST_CATEGORIES,
  REQUEST_STATUSES,
  RequestStatus,
} from '../types/tuntas';
import {
  formatDateTimeID,
  formatRelativeDeadline,
  getCategoryLabel,
  getDeadlineHealth,
  getMemberNameById,
} from '../utils/formatters';
import { DeadlineHealthTag, PriorityTag, StatusTag } from './StatusBadges';

interface DashboardViewProps {
  onNewRequest: () => void;
}

type StatsTab = 'category' | 'status' | 'priority';

const STATUS_CHART_COLORS: Record<RequestStatus, string> = {
  'New Request': '#1E29D8',
  'Under Review': '#6366F1',
  'In Progress': '#8EC5FC',
  'Waiting for Approval': '#F59E0B',
  'Waiting for External Response': '#FF7A2F',
  Completed: '#10B981',
};

export function DashboardView({ onNewRequest }: DashboardViewProps) {
  const {
    requests,
    teamMembers,
    navigateToCategory,
    navigateToRequestsWithFilter,
    openCaseDetail,
    setActivePage,
  } = useTuntas();

  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [statsTab, setStatsTab] = useState<StatsTab>('category');

  const activeUser = teamMembers[0] || { name: 'Koordinator Humas' };

  const totalCount = requests.length;
  const newCount = requests.filter((r) => r.status === 'New Request').length;
  const inProgressCount = requests.filter(
    (r) =>
      r.status === 'Under Review' ||
      r.status === 'In Progress' ||
      r.status === 'Waiting for Approval' ||
      r.status === 'Waiting for External Response'
  ).length;

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const completedThisMonthCount = requests.filter((r) => {
    if (r.status !== 'Completed') return false;
    const d = new Date(r.completedAt || r.createdAt);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  // Count urgent / near-deadline / overdue cases for greeting banner
  const urgentAttentionCount = requests.filter((r) => {
    if (r.status === 'Completed') return false;
    const health = getDeadlineHealth(r);
    return health === 'Terlambat' || health === 'Mendekati Tenggat' || r.priority === 'Urgent';
  }).length;

  // Priority-sorted active requests for "Fokus & Tenggat Terdekat" (max 5 rows)
  const focusRequests: PRRequest[] = [...requests]
    .filter((r) => r.status !== 'Completed')
    .sort((a, b) => {
      const healthOrder = {
        Terlambat: 0,
        'Mendekati Tenggat': 1,
        Aman: 2,
        Selesai: 3,
      };
      const priorityOrder = {
        Urgent: 0,
        High: 1,
        Medium: 2,
        Low: 3,
      };
      const hDiff = healthOrder[getDeadlineHealth(a)] - healthOrder[getDeadlineHealth(b)];
      if (hDiff !== 0) return hDiff;
      const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    })
    .slice(0, 5);

  // Analytics Modal calculations
  const statusCounts = REQUEST_STATUSES.map((st) => ({
    status: st.value,
    count: requests.filter((r) => r.status === st.value).length,
    color: STATUS_CHART_COLORS[st.value],
  }));

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const priorityCounts = PRIORITY_LEVELS.map((p) => ({
    priority: p.value,
    activeCount: requests.filter((r) => r.priority === p.value && r.status !== 'Completed').length,
    totalCount: requests.filter((r) => r.priority === p.value).length,
  }));

  return (
    <div className="space-y-8">
      {/* 1. Compact Welcome Banner with Ambient Royal Blue -> Sky Blue -> Sunset Orange Glow */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2538E6]/20 bg-gradient-to-r from-[#1E29D8] via-[#2538E6] to-[#3B5AF5] px-6 py-6 sm:px-8 sm:py-7 text-white shadow-[0_12px_32px_-12px_rgba(30,41,216,0.45)]">
        {/* Subtle Ambient Mesh Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-[#8EC5FC]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-8 h-64 w-64 rounded-full bg-[#FF7A2F]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 right-1/4 h-40 w-40 rounded-full bg-[#FF9E66]/25 blur-2xl"
        />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium text-[#E0EEFF]">
              TUNTAS · PR Communication Workspace
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
              Halo, {activeUser.name}
            </h1>
            <p className="text-sm text-[#E0EEFF]/95 leading-relaxed">
              {urgentAttentionCount > 0 ? (
                <>
                  Ada{' '}
                  <span className="font-semibold text-white underline decoration-[#FF9E66] decoration-2 underline-offset-4">
                    {urgentAttentionCount} permintaan mendesak
                  </span>{' '}
                  yang butuh perhatian dan tindak lanjut hari ini.
                </>
              ) : (
                'Seluruh tenggat waktu permintaan komunikasi terkendali dengan baik hari ini.'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onNewRequest}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1E29D8] shadow-sm hover:bg-[#E0EEFF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Plus className="h-4 w-4 text-[#FF7A2F]" />
            <span>Tambah Permintaan</span>
          </button>
        </div>
      </section>

      {/* 2. 3 Minimalist Metric Cards (1 Clean Row) */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => navigateToRequestsWithFilter('ALL', 'New Request')}
          className="group flex items-center justify-between rounded-2xl border border-[#E8ECF4] bg-white p-6 text-left shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] transition-all hover:border-[#1E29D8]/35 hover:shadow-[0_8px_24px_-8px_rgba(30,41,216,0.12)]"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500">Permintaan Baru</span>
            <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold text-[#0F172A] tabular-nums">
              {newCount}
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#E0EEFF] to-[#EEF5FF] text-[#1E29D8]">
              <Inbox className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#1E29D8] transition-colors" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateToRequestsWithFilter('ALL', 'IN_PROGRESS_ACTIVE')}
          className="group flex items-center justify-between rounded-2xl border border-[#E8ECF4] bg-white p-6 text-left shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] transition-all hover:border-[#FF7A2F]/45 hover:shadow-[0_8px_24px_-8px_rgba(255,122,47,0.14)]"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500">Sedang Diproses</span>
            <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold text-[#0F172A] tabular-nums">
              {inProgressCount}
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFF1E8] to-[#FFE2D1] text-[#FF7A2F]">
              <Clock className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#FF7A2F] transition-colors" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateToRequestsWithFilter('ALL', 'Completed')}
          className="group flex items-center justify-between rounded-2xl border border-[#E8ECF4] bg-white p-6 text-left shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] transition-all hover:border-emerald-500/40 hover:shadow-[0_8px_24px_-8px_rgba(16,185,129,0.12)]"
        >
          <div>
            <span className="text-xs font-semibold text-slate-500">Selesai Bulan Ini</span>
            <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold text-[#0F172A] tabular-nums">
              {completedThisMonthCount}
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100/70 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-600 transition-colors" />
          </div>
        </button>
      </section>

      {/* 3. Single Focused Card: "Fokus & Tenggat Terdekat" (Max 5 Rows) */}
      <section className="rounded-2xl border border-[#E8ECF4] bg-white shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#E8ECF4] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Fokus & Tenggat Terdekat
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Permintaan prioritas utama dan paling mendekati tenggat waktu
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setStatsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF4] bg-[#F9FAFC] px-3 py-2 text-xs font-semibold text-[#1E29D8] hover:border-[#1E29D8]/30 hover:bg-[#EEF3FF] transition-colors whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Lihat Ringkasan Kategori & Grafik</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePage('requests')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 hover:text-[#1E29D8] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Semua Kasus</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {focusRequests.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
            <p className="mt-3 text-sm font-semibold text-[#0F172A]">
              Semua permintaan komunikasi telah selesai ditangani
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Catat permintaan baru atau periksa arsip pada menu Resolution History.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Clean List */}
            <div className="hidden md:block divide-y divide-[#E8ECF4]">
              {focusRequests.map((req) => {
                const health = getDeadlineHealth(req);
                const leads = req.leadPicIds
                  .map((id) => getMemberNameById(teamMembers, id))
                  .join(', ');
                const backups =
                  req.backupPicIds.length > 0
                    ? req.backupPicIds
                        .map((id) => getMemberNameById(teamMembers, id))
                        .join(', ')
                    : null;

                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => openCaseDetail(req.id)}
                    className="group flex w-full items-center justify-between gap-6 px-6 py-4 text-left hover:bg-[#F9FAFC] transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#1E29D8]">{req.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(req.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{req.requesterName}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E29D8] truncate">
                        {req.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        Lead PIC: <span className="font-medium text-slate-700">{leads}</span>
                        {backups ? ` · Backup: ${backups}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <PriorityTag priority={req.priority} />
                          <DeadlineHealthTag health={health} />
                        </div>
                        <p className="mt-1.5 font-mono text-[11px] text-slate-500 tabular-nums">
                          {formatDateTimeID(req.deadline)} · {formatRelativeDeadline(req)}
                        </p>
                      </div>
                      <StatusTag status={req.status} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[#E8ECF4]">
              {focusRequests.map((req) => {
                const health = getDeadlineHealth(req);
                const leads = req.leadPicIds
                  .map((id) => getMemberNameById(teamMembers, id))
                  .join(', ');

                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => openCaseDetail(req.id)}
                    className="w-full p-4 text-left hover:bg-[#F9FAFC] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#1E29D8]">
                        {req.id}
                      </span>
                      <DeadlineHealthTag health={health} />
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                      {req.title}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>Lead: {leads}</span>
                      <StatusTag status={req.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Analytics Modal / Drawer (Hidden neatly until requested) */}
      {statsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="analytics-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E8ECF4] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8ECF4] px-6 py-4">
              <div>
                <h2 id="analytics-modal-title" className="text-lg font-bold text-[#0F172A]">
                  Ringkasan Kategori & Grafik Statistik
                </h2>
                <p className="text-xs text-slate-500">
                  Klik kategori atau status untuk membuka daftar permintaan terkait
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStatsModalOpen(false)}
                aria-label="Tutup modal statistik"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs inside Modal */}
            <div className="border-b border-[#E8ECF4] bg-[#F9FAFC] px-6 py-3">
              <div
                role="tablist"
                aria-label="Tab Statistik"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E8ECF4] bg-white p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={statsTab === 'category'}
                  onClick={() => setStatsTab('category')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    statsTab === 'category'
                      ? 'bg-[#1E29D8] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Per Kategori
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={statsTab === 'status'}
                  onClick={() => setStatsTab('status')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    statsTab === 'status'
                      ? 'bg-[#1E29D8] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Distribusi Status
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={statsTab === 'priority'}
                  onClick={() => setStatsTab('priority')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    statsTab === 'priority'
                      ? 'bg-[#1E29D8] text-white'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Tingkat Prioritas
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {statsTab === 'category' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {REQUEST_CATEGORIES.map((cat) => {
                    const catAll = requests.filter((r) => r.category === cat.value);
                    const catActive = catAll.filter((r) => r.status !== 'Completed').length;
                    const pct =
                      totalCount > 0 ? Math.round((catAll.length / totalCount) * 100) : 0;

                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setStatsModalOpen(false);
                          navigateToCategory(cat.value);
                        }}
                        className="group flex items-center justify-between gap-4 rounded-xl border border-[#E8ECF4] bg-[#F9FAFC] px-4 py-3.5 text-left transition-colors hover:border-[#1E29D8]/40 hover:bg-[#EEF3FF]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E29D8] truncate">
                              {cat.shortLabel}
                            </span>
                            <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                              <strong className="text-[#1E29D8]">{catActive}</strong> aktif ·{' '}
                              {catAll.length} total
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-[#1E29D8]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-500 shrink-0">
                              {getCategoryLabel(cat.value)}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-[#1E29D8] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}

              {statsTab === 'status' && (
                <div className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-around py-4">
                  <div className="relative flex items-center justify-center shrink-0">
                    <svg
                      width="172"
                      height="172"
                      viewBox="0 0 172 172"
                      role="img"
                      aria-label="Grafik distribusi status permintaan"
                    >
                      <circle
                        cx="86"
                        cy="86"
                        r={radius}
                        fill="transparent"
                        stroke="#F1F5F9"
                        strokeWidth="18"
                      />
                      {totalCount > 0 &&
                        statusCounts.map((item) => {
                          if (item.count === 0) return null;
                          const segmentLen = (item.count / totalCount) * circumference;
                          const dashArray = `${segmentLen} ${circumference - segmentLen}`;
                          const dashOffset = -cumulativeOffset;
                          cumulativeOffset += segmentLen;
                          return (
                            <circle
                              key={item.status}
                              cx="86"
                              cy="86"
                              r={radius}
                              fill="transparent"
                              stroke={item.color}
                              strokeWidth="18"
                              strokeDasharray={dashArray}
                              strokeDashoffset={dashOffset}
                              transform="rotate(-90 86 86)"
                            />
                          );
                        })}
                    </svg>
                    <div className="absolute text-center">
                      <span className="block font-mono text-3xl font-bold text-[#0F172A] tabular-nums">
                        {totalCount}
                      </span>
                      <span className="text-xs font-medium text-slate-500">Total Kasus</span>
                    </div>
                  </div>

                  <div className="grid w-full max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {statusCounts.map((item) => {
                      const pct =
                        totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
                      return (
                        <button
                          key={item.status}
                          type="button"
                          onClick={() => {
                            setStatsModalOpen(false);
                            navigateToRequestsWithFilter('ALL', item.status);
                          }}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#E8ECF4] bg-[#F9FAFC] px-3.5 py-2.5 text-left hover:border-[#1E29D8]/40 hover:bg-[#EEF3FF] transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-3 w-3 rounded-sm shrink-0"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-medium text-slate-700 truncate">
                              {item.status}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums shrink-0">
                            {item.count} ({pct}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {statsTab === 'priority' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {priorityCounts.map((item) => {
                    const barColor =
                      item.priority === 'Urgent'
                        ? 'bg-[#FF7A2F]'
                        : item.priority === 'High'
                        ? 'bg-red-600'
                        : item.priority === 'Medium'
                        ? 'bg-[#1E29D8]'
                        : 'bg-slate-400';

                    const widthPct =
                      totalCount > 0 ? Math.round((item.totalCount / totalCount) * 100) : 0;

                    return (
                      <div
                        key={item.priority}
                        className="rounded-xl border border-[#E8ECF4] bg-[#F9FAFC] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <PriorityTag priority={item.priority} />
                          <span className="font-mono text-xs text-slate-500 tabular-nums">
                            {widthPct}%
                          </span>
                        </div>
                        <p className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                          {item.activeCount}
                          <span className="ml-1.5 text-xs font-sans font-normal text-slate-500">
                            aktif
                          </span>
                        </p>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Total {item.totalCount} kasus tercatat
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

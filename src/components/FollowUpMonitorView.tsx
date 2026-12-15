import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import {
  DeadlineHealth,
  PROGRESS_STAGES,
  PRRequest,
  ProgressStage,
  REQUEST_CATEGORIES,
  RequestCategory,
} from '../types/tuntas';
import { useTuntas } from '../context/TuntasContext';
import {
  formatDateTimeID,
  formatRelativeDeadline,
  getCategoryLabel,
  getDeadlineHealth,
  getInitials,
  getMemberNameById,
} from '../utils/formatters';
import { DeadlineHealthTag, PriorityTag, StatusTag } from './StatusBadges';

export function FollowUpMonitorView() {
  const { requests, teamMembers, openCaseDetail, addFollowUpLog, showToast } = useTuntas();

  const [categoryFilter, setCategoryFilter] = useState<RequestCategory | 'ALL'>('ALL');
  const [picFilter, setPicFilter] = useState<string>('ALL');
  const [healthFilter, setHealthFilter] = useState<DeadlineHealth | 'ALL'>('ALL');
  const [showCompleted, setShowCompleted] = useState(false);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [stageDraft, setStageDraft] = useState<Record<string, ProgressStage>>({});
  const [actorDraft, setActorDraft] = useState<Record<string, string>>({});
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  const monitoredRequests = useMemo(() => {
    return requests
      .filter((req) => {
        if (!showCompleted && req.status === 'Completed') return false;
        if (categoryFilter !== 'ALL' && req.category !== categoryFilter) return false;
        if (
          picFilter !== 'ALL' &&
          !req.leadPicIds.includes(picFilter) &&
          !req.backupPicIds.includes(picFilter)
        ) {
          return false;
        }
        const health = getDeadlineHealth(req);
        if (healthFilter !== 'ALL' && health !== healthFilter) return false;
        return true;
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [requests, showCompleted, categoryFilter, picFilter, healthFilter]);

  const activeOnly = requests.filter((r) => r.status !== 'Completed');
  const overdueCount = activeOnly.filter((r) => getDeadlineHealth(r) === 'Terlambat').length;
  const nearDeadlineCount = activeOnly.filter(
    (r) => getDeadlineHealth(r) === 'Mendekati Tenggat'
  ).length;
  const safeCount = activeOnly.filter((r) => getDeadlineHealth(r) === 'Aman').length;

  const toggleExpand = (req: PRRequest) => {
    if (expandedId === req.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(req.id);
    setStageDraft((prev) => ({
      ...prev,
      [req.id]: prev[req.id] || req.progressStage,
    }));
    setActorDraft((prev) => ({
      ...prev,
      [req.id]:
        prev[req.id] ||
        req.leadPicIds[0] ||
        req.backupPicIds[0] ||
        teamMembers[0]?.id ||
        '',
    }));
  };

  const handleSaveFollowUp = (req: PRRequest) => {
    const note = (noteDraft[req.id] || '').trim();
    if (!note) {
      showToast('Isi catatan tindak lanjut terlebih dahulu.', 'error');
      return;
    }
    const actorId =
      actorDraft[req.id] || req.leadPicIds[0] || req.backupPicIds[0] || teamMembers[0]?.id || 'tm-1';
    const stage = stageDraft[req.id] || req.progressStage;
    const actorRole = req.leadPicIds.includes(actorId)
      ? 'Lead PIC'
      : req.backupPicIds.includes(actorId)
      ? 'Backup PIC'
      : 'Koordinator';

    addFollowUpLog({
      requestId: req.id,
      actorId,
      actorRole,
      stage,
      note,
      markCompleted: stage === 'Selesai',
      resolutionSummary: stage === 'Selesai' ? note : undefined,
    });

    setNoteDraft((prev) => ({ ...prev, [req.id]: '' }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Follow-Up Monitor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau kepatuhan tenggat waktu, tahapan progres, dan catat tindak lanjut Lead maupun Backup PIC.
          </p>
        </div>

        {/* Summary Health Pills as Functional Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E8ECF4] bg-white p-1.5">
          <button
            type="button"
            onClick={() => setHealthFilter('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              healthFilter === 'ALL'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Semua Aktif ({activeOnly.length})
          </button>
          <button
            type="button"
            onClick={() => setHealthFilter('Terlambat')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              healthFilter === 'Terlambat'
                ? 'bg-red-600 text-white'
                : 'text-red-700 hover:bg-red-50'
            }`}
          >
            Terlambat ({overdueCount})
          </button>
          <button
            type="button"
            onClick={() => setHealthFilter('Mendekati Tenggat')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              healthFilter === 'Mendekati Tenggat'
                ? 'bg-[#FF7A2F] text-white'
                : 'text-[#D94E00] hover:bg-orange-50'
            }`}
          >
            Mendekati ({nearDeadlineCount})
          </button>
          <button
            type="button"
            onClick={() => setHealthFilter('Aman')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              healthFilter === 'Aman'
                ? 'bg-emerald-600 text-white'
                : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            Aman ({safeCount})
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-[#E8ECF4] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-xl">
          <select
            aria-label="Filter kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as RequestCategory | 'ALL')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="ALL">Semua Kategori</option>
            {REQUEST_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter PIC"
            value={picFilter}
            onChange={(e) => setPicFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="ALL">Semua PIC (Lead / Backup)</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={(e) => setShowCompleted(e.target.checked)}
            className="rounded border-slate-300 text-[#1E29D8]"
          />
          <span>Tampilkan juga kasus selesai</span>
        </label>
      </div>

      {/* Monitored List */}
      {monitoredRequests.length === 0 ? (
        <div className="rounded-xl border border-[#E8ECF4] bg-white px-6 py-12 text-center">
          <Clock className="mx-auto h-8 w-8 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
            Tidak ada permintaan pada filter ini
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Ubah filter kategori, PIC, atau status tenggat untuk melihat item lainnya.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {monitoredRequests.map((req) => {
            const health = getDeadlineHealth(req);
            const isExpanded = expandedId === req.id;
            const currentStageIdx = PROGRESS_STAGES.indexOf(req.progressStage);
            const leadNames = req.leadPicIds
              .map((id) => getMemberNameById(teamMembers, id))
              .join(', ');
            const backupNames =
              req.backupPicIds.length > 0
                ? req.backupPicIds.map((id) => getMemberNameById(teamMembers, id)).join(', ')
                : 'Belum ada';

            const lastLog = req.followUpLogs[req.followUpLogs.length - 1];

            return (
              <article
                key={req.id}
                className="rounded-xl border border-[#E8ECF4] bg-white overflow-hidden"
              >
                {/* Main Row */}
                <div className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#1E29D8]">{req.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getCategoryLabel(req.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{req.requesterName}</span>
                      </div>

                      <h2 className="text-base font-bold text-[#0F172A] leading-snug">
                        {req.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <DeadlineHealthTag health={health} />
                        <StatusTag status={req.status} />
                        <PriorityTag priority={req.priority} />
                        <span className="text-xs font-mono text-slate-600 tabular-nums">
                          Tenggat: {formatDateTimeID(req.deadline)} ({formatRelativeDeadline(req)})
                        </span>
                      </div>

                      <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>
                          Lead PIC: <strong className="text-[#0F172A]">{leadNames}</strong>
                        </span>
                        <span>
                          Backup PIC: <strong className="text-slate-800">{backupNames}</strong>
                        </span>
                        <span>
                          Tahap saat ini:{' '}
                          <strong className="text-[#1E29D8]">{req.progressStage}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openCaseDetail(req.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF4] bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Detail Case</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(req)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E29D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        <span>Update Tindak Lanjut</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Compact Stage Progress Track */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                      {PROGRESS_STAGES.map((stage, idx) => {
                        const isDone = idx <= currentStageIdx;
                        const isCurrent = idx === currentStageIdx;
                        return (
                          <div
                            key={stage}
                            className={`rounded-md border px-2 py-1.5 text-[11px] leading-tight ${
                              isCurrent
                                ? 'border-[#1E29D8] bg-[#EEF3FF] font-semibold text-[#1E29D8]'
                                : isDone
                                ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800'
                                : 'border-[#E8ECF4] bg-slate-50 text-slate-400'
                            }`}
                          >
                            {idx + 1}. {stage}
                          </div>
                        );
                      })}
                    </div>
                    {lastLog && !isExpanded && (
                      <p className="mt-2.5 text-xs text-slate-500 truncate">
                        Catatan terakhir ({getMemberNameById(teamMembers, lastLog.actorId)} ·{' '}
                        {lastLog.actorRole}): <span className="text-slate-700">{lastLog.note}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Expanded Inline Follow-up Editor & History */}
                {isExpanded && (
                  <div className="border-t border-[#E8ECF4] bg-[#F9FAFC] p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Anggota Tim Pelaksana (Lead / Backup PIC)
                        </label>
                        <select
                          value={
                            actorDraft[req.id] ||
                            req.leadPicIds[0] ||
                            req.backupPicIds[0] ||
                            teamMembers[0]?.id ||
                            ''
                          }
                          onChange={(e) =>
                            setActorDraft((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                        >
                          {teamMembers.map((m) => {
                            const tag = req.leadPicIds.includes(m.id)
                              ? 'Lead PIC'
                              : req.backupPicIds.includes(m.id)
                              ? 'Backup PIC'
                              : 'Tim Humas';
                            return (
                              <option key={m.id} value={m.id}>
                                {m.name} ({tag})
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tahapan Progres Baru
                        </label>
                        <select
                          value={stageDraft[req.id] || req.progressStage}
                          onChange={(e) =>
                            setStageDraft((prev) => ({
                              ...prev,
                              [req.id]: e.target.value as ProgressStage,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                        >
                          {PROGRESS_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={noteDraft[req.id] || ''}
                        onChange={(e) =>
                          setNoteDraft((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder="Tuliskan hasil tindak lanjut atau catatan eskalasi..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveFollowUp(req)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E29D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1620B3] whitespace-nowrap shrink-0"
                      >
                        <Send className="h-4 w-4" />
                        <span>Simpan Catatan</span>
                      </button>
                    </div>

                    {/* Recent Logs for this case */}
                    <div className="space-y-2 pt-2">
                      <h4 className="text-xs font-semibold text-slate-600">
                        Riwayat Log Tindak Lanjut ({req.followUpLogs.length})
                      </h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {[...req.followUpLogs].reverse().map((log) => {
                          const actorName = getMemberNameById(teamMembers, log.actorId);
                          return (
                            <div
                              key={log.id}
                              className="flex items-start gap-2.5 rounded-lg border border-[#E8ECF4] bg-white p-3"
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#EEF3FF] text-[10px] font-bold text-[#1E29D8]">
                                {getInitials(actorName)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-[#0F172A]">
                                    {actorName}{' '}
                                    <span className="font-normal text-slate-500">
                                      ({log.actorRole} · {log.stage})
                                    </span>
                                  </span>
                                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                    {formatDateTimeID(log.timestamp)}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                                  {log.note}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Edit3,
  Eye,
  Inbox,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRIORITY_LEVELS,
  PRRequest,
  PriorityLevel,
  REQUEST_CATEGORIES,
  REQUEST_STATUSES,
  RequestCategory,
} from '../types/tuntas';
import { StatusFilterOption, useTuntas } from '../context/TuntasContext';
import {
  formatDateTimeID,
  formatRelativeDeadline,
  getCategoryLabel,
  getDeadlineHealth,
  getMemberNameById,
} from '../utils/formatters';
import { DeadlineHealthTag, PriorityTag, StatusTag } from './StatusBadges';
import { ConfirmDialog } from './ConfirmDialog';

interface RequestManagementViewProps {
  onAddRequest: (defaultCat: RequestCategory) => void;
  onEditRequest: (req: PRRequest) => void;
}

type SortField = 'createdAt_desc' | 'createdAt_asc' | 'deadline_asc' | 'deadline_desc';

export function RequestManagementView({
  onAddRequest,
  onEditRequest,
}: RequestManagementViewProps) {
  const {
    requests,
    teamMembers,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedStatusFilter,
    setSelectedStatusFilter,
    openCaseDetail,
    deleteRequest,
  } = useTuntas();

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'ALL'>('ALL');
  const [picFilter, setPicFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortField>('createdAt_desc');
  const [deleteTarget, setDeleteTarget] = useState<PRRequest | null>(null);

  const activeCategoryObj = REQUEST_CATEGORIES.find(
    (c) => c.value === selectedCategoryFilter
  );

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests
      .filter((req) => {
        if (selectedCategoryFilter !== 'ALL' && req.category !== selectedCategoryFilter) {
          return false;
        }
        if (priorityFilter !== 'ALL' && req.priority !== priorityFilter) {
          return false;
        }
        if (selectedStatusFilter === 'IN_PROGRESS_ACTIVE') {
          if (req.status === 'New Request' || req.status === 'Completed') {
            return false;
          }
        } else if (selectedStatusFilter !== 'ALL' && req.status !== selectedStatusFilter) {
          return false;
        }
        if (
          picFilter !== 'ALL' &&
          !req.leadPicIds.includes(picFilter) &&
          !req.backupPicIds.includes(picFilter)
        ) {
          return false;
        }
        if (q) {
          const matchId = req.id.toLowerCase().includes(q);
          const matchTitle = req.title.toLowerCase().includes(q);
          const matchRequester = req.requesterName.toLowerCase().includes(q);
          const matchOrg = req.organization.toLowerCase().includes(q);
          if (!matchId && !matchTitle && !matchRequester && !matchOrg) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'createdAt_desc') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'createdAt_asc') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === 'deadline_asc') {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
        return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
      });
  }, [
    requests,
    selectedCategoryFilter,
    priorityFilter,
    selectedStatusFilter,
    picFilter,
    searchQuery,
    sortBy,
  ]);

  const activeAllCount = requests.filter((r) => r.status !== 'Completed').length;
  const defaultNewCategory: RequestCategory =
    selectedCategoryFilter === 'ALL' ? 'Public Complaint' : selectedCategoryFilter;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'ALL' ||
    selectedStatusFilter !== 'ALL' ||
    picFilter !== 'ALL';

  const clearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('ALL');
    setSelectedStatusFilter('ALL');
    setPicFilter('ALL');
  };

  return (
    <div className="space-y-5">
      {/* Page Title & Contextual Add CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            {activeCategoryObj ? activeCategoryObj.label : 'Semua Permintaan Komunikasi'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Kelola seluruh permintaan komunikasi secara terstruktur berdasarkan kategori dan penugasan Multi-PIC.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAddRequest(defaultNewCategory)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E29D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>
            Tambah{' '}
            {selectedCategoryFilter === 'ALL'
              ? 'Permintaan'
              : getCategoryLabel(selectedCategoryFilter)}
          </span>
        </button>
      </div>

      {/* Category Separation Sub-Menu / Tabs */}
      <div className="rounded-xl border border-[#E8ECF4] bg-white p-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori Permintaan">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryFilter === 'ALL'}
            onClick={() => setSelectedCategoryFilter('ALL')}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategoryFilter === 'ALL'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            <span>Semua Permintaan</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                selectedCategoryFilter === 'ALL' ? 'text-blue-200' : 'text-slate-500'
              }`}
            >
              {activeAllCount}
            </span>
          </button>

          {REQUEST_CATEGORIES.map((cat) => {
            const activeCount = requests.filter(
              (r) => r.category === cat.value && r.status !== 'Completed'
            ).length;
            const isSelected = selectedCategoryFilter === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategoryFilter(cat.value)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#1E29D8] text-white'
                    : 'text-slate-600 hover:bg-[#EEF3FF] hover:text-[#1E29D8]'
                }`}
              >
                <span>{cat.shortLabel}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {activeCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="rounded-xl border border-[#E8ECF4] bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor ID (PR-001), judul, atau pemohon..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter Priority */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter prioritas"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | 'ALL')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Semua Prioritas</option>
              {PRIORITY_LEVELS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.value}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Status */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter status"
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value as StatusFilterOption)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="IN_PROGRESS_ACTIVE">In Progress (Semua Aktif)</option>
              {REQUEST_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.value}
                </option>
              ))}
            </select>
          </div>

          {/* Filter PIC (Lead or Backup) */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter berdasarkan PIC"
              value={picFilter}
              onChange={(e) => setPicFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Semua PIC (Lead/Backup)</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Urutkan permintaan"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortField)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="createdAt_desc">Masuk: Terbaru</option>
              <option value="createdAt_asc">Masuk: Terlama</option>
              <option value="deadline_asc">Tenggat: Terdekat</option>
              <option value="deadline_desc">Tenggat: Terjauh</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums">
            Menampilkan <strong className="text-[#0F172A]">{filteredRequests.length}</strong>{' '}
            permintaan
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-medium text-[#1E29D8] hover:underline"
            >
              Reset semua filter
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Results */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-xl border border-[#E8ECF4] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8ECF4] bg-[#F9FAFC] text-slate-400">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
            Belum ada permintaan ditemukan
          </h3>
          <p className="mt-1 max-w-md mx-auto text-sm text-slate-500">
            {hasActiveFilters
              ? 'Tidak ada permintaan yang cocok dengan kata kunci atau filter yang dipilih.'
              : `Kategori ${
                  activeCategoryObj ? activeCategoryObj.shortLabel : 'ini'
                } belum memiliki permintaan komunikasi yang tercatat.`}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-[#E8ECF4] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hapus Filter
              </button>
            )}
            <button
              type="button"
              onClick={() => onAddRequest(defaultNewCategory)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E29D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1620B3]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Permintaan Pertama</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8ECF4] bg-white overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8ECF4] bg-[#F9FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">ID Case</th>
                  <th className="py-3 px-4">Judul & Pemohon</th>
                  <th className="py-3 px-4">Kategori & Kanal</th>
                  <th className="py-3 px-4">Lead & Backup PIC</th>
                  <th className="py-3 px-4">Prioritas</th>
                  <th className="py-3 px-4">Tenggat Waktu</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRequests.map((req) => {
                  const health = getDeadlineHealth(req);
                  const leadNames = req.leadPicIds
                    .map((id) => getMemberNameById(teamMembers, id))
                    .join(', ');
                  const backupNames =
                    req.backupPicIds.length > 0
                      ? req.backupPicIds
                          .map((id) => getMemberNameById(teamMembers, id))
                          .join(', ')
                      : '-';

                  return (
                    <tr
                      key={req.id}
                      onClick={() => openCaseDetail(req.id)}
                      className="cursor-pointer hover:bg-[#F9FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top font-mono text-xs font-semibold text-[#1E29D8] whitespace-nowrap">
                        {req.id}
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-xs">
                        <p className="font-semibold text-[#0F172A] line-clamp-2 leading-snug">
                          {req.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 truncate">
                          {req.requesterName} · {req.organization}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <p className="text-xs font-medium text-[#0F172A]">
                          {getCategoryLabel(req.category)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{req.channel}</p>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-[200px]">
                        <p className="text-xs font-medium text-[#0F172A] truncate">
                          Lead: {leadNames}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate">
                          Backup: {backupNames}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <PriorityTag priority={req.priority} />
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <p className="font-mono text-xs text-[#0F172A] tabular-nums">
                          {formatDateTimeID(req.deadline)}
                        </p>
                        <div className="mt-1">
                          <DeadlineHealthTag health={health} />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <StatusTag status={req.status} />
                      </td>
                      <td
                        className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openCaseDetail(req.id)}
                            title="Lihat Detail"
                            aria-label={`Lihat detail ${req.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1E29D8] transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditRequest(req)}
                            title="Edit Permintaan"
                            aria-label={`Edit ${req.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1E29D8] transition-colors"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(req)}
                            title="Hapus Permintaan"
                            aria-label={`Hapus ${req.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Responsive Cards */}
          <div className="lg:hidden divide-y divide-[#E8ECF4]">
            {filteredRequests.map((req) => {
              const health = getDeadlineHealth(req);
              const leadNames = req.leadPicIds
                .map((id) => getMemberNameById(teamMembers, id))
                .join(', ');
              const backupNames =
                req.backupPicIds.length > 0
                  ? req.backupPicIds
                      .map((id) => getMemberNameById(teamMembers, id))
                      .join(', ')
                  : '-';

              return (
                <div
                  key={req.id}
                  onClick={() => openCaseDetail(req.id)}
                  className="p-4 hover:bg-[#F9FAFC] cursor-pointer space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1E29D8]">{req.id}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-600">{getCategoryLabel(req.category)}</span>
                    </div>
                    <StatusTag status={req.status} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A] leading-snug">
                      {req.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {req.requesterName} · {req.organization} · {req.channel}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400">Lead PIC: </span>
                      <span className="font-medium text-[#0F172A]">{leadNames}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Backup PIC: </span>
                      <span>{backupNames}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityTag priority={req.priority} />
                      <DeadlineHealthTag health={health} />
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {formatRelativeDeadline(req)}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onEditRequest(req)}
                        className="rounded-lg border border-[#E8ECF4] px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(req)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Hapus Permintaan ${deleteTarget?.id ?? ''}?`}
        description={`Permintaan "${
          deleteTarget?.title ?? ''
        }" beserta seluruh log tindak lanjutnya akan dihapus permanen.`}
        confirmLabel="Ya, Hapus"
        onConfirm={() => {
          if (deleteTarget) {
            deleteRequest(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

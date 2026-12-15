import { useMemo, useState } from 'react';
import { Archive, Download, Search, X } from 'lucide-react';
import { REQUEST_CATEGORIES, RequestCategory } from '../types/tuntas';
import { useTuntas } from '../context/TuntasContext';
import {
  exportResolutionHistoryToCSV,
  formatDateOnlyID,
  formatResolutionDuration,
  getCategoryLabel,
  getMemberNameById,
} from '../utils/formatters';

export function ResolutionHistoryView() {
  const { requests, teamMembers, openCaseDetail, showToast } = useTuntas();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<RequestCategory | 'ALL'>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const completedRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests
      .filter((req) => {
        if (req.status !== 'Completed') return false;
        if (categoryFilter !== 'ALL' && req.category !== categoryFilter) return false;

        const referenceDate = req.completedAt || req.createdAt;
        const refTime = new Date(referenceDate).getTime();

        if (dateFrom) {
          const fromTime = new Date(`${dateFrom}T00:00:00`).getTime();
          if (refTime < fromTime) return false;
        }
        if (dateTo) {
          const toTime = new Date(`${dateTo}T23:59:59`).getTime();
          if (refTime > toTime) return false;
        }

        if (q) {
          const matchId = req.id.toLowerCase().includes(q);
          const matchTitle = req.title.toLowerCase().includes(q);
          const matchReq = req.requesterName.toLowerCase().includes(q);
          const matchSummary = (req.resolutionSummary || '').toLowerCase().includes(q);
          if (!matchId && !matchTitle && !matchReq && !matchSummary) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.completedAt || b.createdAt).getTime() -
          new Date(a.completedAt || a.createdAt).getTime()
      );
  }, [requests, searchQuery, categoryFilter, dateFrom, dateTo]);

  const handleExportCSV = () => {
    if (completedRequests.length === 0) {
      showToast('Tidak ada data selesai untuk diekspor.', 'error');
      return;
    }
    exportResolutionHistoryToCSV(completedRequests, teamMembers);
    showToast(`Berhasil mengekspor ${completedRequests.length} arsip kasus ke CSV.`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Resolution History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Arsip resmi permintaan komunikasi yang telah selesai ditindaklanjuti beserta durasi dan ringkasan hasil.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E29D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Ekspor ke CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-[#E8ECF4] bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor case, judul, pemohon, atau hasil..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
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

          <div className="md:col-span-4">
            <select
              aria-label="Filter kategori arsip"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as RequestCategory | 'ALL')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="ALL">Semua Kategori</option>
              {REQUEST_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="Dari tanggal selesai"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] tabular-nums focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <input
              type="date"
              aria-label="Sampai tanggal selesai"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] tabular-nums focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="tabular-nums">
            Total arsip tampil: <strong className="text-[#0F172A]">{completedRequests.length}</strong> kasus selesai
          </span>
          {(searchQuery || categoryFilter !== 'ALL' || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#1E29D8] hover:underline"
            >
              Reset filter tanggal & pencarian
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Archive Table */}
      {completedRequests.length === 0 ? (
        <div className="rounded-xl border border-[#E8ECF4] bg-white px-6 py-14 text-center">
          <Archive className="mx-auto h-9 w-9 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
            Belum ada arsip kasus selesai yang cocok
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Kasus yang ditandai berstatus Completed akan otomatis terdokumentasi di halaman ini.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E8ECF4] bg-white overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8ECF4] bg-[#F9FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Nomor Case</th>
                  <th className="py-3 px-4">Judul & Pemohon</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Lead & Backup PIC</th>
                  <th className="py-3 px-4">Masuk / Selesai</th>
                  <th className="py-3 px-4">Durasi</th>
                  <th className="py-3 px-4">Ringkasan Hasil Penyelesaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {completedRequests.map((req) => {
                  const leads = req.leadPicIds
                    .map((id) => getMemberNameById(teamMembers, id))
                    .join(', ');
                  const backups =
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
                        <p className="font-semibold text-[#0F172A] leading-snug">
                          {req.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {req.requesterName} · {req.organization}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-xs text-slate-700 whitespace-nowrap">
                        {getCategoryLabel(req.category)}
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-[180px] text-xs">
                        <p className="font-medium text-[#0F172A] truncate">Lead: {leads}</p>
                        <p className="mt-0.5 text-slate-500 truncate">Backup: {backups}</p>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap font-mono text-xs tabular-nums">
                        <p className="text-slate-600">{formatDateOnlyID(req.createdAt)}</p>
                        <p className="mt-0.5 font-medium text-emerald-700">
                          {req.completedAt ? formatDateOnlyID(req.completedAt) : '-'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {formatResolutionDuration(req.createdAt, req.completedAt)}
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-sm text-xs text-slate-700 leading-relaxed">
                        {req.resolutionSummary || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="lg:hidden divide-y divide-[#E8ECF4]">
            {completedRequests.map((req) => {
              const leads = req.leadPicIds
                .map((id) => getMemberNameById(teamMembers, id))
                .join(', ');
              const backups =
                req.backupPicIds.length > 0
                  ? req.backupPicIds.map((id) => getMemberNameById(teamMembers, id)).join(', ')
                  : '-';

              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => openCaseDetail(req.id)}
                  className="w-full p-4 text-left hover:bg-[#F9FAFC] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#1E29D8]">{req.id}</span>
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                      Durasi: {formatResolutionDuration(req.createdAt, req.completedAt)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A]">{req.title}</p>
                  <p className="text-xs text-slate-500">
                    {req.requesterName} · {getCategoryLabel(req.category)}
                  </p>
                  <div className="text-xs text-slate-600 space-y-0.5">
                    <p>
                      Lead PIC: <strong className="text-[#0F172A]">{leads}</strong> · Backup: {backups}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums">
                      Masuk {formatDateOnlyID(req.createdAt)} · Selesai{' '}
                      {req.completedAt ? formatDateOnlyID(req.completedAt) : '-'}
                    </p>
                  </div>
                  {req.resolutionSummary && (
                    <p className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-2.5 text-xs text-slate-700 leading-relaxed">
                      {req.resolutionSummary}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

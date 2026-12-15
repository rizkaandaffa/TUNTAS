import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Mail,
  Phone,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  REQUEST_CATEGORIES,
  RequestCategory,
  TeamMember,
} from '../types/tuntas';
import { TeamMemberPayload, useTuntas } from '../context/TuntasContext';
import {
  formatDateTimeID,
  getCategoryLabel,
  getInitials,
} from '../utils/formatters';
import { ConfirmDialog } from './ConfirmDialog';
import { PriorityTag, StatusTag } from './StatusBadges';

export function TeamManagementView() {
  const {
    requests,
    teamMembers,
    createTeamMember,
    updateTeamMember,
    deleteTeamMember,
    openCaseDetail,
    showToast,
  } = useTuntas();

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [selectedMemberForTasks, setSelectedMemberForTasks] = useState<TeamMember | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [specialization, setSpecialization] = useState<RequestCategory>('Media Relations');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const openAddModal = () => {
    setEditingMember(null);
    setName('');
    setRole('');
    setSpecialization('Media Relations');
    setEmail('');
    setPhone('');
    setFormOpen(true);
  };

  const openEditModal = (member: TeamMember) => {
    setEditingMember(member);
    setName(member.name);
    setRole(member.role);
    setSpecialization(member.specialization);
    setEmail(member.email);
    setPhone(member.phone);
    setFormOpen(true);
  };

  const handleSubmitMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !email.trim()) {
      showToast('Nama lengkap, jabatan, dan email wajib diisi.', 'error');
      return;
    }

    const payload: TeamMemberPayload = {
      name,
      role,
      specialization,
      email,
      phone: phone || '-',
    };

    if (editingMember) {
      updateTeamMember(editingMember.id, payload);
    } else {
      createTeamMember(payload);
    }
    setFormOpen(false);
  };

  const getMemberStats = (memberId: string) => {
    const activeLead = requests.filter(
      (r) => r.status !== 'Completed' && r.leadPicIds.includes(memberId)
    );
    const activeBackup = requests.filter(
      (r) => r.status !== 'Completed' && r.backupPicIds.includes(memberId)
    );
    const completed = requests.filter(
      (r) =>
        r.status === 'Completed' &&
        (r.leadPicIds.includes(memberId) || r.backupPicIds.includes(memberId))
    );
    return { activeLead, activeBackup, completed };
  };

  const selectedMemberStats = selectedMemberForTasks
    ? getMemberStats(selectedMemberForTasks.id)
    : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Team Management & Beban Kerja PIC
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola anggota tim humas dan pantau distribusi tugas aktif sebagai Lead PIC maupun Backup PIC.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E29D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Anggota Tim</span>
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block rounded-xl border border-[#E8ECF4] bg-white overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8ECF4] bg-[#F9FAFC] text-xs font-semibold text-slate-600">
              <th className="py-3.5 px-5">Anggota Tim</th>
              <th className="py-3.5 px-4">Jabatan / Posisi</th>
              <th className="py-3.5 px-4">Divisi / Spesialisasi</th>
              <th className="py-3.5 px-4 text-right">Lead PIC (Aktif)</th>
              <th className="py-3.5 px-4 text-right">Backup PIC (Aktif)</th>
              <th className="py-3.5 px-4 text-right">Kasus Selesai</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {teamMembers.map((member) => {
              const { activeLead, activeBackup, completed } = getMemberStats(member.id);
              return (
                <tr
                  key={member.id}
                  onClick={() => setSelectedMemberForTasks(member)}
                  className="cursor-pointer hover:bg-[#F9FAFC] transition-colors"
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-xs font-bold text-[#1E29D8]">
                        {getInitials(member.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0F172A] hover:text-[#1E29D8]">
                          {member.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {member.email} · {member.phone}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">{member.role}</td>
                  <td className="py-3.5 px-4 text-xs font-medium text-[#1E29D8]">
                    {getCategoryLabel(member.specialization)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#1E29D8] tabular-nums">
                    {activeLead.length}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#D94E00] tabular-nums">
                    {activeBackup.length}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700 tabular-nums">
                    {completed.length}
                  </td>
                  <td
                    className="py-3.5 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        aria-label={`Edit ${member.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#1E29D8]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(member)}
                        aria-label={`Hapus ${member.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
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

      {/* Mobile / Tablet Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
        {teamMembers.map((member) => {
          const { activeLead, activeBackup, completed } = getMemberStats(member.id);
          return (
            <div
              key={member.id}
              onClick={() => setSelectedMemberForTasks(member)}
              className="rounded-xl border border-[#E8ECF4] bg-white p-4 space-y-3 cursor-pointer hover:bg-[#F9FAFC]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-xs font-bold text-[#1E29D8]">
                    {getInitials(member.name)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0F172A] truncate">{member.name}</h3>
                    <p className="text-xs text-slate-600 truncate">{member.role}</p>
                  </div>
                </div>
                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEditModal(member)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(member)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-500 space-y-1">
                <p>Spesialisasi: {getCategoryLabel(member.specialization)}</p>
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{member.phone}</span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
                <div>
                  <span className="block font-mono text-base font-bold text-[#1E29D8] tabular-nums">
                    {activeLead.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Lead Aktif</span>
                </div>
                <div>
                  <span className="block font-mono text-base font-bold text-[#D94E00] tabular-nums">
                    {activeBackup.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Backup Aktif</span>
                </div>
                <div>
                  <span className="block font-mono text-base font-bold text-emerald-700 tabular-nums">
                    {completed.length}
                  </span>
                  <span className="text-[11px] text-slate-500">Selesai</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Member Tasks Inspection Modal */}
      {selectedMemberForTasks && selectedMemberStats && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E8ECF4] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8ECF4] px-6 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E29D8] text-sm font-bold text-white">
                  {getInitials(selectedMemberForTasks.name)}
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#0F172A] truncate">
                    {selectedMemberForTasks.name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">
                    {selectedMemberForTasks.role} ·{' '}
                    {getCategoryLabel(selectedMemberForTasks.specialization)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMemberForTasks(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Lead PIC Tasks */}
              <div>
                <h3 className="text-xs font-semibold text-[#1E29D8] flex items-center gap-1.5 mb-2.5">
                  <UserCheck className="h-4 w-4" />
                  <span>
                    Tugas Aktif sebagai Lead PIC ({selectedMemberStats.activeLead.length})
                  </span>
                </h3>
                {selectedMemberStats.activeLead.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Tidak ada tugas aktif sebagai Lead PIC.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedMemberStats.activeLead.map((req) => (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => {
                          setSelectedMemberForTasks(null);
                          openCaseDetail(req.id);
                        }}
                        className="w-full rounded-lg border border-[#E8ECF4] bg-white p-3 text-left hover:bg-[#F9FAFC] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1E29D8]">
                            {req.id}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <PriorityTag priority={req.priority} />
                            <StatusTag status={req.status} />
                          </div>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#0F172A]">{req.title}</p>
                        <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                          Tenggat: {formatDateTimeID(req.deadline)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Backup PIC Tasks */}
              <div className="border-t border-[#E8ECF4] pt-4">
                <h3 className="text-xs font-semibold text-[#D94E00] flex items-center gap-1.5 mb-2.5">
                  <ShieldAlert className="h-4 w-4" />
                  <span>
                    Tugas Aktif sebagai Backup PIC ({selectedMemberStats.activeBackup.length})
                  </span>
                </h3>
                {selectedMemberStats.activeBackup.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Tidak ada tugas aktif sebagai Backup PIC.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedMemberStats.activeBackup.map((req) => (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => {
                          setSelectedMemberForTasks(null);
                          openCaseDetail(req.id);
                        }}
                        className="w-full rounded-lg border border-orange-200 bg-orange-50/40 p-3 text-left hover:bg-orange-50 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1E29D8]">
                            {req.id}
                          </span>
                          <StatusTag status={req.status} />
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#0F172A]">{req.title}</p>
                        <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                          Tenggat: {formatDateTimeID(req.deadline)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Completed Cases */}
              <div className="border-t border-[#E8ECF4] pt-4">
                <h3 className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5 mb-2.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Kasus Selesai ({selectedMemberStats.completed.length})</span>
                </h3>
                {selectedMemberStats.completed.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada riwayat kasus selesai.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedMemberStats.completed.map((req) => (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => {
                          setSelectedMemberForTasks(null);
                          openCaseDetail(req.id);
                        }}
                        className="w-full rounded-lg border border-[#E8ECF4] bg-[#F9FAFC] p-3 text-left hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-[#1E29D8]">{req.id}</span>
                          <span className="text-emerald-700 font-medium">Completed</span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#0F172A]">{req.title}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Team Member Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E8ECF4] bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E8ECF4] px-6 py-4">
              <h2 className="text-base font-bold text-[#0F172A]">
                {editingMember ? 'Edit Anggota Tim' : 'Tambah Anggota Tim Humas'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitMember} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A]">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Arifah Putri"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A]">
                  Jabatan / Posisi <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Contoh: Analis Komunikasi Publik"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A]">
                  Divisi / Spesialisasi Kategori
                </label>
                <select
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value as RequestCategory)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                >
                  {REQUEST_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@institusi.ac.id"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0F172A]">
                    No. WhatsApp / Telepon
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-[#E8ECF4] px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E29D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1620B3]"
                >
                  {editingMember ? 'Simpan Perubahan' : 'Tambah Anggota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Hapus ${deleteTarget?.name ?? ''} dari Tim?`}
        description="Jika anggota ini masih menjadi satu-satunya Lead PIC pada permintaan aktif, tugasnya akan otomatis dialihkan ke Backup PIC atau Koordinator tim."
        confirmLabel="Ya, Hapus Anggota"
        onConfirm={() => {
          if (deleteTarget) {
            deleteTeamMember(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

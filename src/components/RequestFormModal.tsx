import React, { useEffect, useState } from 'react';
import { Check, X, Users, ShieldAlert } from 'lucide-react';
import {
  COMMUNICATION_CHANNELS,
  CommunicationChannel,
  PRIORITY_LEVELS,
  PRRequest,
  PriorityLevel,
  REQUEST_CATEGORIES,
  REQUEST_STATUSES,
  RequestCategory,
  RequestStatus,
} from '../types/tuntas';
import { RequestFormPayload, useTuntas } from '../context/TuntasContext';
import { generateNextRequestId, toDateTimeLocalValue } from '../utils/formatters';

interface RequestFormModalProps {
  open: boolean;
  editingRequest: PRRequest | null;
  defaultCategory?: RequestCategory;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  requesterName?: string;
  organization?: string;
  contactInfo?: string;
  description?: string;
  leadPicIds?: string;
  deadline?: string;
}

export function RequestFormModal({
  open,
  editingRequest,
  defaultCategory = 'Public Complaint',
  onClose,
}: RequestFormModalProps) {
  const { requests, teamMembers, createRequest, updateRequest, showToast } = useTuntas();

  const [title, setTitle] = useState('');
  const [requesterName, setRequesterName] = useState('');
  const [organization, setOrganization] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [category, setCategory] = useState<RequestCategory>(defaultCategory);
  const [channel, setChannel] = useState<CommunicationChannel>('WhatsApp');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [leadPicIds, setLeadPicIds] = useState<string[]>([]);
  const [backupPicIds, setBackupPicIds] = useState<string[]>([]);
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<RequestStatus>('New Request');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open) return;

    if (editingRequest) {
      setTitle(editingRequest.title);
      setRequesterName(editingRequest.requesterName);
      setOrganization(editingRequest.organization);
      setContactInfo(editingRequest.contactInfo);
      setCategory(editingRequest.category);
      setChannel(editingRequest.channel);
      setDescription(editingRequest.description);
      setPriority(editingRequest.priority);
      setLeadPicIds(editingRequest.leadPicIds);
      setBackupPicIds(editingRequest.backupPicIds);
      setDeadline(toDateTimeLocalValue(editingRequest.deadline));
      setStatus(editingRequest.status);
      setResolutionSummary(editingRequest.resolutionSummary || '');
    } else {
      const defaultDeadline = new Date(Date.now() + 72 * 60 * 60 * 1000);
      setTitle('');
      setRequesterName('');
      setOrganization('');
      setContactInfo('');
      setCategory(defaultCategory);
      setChannel('WhatsApp');
      setDescription('');
      setPriority('Medium');
      setLeadPicIds(teamMembers[0] ? [teamMembers[0].id] : []);
      setBackupPicIds([]);
      setDeadline(toDateTimeLocalValue(defaultDeadline.toISOString()));
      setStatus('New Request');
      setResolutionSummary('');
    }
    setErrors({});
  }, [open, editingRequest, defaultCategory, teamMembers]);

  if (!open) return null;

  const previewId = editingRequest ? editingRequest.id : generateNextRequestId(requests);

  const toggleLeadPic = (memberId: string) => {
    setLeadPicIds((prev) => {
      const exists = prev.includes(memberId);
      const next = exists ? prev.filter((id) => id !== memberId) : [...prev, memberId];
      return next;
    });
    // Ensure a Lead PIC is not simultaneously listed as Backup PIC
    setBackupPicIds((prev) => prev.filter((id) => id !== memberId));
  };

  const toggleBackupPic = (memberId: string) => {
    if (leadPicIds.includes(memberId)) {
      return;
    }
    setBackupPicIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) nextErrors.title = 'Judul permintaan wajib diisi.';
    if (!requesterName.trim()) nextErrors.requesterName = 'Nama pemohon wajib diisi.';
    if (!organization.trim()) nextErrors.organization = 'Asal instansi / unit wajib diisi.';
    if (!contactInfo.trim()) nextErrors.contactInfo = 'Informasi kontak wajib diisi.';
    if (!description.trim()) nextErrors.description = 'Deskripsi lengkap wajib diisi.';
    if (leadPicIds.length === 0)
      nextErrors.leadPicIds = 'Pilih minimal 1 Lead PIC (Penanggung Jawab Utama).';
    if (!deadline) nextErrors.deadline = 'Tenggat waktu wajib ditentukan.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Mohon lengkapi seluruh kolom wajib yang ditandai.', 'error');
      return;
    }

    const payload: RequestFormPayload = {
      title,
      requesterName,
      organization,
      contactInfo,
      category,
      channel,
      description,
      priority,
      leadPicIds,
      backupPicIds,
      deadline,
      status,
      resolutionSummary: status === 'Completed' ? resolutionSummary : undefined,
    };

    if (editingRequest) {
      updateRequest(editingRequest.id, payload);
    } else {
      createRequest(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-form-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#E8ECF4] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8ECF4] px-6 py-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#1E29D8]">{previewId}</span>
              <span aria-hidden="true">·</span>
              <span>{editingRequest ? 'Mode Penyuntingan' : 'Nomor ID Otomatis'}</span>
            </div>
            <h2
              id="request-form-title"
              className="mt-0.5 text-lg font-bold text-[#0F172A]"
            >
              {editingRequest ? 'Edit Permintaan Komunikasi' : 'Tambah Permintaan Komunikasi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Row 1: Title */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A]">
              Judul Permintaan <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Klarifikasi jadwal verifikasi berkas mahasiswa atau pengajuan MoU"
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                errors.title ? 'border-red-400 bg-red-50/40' : 'border-slate-300 focus:border-[#3B82F6]'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          {/* Row 2: Category & Channel */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Kategori Permintaan <span className="text-red-600">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RequestCategory)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25"
              >
                {REQUEST_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Kanal Komunikasi <span className="text-red-600">*</span>
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as CommunicationChannel)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25"
              >
                {COMMUNICATION_CHANNELS.map((ch) => (
                  <option key={ch.value} value={ch.value}>
                    {ch.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Requester Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Nama Pemohon <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="Nama lengkap pemohon"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                  errors.requesterName
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-slate-300 focus:border-[#3B82F6]'
                }`}
              />
              {errors.requesterName && (
                <p className="mt-1 text-xs text-red-600">{errors.requesterName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Instansi / Unit / Fakultas <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="BEM, Redaksi, Perusahaan"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                  errors.organization
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-slate-300 focus:border-[#3B82F6]'
                }`}
              />
              {errors.organization && (
                <p className="mt-1 text-xs text-red-600">{errors.organization}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Kontak (Email / WhatsApp) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="0812-xxxx / email@domain"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                  errors.contactInfo
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-slate-300 focus:border-[#3B82F6]'
                }`}
              />
              {errors.contactInfo && (
                <p className="mt-1 text-xs text-red-600">{errors.contactInfo}</p>
              )}
            </div>
          </div>

          {/* Row 4: Description */}
          <div>
            <label className="block text-sm font-medium text-[#0F172A]">
              Deskripsi Lengkap Permintaan <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan konteks pesan, kebutuhan tindak lanjut, dan informasi pendukung lainnya..."
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                errors.description
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-slate-300 focus:border-[#3B82F6]'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Row 5: Priority, Deadline, Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Tingkat Prioritas
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25"
              >
                {PRIORITY_LEVELS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Tenggat Waktu <span className="text-red-600">*</span>
              </label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 ${
                  errors.deadline
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-slate-300 focus:border-[#3B82F6]'
                }`}
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-red-600">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Status Kasus
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RequestStatus)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25"
              >
                {REQUEST_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status === 'Completed' && (
            <div>
              <label className="block text-sm font-medium text-[#0F172A]">
                Ringkasan Hasil Penyelesaian
              </label>
              <textarea
                rows={2}
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                placeholder="Ringkas tindak lanjut akhir dan hasil komunikasi untuk dokumentasi arsip..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25"
              />
            </div>
          )}

          {/* Row 6: Multi-PIC Assignment */}
          <div className="border-t border-[#E8ECF4] pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1E29D8]" />
                <span>Penugasan Multi-PIC & Backup PIC</span>
              </h3>
              <p className="text-xs text-slate-500">
                Minimal 1 Lead PIC wajib dipilih. Backup PIC bersifat opsional.
              </p>
            </div>

            {/* Lead PIC Multi-select */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#1E29D8]">
                  Lead PIC — Penanggung Jawab Utama ({leadPicIds.length} dipilih){' '}
                  <span className="text-red-600">*</span>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {teamMembers.map((member) => {
                  const selected = leadPicIds.includes(member.id);
                  return (
                    <button
                      key={`lead-${member.id}`}
                      type="button"
                      onClick={() => toggleLeadPic(member.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'border-[#1E29D8] bg-[#EEF3FF] text-[#0F172A]'
                          : 'border-[#E8ECF4] bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-medium truncate">{member.name}</p>
                        <p className="text-xs text-slate-500 truncate">{member.role}</p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? 'border-[#1E29D8] bg-[#1E29D8] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.leadPicIds && (
                <p className="mt-1.5 text-xs text-red-600">{errors.leadPicIds}</p>
              )}
            </div>

            {/* Backup PIC Multi-select */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#FF7A2F]" />
                  <span>
                    Backup PIC — Pendukung / Eskalasi ({backupPicIds.length} dipilih)
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {teamMembers.map((member) => {
                  const isLead = leadPicIds.includes(member.id);
                  const selected = backupPicIds.includes(member.id);
                  return (
                    <button
                      key={`backup-${member.id}`}
                      type="button"
                      disabled={isLead}
                      onClick={() => toggleBackupPic(member.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                        isLead
                          ? 'border-[#E8ECF4] bg-slate-100 text-slate-400 cursor-not-allowed'
                          : selected
                          ? 'border-[#FF7A2F] bg-orange-50/70 text-[#0F172A]'
                          : 'border-[#E8ECF4] bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-medium truncate">
                          {member.name}
                          {isLead ? ' (Sudah Lead PIC)' : ''}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{member.role}</p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? 'border-[#FF7A2F] bg-[#FF7A2F] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer actions inside form for clean submit */}
          <div className="flex items-center justify-end gap-3 border-t border-[#E8ECF4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E8ECF4] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E29D8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
            >
              {editingRequest ? 'Simpan Perubahan' : 'Simpan Permintaan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  CommunicationChannel,
  FollowUpActionType,
  FollowUpLog,
  PRRequest,
  PageRoute,
  PriorityLevel,
  ProgressStage,
  RequestCategory,
  RequestStatus,
  TeamMember,
  ToastItem,
} from '../types/tuntas';
import { INITIAL_TEAM_MEMBERS, buildInitialRequests } from '../data/seedData';
import { generateNextRequestId, getMemberNameById } from '../utils/formatters';

const REQUESTS_STORAGE_KEY = 'tuntas_pr_requests_v1';
const TEAM_STORAGE_KEY = 'tuntas_pr_team_v1';

export interface RequestFormPayload {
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
  deadline: string;
  status: RequestStatus;
  resolutionSummary?: string;
}

export interface TeamMemberPayload {
  name: string;
  role: string;
  specialization: RequestCategory;
  email: string;
  phone: string;
}

export type StatusFilterOption = RequestStatus | 'ALL' | 'IN_PROGRESS_ACTIVE';

interface TuntasContextValue {
  requests: PRRequest[];
  teamMembers: TeamMember[];
  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;
  selectedCategoryFilter: RequestCategory | 'ALL';
  setSelectedCategoryFilter: (cat: RequestCategory | 'ALL') => void;
  selectedStatusFilter: StatusFilterOption;
  setSelectedStatusFilter: (status: StatusFilterOption) => void;
  navigateToCategory: (cat: RequestCategory | 'ALL') => void;
  navigateToRequestsWithFilter: (
    cat: RequestCategory | 'ALL',
    status: StatusFilterOption
  ) => void;
  activeCaseId: string | null;
  openCaseDetail: (id: string) => void;
  closeCaseDetail: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  createRequest: (payload: RequestFormPayload, actorId?: string) => PRRequest;
  updateRequest: (id: string, payload: RequestFormPayload, actorId?: string) => void;
  deleteRequest: (id: string) => void;
  updateRequestStatus: (
    id: string,
    status: RequestStatus,
    actorId: string,
    resolutionSummary?: string
  ) => void;
  addFollowUpLog: (params: {
    requestId: string;
    actorId: string;
    actorRole: FollowUpLog['actorRole'];
    stage: ProgressStage;
    note: string;
    actionType?: FollowUpActionType;
    markCompleted?: boolean;
    resolutionSummary?: string;
  }) => void;
  activateBackupPic: (
    requestId: string,
    backupPicId: string,
    handoverNote: string,
    demoteCurrentLeadsToBackup: boolean
  ) => void;
  createTeamMember: (payload: TeamMemberPayload) => TeamMember;
  updateTeamMember: (id: string, payload: TeamMemberPayload) => void;
  deleteTeamMember: (id: string) => boolean;
  resetDemoData: () => void;
}

const TuntasContext = createContext<TuntasContextValue | null>(null);

function loadFromStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    const parsed = JSON.parse(raw) as T;
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback();
    return parsed;
  } catch {
    return fallback();
  }
}

export function TuntasProvider({ children }: { children: React.ReactNode }) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() =>
    loadFromStorage(TEAM_STORAGE_KEY, () => INITIAL_TEAM_MEMBERS)
  );
  const [requests, setRequests] = useState<PRRequest[]>(() =>
    loadFromStorage(REQUESTS_STORAGE_KEY, buildInitialRequests)
  );
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<
    RequestCategory | 'ALL'
  >('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<StatusFilterOption>('ALL');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [requests]);

  useEffect(() => {
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(teamMembers));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [teamMembers]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  const navigateToCategory = useCallback((cat: RequestCategory | 'ALL') => {
    setSelectedCategoryFilter(cat);
    setSelectedStatusFilter('ALL');
    setActivePage('requests');
  }, []);

  const navigateToRequestsWithFilter = useCallback(
    (cat: RequestCategory | 'ALL', status: StatusFilterOption) => {
      setSelectedCategoryFilter(cat);
      setSelectedStatusFilter(status);
      setActivePage('requests');
    },
    []
  );

  const openCaseDetail = useCallback((id: string) => {
    setActiveCaseId(id);
  }, []);

  const closeCaseDetail = useCallback(() => {
    setActiveCaseId(null);
  }, []);

  const createRequest = useCallback(
    (payload: RequestFormPayload, actorId?: string): PRRequest => {
      const nowIso = new Date().toISOString();
      const newId = generateNextRequestId(requests);
      const isCompleted = payload.status === 'Completed';
      const chosenActor = actorId || payload.leadPicIds[0] || teamMembers[0]?.id || 'tm-1';
      const leadNames = payload.leadPicIds
        .map((id) => getMemberNameById(teamMembers, id))
        .join(', ');
      const backupNames =
        payload.backupPicIds.length > 0
          ? ` | Backup PIC: ${payload.backupPicIds
              .map((id) => getMemberNameById(teamMembers, id))
              .join(', ')}`
          : '';

      const newRequest: PRRequest = {
        id: newId,
        title: payload.title.trim(),
        requesterName: payload.requesterName.trim(),
        organization: payload.organization.trim(),
        contactInfo: payload.contactInfo.trim(),
        category: payload.category,
        channel: payload.channel,
        description: payload.description.trim(),
        priority: payload.priority,
        leadPicIds: payload.leadPicIds,
        backupPicIds: payload.backupPicIds,
        createdAt: nowIso,
        deadline: new Date(payload.deadline).toISOString(),
        status: payload.status,
        progressStage: isCompleted ? 'Selesai' : 'Permintaan Diterima',
        completedAt: isCompleted ? nowIso : undefined,
        resolutionSummary: isCompleted ? payload.resolutionSummary?.trim() || 'Kasus diselesaikan.' : undefined,
        followUpLogs: [
          {
            id: `log-${Date.now()}`,
            timestamp: nowIso,
            actorId: chosenActor,
            actorRole: 'Koordinator',
            actionType: 'Permintaan Dibuat',
            stage: isCompleted ? 'Selesai' : 'Permintaan Diterima',
            note: `Permintaan dicatat melalui ${payload.channel}. Lead PIC: ${leadNames}${backupNames}.`,
          },
        ],
      };

      setRequests((prev) => [newRequest, ...prev]);
      showToast(`Permintaan ${newId} berhasil ditambahkan.`);
      return newRequest;
    },
    [requests, teamMembers, showToast]
  );

  const updateRequest = useCallback(
    (id: string, payload: RequestFormPayload, actorId?: string) => {
      const nowIso = new Date().toISOString();
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== id) return req;

          const logs = [...req.followUpLogs];
          const chosenActor = actorId || payload.leadPicIds[0] || teamMembers[0]?.id || 'tm-1';

          const prevLeadSorted = [...req.leadPicIds].sort().join(',');
          const nextLeadSorted = [...payload.leadPicIds].sort().join(',');
          const prevBackupSorted = [...req.backupPicIds].sort().join(',');
          const nextBackupSorted = [...payload.backupPicIds].sort().join(',');

          if (prevLeadSorted !== nextLeadSorted || prevBackupSorted !== nextBackupSorted) {
            const nextLeadNames = payload.leadPicIds
              .map((pid) => getMemberNameById(teamMembers, pid))
              .join(', ');
            const nextBackupNames =
              payload.backupPicIds.length > 0
                ? payload.backupPicIds.map((pid) => getMemberNameById(teamMembers, pid)).join(', ')
                : 'Tidak ada';
            logs.push({
              id: `log-pic-${Date.now()}`,
              timestamp: nowIso,
              actorId: chosenActor,
              actorRole: 'Koordinator',
              actionType: 'Penugasan PIC',
              stage: req.progressStage,
              note: `Pembaruan penugasan PIC. Lead PIC: ${nextLeadNames} | Backup PIC: ${nextBackupNames}.`,
            });
          }

          if (req.status !== payload.status) {
            logs.push({
              id: `log-st-${Date.now() + 1}`,
              timestamp: nowIso,
              actorId: chosenActor,
              actorRole: 'Koordinator',
              actionType: 'Perubahan Status',
              stage: payload.status === 'Completed' ? 'Selesai' : req.progressStage,
              note: `Status diubah dari "${req.status}" menjadi "${payload.status}".`,
            });
          }

          const isNowCompleted = payload.status === 'Completed';

          return {
            ...req,
            title: payload.title.trim(),
            requesterName: payload.requesterName.trim(),
            organization: payload.organization.trim(),
            contactInfo: payload.contactInfo.trim(),
            category: payload.category,
            channel: payload.channel,
            description: payload.description.trim(),
            priority: payload.priority,
            leadPicIds: payload.leadPicIds,
            backupPicIds: payload.backupPicIds,
            deadline: new Date(payload.deadline).toISOString(),
            status: payload.status,
            progressStage: isNowCompleted ? 'Selesai' : req.progressStage,
            completedAt: isNowCompleted ? req.completedAt || nowIso : undefined,
            resolutionSummary: isNowCompleted
              ? payload.resolutionSummary?.trim() || req.resolutionSummary || 'Kasus diselesaikan.'
              : undefined,
            followUpLogs: logs,
          };
        })
      );
      showToast(`Perubahan pada ${id} berhasil disimpan.`);
    },
    [teamMembers, showToast]
  );

  const deleteRequest = useCallback(
    (id: string) => {
      setRequests((prev) => prev.filter((req) => req.id !== id));
      if (activeCaseId === id) {
        setActiveCaseId(null);
      }
      showToast(`Permintaan ${id} telah dihapus.`, 'info');
    },
    [activeCaseId, showToast]
  );

  const updateRequestStatus = useCallback(
    (
      id: string,
      status: RequestStatus,
      actorId: string,
      resolutionSummary?: string
    ) => {
      const nowIso = new Date().toISOString();
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== id) return req;
          const isCompleted = status === 'Completed';
          const nextStage: ProgressStage = isCompleted
            ? 'Selesai'
            : status === 'Under Review'
            ? 'Ditinjau Tim Humas'
            : status === 'Waiting for Approval'
            ? 'Menunggu Persetujuan'
            : status === 'In Progress'
            ? 'Proses Tindak Lanjut'
            : req.progressStage;

          const role: FollowUpLog['actorRole'] = req.leadPicIds.includes(actorId)
            ? 'Lead PIC'
            : req.backupPicIds.includes(actorId)
            ? 'Backup PIC'
            : 'Koordinator';

          return {
            ...req,
            status,
            progressStage: nextStage,
            completedAt: isCompleted ? nowIso : undefined,
            resolutionSummary: isCompleted
              ? resolutionSummary?.trim() || req.resolutionSummary || 'Permintaan telah diselesaikan dengan tuntas.'
              : undefined,
            followUpLogs: [
              ...req.followUpLogs,
              {
                id: `log-${Date.now()}`,
                timestamp: nowIso,
                actorId,
                actorRole: role,
                actionType: isCompleted ? 'Penyelesaian Kasus' : 'Perubahan Status',
                stage: nextStage,
                note: isCompleted
                  ? `Kasus ditandai Selesai. ${
                      resolutionSummary?.trim() ? `Ringkasan: ${resolutionSummary.trim()}` : ''
                    }`
                  : `Status diperbarui menjadi "${status}".`,
              },
            ],
          };
        })
      );
      showToast(
        status === 'Completed'
          ? `Case ${id} ditandai selesai dan masuk ke Resolution History.`
          : `Status ${id} diperbarui menjadi ${status}.`
      );
    },
    [showToast]
  );

  const addFollowUpLog = useCallback(
    ({
      requestId,
      actorId,
      actorRole,
      stage,
      note,
      actionType = 'Catatan Tindak Lanjut',
      markCompleted = false,
      resolutionSummary,
    }: {
      requestId: string;
      actorId: string;
      actorRole: FollowUpLog['actorRole'];
      stage: ProgressStage;
      note: string;
      actionType?: FollowUpActionType;
      markCompleted?: boolean;
      resolutionSummary?: string;
    }) => {
      const nowIso = new Date().toISOString();
      const shouldComplete = markCompleted || stage === 'Selesai';
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId) return req;
          const nextStatus: RequestStatus = shouldComplete
            ? 'Completed'
            : stage === 'Menunggu Persetujuan'
            ? 'Waiting for Approval'
            : stage === 'Ditinjau Tim Humas'
            ? 'Under Review'
            : stage === 'Proses Tindak Lanjut' || stage === 'Respons Dikirim'
            ? 'In Progress'
            : req.status;

          return {
            ...req,
            status: nextStatus,
            progressStage: shouldComplete ? 'Selesai' : stage,
            completedAt: shouldComplete ? req.completedAt || nowIso : undefined,
            resolutionSummary: shouldComplete
              ? resolutionSummary?.trim() || note.trim()
              : req.resolutionSummary,
            followUpLogs: [
              ...req.followUpLogs,
              {
                id: `log-${Date.now()}`,
                timestamp: nowIso,
                actorId,
                actorRole,
                actionType: shouldComplete ? 'Penyelesaian Kasus' : actionType,
                stage: shouldComplete ? 'Selesai' : stage,
                note: note.trim(),
              },
            ],
          };
        })
      );
      showToast(`Catatan tindak lanjut untuk ${requestId} berhasil dicatat.`);
    },
    [showToast]
  );

  const activateBackupPic = useCallback(
    (
      requestId: string,
      backupPicId: string,
      handoverNote: string,
      demoteCurrentLeadsToBackup: boolean
    ) => {
      const nowIso = new Date().toISOString();
      const backupName = getMemberNameById(teamMembers, backupPicId);

      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId) return req;

          let nextLeadIds: string[];
          let nextBackupIds: string[];

          if (demoteCurrentLeadsToBackup) {
            nextLeadIds = [backupPicId];
            nextBackupIds = Array.from(
              new Set([
                ...req.backupPicIds.filter((id) => id !== backupPicId),
                ...req.leadPicIds.filter((id) => id !== backupPicId),
              ])
            );
          } else {
            nextLeadIds = Array.from(new Set([...req.leadPicIds, backupPicId]));
            nextBackupIds = req.backupPicIds.filter((id) => id !== backupPicId);
          }

          return {
            ...req,
            leadPicIds: nextLeadIds,
            backupPicIds: nextBackupIds,
            followUpLogs: [
              ...req.followUpLogs,
              {
                id: `log-handover-${Date.now()}`,
                timestamp: nowIso,
                actorId: backupPicId,
                actorRole: 'Backup PIC',
                actionType: 'Serah Terima Backup PIC',
                stage: req.progressStage,
                note: `${backupName} diaktifkan dari Backup PIC menjadi Lead PIC${
                  demoteCurrentLeadsToBackup ? ' (pengambilalihan penuh)' : ' (pendamping aktif)'
                }. ${handoverNote.trim() ? `Catatan: ${handoverNote.trim()}` : ''}`,
              },
            ],
          };
        })
      );

      showToast(`${backupName} kini aktif menangani ${requestId} sebagai Lead PIC.`);
    },
    [teamMembers, showToast]
  );

  const createTeamMember = useCallback(
    (payload: TeamMemberPayload): TeamMember => {
      const newMember: TeamMember = {
        id: `tm-${Date.now()}`,
        name: payload.name.trim(),
        role: payload.role.trim(),
        specialization: payload.specialization,
        email: payload.email.trim(),
        phone: payload.phone.trim(),
      };
      setTeamMembers((prev) => [...prev, newMember]);
      showToast(`Anggota tim ${newMember.name} berhasil ditambahkan.`);
      return newMember;
    },
    [showToast]
  );

  const updateTeamMember = useCallback(
    (id: string, payload: TeamMemberPayload) => {
      setTeamMembers((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                name: payload.name.trim(),
                role: payload.role.trim(),
                specialization: payload.specialization,
                email: payload.email.trim(),
                phone: payload.phone.trim(),
              }
            : m
        )
      );
      showToast(`Data anggota tim ${payload.name.trim()} berhasil diperbarui.`);
    },
    [showToast]
  );

  const deleteTeamMember = useCallback(
    (id: string): boolean => {
      if (teamMembers.length <= 1) {
        showToast('Minimal harus ada 1 anggota tim humas tersisa.', 'error');
        return false;
      }
      const fallbackMember = teamMembers.find((m) => m.id !== id);
      const removed = teamMembers.find((m) => m.id === id);

      setTeamMembers((prev) => prev.filter((m) => m.id !== id));
      setRequests((prev) =>
        prev.map((req) => {
          const filteredLeads = req.leadPicIds.filter((pid) => pid !== id);
          const filteredBackups = req.backupPicIds.filter((pid) => pid !== id);
          const nextLeads =
            filteredLeads.length > 0
              ? filteredLeads
              : filteredBackups.length > 0
              ? [filteredBackups[0]]
              : fallbackMember
              ? [fallbackMember.id]
              : [];
          const nextBackups = filteredBackups.filter((pid) => !nextLeads.includes(pid));

          return {
            ...req,
            leadPicIds: nextLeads,
            backupPicIds: nextBackups,
          };
        })
      );

      showToast(`Anggota ${removed?.name ?? ''} telah dihapus dari tim.`, 'info');
      return true;
    },
    [teamMembers, showToast]
  );

  const resetDemoData = useCallback(() => {
    const freshTeam = INITIAL_TEAM_MEMBERS;
    const freshRequests = buildInitialRequests();
    setTeamMembers(freshTeam);
    setRequests(freshRequests);
    setActiveCaseId(null);
    setSelectedCategoryFilter('ALL');
    setSelectedStatusFilter('ALL');
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(freshTeam));
      localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(freshRequests));
    } catch {
      // Ignore storage errors
    }
    showToast('Data demo berhasil direset ke kondisi awal.', 'info');
  }, [showToast]);

  return (
    <TuntasContext.Provider
      value={{
        requests,
        teamMembers,
        activePage,
        setActivePage,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        selectedStatusFilter,
        setSelectedStatusFilter,
        navigateToCategory,
        navigateToRequestsWithFilter,
        activeCaseId,
        openCaseDetail,
        closeCaseDetail,
        toasts,
        showToast,
        dismissToast,
        createRequest,
        updateRequest,
        deleteRequest,
        updateRequestStatus,
        addFollowUpLog,
        activateBackupPic,
        createTeamMember,
        updateTeamMember,
        deleteTeamMember,
        resetDemoData,
      }}
    >
      {children}
    </TuntasContext.Provider>
  );
}

export function useTuntas(): TuntasContextValue {
  const ctx = useContext(TuntasContext);
  if (!ctx) {
    throw new Error('useTuntas must be used inside TuntasProvider');
  }
  return ctx;
}

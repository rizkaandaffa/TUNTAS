import React, { useState } from 'react';
import {
  Activity,
  Archive,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Plus,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { TuntasProvider, useTuntas } from './context/TuntasContext';
import { PageRoute, PRRequest, RequestCategory } from './types/tuntas';
import { DashboardView } from './components/DashboardView';
import { RequestManagementView } from './components/RequestManagementView';
import { FollowUpMonitorView } from './components/FollowUpMonitorView';
import { ResolutionHistoryView } from './components/ResolutionHistoryView';
import { TeamManagementView } from './components/TeamManagementView';
import { RequestFormModal } from './components/RequestFormModal';
import { CaseDetailModal } from './components/CaseDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmDialog } from './components/ConfirmDialog';
import { getInitials } from './utils/formatters';

const NAV_ITEMS: {
  route: PageRoute;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    route: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    route: 'requests',
    label: 'Request Management',
    shortLabel: 'Requests',
    icon: FolderKanban,
  },
  {
    route: 'follow-up',
    label: 'Follow-Up Monitor',
    shortLabel: 'Follow-Up',
    icon: Activity,
  },
  {
    route: 'history',
    label: 'Resolution History',
    shortLabel: 'History',
    icon: Archive,
  },
  {
    route: 'team',
    label: 'Team Management',
    shortLabel: 'Team',
    icon: Users,
  },
];

function TuntasWorkspace() {
  const {
    requests,
    teamMembers,
    activePage,
    setActivePage,
    selectedCategoryFilter,
    resetDemoData,
  } = useTuntas();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<PRRequest | null>(null);
  const [defaultFormCategory, setDefaultFormCategory] =
    useState<RequestCategory>('Public Complaint');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const activeUser = teamMembers[0] || {
    id: 'tm-1',
    name: 'Rizka Andaffa',
    role: 'Koordinator Humas',
  };

  const activeRequestCount = requests.filter((r) => r.status !== 'Completed').length;

  const openCreateModal = (cat?: RequestCategory) => {
    setEditingRequest(null);
    setDefaultFormCategory(
      cat ||
        (selectedCategoryFilter === 'ALL' ? 'Public Complaint' : selectedCategoryFilter)
    );
    setFormOpen(true);
  };

  const openEditModal = (req: PRRequest) => {
    setEditingRequest(req);
    setDefaultFormCategory(req.category);
    setFormOpen(true);
  };

  const currentNavItem = NAV_ITEMS.find((item) => item.route === activePage);

  return (
    <div className="min-h-screen bg-[#F9FAFC] text-[#0F172A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E8ECF4] bg-white z-30">
        {/* Brand Identity + Ambient Gradient Logo Icon */}
        <div className="border-b border-[#E8ECF4] px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#1E29D8] via-[#3D5AF1] to-[#FF7A2F] text-white font-bold text-lg tracking-tight shadow-[0_6px_16px_-4px_rgba(30,41,216,0.4)]">
              <span className="relative z-10">T</span>
            </div>
            <div className="min-w-0">
              <span className="block text-lg font-bold tracking-tight text-[#0F172A]">
                TUNTAS
              </span>
              <span className="block text-[11px] font-semibold text-[#1E29D8]">
                PR Communication Management
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 leading-relaxed">
            Every Message Matters. Every Follow-Up Counts.
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => setActivePage(item.route)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EEF3FF] text-[#1E29D8] font-semibold'
                    : 'text-slate-600 hover:bg-[#F9FAFC] hover:text-[#0F172A]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#1E29D8]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.route === 'requests' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-[#1E29D8]' : 'text-slate-500'
                    }`}
                  >
                    {activeRequestCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Active User Profile & Reset Demo Data */}
        <div className="border-t border-[#E8ECF4] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E29D8] to-[#2538E6] text-xs font-bold text-white">
              {getInitials(activeUser.name)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F172A] truncate">
                {activeUser.name}
              </p>
              <p className="text-xs text-slate-500 truncate">{activeUser.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8ECF4] bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-[#F9FAFC] hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Data Demo</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white border-r border-[#E8ECF4] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8ECF4] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E29D8] via-[#3D5AF1] to-[#FF7A2F] text-white font-bold text-base">
                  T
                </div>
                <div>
                  <span className="block text-base font-bold text-[#0F172A]">TUNTAS</span>
                  <span className="block text-[11px] font-semibold text-[#1E29D8]">
                    PR Communication Management
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="px-5 pt-3 text-xs text-slate-500">
              Every Message Matters. Every Follow-Up Counts.
            </p>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setActivePage(item.route);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#EEF3FF] text-[#1E29D8] font-semibold'
                        : 'text-slate-600 hover:bg-[#F9FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[#E8ECF4] p-4 space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E29D8] to-[#2538E6] text-xs font-bold text-white">
                  {getInitials(activeUser.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] truncate">
                    {activeUser.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{activeUser.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetConfirmOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8ECF4] px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F9FAFC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Data Demo</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-[272px] min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#E8ECF4] bg-white/95 backdrop-blur-xs px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-bold text-[#0F172A] lg:hidden">TUNTAS</span>
              <span className="text-slate-300 lg:hidden">/</span>
              <span className="font-semibold text-slate-700 truncate">
                {currentNavItem?.label}
              </span>
            </div>
          </div>

          {activePage !== 'dashboard' && activePage !== 'requests' && (
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E29D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1620B3] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Permintaan</span>
            </button>
          )}
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 px-4 py-7 sm:px-6 lg:px-9 pb-24 lg:pb-12 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView onNewRequest={() => openCreateModal()} />
          )}
          {activePage === 'requests' && (
            <RequestManagementView
              onAddRequest={(cat) => openCreateModal(cat)}
              onEditRequest={(req) => openEditModal(req)}
            />
          )}
          {activePage === 'follow-up' && <FollowUpMonitorView />}
          {activePage === 'history' && <ResolutionHistoryView />}
          {activePage === 'team' && <TeamManagementView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Bawah"
        className="fixed bottom-0 inset-x-0 z-20 flex items-center justify-around border-t border-[#E8ECF4] bg-white px-1 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => setActivePage(item.route)}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#1E29D8] font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[68px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Toasts */}
      <RequestFormModal
        open={formOpen}
        editingRequest={editingRequest}
        defaultCategory={defaultFormCategory}
        onClose={() => setFormOpen(false)}
      />

      <CaseDetailModal onEditRequest={(req) => openEditModal(req)} />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Data Demo?"
        description="Seluruh perubahan yang Anda buat akan dikembalikan ke 12 contoh permintaan komunikasi dan 6 anggota tim humas bawaan."
        confirmLabel="Ya, Reset Data"
        tone="primary"
        onConfirm={() => {
          setResetConfirmOpen(false);
          resetDemoData();
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <TuntasProvider>
      <TuntasWorkspace />
    </TuntasProvider>
  );
}

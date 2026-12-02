import {
  Activity,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { DemoUser } from '../types/nursery';

export type NavTab =
  | 'overview'
  | 'catalog'
  | 'inspections'
  | 'inventory'
  | 'sales'
  | 'activity';

interface SidebarNavProps {
  user: DemoUser;
  activeTab: NavTab;
  pendingVerificationCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTab: (tab: NavTab) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'catalog', label: 'Katalog Produk', icon: BookOpen },
  { id: 'inspections', label: 'Pengecekan', icon: ClipboardCheck },
  { id: 'inventory', label: 'Stok Reject', icon: Package },
  { id: 'sales', label: 'Penjualan', icon: ShoppingBag },
  { id: 'activity', label: 'Aktivitas Tim', icon: Activity },
];

export function SidebarNav({
  user,
  activeTab,
  pendingVerificationCount,
  mobileOpen,
  onCloseMobile,
  onSelectTab,
  onLogout,
}: SidebarNavProps) {
  const isOwner = user.role === 'owner';

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E6E1]">
      <div className="px-5 py-4 border-b border-[#E2E6E1] flex items-center justify-between">
        <span className="font-display text-lg font-bold tracking-tight text-[#14211A] whitespace-nowrap">
          Kanigara Nurseries
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu navigasi"
          className="lg:hidden p-2 -mr-2 text-[#58685E] hover:text-[#14211A] rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Menu utama" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#EAF3EE] text-[#175436] font-semibold'
                  : 'text-[#4B5E52] hover:bg-[#F3F5F2] hover:text-[#14211A]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'inspections' && pendingVerificationCount > 0 && (
                <span className="font-mono text-xs tabular-nums font-semibold text-[#B45309]">
                  {pendingVerificationCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E2E6E1] space-y-3">
        <div>
          <p className="text-sm font-semibold text-[#14211A] truncate">{user.name}</p>
          <p className="text-xs text-[#58685E] mt-0.5 truncate">
            {isOwner ? 'Owner' : 'Karyawan'} · {user.title}
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-[#3C4D42] bg-[#F3F5F2] hover:bg-[#E7ECE6] hover:text-[#14211A] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Ganti Akun / Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[248px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14211A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[82vw] h-full">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

import { normalizeSearchText } from '@/shared/utils/search';
import { ADMIN_STANDARD_CLAIMS_CHANGED_EVENT, adminStandardService } from '../services/adminStandardService';
import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { BadgeCheck, Building2, ChevronDown, CircleUserRound, Flag, Handshake, LayoutDashboard, Menu, Search, Settings2, ShieldCheck, Trophy, Users, Wallet, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/brand-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/shared/utils/cn';
import { useAuth } from '@/features/auth/use-auth';
import { ADMIN_REPORTS_CHANGED_EVENT, adminReportService } from '../reports/services/admin-report-service';
import { ADMIN_FACILITY_REVIEWS_CHANGED_EVENT, facilityReviewService } from '../services/facility-review-service';
import { ADMIN_OWNER_REQUESTS_CHANGED_EVENT, adminOwnerRequestApi } from '@/features/partnership/partnership-api';

interface NavItem {
  path: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
}

interface AdminSidebarProps {
  isMobileOpen?: boolean; onMobileClose?: () => void; isCollapsed?: boolean; onToggleCollapse?: () => void;
}
export function AdminSidebar({ isMobileOpen = false, onMobileClose, isCollapsed = false, onToggleCollapse }: AdminSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [closedGroups, setClosedGroups] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('admin-sidebar-closed-groups') ?? '[]');
      return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string') : [];
    } catch { return []; }
  });
  const toggleGroup = (id: string) => {
    const next = closedGroups.includes(id) ? closedGroups.filter(value => value !== id) : [...closedGroups, id];
    setClosedGroups(next);
    try { localStorage.setItem('admin-sidebar-closed-groups', JSON.stringify(next)); } catch { /* Navigation remains usable when storage is unavailable. */ }
  };
  const [openReportCount, setOpenReportCount] = useState(0);
  const [pendingReviewCount, setPendingReviewCount] = useState(0);
  const [pendingStandardCount, setPendingStandardCount] = useState(0);
  const [pendingOwnerRequestCount, setPendingOwnerRequestCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    const loadOpenReportCount = () => {
      adminReportService.list({ page: 1, limit: 1, status: 'OPEN' })
        .then(response => {
          if (active) setOpenReportCount(response.meta.total);
        })
        .catch(() => {
          if (active) setOpenReportCount(0);
        });
    };
    loadOpenReportCount();
    window.addEventListener(ADMIN_REPORTS_CHANGED_EVENT, loadOpenReportCount);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_REPORTS_CHANGED_EVENT, loadOpenReportCount);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingReviewCount = () => {
      facilityReviewService.pendingCount()
        .then(response => {
          if (active) setPendingReviewCount(response.data.total);
        })
        .catch(() => {
          if (active) setPendingReviewCount(0);
        });
    };
    loadPendingReviewCount();
    window.addEventListener(ADMIN_FACILITY_REVIEWS_CHANGED_EVENT, loadPendingReviewCount);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_FACILITY_REVIEWS_CHANGED_EVENT, loadPendingReviewCount);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingStandardCount = () => {
      adminStandardService.list({ status: 'PENDING', page: 1, limit: 1 })
        .then(response => {
          if (active) setPendingStandardCount(response.meta.total);
        })
        .catch(() => {
          if (active) setPendingStandardCount(0);
        });
    };
    loadPendingStandardCount();
    window.addEventListener(ADMIN_STANDARD_CLAIMS_CHANGED_EVENT, loadPendingStandardCount);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_STANDARD_CLAIMS_CHANGED_EVENT, loadPendingStandardCount);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingOwnerRequestCount = () => {
      adminOwnerRequestApi.pendingCount()
        .then(response => { if (active) setPendingOwnerRequestCount(response.data.count); })
        .catch(() => { if (active) setPendingOwnerRequestCount(0); });
    };
    loadPendingOwnerRequestCount();
    window.addEventListener(ADMIN_OWNER_REQUESTS_CHANGED_EVENT, loadPendingOwnerRequestCount);
    window.addEventListener('focus', loadPendingOwnerRequestCount);
    return () => {
      active = false;
      window.removeEventListener(ADMIN_OWNER_REQUESTS_CHANGED_EVENT, loadPendingOwnerRequestCount);
      window.removeEventListener('focus', loadPendingOwnerRequestCount);
    };
  }, []);

  const navItems: NavItem[] = [
    { path: '/admin/dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard },
    { path: '/admin/users', label: 'Quản lý người dùng', icon: Users },
    { path: '/admin/partnership-requests', label: 'Yêu cầu hợp tác', icon: Handshake, badge: pendingOwnerRequestCount > 0 ? String(pendingOwnerRequestCount) : undefined },
    { path: '/admin/courts', label: 'Quản lý cơ sở & sân', icon: Building2 },
    { path: '/admin/approvals', label: 'Duyệt cơ sở & sân', icon: ShieldCheck, badge: pendingReviewCount > 0 ? String(pendingReviewCount) : undefined },
    { path: '/admin/standards', label: 'Duyệt chuẩn mặt sân', icon: BadgeCheck, badge: pendingStandardCount > 0 ? String(pendingStandardCount) : undefined },
    { path: '/admin/tournaments', label: 'Quản lý giải đấu', icon: Trophy },
    { path: '/admin/reports', label: 'Quản lý báo cáo', icon: Flag, badge: openReportCount > 0 ? String(openReportCount) : undefined },
    { path: '/admin/finance', label: 'Quản lý tài chính', icon: Wallet },
    { path: '/admin/configs', label: 'Cấu hình hệ thống', icon: Settings2 },
  ];
  const groups = [
    { id: 'overview', label: 'Tổng quan', paths: ['/admin/dashboard'] },
    { id: 'queues', label: 'Hàng đợi duyệt', paths: ['/admin/partnership-requests', '/admin/approvals', '/admin/standards', '/admin/reports'] },
    { id: 'operations', label: 'Vận hành', paths: ['/admin/users', '/admin/courts', '/admin/tournaments'] },
    { id: 'finance', label: 'Tài chính', paths: ['/admin/finance'] },
    { id: 'system', label: 'Hệ thống', paths: ['/admin/configs'] },
  ];
  const term = normalizeSearchText(searchQuery.trim());
  const filteredGroups = groups.map(group => ({ ...group, items: group.paths.flatMap(path => {
    const item = navItems.find(candidate => candidate.path === path);
    return item && (!term || normalizeSearchText(item.label).includes(term) || normalizeSearchText(group.label).includes(term)) ? [item] : [];
  }) })).filter(group => group.items.length > 0);
  const handleNavClick = () => { if (onMobileClose) onMobileClose(); };
  return <>
    {isMobileOpen && onMobileClose && <div className="fixed inset-0 z-55 bg-foreground/40 backdrop-blur-sm lg:hidden" onClick={onMobileClose} aria-label="Đóng thanh điều hướng" />}
    <aside aria-label="Thanh điều hướng quản trị" className={cn('fixed inset-y-0 left-0 z-60 flex w-65 flex-col justify-between border-r border-border bg-card text-foreground transition-[width,transform] duration-200 motion-reduce:transition-none lg:translate-x-0', isMobileOpen ? 'visible translate-x-0 shadow-xl' : 'invisible -translate-x-full lg:visible', isCollapsed ? 'lg:w-17' : 'lg:w-60')}>
      <div className="min-h-0 overflow-y-auto">
        <div className={cn('flex min-h-18 items-center border-b border-border', isCollapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4')}>
          {!isCollapsed && <div title="SmashPro ADMIN"><BrandLogo size="sm" className="text-lg" /></div>}
          <Button type="button" size="icon" variant="ghost" onClick={onToggleCollapse} aria-label={isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'} title={isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'} className="hidden lg:inline-flex"><Menu aria-hidden="true" /></Button>
          <Button type="button" size="icon" variant="ghost" onClick={onMobileClose} aria-label="Đóng thanh điều hướng" className="lg:hidden"><X aria-hidden="true" /></Button>
        </div>
        {!isCollapsed && <div className="relative m-3"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-1 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="h-11 rounded-lg pl-9 pr-11 text-sm motion-safe:focus-visible:translate-y-0" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Tìm nhanh tab chức năng..." />{searchQuery && <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0" aria-label="Xóa tìm kiếm" onClick={() => setSearchQuery('')}><X aria-hidden="true" /></Button>}</div>}
        <nav aria-label="Điều hướng quản trị" className={cn('flex flex-col px-2', isCollapsed ? 'items-center gap-3 py-4' : 'gap-3 py-1')}>
          {!isCollapsed && filteredGroups.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted-foreground">Không tìm thấy menu</p>}
          {filteredGroups.map(group => {
            const expanded = isCollapsed || Boolean(term) || !closedGroups.includes(group.id);
            const badgeCount = group.items.reduce((total, item) => total + Number(item.badge ?? 0), 0);
            return <div key={group.id} className={cn('w-full', isCollapsed ? 'border-b border-border pb-3 last:border-0 last:pb-0' : '')}>
              {!isCollapsed && <h2>
                <button type="button" className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-medium uppercase text-muted-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-expanded={expanded} aria-controls={`admin-nav-${group.id}`} aria-label={`${expanded ? 'Thu gọn' : 'Mở rộng'} nhóm ${group.label}`}
                  onClick={() => toggleGroup(group.id)} disabled={Boolean(term)}>
                  <span>{group.label}</span>
                  {!expanded && badgeCount > 0 && <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-lg bg-danger-bg px-1.5 text-xs font-medium tabular-nums text-danger">{badgeCount}</span>}
                  <ChevronDown aria-hidden="true" className={cn('ml-auto size-4 shrink-0', !expanded && '-rotate-90')} />
                </button>
              </h2>}
              <div id={`admin-nav-${group.id}`} hidden={!expanded} className={cn('flex-col gap-0.5', expanded ? 'flex' : 'hidden', isCollapsed && 'items-center gap-1')}>
                {group.items.map(({ path, label, icon: Icon, badge }) => <NavLink key={path} to={path} title={isCollapsed && badge ? `${label} · ${badge} đang chờ` : label} aria-label={label} onClick={handleNavClick} className={({ isActive }) => cn('relative flex min-h-11 items-center gap-2.5 rounded-lg text-sm leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring', isCollapsed ? 'h-11 w-full justify-center' : 'px-3 py-2', isActive ? 'bg-accent/70 font-normal text-primary' : 'font-normal text-foreground/75 hover:bg-muted/50 hover:text-foreground')}><Icon aria-hidden="true" strokeWidth={1.75} className={cn('shrink-0', isCollapsed ? 'size-5' : 'size-4.5')} />{!isCollapsed && <span className="min-w-0 flex-1">{label}</span>}{isCollapsed && badge && <span role="img" aria-label={`${badge} đang chờ`} className="absolute right-1.5 top-2 size-1.5 rounded-full bg-destructive" />}{!isCollapsed && badge && <span className="ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-lg bg-danger-bg px-1.5 text-xs font-medium tabular-nums text-danger">{badge}</span>}</NavLink>)}
              </div>
            </div>;
          })}
        </nav>
      </div>
      <div className={cn('flex items-center gap-3 border-t border-border p-4', isCollapsed && 'justify-center px-2')} title={user?.email}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><CircleUserRound aria-hidden="true" className="size-5" /></span>
        {!isCollapsed && <div className="min-w-0"><p className="text-xs font-bold">Quản trị viên</p><p className="truncate text-xs text-muted-foreground">{user?.email}</p></div>}
      </div>
    </aside>
  </>;
}

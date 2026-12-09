import { useEffect, useState } from 'react';

/** Keep the administrator's sidebar preference when switching between page layouts. */
export function useAdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try { return localStorage.getItem('admin-sidebar-collapsed') === 'true'; } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem('admin-sidebar-collapsed', String(isCollapsed)); } catch { /* Storage is optional. */ }
  }, [isCollapsed]);
  return [isCollapsed, setIsCollapsed] as const;
}

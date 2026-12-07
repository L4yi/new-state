import { useState, useEffect, useCallback } from 'react';

export const PORTAL_LOGIN_ROUTE = '/portal';

export const ROLE_ROUTES = {
  student: '/portal/student',
  teacher: '/portal/teacher',
  bursar: '/portal/bursar',
  admin: '/portal/admin',
};

export const normalizePortalRole = (role) => {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'admin' || r === 'principal' || r === 'registrar') return 'admin';
  if (r === 'bursar' || r === 'finance') return 'bursar';
  if (r === 'teacher' || r === 'class_teacher' || r === 'subject_teacher') return 'teacher';
  return 'student';
};

export const getRouteForRole = (role) => {
  const canonical = normalizePortalRole(role);
  return ROLE_ROUTES[canonical] || ROLE_ROUTES.student;
};

export const getRoleLabel = (role, user) => {
  const canonical = normalizePortalRole(role);
  if (canonical === 'admin') return 'Principal & Admin';
  if (canonical === 'bursar') return 'Bursar Office';
  if (canonical === 'teacher') {
    return user?.classAssigned ? `Class Teacher · ${user.classAssigned}` : 'Subject Teacher';
  }
  return user?.class ? `Student · ${user.class}` : 'Student';
};

export function usePortalRoute(isLoggedIn, activeRole) {
  const [portalPath, setPortalPath] = useState(() => {
    if (typeof window === 'undefined') return PORTAL_LOGIN_ROUTE;
    return window.location.pathname || PORTAL_LOGIN_ROUTE;
  });

  const navigatePortal = useCallback((targetPath, { replace = false } = {}) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
    setPortalPath(targetPath);
  }, []);

  // Listen for browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setPortalPath(window.location.pathname || PORTAL_LOGIN_ROUTE);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Route Guard: keep URL synchronized with authentication & authorized role
  useEffect(() => {
    const current = window.location.pathname || PORTAL_LOGIN_ROUTE;
    if (!current.startsWith('/portal')) return;

    if (!isLoggedIn) {
      if (current !== PORTAL_LOGIN_ROUTE) {
        navigatePortal(PORTAL_LOGIN_ROUTE, { replace: true });
      }
      return;
    }

    const authorizedPath = getRouteForRole(activeRole);
    if (current !== authorizedPath) {
      navigatePortal(authorizedPath, { replace: true });
    }
  }, [isLoggedIn, activeRole, portalPath, navigatePortal]);

  return {
    portalPath,
    authorizedRole: normalizePortalRole(activeRole),
    navigatePortal,
  };
}

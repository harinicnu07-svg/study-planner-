import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  HogwartsCrestIcon,
  LogOutIcon,
  MenuIcon,
  PlusCircleIcon,
  UserIcon,
} from './Icons';
import Toast from './Toast';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/sessions', label: 'My Study Sessions', icon: CalendarIcon, end: true },
  { to: '/sessions/new', label: 'Add Session', icon: PlusCircleIcon, end: true },
  { to: '/profile', label: 'Profile', icon: UserIcon, end: true },
];

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, setToast] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Flash messages passed through React Router navigation state.
  useEffect(() => {
    if (location.state?.toast?.message) {
      showToast(location.state.toast.message, location.state.toast.type || 'success');
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate, showToast]);

  const closeDrawer = useCallback(() => {
    const scroller = scrollerRef.current;
    const drawer = drawerRef.current;
    if (!drawer?.open) return;

    if (scroller && scroller.offsetWidth > 0) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    } else {
      drawer.close();
      setDrawerOpen(false);
    }
  }, []);

  const openDrawer = useCallback(async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || drawer.open) return;

    drawer.showModal();
    setDrawerOpen(true);

    if (scroller) {
      const supportsInitialTarget =
        typeof CSS !== 'undefined' &&
        typeof CSS.supports === 'function' &&
        CSS.supports('scroll-initial-target', 'nearest');

      if (!supportsInitialTarget) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, []);

  // Observe drawer sheet visibility to sync close state across swipe/programmatic dismissal.
  useEffect(() => {
    const drawer = drawerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !sheet || typeof IntersectionObserver === 'undefined') return undefined;

    const threshold = Math.max(0.001, 1 / Math.max(window.innerWidth, 1));
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!drawer.open) return;
        if (entry.intersectionRatio < threshold) {
          drawer.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio === 1) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [threshold, 1] }
    );

    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  function handleLogout() {
    closeDrawer();
    logout();
    navigate('/login', { replace: true });
  }

  function renderNavItems(onNavigate) {
    return (
      <nav aria-label="Primary">
        <p className="sidebar-nav-label">Study Ledger</p>
        <ul>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className="nav-link" onClick={onNavigate}>
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside className="sidebar" aria-label="Sidebar">
        <div className="sidebar-inner">
          <NavLink to="/dashboard" className="sidebar-brand">
            <span className="sidebar-brand-icon" aria-hidden="true">
              <HogwartsCrestIcon size={21} />
            </span>
            <span className="sidebar-brand-text">
              <span className="sidebar-brand-title">Smart Study</span>
              <span className="sidebar-brand-sub">Hogwarts Archive</span>
            </span>
          </NavLink>

          <div className="sidebar-nav">{renderNavItems()}</div>

          <div className="sidebar-footer">
            <div className="house-crest-dots" aria-label="Hogwarts house colors" title="Gryffindor · Slytherin · Hufflepuff · Ravenclaw">
              <span className="house-dot house-dot--gryffindor" />
              <span className="house-dot house-dot--slytherin" />
              <span className="house-dot house-dot--hufflepuff" />
              <span className="house-dot house-dot--ravenclaw" />
            </div>
            <div className="sidebar-user">
              <span className="avatar" aria-hidden="true">
                {getInitials(user?.name)}
              </span>
              <div className="sidebar-user-meta">
                <span className="sidebar-user-name">{user?.name || 'Student'}</span>
                <span className="sidebar-user-email">{user?.email || ''}</span>
              </div>
            </div>
            <button type="button" className="nav-link logout-btn" onClick={handleLogout}>
              <LogOutIcon size={18} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Content Stack */}
      <div className="app-content-column">
        <header className="mobile-topbar">
          <NavLink to="/dashboard" className="sidebar-brand" style={{ padding: 0, margin: 0, border: 0 }}>
            <span className="sidebar-brand-icon" aria-hidden="true">
              <HogwartsCrestIcon size={19} />
            </span>
            <span className="sidebar-brand-title">Smart Study Planner</span>
          </NavLink>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={openDrawer}
          >
            <MenuIcon size={20} />
          </button>
        </header>

        <main id="main-content" className="main-area" tabIndex={-1}>
          <div className="page-container">
            <Outlet context={{ showToast }} />
          </div>
        </main>
      </div>

      {/* Native <dialog> Navigation Drawer for Mobile */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="drawer-dialog"
        aria-label="Navigation menu"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target)) {
            closeDrawer();
          }
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="drawer-scroller">
          <div ref={sheetRef} className="drawer-sheet">
            <div className="drawer-header">
              <span className="sidebar-brand-title">Smart Study Planner</span>
              <button
                type="button"
                className="drawer-close-btn"
                aria-label="Close menu"
                autoFocus
                onClick={closeDrawer}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <div className="sidebar-nav">{renderNavItems(closeDrawer)}</div>

            <div className="sidebar-footer">
              <div className="sidebar-user">
                <span className="avatar" aria-hidden="true">
                  {getInitials(user?.name)}
                </span>
                <div className="sidebar-user-meta">
                  <span className="sidebar-user-name">{user?.name || 'Student'}</span>
                  <span className="sidebar-user-email">{user?.email || ''}</span>
                </div>
              </div>
              <button type="button" className="nav-link logout-btn" onClick={handleLogout}>
                <LogOutIcon size={18} />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      </dialog>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

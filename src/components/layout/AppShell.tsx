import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity,
  Building2,
  HeartPulse,
  Home,
  BookOpenCheck,
  Menu,
  PhoneCall,
  Settings,
  ShieldAlert,
  UserRound,
  Users,
  X,
  MapPin,
} from 'lucide-react';
import type { AppPage, LocationState } from '../../types/health';
import { SafetyDisclaimerBanner } from '../common/UIPrimitives';

interface NavItem {
  id: AppPage;
  label: string;
  shortLabel: string;
  icon: typeof Home;
  isEmergency?: boolean;
}

const SIDEBAR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'profile', label: 'My Health Profile', shortLabel: 'Profile', icon: UserRound },
  { id: 'readings', label: 'Health Readings', shortLabel: 'Readings', icon: Activity },
  { id: 'hospitals', label: 'Hospitals & Clinics', shortLabel: 'Hospitals', icon: Building2 },
  { id: 'sos', label: 'Emergency / SOS', shortLabel: 'SOS', icon: ShieldAlert, isEmergency: true },
  { id: 'contacts', label: 'Emergency Contacts', shortLabel: 'Contacts', icon: Users },
  { id: 'first-aid', label: 'First Aid Guide', shortLabel: 'First Aid', icon: BookOpenCheck },
  { id: 'settings', label: 'Settings & About', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'profile', label: 'Health Profile', shortLabel: 'Health', icon: UserRound },
  { id: 'sos', label: 'Emergency SOS', shortLabel: 'SOS', icon: ShieldAlert, isEmergency: true },
  { id: 'hospitals', label: 'Hospitals', shortLabel: 'Hospitals', icon: Building2 },
  { id: 'first-aid', label: 'First Aid', shortLabel: 'First Aid', icon: BookOpenCheck },
];

interface AppShellProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  location: LocationState;
  onRequestLocation: () => void;
  children: ReactNode;
}

export function AppShell({
  currentPage,
  onNavigate,
  location,
  onRequestLocation,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isNavActive = (itemId: AppPage) => {
    if (itemId === 'hospitals' && currentPage === 'hospital-details') return true;
    return currentPage === itemId;
  };

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const locationLabel =
    location.status === 'granted'
      ? 'GPS Ready'
      : location.status === 'loading'
      ? 'Locating…'
      : location.status === 'denied'
      ? 'GPS Denied'
      : 'Enable GPS';

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      {/* Top Mobile & Desktop Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
                <HeartPulse className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    Arogya Spandhana
                  </span>
                  <span className="hidden rounded-md bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-800 sm:inline-block">
                    Prototype
                  </span>
                </div>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Personal Health & Emergency Assistance
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestLocation}
              className={`hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition sm:inline-flex ${
                location.status === 'granted'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              {locationLabel}
            </button>

            <a
              href="tel:112"
              className="hidden items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 sm:inline-flex"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Call 112
            </a>

            <button
              type="button"
              onClick={() => handleNav('sos')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 active:bg-red-800 sm:text-sm"
            >
              <ShieldAlert className="h-4 w-4" />
              SOS
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu for full 9-page access */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 top-16 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <nav
            aria-label="Mobile menu"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-xl"
          >
            <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              All Sections
            </p>
            <ul className="space-y-1">
              {SIDEBAR_NAV.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        item.isEmergency
                          ? active
                            ? 'bg-red-600 text-white'
                            : 'text-red-700 hover:bg-red-50'
                          : active
                          ? 'bg-teal-50 text-teal-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onRequestLocation}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <MapPin className="h-4 w-4 text-teal-700" />
                {locationLabel}
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Main Desktop Sidebar + Content Layout */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
        <aside className="hidden w-60 shrink-0 lg:block">
          <nav
            aria-label="Primary navigation"
            className="sticky top-21 space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
          >
            <ul className="space-y-1">
              {SIDEBAR_NAV.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        item.isEmergency
                          ? active
                            ? 'bg-red-600 text-white'
                            : 'bg-red-50/60 text-red-700 hover:bg-red-100'
                          : active
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-slate-100 pt-3">
              <SafetyDisclaimerBanner compact />
            </div>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-5">
          {children}
          <footer className="pt-2 lg:hidden">
            <SafetyDisclaimerBanner compact />
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs lg:hidden"
      >
        <div className="grid grid-cols-5">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition ${
                  item.isEmergency
                    ? active
                      ? 'bg-red-600 text-white'
                      : 'text-red-600'
                    : active
                    ? 'text-teal-700'
                    : 'text-slate-600'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

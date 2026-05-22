import { create } from 'zustand';
import { Toast } from '@/types';

interface UIState {
  // Command Palette
  commandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;

  // Quick View Modal
  quickViewProductSlug: string | null;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;

  // Toast System
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  // Top Banner
  topBannerVisible: boolean;
  hideTopBanner: () => void;

  // Sidebar / Filters
  filterDrawerOpen: boolean;
  toggleFilterDrawer: () => void;
  closeFilterDrawer: () => void;

  // Notifications dropdown
  notificationsOpen: boolean;
  toggleNotifications: () => void;
  closeNotifications: () => void;

  // Page Loading
  pageLoading: boolean;
  setPageLoading: (val: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  commandPaletteOpen: false,
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  toggleCommandPalette: () => set(s => ({ commandPaletteOpen: !s.commandPaletteOpen })),

  quickViewProductSlug: null,
  openQuickView: (slug) => set({ quickViewProductSlug: slug }),
  closeQuickView: () => set({ quickViewProductSlug: null }),

  toasts: [],
  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newToast: Toast = { ...toast, id, duration: toast.duration ?? 4000 };
    set(s => ({ toasts: [...s.toasts, newToast] }));
    setTimeout(() => get().removeToast(id), newToast.duration);
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

  topBannerVisible: true,
  hideTopBanner: () => set({ topBannerVisible: false }),

  filterDrawerOpen: false,
  toggleFilterDrawer: () => set(s => ({ filterDrawerOpen: !s.filterDrawerOpen })),
  closeFilterDrawer: () => set({ filterDrawerOpen: false }),

  notificationsOpen: false,
  toggleNotifications: () => set(s => ({ notificationsOpen: !s.notificationsOpen })),
  closeNotifications: () => set({ notificationsOpen: false }),

  pageLoading: false,
  setPageLoading: (val) => set({ pageLoading: val }),
}));

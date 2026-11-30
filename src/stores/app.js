import { create } from 'zustand'

export const useAppStore = create((set) => ({
  theme: 'dark',
  sidebarCollapsed: false,
  breadcrumb: [],
  currentPageTitle: '',
  isLoading: false,
  loadingText: '加载中...',

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', theme)
      localStorage.setItem('app-theme', theme)
      return { theme }
    }),

  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('app-theme', theme)
    set({ theme })
  },

  loadTheme: () => {
    const saved = localStorage.getItem('app-theme')
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved)
      set({ theme: saved })
    }
  },

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebar: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setBreadcrumb: (breadcrumb) => set({ breadcrumb }),

  setPageTitle: (title) => {
    document.title = `${title} - 三亚紫金矿业文本分析平台`
    set({ currentPageTitle: title })
  },

  startLoading: (loadingText = '加载中...') => set({ loadingText, isLoading: true }),
  stopLoading: () => set({ isLoading: false })
}))

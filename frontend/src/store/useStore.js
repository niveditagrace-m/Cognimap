import { create } from 'zustand'

const useStore = create((set, get) => ({
  // Auth
  user: null,
  token: localStorage.getItem('cognimap_token') || null,
  setUser: (user) => set({ user }),
  setToken: (token) => {
    localStorage.setItem('cognimap_token', token)
    set({ token })
  },
  logout: () => {
    localStorage.removeItem('cognimap_token')
    set({ user: null, token: null })
  },

  // Map state
  origin: null,
  destination: null,
  routes: [],
  selectedRoute: 0,
  smartRoutes: [],
  isLoadingRoutes: false,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  setRoutes: (routes) => set({ routes }),
  setSelectedRoute: (idx) => set({ selectedRoute: idx }),
  setSmartRoutes: (smartRoutes) => set({ smartRoutes }),
  setIsLoadingRoutes: (v) => set({ isLoadingRoutes: v }),

  // Reports
  reports: [],
  setReports: (reports) => set({ reports }),
  addReport: (report) => set((s) => ({ reports: [report, ...s.reports] })),

  // Environment
  envData: null,
  setEnvData: (envData) => set({ envData }),

  // UI
  activePanel: 'route', // 'route' | 'reports' | 'profile'
  setActivePanel: (activePanel) => set({ activePanel }),
  showReportModal: false,
  setShowReportModal: (v) => set({ showReportModal: v }),
  reportLocation: null,
  setReportLocation: (loc) => set({ reportLocation: loc }),
  darkMap: true,
  toggleDarkMap: () => set((s) => ({ darkMap: !s.darkMap })),
}))

export default useStore

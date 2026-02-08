import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  Client,
  Introducer,
  Offer,
  Refinery,
  Country,
  SentOffer,
  MessageTemplate,
  MatchResult,
  DashboardStats,
  Notification,
  AIExtractedOffer
} from '@/types';

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (user: User) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

// Data Store
interface DataState {
  // Data
  clients: Client[];
  introducers: Introducer[];
  offers: Offer[];
  refineries: Refinery[];
  countries: Country[];
  sentOffers: SentOffer[];
  messageTemplates: MessageTemplate[];
  notifications: Notification[];
  matchResults: MatchResult[];
  dashboardStats: DashboardStats | null;
  
  // AI State
  extractedOffer: AIExtractedOffer | null;
  
  // Loading states
  isLoading: boolean;
  
  // Actions
  setClients: (clients: Client[]) => void;
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  
  setIntroducers: (introducers: Introducer[]) => void;
  addIntroducer: (introducer: Introducer) => void;
  
  setOffers: (offers: Offer[]) => void;
  addOffer: (offer: Offer) => void;
  updateOffer: (offer: Offer) => void;
  deleteOffer: (id: string) => void;
  
  setRefineries: (refineries: Refinery[]) => void;
  addRefinery: (refinery: Refinery) => void;
  
  setCountries: (countries: Country[]) => void;
  addCountry: (country: Country) => void;
  
  setSentOffers: (sentOffers: SentOffer[]) => void;
  addSentOffer: (sentOffer: SentOffer) => void;
  
  setMessageTemplates: (templates: MessageTemplate[]) => void;
  addMessageTemplate: (template: MessageTemplate) => void;
  
  setNotifications: (notifications: Notification[]) => void;
  markNotificationRead: (id: string) => void;
  
  setMatchResults: (results: MatchResult[]) => void;
  setDashboardStats: (stats: DashboardStats) => void;
  
  setExtractedOffer: (offer: AIExtractedOffer | null) => void;
  
  setLoading: (loading: boolean) => void;
  
  // Clear all data
  clearAll: () => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      clients: [],
      introducers: [],
      offers: [],
      refineries: [],
      countries: [],
      sentOffers: [],
      messageTemplates: [],
      notifications: [],
      matchResults: [],
      dashboardStats: null,
      extractedOffer: null,
      isLoading: false,
      
      setClients: (clients) => set({ clients }),
      addClient: (client) => set((state) => ({ 
        clients: [...state.clients, client] 
      })),
      updateClient: (client) => set((state) => ({
        clients: state.clients.map((c) => c.id === client.id ? client : c)
      })),
      deleteClient: (id) => set((state) => ({
        clients: state.clients.filter((c) => c.id !== id)
      })),
      
      setIntroducers: (introducers) => set({ introducers }),
      addIntroducer: (introducer) => set((state) => ({
        introducers: [...state.introducers, introducer]
      })),
      
      setOffers: (offers) => set({ offers }),
      addOffer: (offer) => set((state) => ({
        offers: [...state.offers, offer]
      })),
      updateOffer: (offer) => set((state) => ({
        offers: state.offers.map((o) => o.id === offer.id ? offer : o)
      })),
      deleteOffer: (id) => set((state) => ({
        offers: state.offers.filter((o) => o.id !== id)
      })),
      
      setRefineries: (refineries) => set({ refineries }),
      addRefinery: (refinery) => set((state) => ({
        refineries: [...state.refineries, refinery]
      })),
      
      setCountries: (countries) => set({ countries }),
      addCountry: (country) => set((state) => ({
        countries: [...state.countries, country]
      })),
      
      setSentOffers: (sentOffers) => set({ sentOffers }),
      addSentOffer: (sentOffer) => set((state) => ({
        sentOffers: [...state.sentOffers, sentOffer]
      })),
      
      setMessageTemplates: (templates) => set({ messageTemplates: templates }),
      addMessageTemplate: (template) => set((state) => ({
        messageTemplates: [...state.messageTemplates, template]
      })),
      
      setNotifications: (notifications) => set({ notifications }),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) => 
          n.id === id ? { ...n, isRead: true } : n
        )
      })),
      
      setMatchResults: (results) => set({ matchResults: results }),
      setDashboardStats: (stats) => set({ dashboardStats: stats }),
      
      setExtractedOffer: (offer) => set({ extractedOffer: offer }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      clearAll: () => set({
        clients: [],
        introducers: [],
        offers: [],
        refineries: [],
        countries: [],
        sentOffers: [],
        messageTemplates: [],
        notifications: [],
        matchResults: [],
        dashboardStats: null,
        extractedOffer: null,
      }),
    }),
    {
      name: 'data-storage',
    }
  )
);

// UI Store
interface UIState {
  sidebarOpen: boolean;
  currentPage: string;
  theme: 'dark' | 'light';
  notifications: Notification[];
  
  setSidebarOpen: (open: boolean) => void;
  setCurrentPage: (page: string) => void;
  toggleTheme: () => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      currentPage: 'dashboard',
      theme: 'dark',
      notifications: [],
      
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCurrentPage: (page) => set({ currentPage: page }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'dark' ? 'light' : 'dark' 
      })),
      addNotification: (notification) => set((state) => ({
        notifications: [...state.notifications, notification]
      })),
      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id)
      })),
    }),
    {
      name: 'ui-storage',
    }
  )
);

// Match Store
interface MatchState {
  criteria: {
    refinery?: string;
    shipmentTerms?: string;
    country?: string;
    minQuantity?: number;
    maxQuantity?: number;
    minPrice?: number;
    maxPrice?: number;
  };
  sourceOfferId: string | null;
  results: MatchResult[];
  
  setCriteria: (criteria: MatchState['criteria']) => void;
  setSourceOfferId: (id: string | null) => void;
  setResults: (results: MatchResult[]) => void;
  clearMatch: () => void;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set) => ({
      criteria: {},
      sourceOfferId: null,
      results: [],
      
      setCriteria: (criteria) => set({ criteria }),
      setSourceOfferId: (id) => set({ sourceOfferId: id }),
      setResults: (results) => set({ results }),
      clearMatch: () => set({ criteria: {}, sourceOfferId: null, results: [] }),
    }),
    {
      name: 'match-storage',
    }
  )
);

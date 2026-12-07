import { create } from 'zustand';
import type { Service } from '../data/services';

interface AppState {
  selectedService: Service | null;
  isServiceModalOpen: boolean;
  searchQuery: string;
  activeCategory: string;
  isNavOpen: boolean;
  
  setSelectedService: (service: Service | null) => void;
  openServiceModal: (service: Service) => void;
  closeServiceModal: () => void;
  setSearchQuery: (query: string) => void;
  setActiveCategory: (category: string) => void;
  toggleNav: () => void;
  closeNav: () => void;
}

export const useStore = create<AppState>((set) => ({
  selectedService: null,
  isServiceModalOpen: false,
  searchQuery: '',
  activeCategory: 'Tous',
  isNavOpen: false,

  setSelectedService: (service) => set({ selectedService: service }),
  
  openServiceModal: (service) => set({ 
    selectedService: service, 
    isServiceModalOpen: true 
  }),
  
  closeServiceModal: () => set({ 
    isServiceModalOpen: false,
    selectedService: null 
  }),
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  setActiveCategory: (category) => set({ activeCategory: category }),
  
  toggleNav: () => set((state) => ({ isNavOpen: !state.isNavOpen })),
  
  closeNav: () => set({ isNavOpen: false }),
}));

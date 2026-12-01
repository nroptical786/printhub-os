import { useSyncExternalStore } from "react";

export interface ServicesState {
  selectedDomain: string; // 'all' | 'telangana' | 'central' | 'forms' | 'drivers' | 'travel-temples'
  selectedCategory: string; // 'all' or specific category
  isExpanded: boolean;
  searchQuery: string;
  activeServiceId: string | null;
}

let state: ServicesState = {
  selectedDomain: "all",
  selectedCategory: "all",
  isExpanded: false,
  searchQuery: "",
  activeServiceId: null,
};

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export const servicesStore = {
  getState(): ServicesState {
    return state;
  },
  setSelectedDomain(domain: string) {
    // Mutually exclusive single filter: reset selectedCategory & close dropdown immediately
    state = {
      ...state,
      selectedDomain: domain,
      selectedCategory: "all",
      activeServiceId: null,
      isExpanded: false,
    };
    emitChange();
  },
  setSelectedCategory(categoryId: string) {
    // Mutually exclusive single filter: reset selectedDomain & close dropdown immediately
    state = {
      ...state,
      selectedDomain: "all",
      selectedCategory: categoryId,
      activeServiceId: null,
      isExpanded: false,
    };
    emitChange();
  },
  clearFilter() {
    state = {
      ...state,
      selectedDomain: "all",
      selectedCategory: "all",
      searchQuery: "",
      activeServiceId: null,
      isExpanded: false,
    };
    emitChange();
  },
  toggleExpanded() {
    state = { ...state, isExpanded: !state.isExpanded };
    emitChange();
  },
  setExpanded(expanded: boolean) {
    if (state.isExpanded !== expanded) {
      state = { ...state, isExpanded: expanded };
      emitChange();
    }
  },
  setSearchQuery(query: string) {
    state = { ...state, searchQuery: query };
    emitChange();
  },
  setActiveServiceId(id: string | null) {
    state = { ...state, activeServiceId: id };
    emitChange();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useServicesState() {
  return useSyncExternalStore(servicesStore.subscribe, servicesStore.getState);
}

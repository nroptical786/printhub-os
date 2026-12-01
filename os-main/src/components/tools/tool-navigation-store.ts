import { useSyncExternalStore } from "react";

export interface ShopToolsState {
  selectedCategory: string;
  isExpanded: boolean;
  searchQuery: string;
  activeToolId: string | null;
}

let state: ShopToolsState = {
  selectedCategory: "all",
  isExpanded: false,
  searchQuery: "",
  activeToolId: null,
};

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export const shopToolsStore = {
  getState(): ShopToolsState {
    return state;
  },
  setSelectedCategory(category: string) {
    state = { ...state, selectedCategory: category, activeToolId: null };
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
  setActiveToolId(id: string | null) {
    state = { ...state, activeToolId: id };
    emitChange();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useShopToolsState() {
  return useSyncExternalStore(shopToolsStore.subscribe, shopToolsStore.getState);
}

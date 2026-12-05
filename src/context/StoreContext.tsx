"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "dg-boutique-v1";

export interface CustomerProfile {
  name: string;
  email: string;
  marketingOptIn: boolean;
}

interface PersistedState {
  favorites: string[];
  bag: string[];
  customerProfile?: CustomerProfile | null;
}

interface StoreContextValue {
  favorites: string[];
  bag: string[];
  customerProfile: CustomerProfile | null;
  hydrated: boolean;
  isFavorite: (id: string) => boolean;
  isInBag: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  toggleBag: (id: string) => void;
  addToBag: (id: string) => void;
  removeFromBag: (id: string) => void;
  clearBag: () => void;
  setCustomerProfile: (profile: CustomerProfile | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [bag, setBag] = useState<string[]>([]);
  const [customerProfile, setCustomerProfileState] = useState<CustomerProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
        if (Array.isArray(parsed.bag)) setBag(parsed.bag);
        if (
          parsed.customerProfile &&
          typeof parsed.customerProfile.name === "string" &&
          typeof parsed.customerProfile.email === "string"
        ) {
          setCustomerProfileState({
            name: parsed.customerProfile.name,
            email: parsed.customerProfile.email,
            marketingOptIn: Boolean(parsed.customerProfile.marketingOptIn),
          });
        }
      }
    } catch {
      // Ignore corrupted or unavailable storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = { favorites, bag, customerProfile };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, [favorites, bag, customerProfile, hydrated]);

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  const isInBag = useCallback((id: string) => bag.includes(id), [bag]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleBag = useCallback((id: string) => {
    setBag((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const addToBag = useCallback((id: string) => {
    setBag((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const removeFromBag = useCallback((id: string) => {
    setBag((prev) => prev.filter((item) => item !== id));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const setCustomerProfile = useCallback((profile: CustomerProfile | null) => {
    setCustomerProfileState(profile);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        favorites,
        bag,
        customerProfile,
        hydrated,
        isFavorite,
        isInBag,
        toggleFavorite,
        toggleBag,
        addToBag,
        removeFromBag,
        clearBag,
        setCustomerProfile,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}

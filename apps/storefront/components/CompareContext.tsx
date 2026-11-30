"use client";

import React, { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react";

export interface CompareProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  brand: string;
  image: string;
  priceMinor: number;
  categoryName: string;
  activeIngredients: string;
  targetSkin: string;
  texture: string;
  phLevel: string;
  volume: string;
  hasSpf?: boolean;
}

interface CompareContextValue {
  products: CompareProduct[];
  addProduct: (product: CompareProduct) => boolean;
  removeProduct: (id: string) => void;
  clearCompare: () => void;
  isInCompare: (id: string) => boolean;
  toggleCompare: (product: CompareProduct) => void;
}

const STORAGE_KEY = "dermalight_compare_items";
const MAX_COMPARE = 4;

const CompareContext = createContext<CompareContextValue>({
  products: [],
  addProduct: () => false,
  removeProduct: () => {},
  clearCompare: () => {},
  isInCompare: () => false,
  toggleCompare: () => {},
});

export function CompareProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const productsRef = useRef<CompareProduct[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CompareProduct[];
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const valid = parsed
            .filter((item) => item && typeof item.id === "string" && !seen.has(item.id) && (seen.add(item.id), true))
            .slice(0, MAX_COMPARE);
          productsRef.current = valid;
          setProducts(valid);
        }
      }
    } catch {
      // private mode fallback
    }
  }, []);

  const save = (updated: CompareProduct[]) => {
    productsRef.current = updated;
    setProducts(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // fallback
    }
  };

  const addProduct = (product: CompareProduct): boolean => {
    const current = productsRef.current;
    if (current.some((p) => p.id === product.id)) return false;
    if (current.length >= MAX_COMPARE) return false;
    const next = [...current, product];
    save(next);
    return true;
  };

  const removeProduct = (id: string) => {
    const next = productsRef.current.filter((p) => p.id !== id);
    save(next);
  };

  const clearCompare = () => {
    save([]);
  };

  const isInCompare = (id: string) => {
    return productsRef.current.some((p) => p.id === id);
  };

  const toggleCompare = (product: CompareProduct) => {
    if (isInCompare(product.id)) {
      removeProduct(product.id);
    } else {
      addProduct(product);
    }
  };

  return (
    <CompareContext.Provider
      value={{
        products: mounted ? products : [],
        addProduct,
        removeProduct,
        clearCompare,
        isInCompare,
        toggleCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}

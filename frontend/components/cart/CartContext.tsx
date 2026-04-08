"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartContextValue, CartProduct } from "./cart.types";
import { getCartStorageKey } from "./cart.utils";
import type { Product } from "@/data/products";

interface CartProviderProps {
  children: ReactNode;
  userId?: string;
  syncWithServer?: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

const normalizeProducts = (products: CartProduct[]): CartProduct[] => {
  return products.map((product) => ({
    ...product,
    quantity: product.quantity ?? 1,
  }));
};

export const CartProvider = ({
  children,
  userId,
  syncWithServer = false,
}: CartProviderProps) => {
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const storageKey = useMemo(() => getCartStorageKey(userId), [userId]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedValue = window.localStorage.getItem(storageKey);

    if (!storedValue) {
      setProducts([]);
      return;
    }

    try {
      const parsedValue = JSON.parse(storedValue) as CartProduct[];
      setProducts(normalizeProducts(parsedValue));
    } catch {
      setProducts([]);
    }
  }, [storageKey]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(products));
  }, [products, storageKey]);

  const syncCartToServer = useCallback(
    async (nextProducts: CartProduct[]) => {
      if (!syncWithServer || !userId) {
        return;
      }

      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            products: nextProducts,
          }),
        });
      } catch {}
    },
    [syncWithServer, userId],
  );

  const openCart = useCallback(() => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
    document.body.style.overflow = "";
  }, []);

  const addProduct = useCallback(
    (product: Product) => {
      setProducts((prevProducts) => {
        const existingProduct = prevProducts.find(
          (item) => item.slug === product.slug,
        );

        if (existingProduct) {
          const nextProducts = prevProducts.map((item) =>
            item.slug === product.slug
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );

          void syncCartToServer(nextProducts);
          return nextProducts;
        }

        const nextProducts: CartProduct[] = [
          ...prevProducts,
          {
            ...product,
            quantity: 1,
          },
        ];

        void syncCartToServer(nextProducts);
        return nextProducts;
      });
    },
    [syncCartToServer],
  );

  const removeProduct = useCallback(
    (productSlug: string) => {
      setProducts((prevProducts) => {
        const existingProduct = prevProducts.find(
          (item) => item.slug === productSlug,
        );

        if (!existingProduct) {
          return prevProducts;
        }

        if (existingProduct.quantity > 1) {
          const nextProducts = prevProducts.map((item) =>
            item.slug === productSlug
              ? { ...item, quantity: item.quantity - 1 }
              : item,
          );

          void syncCartToServer(nextProducts);
          return nextProducts;
        }

        const nextProducts = prevProducts.filter(
          (item) => item.slug !== productSlug,
        );

        void syncCartToServer(nextProducts);
        return nextProducts;
      });
    },
    [syncCartToServer],
  );

  const clearCart = useCallback(() => {
    setProducts([]);
    void syncCartToServer([]);
  }, [syncCartToServer]);

  const count = useMemo(() => {
    return products.reduce((acc, product) => acc + product.quantity, 0);
  }, [products]);

  const cost = 0;
  const discount = 0;
  const costDiscount = 0;

  const value = useMemo<CartContextValue>(
    () => ({
      products,
      count,
      cost,
      discount,
      costDiscount,
      isOpen,
      openCart,
      closeCart,
      addProduct,
      removeProduct,
      clearCart,
    }),
    [
      products,
      count,
      cost,
      discount,
      costDiscount,
      isOpen,
      openCart,
      closeCart,
      addProduct,
      removeProduct,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
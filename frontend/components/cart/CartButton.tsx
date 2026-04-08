"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "./CartContext";

export const CartButton = () => {
  const { count, openCart } = useCart();

  return (
    <button
      type="button"
      aria-label="Открыть корзину"
      onClick={openCart}
      className="fixed right-5 top-5 z-40 flex h-[75px] w-[75px] items-center justify-center rounded-full bg-slate-700 p-4 shadow-md transition-transform hover:scale-110"
    >
      <ShoppingCart className="h-8 w-8 text-white" />
      <span className="absolute -right-1 -top-1 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-rose-600 text-sm font-semibold text-white">
        {count}
      </span>
    </button>
  );
};
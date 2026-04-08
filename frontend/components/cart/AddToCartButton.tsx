"use client";

import { Product } from "@/data/products";
import { useCart } from "./CartContext";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
};

export const AddToCartButton = ({
  product,
  className,
}: AddToCartButtonProps) => {
  const { addProduct } = useCart();

  const handleClick = () => {
    addProduct(product);
  };

  return (
    <button
      type="button"
      aria-label={`Добавить ${product.name} в корзину`}
      onClick={handleClick}
      className={
        className ??
        "rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      }
    >
      В корзину
    </button>
  );
};
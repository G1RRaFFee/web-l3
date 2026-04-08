import { Product } from "@/data/products";

export type CartProduct = Product & {
  quantity: number;
};

export interface CartContextValue {
  products: CartProduct[];
  count: number;
  cost: number;
  discount: number;
  costDiscount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addProduct: (product: Product) => void;
  removeProduct: (productSlug: string) => void;
  clearCart: () => void;
}
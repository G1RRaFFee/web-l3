import { Product } from "@/data/products";

export const saveCartToDatabase = async (userId: string, products: Product[]) => {
  const response = await fetch("/api/cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      products,
    }),
  });

  if (!response.ok) {
    throw new Error("Не удалось сохранить корзину");
  }

  return response.json();
};
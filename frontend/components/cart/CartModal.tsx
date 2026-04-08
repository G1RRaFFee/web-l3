"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCart } from "./CartContext";
import { toCurrency } from "./cart.utils";

export const CartModal = () => {
  const {
    isOpen,
    closeCart,
    products,
    cost,
    discount,
    costDiscount,
    removeProduct,
    clearCart,
  } = useCart();

  if (!isOpen) {
    return null;
  }

  return (
    <div
      aria-label="Корзина"
      role="dialog"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onClick={closeCart}
    >
      <div
        className="relative w-full max-w-4xl rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b p-6">
          <h2 className="text-2xl font-semibold">Оформление заказа</h2>
        </div>

        <div className="max-h-[50vh] overflow-y-auto border-b p-6">
          {products.length === 0 ? (
            <div className="text-base text-slate-500">Корзина пуста</div>
          ) : (
            <div className="flex flex-col gap-5">
              {products.map((product) => (
                <div
                  key={product.slug}
                  className="flex flex-col justify-between gap-4 border-b pb-4 last:border-b-0 md:flex-row md:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <h3 className="max-w-[320px] text-base font-medium text-slate-900">
                        {product.name}
                      </h3>

                      <p className="max-w-[420px] text-sm text-slate-500">
                        {product.shortDescription}
                      </p>

                      <p className="text-sm text-slate-500">
                        Количество: {product.quantity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:justify-end">
                    <button
                      type="button"
                      aria-label={`Удалить ${product.name} из корзины`}
                      onClick={() => removeProduct(product.slug)}
                      className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="ml-auto flex max-w-md flex-col gap-3">
            <div className="flex items-center justify-between text-base">
              <span className="text-slate-600">Итого</span>
              <span className="font-semibold">{toCurrency(cost)}</span>
            </div>

            <div className="flex items-center justify-between text-base">
              <span className="text-slate-600">Скидка</span>
              <span className="font-semibold">{toCurrency(discount)}</span>
            </div>

            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold text-slate-900">
                Итого со скидкой
              </span>
              <span className="font-bold text-slate-900">
                {toCurrency(costDiscount)}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                aria-label="Очистить корзину"
                onClick={clearCart}
                className="rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Очистить
              </button>

              <button
                type="button"
                aria-label="Оформить заказ"
                className="rounded-xl bg-slate-900 px-4 py-3 font-medium text-white transition-opacity hover:opacity-90"
              >
                Оформить заказ
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Закрыть корзину"
          onClick={closeCart}
          className="absolute right-3 top-3 rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
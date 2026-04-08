export const toCurrency = (num: number) => {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
  }).format(num);
};

export const getCartStorageKey = (userId?: string) => {
  return userId ? `cart:${userId}` : "cart:guest";
};
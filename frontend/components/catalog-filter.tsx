"use client"

import { useEffect, useState } from "react"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/types/product"

const PRODUCTS_URL = "/api/products"

export function CatalogFilter() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true)
        setErrorMessage("")

        const trimmedQuery = query.trim()
        const params = new URLSearchParams()
        if (trimmedQuery) {
          params.set("q", trimmedQuery)
        }
        if (status !== "all") {
          params.set("status", status)
        }
        const requestUrl = params.toString() ? `${PRODUCTS_URL}?${params.toString()}` : PRODUCTS_URL

        const response = await fetch(requestUrl, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        })

        if (!response.ok) {
          throw new Error("Не удалось получить список товаров")
        }

        const data: Product[] = await response.json()
        setProducts(data)
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }

        setProducts([])
        setErrorMessage("Ошибка при загрузке товаров")
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => {
      controller.abort()
      window.clearTimeout(timeoutId)
    }
  }, [query, status])

  return (
    <div className="space-y-4">
      <div className="grid gap-2 md:grid-cols-[1fr_auto] md:items-center">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Поиск по каталогу..."
          aria-label="Поиск по каталогу"
          className="w-full rounded-md border bg-background px-3 py-2 outline-none"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm"
          aria-label="Фильтр по статусу"
        >
          <option value="all">Все проекты</option>
          <option value="active">Активные</option>
          <option value="archived">Архивные</option>
          <option value="draft">Черновики</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Загрузка...</p>
      ) : null}

      {errorMessage ? (
        <p className="text-sm text-red-500">{errorMessage}</p>
      ) : null}

      {!isLoading && !errorMessage && products.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ничего не найдено</p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  )
}

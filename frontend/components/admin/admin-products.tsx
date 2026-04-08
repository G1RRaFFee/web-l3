"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Typography } from "@/components/typography"
import type { AdminProduct } from "@/types/admin-product"

const API_URL = "/api/products"

type FormState = {
  slug: string
  name: string
  image: string
  thumbnail: string
  shortDescription: string
  detailedDescription: string
  status: "active" | "draft" | "archived"
}

const emptyForm: FormState = {
  slug: "",
  name: "",
  image: "",
  thumbnail: "",
  shortDescription: "",
  detailedDescription: "",
  status: "active",
}

export function AdminProducts() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [form, setForm] = useState<FormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  const formTitle = useMemo(() => (editingId ? "Редактирование проекта" : "Новый проект"), [editingId])

  const loadProducts = async () => {
    try {
      setIsLoading(true)
      setErrorMessage("")

      const response = await fetch(API_URL, { cache: "no-store" })
      if (!response.ok) {
        throw new Error("Не удалось загрузить проекты")
      }

      const data: AdminProduct[] = await response.json()
      setProducts(data)
    } catch (error) {
      setErrorMessage("Ошибка при загрузке проектов")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleChange = (key: keyof FormState, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")
    setSuccessMessage("")

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${API_URL}?id=${editingId}` : API_URL

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.message ?? "Не удалось сохранить проект")
      }

      setSuccessMessage(editingId ? "Проект обновлен" : "Проект создан")
      resetForm()
      await loadProducts()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка при сохранении проекта"
      setErrorMessage(message)
    }
  }

  const startEdit = (product: AdminProduct) => {
    setEditingId(product.id)
    setForm({
      slug: product.slug,
      name: product.name,
      image: product.image,
      thumbnail: product.thumbnail,
      shortDescription: product.shortDescription,
      detailedDescription: product.detailedDescription,
      status: product.status ?? "active",
    })
  }

  const removeProduct = async (id: number) => {
    const confirmed = window.confirm("Удалить проект?")
    if (!confirmed) {
      return
    }

    setErrorMessage("")
    setSuccessMessage("")

    try {
      const response = await fetch(`${API_URL}?id=${id}`, { method: "DELETE" })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.message ?? "Не удалось удалить проект")
      }

      setSuccessMessage("Проект удален")
      if (editingId === id) {
        resetForm()
      }
      await loadProducts()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка при удалении проекта"
      setErrorMessage(message)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submitForm} className="grid gap-3 rounded-lg border bg-card p-4">
        <Typography variant="h3">{formTitle}</Typography>

        <input
          value={form.name}
          onChange={(event) => handleChange("name", event.target.value)}
          className="rounded border px-3 py-2"
          placeholder="Название"
          required
        />
        <input
          value={form.slug}
          onChange={(event) => handleChange("slug", event.target.value)}
          className="rounded border px-3 py-2"
          placeholder="Slug"
          required
        />
        <input
          value={form.image}
          onChange={(event) => handleChange("image", event.target.value)}
          className="rounded border px-3 py-2"
          placeholder="Путь к изображению"
        />
        <input
          value={form.thumbnail}
          onChange={(event) => handleChange("thumbnail", event.target.value)}
          className="rounded border px-3 py-2"
          placeholder="Путь к превью"
        />
        <textarea
          value={form.shortDescription}
          onChange={(event) => handleChange("shortDescription", event.target.value)}
          className="min-h-[80px] rounded border px-3 py-2"
          placeholder="Короткое описание"
        />
        <textarea
          value={form.detailedDescription}
          onChange={(event) => handleChange("detailedDescription", event.target.value)}
          className="min-h-[140px] rounded border px-3 py-2"
          placeholder="Подробное описание"
        />
        <label className="grid gap-1 text-sm">
          Статус
          <select
            value={form.status}
            onChange={(event) => handleChange("status", event.target.value)}
            className="rounded border px-3 py-2"
          >
            <option value="active">Активный</option>
            <option value="draft">Черновик</option>
            <option value="archived">Архив</option>
          </select>
        </label>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            {editingId ? "Сохранить" : "Создать"}
          </button>
          {editingId ? (
            <button type="button" onClick={resetForm} className="rounded border px-4 py-2 text-sm font-semibold">
              Отменить
            </button>
          ) : null}
        </div>

        {errorMessage ? <p className="text-sm text-red-500">{errorMessage}</p> : null}
        {successMessage ? <p className="text-sm text-emerald-600">{successMessage}</p> : null}
      </form>

      <div className="space-y-3">
        <Typography variant="h3">Список проектов</Typography>
        {isLoading ? <p className="text-sm text-muted-foreground">Загрузка...</p> : null}
        {!isLoading && products.length === 0 ? (
          <p className="text-sm text-muted-foreground">Проекты не найдены</p>
        ) : null}
        <div className="grid gap-3">
          {products.map((product) => (
            <div key={product.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border bg-white p-3">
              <div className="space-y-1">
                <Typography className="font-semibold">{product.name}</Typography>
                <p className="text-xs text-muted-foreground">Slug: {product.slug}</p>
                <p className="text-xs text-muted-foreground">Статус: {product.status}</p>
                {product.createdAt ? <p className="text-xs text-muted-foreground">Создан: {product.createdAt}</p> : null}
                {product.updatedAt ? <p className="text-xs text-muted-foreground">Обновлен: {product.updatedAt}</p> : null}
              </div>
              <div className="flex gap-2 text-sm">
                <button onClick={() => startEdit(product)} className="rounded border px-3 py-1">
                  Изменить
                </button>
                <button onClick={() => removeProduct(product.id)} className="rounded border border-red-300 px-3 py-1 text-red-600">
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Typography } from "@/components/typography"
import { AdminProducts } from "@/components/admin/admin-products"
import { readSession, type Session } from "@/lib/session"

export default function DashboardPage() {
  const [session, setSession] = useState<Session | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const syncSession = () => setSession(readSession())
    syncSession()
    setChecked(true)

    window.addEventListener("session-changed", syncSession)
    return () => window.removeEventListener("session-changed", syncSession)
  }, [])

  if (!checked) {
    return <p className="text-sm text-muted-foreground">Проверка доступа...</p>
  }

  if (!session || session.role !== "admin") {
    return (
      <div className="space-y-3">
        <Typography variant="h1">Доступ ограничен</Typography>
        <Typography>Эта страница доступна только администраторам.</Typography>
        <Link href="/account" className="inline-flex rounded border px-4 py-2 text-sm font-semibold">
          Перейти в кабинет
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Typography variant="h1">CRM / Dashboard</Typography>
        <Typography>Управление проектами сайта.</Typography>
      </div>
      <AdminProducts />
    </div>
  )
}

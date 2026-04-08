"use client"

import { useEffect, useState } from "react"
import { Typography } from "@/components/typography"
import { readSession, SESSION_KEY, type Session } from "@/lib/session"

type User = {
  name: string
  email: string
  password: string
  role?: "admin" | "user"
}

const USERS_KEY = "galaxy_users"
const SESSION_EVENT = "session-changed"

export function AuthPanel() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"admin" | "user">("user")
  const [session, setSession] = useState<Session | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    setSession(readSession())
  }, [])

  const register = () => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as User[]
    if (users.some((item) => item.email === email)) {
      setMessage("Пользователь с таким email уже существует")
      return
    }
    users.push({ name: name || "Пользователь", email, password, role })
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    setMessage("Регистрация выполнена. Теперь можно войти.")
  }

  const login = () => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as User[]
    const user = users.find((item) => item.email === email && item.password === password)
    if (!user) {
      setMessage("Неверный email или пароль")
      return
    }
    const nextSession: Session = {
      name: user.name,
      role: user.role === "admin" ? "admin" : "user",
      email: user.email,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    window.dispatchEvent(new Event(SESSION_EVENT))
    setMessage(`Здравствуйте, ${user.name}!`)
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
    window.dispatchEvent(new Event(SESSION_EVENT))
    setMessage("Вы вышли из кабинета")
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-lg border bg-card p-4">
        <Typography variant="h3">Регистрация</Typography>
        <div className="mt-3 grid gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="rounded border px-3 py-2" placeholder="Имя" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="rounded border px-3 py-2" placeholder="Email" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="rounded border px-3 py-2" placeholder="Пароль" />
          <label className="grid gap-1 text-sm">
            Роль (для демо)
            <select value={role} onChange={(e) => setRole(e.target.value as "admin" | "user")} className="rounded border px-3 py-2">
              <option value="user">Пользователь</option>
              <option value="admin">Администратор</option>
            </select>
          </label>
          <button onClick={register} className="rounded bg-primary px-3 py-2 font-semibold text-primary-foreground">Зарегистрироваться</button>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <Typography variant="h3">Авторизация / Личный кабинет</Typography>
        <div className="mt-3 grid gap-2">
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="rounded border px-3 py-2" placeholder="Email" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="rounded border px-3 py-2" placeholder="Пароль" />
          <button onClick={login} className="rounded bg-secondary px-3 py-2 font-semibold text-secondary-foreground">Войти</button>
          <button onClick={logout} className="rounded border px-3 py-2 font-semibold">Выйти</button>
        </div>
        <Typography className="mt-3">
          Текущая сессия: {session ? `${session.name} (${session.role})` : "не авторизован"}
        </Typography>
      </div>

      {message ? <Typography className="md:col-span-2">{message}</Typography> : null}
    </div>
  )
}

export type Session = {
  name: string
  role: "admin" | "user"
  email?: string
}

export const SESSION_KEY = "galaxy_session"

export function readSession(): Session | null {
  if (typeof window === "undefined") {
    return null
  }

  const raw = window.localStorage.getItem(SESSION_KEY)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<Session>
    if (typeof parsed?.name === "string") {
      return {
        name: parsed.name,
        role: parsed.role === "admin" ? "admin" : "user",
        email: typeof parsed.email === "string" ? parsed.email : undefined,
      }
    }
  } catch {
    // ignore JSON parsing errors and fallback to legacy string session
  }

  return {
    name: raw,
    role: "user",
  }
}

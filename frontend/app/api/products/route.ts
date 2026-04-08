import { NextResponse } from "next/server"

const backendBase = process.env.BACKEND_URL ?? "http://localhost:8000"
const backendEndpoint = `${backendBase}/api/products.php`

async function forwardRequest(request: Request) {
  const url = new URL(request.url)
  const targetUrl = new URL(backendEndpoint)

  url.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value)
  })

  const method = request.method.toUpperCase()
  const init: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  }

  if (method !== "GET" && method !== "HEAD") {
    const body = await request.text()
    if (body) {
      init.body = body
    }
  }

  const response = await fetch(targetUrl.toString(), init)
  const text = await response.text()

  return new NextResponse(text, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json; charset=utf-8",
    },
  })
}

export async function GET(request: Request) {
  return forwardRequest(request)
}

export async function POST(request: Request) {
  return forwardRequest(request)
}

export async function PUT(request: Request) {
  return forwardRequest(request)
}

export async function DELETE(request: Request) {
  return forwardRequest(request)
}

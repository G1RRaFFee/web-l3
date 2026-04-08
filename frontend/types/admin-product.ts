export type AdminProduct = {
  id: number
  slug: string
  name: string
  image: string
  thumbnail: string
  shortDescription: string
  detailedDescription: string
  status: "active" | "draft" | "archived"
  createdAt?: string
  updatedAt?: string
}

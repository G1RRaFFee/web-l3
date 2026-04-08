export interface ProductSection {
  title: string
  text: string
}

export interface Product {
  slug: string
  name: string
  image: string
  thumbnail: string
  shortDescription: string
  characteristics: string[]
  detailedDescription: string
  sections: ProductSection[]
}
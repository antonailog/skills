export type Category =
  | "Bedding"
  | "Vases"
  | "Tableware"
  | "Lighting"
  | "Kitchen"
  | "Throws"
  | "Candles"
  | "Clocks"
  | "Bags"

export type ColorName =
  | "White"
  | "Ivory"
  | "Oat"
  | "Sand"
  | "Camel"
  | "Cognac"
  | "Sage"
  | "Moss"
  | "Celadon"
  | "Stone"
  | "Slate"
  | "Charcoal"
  | "Brass"
  | "Walnut"
  | "Oak"
  | "Clear"
  | "Terracotta"

export type Material =
  | "Linen"
  | "Stoneware"
  | "Wool"
  | "Glass"
  | "Brass"
  | "Oak"
  | "Leather"
  | "Beeswax"

export type Maker =
  | "Halden Studio"
  | "Kiln & Form"
  | "Nordic Loom"
  | "Atelier Sola"

export type ArtworkKind =
  | "bedding"
  | "ring-vase"
  | "lamp"
  | "throw"
  | "cup"
  | "carafe"
  | "candle"
  | "tall-vase"
  | "tote"
  | "board"
  | "clock"
  | "plate"

export interface Product {
  id: string
  name: string
  category: Category
  color: ColorName
  material: Material
  maker: Maker
  price: number
  originalPrice?: number
  rating: number
  inStock: boolean
  featuredRank: number
  salesRank: number
  newestRank: number
  artwork: ArtworkKind
}

export const CATEGORIES: Category[] = [
  "Bedding",
  "Vases",
  "Tableware",
  "Lighting",
  "Kitchen",
  "Throws",
  "Candles",
  "Clocks",
  "Bags",
]

export const COLOR_SWATCHES: { name: ColorName; hex: string }[] = [
  { name: "White", hex: "#F5F3EE" },
  { name: "Ivory", hex: "#EFEAE0" },
  { name: "Oat", hex: "#D7C8B2" },
  { name: "Sand", hex: "#DCC7A9" },
  { name: "Camel", hex: "#B78E63" },
  { name: "Cognac", hex: "#8B4E2A" },
  { name: "Sage", hex: "#9AA592" },
  { name: "Moss", hex: "#768265" },
  { name: "Celadon", hex: "#AFC2B4" },
  { name: "Stone", hex: "#B9B2A6" },
  { name: "Slate", hex: "#737A80" },
  { name: "Charcoal", hex: "#383836" },
  { name: "Brass", hex: "#B99A5B" },
  { name: "Walnut", hex: "#6B4F3B" },
  { name: "Oak", hex: "#C29B6B" },
  { name: "Clear", hex: "#DCE5E6" },
  { name: "Terracotta", hex: "#B96C50" },
]

export const MATERIALS: Material[] = [
  "Linen",
  "Stoneware",
  "Wool",
  "Glass",
  "Brass",
  "Oak",
  "Leather",
  "Beeswax",
]

export const MAKERS: Maker[] = [
  "Halden Studio",
  "Kiln & Form",
  "Nordic Loom",
  "Atelier Sola",
]

export const PRICE_MIN = 20
export const PRICE_MAX = 340

// 36 products calibrated to match the catalog distribution:
// Categories: Bedding(6), Vases(6), Tableware(5), Lighting(5), Kitchen(5), Throws(3), Candles(2), Clocks(3), Bags(1)
// In stock: 32, On sale: 6, Rating >= 4.0: 32, Rating >= 3.0: 36
export const PRODUCTS: Product[] = [
  // Bedding (6)
  {
    id: "p-01",
    name: "Washed Linen Duvet Cover",
    category: "Bedding",
    color: "White",
    material: "Linen",
    maker: "Nordic Loom",
    price: 180,
    rating: 4.8,
    inStock: true,
    featuredRank: 1,
    salesRank: 2,
    newestRank: 10,
    artwork: "bedding",
  },
  {
    id: "p-02",
    name: "Washed Linen Duvet Cover",
    category: "Bedding",
    color: "Sage",
    material: "Linen",
    maker: "Nordic Loom",
    price: 180,
    rating: 4.7,
    inStock: true,
    featuredRank: 6,
    salesRank: 5,
    newestRank: 14,
    artwork: "bedding",
  },
  {
    id: "p-03",
    name: "Washed Linen Duvet Cover",
    category: "Bedding",
    color: "Charcoal",
    material: "Linen",
    maker: "Nordic Loom",
    price: 144,
    originalPrice: 180,
    rating: 4.6,
    inStock: true,
    featuredRank: 14,
    salesRank: 11,
    newestRank: 20,
    artwork: "bedding",
  },
  {
    id: "p-04",
    name: "Linen Pillowcase Pair",
    category: "Bedding",
    color: "Slate",
    material: "Linen",
    maker: "Nordic Loom",
    price: 68,
    rating: 4.3,
    inStock: true,
    featuredRank: 18,
    salesRank: 14,
    newestRank: 6,
    artwork: "bedding",
  },
  {
    id: "p-05",
    name: "Heavyweight Fitted Sheet",
    category: "Bedding",
    color: "Oat",
    material: "Linen",
    maker: "Nordic Loom",
    price: 120,
    rating: 4.5,
    inStock: false,
    featuredRank: 24,
    salesRank: 21,
    newestRank: 25,
    artwork: "bedding",
  },
  {
    id: "p-06",
    name: "Stonewashed Quilt Cover",
    category: "Bedding",
    color: "Ivory",
    material: "Linen",
    maker: "Halden Studio",
    price: 210,
    originalPrice: 250,
    rating: 4.4,
    inStock: true,
    featuredRank: 27,
    salesRank: 19,
    newestRank: 8,
    artwork: "bedding",
  },

  // Vases (6)
  {
    id: "p-07",
    name: "Ring Vase",
    category: "Vases",
    color: "Sand",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 48,
    rating: 4.7,
    inStock: true,
    featuredRank: 2,
    salesRank: 1,
    newestRank: 5,
    artwork: "ring-vase",
  },
  {
    id: "p-08",
    name: "Ring Vase",
    category: "Vases",
    color: "Charcoal",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 52,
    rating: 4.8,
    inStock: true,
    featuredRank: 9,
    salesRank: 6,
    newestRank: 12,
    artwork: "tall-vase",
  },
  {
    id: "p-09",
    name: "Fluted Vessel",
    category: "Vases",
    color: "White",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 74,
    rating: 4.5,
    inStock: true,
    featuredRank: 15,
    salesRank: 16,
    newestRank: 3,
    artwork: "tall-vase",
  },
  {
    id: "p-10",
    name: "Speckled Bud Vase",
    category: "Vases",
    color: "Stone",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 34,
    rating: 3.8,
    inStock: true,
    featuredRank: 21,
    salesRank: 26,
    newestRank: 19,
    artwork: "ring-vase",
  },
  {
    id: "p-11",
    name: "Moss Glazed Amphora",
    category: "Vases",
    color: "Moss",
    material: "Stoneware",
    maker: "Atelier Sola",
    price: 96,
    rating: 4.6,
    inStock: true,
    featuredRank: 25,
    salesRank: 22,
    newestRank: 15,
    artwork: "tall-vase",
  },
  {
    id: "p-12",
    name: "Raw Terracotta Pitcher Vase",
    category: "Vases",
    color: "Terracotta",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 62,
    originalPrice: 78,
    rating: 4.2,
    inStock: false,
    featuredRank: 31,
    salesRank: 30,
    newestRank: 29,
    artwork: "ring-vase",
  },

  // Tableware (5)
  {
    id: "p-13",
    name: "Stoneware Cup, Set of 2",
    category: "Tableware",
    color: "Oat",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 38,
    rating: 4.5,
    inStock: true,
    featuredRank: 5,
    salesRank: 4,
    newestRank: 11,
    artwork: "cup",
  },
  {
    id: "p-14",
    name: "Glass Carafe",
    category: "Tableware",
    color: "Clear",
    material: "Glass",
    maker: "Atelier Sola",
    price: 42,
    rating: 4.4,
    inStock: true,
    featuredRank: 7,
    salesRank: 8,
    newestRank: 4,
    artwork: "carafe",
  },
  {
    id: "p-15",
    name: "Rim Dinner Plate, Set of 4",
    category: "Tableware",
    color: "White",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 88,
    rating: 4.7,
    inStock: true,
    featuredRank: 16,
    salesRank: 10,
    newestRank: 16,
    artwork: "plate",
  },
  {
    id: "p-16",
    name: "Celadon Matcha Bowl",
    category: "Tableware",
    color: "Celadon",
    material: "Stoneware",
    maker: "Atelier Sola",
    price: 44,
    rating: 4.6,
    inStock: true,
    featuredRank: 22,
    salesRank: 18,
    newestRank: 2,
    artwork: "cup",
  },
  {
    id: "p-17",
    name: "Matte Pasta Bowl, Set of 2",
    category: "Tableware",
    color: "Stone",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 54,
    rating: 3.9,
    inStock: true,
    featuredRank: 29,
    salesRank: 27,
    newestRank: 32,
    artwork: "plate",
  },

  // Lighting (5)
  {
    id: "p-18",
    name: "Arc Table Lamp",
    category: "Lighting",
    color: "Brass",
    material: "Brass",
    maker: "Atelier Sola",
    price: 240,
    rating: 4.6,
    inStock: true,
    featuredRank: 3,
    salesRank: 7,
    newestRank: 1,
    artwork: "lamp",
  },
  {
    id: "p-19",
    name: "Arc Table Lamp",
    category: "Lighting",
    color: "Walnut",
    material: "Oak",
    maker: "Atelier Sola",
    price: 260,
    rating: 4.7,
    inStock: true,
    featuredRank: 12,
    salesRank: 12,
    newestRank: 9,
    artwork: "lamp",
  },
  {
    id: "p-20",
    name: "Pleated Linen Desk Lamp",
    category: "Lighting",
    color: "Ivory",
    material: "Linen",
    maker: "Halden Studio",
    price: 195,
    rating: 4.5,
    inStock: true,
    featuredRank: 19,
    salesRank: 15,
    newestRank: 18,
    artwork: "lamp",
  },
  {
    id: "p-21",
    name: "Dome Floor Lamp",
    category: "Lighting",
    color: "White",
    material: "Brass",
    maker: "Atelier Sola",
    price: 340,
    rating: 4.9,
    inStock: true,
    featuredRank: 26,
    salesRank: 23,
    newestRank: 7,
    artwork: "lamp",
  },
  {
    id: "p-22",
    name: "Opal Bedside Sconce",
    category: "Lighting",
    color: "Sand",
    material: "Glass",
    maker: "Halden Studio",
    price: 165,
    originalPrice: 195,
    rating: 4.3,
    inStock: false,
    featuredRank: 33,
    salesRank: 28,
    newestRank: 27,
    artwork: "lamp",
  },

  // Kitchen (5)
  {
    id: "p-23",
    name: "Oak Serving Board",
    category: "Kitchen",
    color: "Oak",
    material: "Oak",
    maker: "Halden Studio",
    price: 64,
    rating: 4.6,
    inStock: true,
    featuredRank: 11,
    salesRank: 9,
    newestRank: 13,
    artwork: "board",
  },
  {
    id: "p-24",
    name: "Linen Kitchen Apron",
    category: "Kitchen",
    color: "Moss",
    material: "Linen",
    maker: "Nordic Loom",
    price: 58,
    rating: 4.4,
    inStock: true,
    featuredRank: 17,
    salesRank: 17,
    newestRank: 21,
    artwork: "throw",
  },
  {
    id: "p-25",
    name: "Stoneware Salt Cellar",
    category: "Kitchen",
    color: "White",
    material: "Stoneware",
    maker: "Kiln & Form",
    price: 26,
    rating: 4.5,
    inStock: true,
    featuredRank: 23,
    salesRank: 20,
    newestRank: 23,
    artwork: "cup",
  },
  {
    id: "p-26",
    name: "Walnut Pepper Mill",
    category: "Kitchen",
    color: "Camel",
    material: "Oak",
    maker: "Halden Studio",
    price: 72,
    rating: 3.7,
    inStock: true,
    featuredRank: 30,
    salesRank: 31,
    newestRank: 31,
    artwork: "tall-vase",
  },
  {
    id: "p-27",
    name: "Woven Tea Towel Trio",
    category: "Kitchen",
    color: "Sage",
    material: "Linen",
    maker: "Nordic Loom",
    price: 36,
    originalPrice: 45,
    rating: 4.6,
    inStock: true,
    featuredRank: 34,
    salesRank: 25,
    newestRank: 24,
    artwork: "throw",
  },

  // Throws (3)
  {
    id: "p-28",
    name: "Waffle Wool Throw",
    category: "Throws",
    color: "Oat",
    material: "Wool",
    maker: "Nordic Loom",
    price: 128,
    originalPrice: 160,
    rating: 4.9,
    inStock: true,
    featuredRank: 4,
    salesRank: 3,
    newestRank: 17,
    artwork: "throw",
  },
  {
    id: "p-29",
    name: "Brushed Alpaca Blanket",
    category: "Throws",
    color: "Stone",
    material: "Wool",
    maker: "Nordic Loom",
    price: 190,
    rating: 4.8,
    inStock: true,
    featuredRank: 20,
    salesRank: 13,
    newestRank: 22,
    artwork: "throw",
  },
  {
    id: "p-30",
    name: "Herringbone Merino Throw",
    category: "Throws",
    color: "Moss",
    material: "Wool",
    maker: "Halden Studio",
    price: 148,
    rating: 4.5,
    inStock: true,
    featuredRank: 28,
    salesRank: 24,
    newestRank: 28,
    artwork: "throw",
  },

  // Candles (2)
  {
    id: "p-31",
    name: "Bubble Candle",
    category: "Candles",
    color: "White",
    material: "Beeswax",
    maker: "Atelier Sola",
    price: 36,
    rating: 4.3,
    inStock: true,
    featuredRank: 8,
    salesRank: 29,
    newestRank: 26,
    artwork: "candle",
  },
  {
    id: "p-32",
    name: "Hand-Dipped Taper Pair",
    category: "Candles",
    color: "Oat",
    material: "Beeswax",
    maker: "Atelier Sola",
    price: 20,
    rating: 4.4,
    inStock: true,
    featuredRank: 32,
    salesRank: 33,
    newestRank: 34,
    artwork: "candle",
  },

  // Clocks (3)
  {
    id: "p-33",
    name: "Minimal Desk Clock",
    category: "Clocks",
    color: "Charcoal",
    material: "Brass",
    maker: "Halden Studio",
    price: 92,
    rating: 4.6,
    inStock: true,
    featuredRank: 13,
    salesRank: 32,
    newestRank: 30,
    artwork: "clock",
  },
  {
    id: "p-34",
    name: "Brushed Wall Clock",
    category: "Clocks",
    color: "Stone",
    material: "Brass",
    maker: "Halden Studio",
    price: 118,
    rating: 3.9,
    inStock: true,
    featuredRank: 35,
    salesRank: 35,
    newestRank: 35,
    artwork: "clock",
  },
  {
    id: "p-35",
    name: "Silent Mantel Clock",
    category: "Clocks",
    color: "Sand",
    material: "Oak",
    maker: "Atelier Sola",
    price: 134,
    rating: 4.5,
    inStock: true,
    featuredRank: 36,
    salesRank: 34,
    newestRank: 33,
    artwork: "clock",
  },

  // Bags (1)
  {
    id: "p-36",
    name: "Market Leather Tote",
    category: "Bags",
    color: "Cognac",
    material: "Leather",
    maker: "Halden Studio",
    price: 320,
    rating: 4.9,
    inStock: false,
    featuredRank: 10,
    salesRank: 36,
    newestRank: 36,
    artwork: "tote",
  },
]

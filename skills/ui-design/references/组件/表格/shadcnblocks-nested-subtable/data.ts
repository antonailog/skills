export type CustomerOrderStatus =
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Pending"
  | "Cancelled"

export interface SubOrderItem {
  id: string
  product: string
  category: string
  qty: number
  price: number
}

export interface CustomerOrder {
  id: string
  initials: string
  avatarClass: string
  customer: string
  email: string
  total: number
  status: CustomerOrderStatus
  totalQuantity: number
  items: SubOrderItem[]
}

export const INITIAL_CUSTOMER_ORDERS: CustomerOrder[] = [
  {
    id: "ord-mc",
    initials: "MC",
    avatarClass: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
    customer: "Marcus Chen",
    email: "marcus.chen@email.com",
    total: 384.92,
    status: "Processing",
    totalQuantity: 10,
    items: [
      { id: "mc-1", product: "USB-C Hub", category: "Electronics", qty: 1, price: 49.99 },
      { id: "mc-2", product: "Laptop Bag", category: "Accessories", qty: 1, price: 79.99 },
      { id: "mc-3", product: "Portable SSD", category: "Electronics", qty: 1, price: 129.99 },
      { id: "mc-4", product: "Cable Sleeve", category: "Accessories", qty: 2, price: 14.99 },
      { id: "mc-5", product: "Webcam Cover", category: "Accessories", qty: 3, price: 9.99 },
      { id: "mc-6", product: "Laptop Stand", category: "Office", qty: 1, price: 54.99 },
      { id: "mc-7", product: "USB Cable Pack", category: "Electronics", qty: 1, price: 19.99 },
    ],
  },
  {
    id: "ord-np",
    initials: "NP",
    avatarClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    customer: "Nina Patel",
    email: "nina.patel@email.com",
    total: 567.45,
    status: "Shipped",
    totalQuantity: 11,
    items: [
      { id: "np-1", product: "Mechanical Keyboard", category: "Electronics", qty: 1, price: 149.0 },
      { id: "np-2", product: "Ergonomic Mouse", category: "Electronics", qty: 1, price: 89.5 },
      { id: "np-3", product: "Desk Mat XL", category: "Office", qty: 2, price: 34.0 },
      { id: "np-4", product: "Wrist Rest", category: "Accessories", qty: 2, price: 24.99 },
      { id: "np-5", product: "Monitor Light Bar", category: "Office", qty: 1, price: 79.99 },
      { id: "np-6", product: "Keycap Puller", category: "Accessories", qty: 2, price: 12.99 },
      { id: "np-7", product: "Coiled USB Cable", category: "Accessories", qty: 2, price: 52.0 },
    ],
  },
  {
    id: "ord-om",
    initials: "OM",
    avatarClass: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
    customer: "Oliver Martinez",
    email: "oliver.martinez@email.com",
    total: 892.34,
    status: "Delivered",
    totalQuantity: 12,
    items: [
      { id: "om-1", product: "4K Monitor 27\"", category: "Electronics", qty: 1, price: 399.0 },
      { id: "om-2", product: "Monitor Arm", category: "Office", qty: 1, price: 119.0 },
      { id: "om-3", product: "Thunderbolt Dock", category: "Electronics", qty: 1, price: 189.99 },
      { id: "om-4", product: "DisplayPort Cable", category: "Accessories", qty: 2, price: 18.5 },
      { id: "om-5", product: "Surge Protector", category: "Office", qty: 1, price: 39.95 },
      { id: "om-6", product: "Cable Management Tray", category: "Office", qty: 2, price: 29.95 },
      { id: "om-7", product: "Screen Cleaning Kit", category: "Accessories", qty: 2, price: 14.0 },
      { id: "om-8", product: "Velcro Cable Ties", category: "Accessories", qty: 2, price: 9.75 },
    ],
  },
  {
    id: "ord-sk",
    initials: "SK",
    avatarClass: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    customer: "Sophia Kim",
    email: "sophia.kim@email.com",
    total: 246.78,
    status: "Pending",
    totalQuantity: 7,
    items: [
      { id: "sk-1", product: "Noise-Cancelling Earbuds", category: "Audio", qty: 1, price: 129.0 },
      { id: "sk-2", product: "Silicone Case", category: "Accessories", qty: 1, price: 19.99 },
      { id: "sk-3", product: "Wireless Charger Pad", category: "Electronics", qty: 1, price: 39.8 },
      { id: "sk-4", product: "Braided Charging Cable", category: "Accessories", qty: 2, price: 14.5 },
      { id: "sk-5", product: "Travel Tech Pouch", category: "Accessories", qty: 1, price: 22.99 },
      { id: "sk-6", product: "Ear Tip Assortment", category: "Audio", qty: 1, price: 6.0 },
    ],
  },
  {
    id: "ord-jw",
    initials: "JW",
    avatarClass: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    customer: "Jackson Wu",
    email: "jackson.wu@email.com",
    total: 1234.56,
    status: "Processing",
    totalQuantity: 11,
    items: [
      { id: "jw-1", product: "Studio Condenser Mic", category: "Audio", qty: 1, price: 249.0 },
      { id: "jw-2", product: "Audio Interface 2x2", category: "Audio", qty: 1, price: 199.0 },
      { id: "jw-3", product: "Boom Arm Pro", category: "Office", qty: 1, price: 109.99 },
      { id: "jw-4", product: "Studio Headphones", category: "Audio", qty: 1, price: 179.0 },
      { id: "jw-5", product: "Acoustic Foam Panels", category: "Office", qty: 2, price: 54.0 },
      { id: "jw-6", product: "XLR Studio Cable", category: "Accessories", qty: 2, price: 24.5 },
      { id: "jw-7", product: "Pop Filter Mesh", category: "Audio", qty: 1, price: 21.57 },
      { id: "jw-8", product: "LED Key Light", category: "Electronics", qty: 2, price: 159.5 },
    ],
  },
  {
    id: "ord-et",
    initials: "ET",
    avatarClass: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    customer: "Emma Thompson",
    email: "emma.thompson@email.com",
    total: 678.9,
    status: "Shipped",
    totalQuantity: 18,
    items: [
      { id: "et-1", product: "Standing Desk Converter", category: "Office", qty: 1, price: 229.0 },
      { id: "et-2", product: "Anti-Fatigue Mat", category: "Office", qty: 1, price: 59.9 },
      { id: "et-3", product: "Mesh Lumbar Cushion", category: "Office", qty: 2, price: 34.5 },
      { id: "et-4", product: "Notebook Set (A5)", category: "Stationery", qty: 4, price: 18.0 },
      { id: "et-5", product: "Fountain Pen", category: "Stationery", qty: 2, price: 42.0 },
      { id: "et-6", product: "Desk Organizer Tray", category: "Office", qty: 2, price: 29.0 },
      { id: "et-7", product: "Sticky Note Cube", category: "Stationery", qty: 6, price: 6.5 },
    ],
  },
  {
    id: "ord-lg",
    initials: "LG",
    avatarClass: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
    customer: "Lucas Gonzalez",
    email: "lucas.gonzalez@email.com",
    total: 423.67,
    status: "Delivered",
    totalQuantity: 10,
    items: [
      { id: "lg-1", product: "4K Streaming Webcam", category: "Electronics", qty: 1, price: 169.0 },
      { id: "lg-2", product: "Desk Ring Light", category: "Electronics", qty: 1, price: 49.99 },
      { id: "lg-3", product: "Mini Tripod Stand", category: "Accessories", qty: 2, price: 26.5 },
      { id: "lg-4", product: "USB-A to C Adapter", category: "Accessories", qty: 3, price: 11.99 },
      { id: "lg-5", product: "Green Screen Panel", category: "Office", qty: 1, price: 89.7 },
      { id: "lg-6", product: "Microfiber Cloth Pack", category: "Accessories", qty: 2, price: 12.5 },
    ],
  },
  {
    id: "ord-ar",
    initials: "AR",
    avatarClass: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
    customer: "Ava Robinson",
    email: "ava.robinson@email.com",
    total: 789.23,
    status: "Cancelled",
    totalQuantity: 7,
    items: [
      { id: "ar-1", product: "Drawing Tablet Pro", category: "Electronics", qty: 1, price: 349.0 },
      { id: "ar-2", product: "Stylus Nib Refill Pack", category: "Accessories", qty: 2, price: 19.99 },
      { id: "ar-3", product: "Color Calibration Sensor", category: "Electronics", qty: 1, price: 219.0 },
      { id: "ar-4", product: "Drawing Glove", category: "Accessories", qty: 2, price: 15.62 },
      { id: "ar-5", product: "Aluminum Tablet Stand", category: "Office", qty: 1, price: 150.0 },
    ],
  },
  {
    id: "ord-ef",
    initials: "EF",
    avatarClass: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
    customer: "Ethan Foster",
    email: "ethan.foster@email.com",
    total: 534.12,
    status: "Processing",
    totalQuantity: 11,
    items: [
      { id: "ef-1", product: "Smart Power Strip", category: "Electronics", qty: 2, price: 44.5 },
      { id: "ef-2", product: "NVMe Enclosure", category: "Electronics", qty: 1, price: 69.99 },
      { id: "ef-3", product: "2TB NVMe Drive", category: "Electronics", qty: 1, price: 189.0 },
      { id: "ef-4", product: "Thermal Pad Kit", category: "Accessories", qty: 2, price: 14.99 },
      { id: "ef-5", product: "Precision Screwdriver", category: "Tools", qty: 1, price: 38.65 },
      { id: "ef-6", product: "Anti-Static Mat", category: "Tools", qty: 1, price: 29.5 },
      { id: "ef-7", product: "Compressed Air Duster", category: "Office", qty: 3, price: 29.0 },
    ],
  },
  {
    id: "ord-ih",
    initials: "IH",
    avatarClass: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    customer: "Isabella Hayes",
    email: "isabella.hayes@email.com",
    total: 312.45,
    status: "Shipped",
    totalQuantity: 12,
    items: [
      { id: "ih-1", product: "Bluetooth Speaker", category: "Audio", qty: 1, price: 119.0 },
      { id: "ih-2", product: "Desk Plant Pot Trio", category: "Office", qty: 1, price: 38.5 },
      { id: "ih-3", product: "Magnetic Cable Clips", category: "Accessories", qty: 3, price: 14.99 },
      { id: "ih-4", product: "Minimalist Coasters", category: "Office", qty: 2, price: 19.99 },
      { id: "ih-5", product: "USB-C Wall Charger 65W", category: "Electronics", qty: 1, price: 49.0 },
      { id: "ih-6", product: "Cable Labels Pack", category: "Accessories", qty: 4, price: 5.25 },
    ],
  },
]

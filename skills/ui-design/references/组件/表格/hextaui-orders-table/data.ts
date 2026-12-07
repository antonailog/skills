export type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Authorized"
  | "Partially refunded"
  | "Refunded"

export type FulfillmentStatus =
  | "Unfulfilled"
  | "Fulfilled"
  | "Partially fulfilled"
  | "On hold"

export type SalesChannel = "Online Store" | "Instagram" | "Point of Sale" | "Shop App"

export type DeliveryMethod =
  | "Standard shipping"
  | "Express shipping"
  | "International shipping"
  | "Local pickup"

export type OrderRisk = "Low" | "Medium" | "High"

export interface OrderLineItem {
  name: string
  sku: string
  qty: number
  price: number
}

export interface OrderRecord {
  id: string
  orderNumber: number
  dateLabel: string
  fullDate: string
  timestamp: number
  customer: string
  email: string
  channel: SalesChannel
  total: number
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  itemsCount: number
  deliveryMethod: DeliveryMethod
  tags: string[]
  risk: OrderRisk
  archived: boolean
  lineItems: OrderLineItem[]
}

const CATALOG: Array<{ name: string; sku: string; price: number }> = [
  { name: "Desk Clock", sku: "DC-041", price: 88.0 },
  { name: "Oak Serving Board", sku: "OSB-112", price: 64.0 },
  { name: "Ceramic Pour-Over Set", sku: "CPO-209", price: 112.5 },
  { name: "Linen Table Runner", sku: "LTR-088", price: 54.0 },
  { name: "Brushed Steel Carafe", sku: "BSC-305", price: 96.0 },
  { name: "Stoneware Mug Pair", sku: "SMP-119", price: 42.0 },
  { name: "Wool Throw Blanket", sku: "WTB-410", price: 148.0 },
  { name: "Matte Candle Trio", sku: "MCT-076", price: 68.0 },
  { name: "Walnut Valet Tray", sku: "WVT-154", price: 74.0 },
  { name: "Glass Water Pitcher", sku: "GWP-228", price: 59.0 },
  { name: "Brass Bookends", sku: "BBE-312", price: 85.0 },
  { name: "Cotton Napkin Set", sku: "CNS-044", price: 38.0 },
]

function makeLineItems(seed: number, count: number, total: number): OrderLineItem[] {
  if (seed === 1048) {
    return [
      { name: "Desk Clock", sku: "DC-041", qty: 1, price: 88.0 },
      { name: "Oak Serving Board", sku: "OSB-112", qty: 1, price: 64.0 },
    ]
  }
  const uniqueRows = Math.max(1, Math.min(3, count))
  const items: OrderLineItem[] = []
  let remainingQty = count
  for (let i = 0; i < uniqueRows; i++) {
    const product = CATALOG[(seed + i * 3) % CATALOG.length]
    const qty = i === uniqueRows - 1 ? remainingQty : 1
    remainingQty = Math.max(1, remainingQty - qty)
    const unitPrice =
      uniqueRows === 1
        ? Number((total / Math.max(1, qty)).toFixed(2))
        : product.price
    items.push({
      name: product.name,
      sku: product.sku,
      qty,
      price: unitPrice,
    })
  }
  return items
}

// 精确还原 48 条订单，使顶部计数自然匹配：
// All: 48, Unfulfilled: 10, Unpaid: 4, Open: 30, Archived: 15
const TOP_14_RAW: Array<{
  num: number
  dateLabel: string
  fullDate: string
  customer: string
  channel: SalesChannel
  total: number
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  itemsCount: number
  deliveryMethod: DeliveryMethod
  tags: string[]
  risk?: OrderRisk
  archived?: boolean
}> = [
  {
    num: 1048,
    dateLabel: "Today at 4:12 AM",
    fullDate: "Wednesday, October 21, 2026 at 4:12 AM",
    customer: "Lucas Moreau",
    channel: "Instagram",
    total: 162.64,
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    itemsCount: 2,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1047,
    dateLabel: "Yesterday at 3:14 PM",
    fullDate: "Tuesday, October 20, 2026 at 3:14 PM",
    customer: "Sofia Alvarez",
    channel: "Online Store",
    total: 357.62,
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    itemsCount: 3,
    deliveryMethod: "Express shipping",
    tags: ["gift"],
  },
  {
    num: 1046,
    dateLabel: "Yesterday at 3:55 AM",
    fullDate: "Tuesday, October 20, 2026 at 3:55 AM",
    customer: "Felix Wagner",
    channel: "Point of Sale",
    total: 229.54,
    paymentStatus: "Pending",
    fulfillmentStatus: "Unfulfilled",
    itemsCount: 2,
    deliveryMethod: "International shipping",
    tags: [],
  },
  {
    num: 1045,
    dateLabel: "Oct 19 at 2:30 PM",
    fullDate: "Monday, October 19, 2026 at 2:30 PM",
    customer: "Jonah Mercer",
    channel: "Online Store",
    total: 80.0,
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    itemsCount: 2,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1044,
    dateLabel: "Oct 18 at 11:27 PM",
    fullDate: "Sunday, October 18, 2026 at 11:27 PM",
    customer: "Hannah Okafor",
    channel: "Online Store",
    total: 757.94,
    paymentStatus: "Authorized",
    fulfillmentStatus: "Unfulfilled",
    itemsCount: 4,
    deliveryMethod: "Standard shipping",
    tags: [],
    risk: "High",
  },
  {
    num: 1043,
    dateLabel: "Oct 18 at 12:52 PM",
    fullDate: "Sunday, October 18, 2026 at 12:52 PM",
    customer: "Grace Kim",
    channel: "Online Store",
    total: 343.83,
    paymentStatus: "Paid",
    fulfillmentStatus: "Partially fulfilled",
    itemsCount: 3,
    deliveryMethod: "Standard shipping",
    tags: ["pre-order", "vip"],
  },
  {
    num: 1042,
    dateLabel: "Oct 17 at 9:05 AM",
    fullDate: "Saturday, October 17, 2026 at 9:05 AM",
    customer: "Ada Whitfield",
    channel: "Online Store",
    total: 564.41,
    paymentStatus: "Partially refunded",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 4,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1041,
    dateLabel: "Oct 17 at 7:08 AM",
    fullDate: "Saturday, October 17, 2026 at 7:08 AM",
    customer: "Theo Lindqvist",
    channel: "Online Store",
    total: 149.25,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 1,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1040,
    dateLabel: "Oct 16 at 6:15 PM",
    fullDate: "Friday, October 16, 2026 at 6:15 PM",
    customer: "Priya Raman",
    channel: "Online Store",
    total: 176.08,
    paymentStatus: "Paid",
    fulfillmentStatus: "Partially fulfilled",
    itemsCount: 3,
    deliveryMethod: "Express shipping",
    tags: ["pre-order"],
  },
  {
    num: 1039,
    dateLabel: "Oct 16 at 1:43 PM",
    fullDate: "Friday, October 16, 2026 at 1:43 PM",
    customer: "Marcus Bell",
    channel: "Point of Sale",
    total: 122.75,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 2,
    deliveryMethod: "Standard shipping",
    tags: ["vip"],
  },
  {
    num: 1038,
    dateLabel: "Oct 16 at 9:21 AM",
    fullDate: "Friday, October 16, 2026 at 9:21 AM",
    customer: "Mia Rossi",
    channel: "Online Store",
    total: 147.1,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 3,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1037,
    dateLabel: "Oct 15 at 3:58 PM",
    fullDate: "Thursday, October 15, 2026 at 3:58 PM",
    customer: "Ruth Adeyemi",
    channel: "Online Store",
    total: 320.8,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 1,
    deliveryMethod: "Express shipping",
    tags: ["vip"],
  },
  {
    num: 1036,
    dateLabel: "Oct 15 at 10:36 AM",
    fullDate: "Thursday, October 15, 2026 at 10:36 AM",
    customer: "Leah Goldberg",
    channel: "Online Store",
    total: 298.08,
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    itemsCount: 2,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
  {
    num: 1035,
    dateLabel: "Oct 14 at 12:12 PM",
    fullDate: "Wednesday, October 14, 2026 at 12:12 PM",
    customer: "Sam Patel",
    channel: "Online Store",
    total: 198.84,
    paymentStatus: "Paid",
    fulfillmentStatus: "On hold",
    itemsCount: 2,
    deliveryMethod: "Standard shipping",
    tags: [],
  },
]

const EXTRA_CUSTOMERS = [
  "Clara Jensen",
  "Devon Brooks",
  "Nadia Benali",
  "Owen Gallagher",
  "Mei-Ling Zhou",
  "Rafael Costa",
  "Sienna Park",
  "Tobias Brandt",
  "Amara Diallo",
  "Callum Reid",
  "Elena Novak",
  "Gabe Morales",
  "Hana Takahashi",
  "Isaac Sterling",
  "Freya Holm",
  "Mateo Silva",
  "Zara Haddad",
  "Julian Vance",
  "Anya Petrova",
  "Leo Chen",
  "Nora Lind",
  "Victor Hugo",
  "Maya Nair",
  "Caleb Foster",
  "Iris Laurent",
  "Dante Russo",
  "Tessa Shaw",
  "Kofi Mensah",
  "Eva Kowalski",
  "Roman Aliyev",
  "Chloe Bennett",
  "Soren Dalgaard",
  "Lila Haddad",
  "Arthur Pendelton",
]

const CHANNELS: SalesChannel[] = ["Online Store", "Instagram", "Point of Sale", "Shop App"]
const DELIVERIES: DeliveryMethod[] = [
  "Standard shipping",
  "Express shipping",
  "International shipping",
  "Local pickup",
]
const TAG_SETS: string[][] = [[], ["vip"], ["gift"], ["pre-order"], ["wholesale"], [], []]

function buildInitialOrders(): OrderRecord[] {
  const baseTs = new Date("2026-10-21T04:12:00Z").getTime()
  const list: OrderRecord[] = TOP_14_RAW.map((r, idx) => ({
    id: `ord-${r.num}`,
    orderNumber: r.num,
    dateLabel: r.dateLabel,
    fullDate: r.fullDate,
    timestamp: baseTs - idx * 6.5 * 3600 * 1000,
    customer: r.customer,
    email: `${r.customer.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    channel: r.channel,
    total: r.total,
    paymentStatus: r.paymentStatus,
    fulfillmentStatus: r.fulfillmentStatus,
    itemsCount: r.itemsCount,
    deliveryMethod: r.deliveryMethod,
    tags: r.tags,
    risk: r.risk ?? "Low",
    archived: r.archived ?? false,
    lineItems: makeLineItems(r.num, r.itemsCount, r.total),
  }))

  // Extra 34 orders (#1034 down to #1001) to reach 48 total:
  // Top 14 already has: Unfulfilled=5, Unpaid(Pending+Authorized)=2, Open(not archived & not refunded)=14, Archived=0.
  // So in remaining 34 orders:
  // - 5 Unfulfilled (indices 0..4) -> total Unfulfilled = 10
  // - 2 Unpaid (Pending/Authorized, indices 0..1) -> total Unpaid = 4
  // - 15 Archived (indices 19..33) -> total Archived = 15
  // - 3 Refunded & non-archived (indices 16..18) so Open = 48 - 15(archived) - 3(closed/refunded) = 30
  for (let i = 0; i < 34; i++) {
    const num = 1034 - i
    const customer = EXTRA_CUSTOMERS[i % EXTRA_CUSTOMERS.length]
    const day = Math.max(1, 14 - Math.floor(i / 2.6))
    const hour = (9 + ((i * 5) % 11))
    const minute = String((i * 17) % 60).padStart(2, "0")
    const ampm = hour >= 12 ? "PM" : "AM"
    const displayHour = hour > 12 ? hour - 12 : hour
    const dateLabel = `Oct ${day} at ${displayHour}:${minute} ${ampm}`
    const fullDate = `October ${day}, 2026 at ${displayHour}:${minute} ${ampm}`

    let paymentStatus: PaymentStatus = "Paid"
    if (i === 0) paymentStatus = "Pending"
    else if (i === 1) paymentStatus = "Authorized"
    else if (i >= 16 && i <= 18) paymentStatus = "Refunded"
    else if (i === 11) paymentStatus = "Partially refunded"

    let fulfillmentStatus: FulfillmentStatus = "Fulfilled"
    if (i < 5) fulfillmentStatus = "Unfulfilled"
    else if (i === 7) fulfillmentStatus = "Partially fulfilled"
    else if (i === 12) fulfillmentStatus = "On hold"

    const archived = i >= 19
    const total = Number((72 + ((num * 37) % 520) + ((num * 13) % 99) / 100).toFixed(2))
    const itemsCount = 1 + ((num * 3) % 5)
    const risk: OrderRisk = i === 3 ? "High" : i === 9 ? "Medium" : "Low"

    list.push({
      id: `ord-${num}`,
      orderNumber: num,
      dateLabel,
      fullDate,
      timestamp: baseTs - (14 + i) * 7.2 * 3600 * 1000,
      customer,
      email: `${customer.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
      channel: CHANNELS[i % CHANNELS.length],
      total,
      paymentStatus,
      fulfillmentStatus,
      itemsCount,
      deliveryMethod: DELIVERIES[i % DELIVERIES.length],
      tags: TAG_SETS[i % TAG_SETS.length],
      risk,
      archived,
      lineItems: makeLineItems(num, itemsCount, total),
    })
  }

  return list
}

export const INITIAL_ORDERS: OrderRecord[] = buildInitialOrders()

export const SIMULATED_CUSTOMERS = [
  "Camille Laurent",
  "Satoshi Nakamura",
  "Elena Vance",
  "Milo Sterling",
  "Priya Deshmukh",
  "Anders Lindholm",
]

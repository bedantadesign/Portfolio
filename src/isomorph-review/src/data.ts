export type Field = { name: string; care?: string; unused?: boolean }
export type Row = { key: "data" | "write" | "people" | "model"; label: string; before?: string; after: string; isNew: boolean }
export type Request = {
  id: string; app: string; icon: "truck" | "calendar" | "calculator"; dept: string
  builder: string; first: string; version: string; asked: string
  kind: "data" | "listing" | "model"
  listLine: string; headline: string; sub: string
  rows: Row[]; same?: string
  hint: { title: string; body: string; action: string }
  why: string; checks: string[]
  source: string; noun: string; verb: string; fields: Field[]
  people: { value: string; label: string; phrase: string }[]
  hintLimits: { drop?: string[]; people?: string }
}

export const requests: Request[] = [
  {
    id: "freight", app: "Freight Audit", icon: "truck", dept: "Finance", builder: "Meera Nair", first: "Meera",
    version: "Update 14", asked: "20 min ago", kind: "data",
    listLine: "Wants to read vendor payments",
    headline: "If you approve, this app can read vendor payments.",
    sub: "Nothing else about what it can reach has changed since you approved it on 17 Nov.",
    rows: [
      { key: "data", label: "Data it can read", before: "Carrier invoices", after: "Vendor payments", isNew: true },
      { key: "write", label: "Records it can change", after: "None", isNew: false },
      { key: "people", label: "Who can open it", after: "12 people in Finance", isNew: false },
      { key: "model", label: "Data sent to AI", after: "None", isNew: false },
    ],
    same: "Same as before: changes no records, 12 people in Finance, sends nothing to AI",
    hint: { title: "Bank account numbers come with this table", body: "The app never uses them, so it will work without them.", action: "Leave them out" },
    why: "I want to catch carriers we have paid twice for the same trip.",
    checks: ["Scan is clean", "1 medium finding fixed before it reached you"],
    source: "Vendor payments", noun: "vendor payment", verb: "read",
    fields: [
      { name: "Vendor name" }, { name: "Amount" }, { name: "Date paid" }, { name: "Invoice number" }, { name: "Payment status" },
      { name: "Bank account number", care: "Sensitive", unused: true },
    ],
    people: [
      { value: "all", label: "All 12 people in Finance", phrase: "12 people in Finance" },
      { value: "one", label: "Only Meera, while she tests", phrase: "only Meera" },
    ],
    hintLimits: { drop: ["Bank account number"] },
  },
  {
    id: "shift", app: "Shift Swap", icon: "calendar", dept: "Depots", builder: "Rohit Shetty", first: "Rohit",
    version: "First release", asked: "1 hr ago", kind: "listing",
    listLine: "New app for 140 depot staff",
    headline: "If you approve, 140 depot staff can open this app.",
    sub: "It is new, so there is nothing to compare it with. This is everything it can do.",
    rows: [
      { key: "data", label: "Data it can read", after: "Shift roster", isNew: true },
      { key: "write", label: "Records it can change", after: "Shift roster, when both people agree to swap", isNew: true },
      { key: "people", label: "Who can open it", after: "140 people across 6 depots", isNew: true },
      { key: "model", label: "Data sent to AI", after: "None", isNew: false },
    ],
    hint: { title: "It changes the live roster from day one", body: "You could open it to one depot first, then widen it.", action: "Start with Pune" },
    why: "Swaps happen in a chat group now and the roster is always wrong by Friday.",
    checks: ["Scan is clean", "Tested by 5 people in preview"],
    source: "Shift roster", noun: "shift roster", verb: "use",
    fields: [{ name: "Staff name" }, { name: "Depot" }, { name: "Shift time" }, { name: "Role" }, { name: "Phone number", care: "Personal" }],
    people: [
      { value: "all", label: "All 140 depot staff", phrase: "140 depot staff" },
      { value: "pune", label: "Pune depot only, 22 people", phrase: "22 people at the Pune depot" },
    ],
    hintLimits: { people: "pune" },
  },
  {
    id: "quote", app: "Quote Builder", icon: "calculator", dept: "Sales", builder: "Farah Khan", first: "Farah",
    version: "Update 6", asked: "Yesterday", kind: "model",
    listLine: "Wants to send customer details to AI",
    headline: "If you approve, this app will send customer details to an AI model.",
    sub: "It could already read them. Sending them to a model is the new part.",
    rows: [
      { key: "model", label: "Data sent to AI", before: "None", after: "Customer details, to your approved model", isNew: true },
      { key: "data", label: "Data it can read", after: "Customers and rate card", isNew: false },
      { key: "write", label: "Records it can change", after: "Draft quotes", isNew: false },
      { key: "people", label: "Who can open it", after: "31 people in Sales", isNew: false },
    ],
    same: "Same as before: reads customers and rate card, changes draft quotes, 31 people in Sales",
    hint: { title: "The model gets customer names", body: "The draft reads the same without them. The app adds the name afterwards.", action: "Leave names out" },
    why: "It drafts the covering note, so a quote goes out in minutes.",
    checks: ["Scan is clean", "Model is on your approved list"],
    source: "Customer details", noun: "customer", verb: "send to AI",
    fields: [{ name: "Customer name", care: "Personal", unused: true }, { name: "Route" }, { name: "Weight" }, { name: "Quoted price" }],
    people: [
      { value: "all", label: "All 31 people in Sales", phrase: "31 people in Sales" },
      { value: "one", label: "Only Farah, while she tests", phrase: "only Farah" },
    ],
    hintLimits: { drop: ["Customer name"] },
  },
]

export const shipped = [
  { app: "Dock Planner", what: "Fixed a date that showed the wrong day", when: "11:42" },
  { app: "Expense Check", what: "Added a filter for travel claims", when: "11:05" },
  { app: "Freight Audit", what: "Made the table load faster", when: "10:31" },
  { app: "Fuel Log", what: "Patched one outdated package", when: "09:58" },
  { app: "Hiring Tracker", what: "Changed the wording on a button", when: "09:20" },
  { app: "Vendor Portal", what: "Patched one outdated package", when: "08:47" },
]

export const ends = [
  { value: "none", label: "No end date", phrase: "" },
  { value: "30", label: "30 days, until 28 Jan 2027", phrase: ", until 28 Jan 2027" },
  { value: "90", label: "90 days, until 29 Mar 2027", phrase: ", until 29 Mar 2027" },
]

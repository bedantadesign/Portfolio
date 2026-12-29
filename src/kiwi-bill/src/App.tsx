import { useState } from "react"
import { Check, Info, TriangleAlert, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { cn } from "@/lib/utils"
import tx from "./tx.json"

const TOTAL = 8460, MIN = 423, DAY = (0.035 * 12) / 365
const interest = (p: number) => (p >= TOTAL ? 0 : DAY * (TOTAL * 36 + (TOTAL - p) * 10) * 1.18)
const lateFee = (p: number) => (p < MIN ? 590 : 0)
const adds = (p: number) => Math.round(interest(p) + lateFee(p))
const inr = (n: number) => "₹" + n.toLocaleString("en-IN")

const rows = tx as [number, string, number, string][]
const when = (d: number) => (13 + d <= 31 ? `${13 + d} Dec` : `${13 + d - 31} Jan`)
const nice = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bSlv\b/, "SLV").replace(/\bBlr\b/, "BLR")
const cats = [
  { name: "Chai and food", match: /TIFFIN|CHAI|CANTEEN|ROLLS|JUICE/, total: 2430 },
  { name: "Groceries", match: /SUPER|FRESH|NANDINI|NEEDS/, total: 3185 },
  { name: "Autos and rides", match: /AUTO|SURESH|YATRI|MANJUNATH/, total: 1240 },
  { name: "Shops and other", match: /STATIONERY|MEDICALS|MOBILE|^SHREE/, total: 1954 },
].map((c) => ({ ...c, items: rows.filter((r) => r[3] === "DR" && c.match.test(r[1])) }))

type Mode = "full" | "min" | "other"

function Option({ value, mode, title, sub, tone, amount }: { value: Mode; mode: Mode; title: string; sub: string; tone?: "good" | "bad"; amount?: string }) {
  const on = mode === value
  return (
    <label className={cn("flex min-h-[68px] cursor-pointer items-center gap-3 rounded-xl border-2 bg-card px-4 py-3 transition-colors", on ? "border-strong bg-[#f4fcea]" : "border-border")}>
      <RadioGroupItem value={value} id={value} className="size-5 text-strong [&_svg]:size-2.5 [&_svg]:fill-[#3f7a0a]" />
      <span className="flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className={cn("block text-[13px]", tone === "good" ? "text-strong" : tone === "bad" ? "text-destructive" : "text-muted-foreground")}>{sub}</span>
      </span>
      {amount && <span className="text-[17px] font-semibold">{amount}</span>}
    </label>
  )
}

export default function App() {
  const [mode, setMode] = useState<Mode>("full")
  const [text, setText] = useState("8400")
  const [paid, setPaid] = useState<number | null>(null)
  const typed = Number(text || 0)
  const amount = mode === "full" ? TOTAL : mode === "min" ? MIN : typed
  const bad = amount <= 0 || amount > TOTAL

  if (paid !== null) {
    const full = paid >= TOTAL
    return (
      <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-4 pt-4 pb-6">
        <Button variant="ghost" size="icon" className="size-11" aria-label="Back to the bill" onClick={() => setPaid(null)}><ArrowLeft className="size-5" /></Button>
        <div className="flex flex-col items-center pt-12 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-primary"><Check className="size-10" strokeWidth={3} /></span>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">{full ? "Paid in full" : `${inr(paid)} paid`}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">{full ? "Nothing extra on your next bill." : "Your bill isn't cleared yet."}</p>
        </div>
        {!full && (
          <Card className="mt-8 gap-0 py-2">
            {[["Still owed", inr(TOTAL - paid)], ["Next bill adds", inr(adds(paid))]].map(([a, b], i) => (
              <div key={a} className="flex justify-between border-b px-5 py-4 text-[15px] last:border-b-0"><span className="text-muted-foreground">{a}</span><span className={cn("font-semibold", i === 1 && "text-destructive")}>{b}</span></div>
            ))}
          </Card>
        )}
        <div className="mt-auto pt-8">
          <Button size="lg" className="h-14 w-full rounded-full text-base font-semibold" onClick={() => setPaid(null)}>Back to the bill</Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">Demo only. No money moved.</p>
        </div>
      </main>
    )
  }

  return (
    <div className="mx-auto max-w-[430px]">
      <main className="space-y-6 px-4 pt-5 pb-36">
        <header>
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold">Your first bill</h1>
            <Badge variant="secondary">Concept demo</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Not Kiwi's app. A design idea by Bedanta Mandal with made-up numbers.</p>
        </header>

        <section aria-label="Amount due" className="rounded-2xl bg-secondary p-6">
          <p className="text-sm text-secondary-foreground">Total due</p>
          <p className="mt-1 text-5xl font-bold tracking-tight">{inr(TOTAL)}</p>
          <p className="mt-3 text-base">Pay by <strong>Tue, 2 Feb</strong></p>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold">How much will you pay?</h2>
          <RadioGroup value={mode} onValueChange={(v) => setMode(v as Mode)} className="gap-2">
            <Option value="full" mode={mode} title="Full amount" sub="Nothing extra" tone="good" amount={inr(TOTAL)} />
            <Option value="min" mode={mode} title="Minimum" sub={`Adds ${inr(adds(MIN))} to next bill`} tone="bad" amount={inr(MIN)} />
            <Option value="other" mode={mode} title="Other amount" sub="See what it adds" />
          </RadioGroup>

          {mode === "min" && (
            <Alert variant="destructive" className="mt-3 border-destructive/30 bg-[#fdf0ea]">
              <TriangleAlert />
              <AlertTitle className="line-clamp-none">Only the minimum, every month</AlertTitle>
              <AlertDescription>9 years to clear this one bill, and ₹28,505 paid in all.</AlertDescription>
            </Alert>
          )}

          {mode === "other" && (
            <div className="mt-3 space-y-3">
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl text-muted-foreground">₹</span>
                <Input aria-label="Amount to pay" inputMode="numeric" value={text ? Number(text).toLocaleString("en-IN") : ""} aria-invalid={amount > TOTAL}
                  onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 5))}
                  className="h-14 bg-card pl-9 text-xl font-semibold md:text-xl" />
              </div>
              <div className="flex gap-2">
                {[4000, 8400].map((v) => (
                  <Button key={v} variant="outline" className="h-11 rounded-full px-5" onClick={() => setText(String(v))}>{inr(v)}</Button>
                ))}
              </div>
              {amount > TOTAL ? (
                <p className="text-sm text-destructive">That's more than the bill of {inr(TOTAL)}.</p>
              ) : amount <= 0 ? (
                <p className="text-sm text-muted-foreground">Enter an amount to see what it adds.</p>
              ) : amount === TOTAL ? (
                <Alert><Check /><AlertTitle>Nothing extra</AlertTitle></Alert>
              ) : (
                <Alert variant="destructive" className="border-destructive/30 bg-[#fdf0ea]" aria-live="polite">
                  <Info />
                  <AlertTitle className="line-clamp-none text-base font-semibold">Adds {inr(adds(amount))} to your next bill</AlertTitle>
                  <AlertDescription>
                    {amount < MIN ? `Includes a ₹590 late fee. Pay at least ${inr(MIN)} to avoid it.`
                      : `You're ${inr(TOTAL - amount)} short, but interest counts on the whole bill from the day you bought.`}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold">40 payments</h2>
          <Card className="gap-0 py-0">
            <Accordion type="single" collapsible className="px-4">
              {cats.map((c) => (
                <AccordionItem key={c.name} value={c.name}>
                  <AccordionTrigger className="min-h-14 items-center text-[15px] font-normal hover:no-underline">
                    <span className="flex-1">{c.name} <span className="text-muted-foreground">· {c.items.length}</span></span>
                    <span className="font-semibold">{inr(c.total)}</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    {c.items.map((r, i) => (
                      <div key={i} className="flex justify-between py-1.5 text-[13px]"><span>{nice(r[1])} <span className="text-muted-foreground">· {when(r[0])}</span></span><span>{inr(r[2])}</span></div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="flex justify-between border-t px-4 py-4 text-[15px]"><span>Refund, 6 Jan</span><span className="pr-8 font-semibold text-strong">−₹349</span></div>
          </Card>
        </section>

        <Card className="gap-0 py-0">
          <Accordion type="multiple" className="px-4">
            <AccordionItem value="late">
              <AccordionTrigger className="min-h-14 items-center text-[15px] hover:no-underline">If you miss the date</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">Nothing paid by 5 Feb means a ₹590 late fee plus ₹528 interest on your next bill.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="math">
              <AccordionTrigger className="min-h-14 items-center text-[15px] hover:no-underline">How this is worked out</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">Made-up example: 3.5% a month plus 18% GST on interest, from an average purchase date of 28 Dec until you pay, then on what is left until the next bill on 12 Feb, with no new spends. Minimum is 5% (at least ₹200). Late fee is ₹500 plus GST if the minimum is unpaid more than three days after the due date. Real rates and methods differ by bank.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>

        <p className="text-xs leading-relaxed text-muted-foreground">I'm Bedanta, a product designer. I worked on tax and e-invoicing products at ClearTax. <a className="underline" href="https://bedanta.vercel.app" target="_blank" rel="noreferrer">bedanta.vercel.app</a> · bedanta.design@gmail.com</p>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t bg-card/95 backdrop-blur">
        <div className="mx-auto max-w-[430px] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <Button size="lg" disabled={bad} className="h-14 w-full rounded-full text-base font-semibold" onClick={() => { setPaid(amount); window.scrollTo(0, 0) }}>
            {amount > TOTAL ? "More than your bill" : bad ? "Enter an amount" : `Pay ${inr(amount)}`}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">Demo only. Nothing is charged.</p>
        </div>
      </div>
    </div>
  )
}

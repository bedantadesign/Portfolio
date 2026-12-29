import { useEffect, useMemo, useRef, useState } from "react"
import {
  TrayIcon, RocketLaunchIcon, ClockCounterClockwiseIcon, HammerIcon, TruckIcon, CalendarDotsIcon, CalculatorIcon,
  DatabaseIcon, PencilSimpleLineIcon, UsersThreeIcon, SparkleIcon, ArrowRightIcon, ShieldCheckIcon, LightbulbIcon,
  CheckCircleIcon, ArrowUUpLeftIcon, SlidersHorizontalIcon, CaretRightIcon, CopyIcon, CheckIcon, ArrowLeftIcon,
  CaretDownIcon, HourglassMediumIcon, PackageIcon, PlusIcon,
} from "@phosphor-icons/react"
import { Toaster, toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { ends, requests, shipped, type Request, type Row } from "./data"

type View = "review" | "shipped" | "log" | "builder"
type Limits = { drop: string[]; people: string; end: string }
type Decision = { kind: "approved" | "limited" | "back"; limits?: Limits; note?: string }

const appIcon = { truck: TruckIcon, calendar: CalendarDotsIcon, calculator: CalculatorIcon }
const rowIcon = { data: DatabaseIcon, write: PencilSimpleLineIcon, people: UsersThreeIcon, model: SparkleIcon }
const isNarrow = () => window.matchMedia("(max-width: 899px)").matches

function limitText(r: Request, l: Limits) {
  const kept = r.fields.length - l.drop.length
  const person = r.people.find((p) => p.value === l.people)!
  const end = ends.find((e) => e.value === l.end)!
  const amount = l.drop.length ? `${kept} of ${r.fields.length} ${r.noun} fields` : `all ${r.noun} fields`
  return `${r.app} can ${r.verb === "send to AI" ? `send ${amount} to AI` : `${r.verb} ${amount}`}. Open to ${person.phrase}${end.phrase}.`
}
const dropped = (l?: Limits) => (l?.drop.length ? `${l.drop.join(", ")} left out.` : "")

export default function App() {
  const [view, setView] = useState<View>("review")
  const [sel, setSel] = useState<string | null>(isNarrow() || location.search.includes("film") ? null : "freight")
  const [done, setDone] = useState<Record<string, Decision>>({})
  const waiting = requests.filter((r) => !done[r.id])
  const go = (v: View) => { setView(v); if (v === "review" && isNarrow()) setSel(null) }

  const decide = (r: Request, d: Decision) => {
    setDone((s) => ({ ...s, [r.id]: d }))
    toast(d.kind === "back" ? `Sent back to ${r.first}` : `${r.app} approved${d.kind === "limited" ? " with limits" : ""}`)
  }
  const undo = (r: Request) => { setDone((s) => { const n = { ...s }; delete n[r.id]; return n }); toast(`${r.app} is back in review`) }

  const nav: { v: View; label: string; short: string; icon: typeof TrayIcon; n?: number }[] = [
    { v: "review", label: "Needs you", short: "Needs you", icon: TrayIcon, n: waiting.length },
    { v: "shipped", label: "Shipped on its own", short: "Shipped", icon: RocketLaunchIcon },
    { v: "log", label: "Decisions", short: "Decisions", icon: ClockCounterClockwiseIcon },
    { v: "builder", label: "What builders see", short: "Builders", icon: HammerIcon },
  ]
  const current = requests.find((r) => r.id === sel)

  return (
    <div className="flex h-full flex-col min-[900px]:flex-row">
      <aside className="flex shrink-0 flex-col bg-sidebar text-sidebar-foreground min-[900px]:w-60 min-[900px]:p-3">
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-3 min-[900px]:px-2 min-[900px]:pt-2 min-[900px]:pb-5">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><PackageIcon weight="fill" className="size-4" /></span>
          <span className="text-sm font-semibold">Kestrel Logistics</span>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-2 pb-2 min-[900px]:flex-col min-[900px]:p-0">
          {nav.map(({ v, label, short, icon: Icon, n }) => (
            <button key={v} data-nav={v} onClick={() => go(v)} aria-current={view === v ? "page" : undefined}
              className={cn("flex h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm text-sidebar-muted transition-colors outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring min-[900px]:h-9 min-[900px]:gap-2.5",
                view === v && "bg-sidebar-accent text-sidebar-foreground")}>
              <Icon className="size-4.5 max-[899px]:hidden" weight={view === v ? "fill" : "regular"} />
              <span className="max-[899px]:hidden">{label}</span><span className="min-[900px]:hidden">{short}</span>
              {!!n && <span className="ml-auto rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">{n}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden min-[900px]:block">
          <p className="px-2 pb-4 text-xs leading-relaxed text-sidebar-muted">Concept prototype. The company, people and data are made up.</p>
          <div className="flex items-center gap-2.5 border-t border-white/10 px-2 pt-3">
            <Avatar><AvatarFallback className="bg-sidebar-accent text-xs text-sidebar-foreground">AR</AvatarFallback></Avatar>
            <div className="text-sm leading-tight">Anil Rao<div className="text-xs text-sidebar-muted">IT admin</div></div>
          </div>
        </div>
      </aside>

      <main className="min-h-0 min-w-0 flex-1">
        {view === "review" && (
          <div className="flex h-full">
            <Queue sel={sel} setSel={setSel} done={done} onShipped={() => go("shipped")} hidden={!!current} />
            {current
              ? <Detail key={current.id} r={current} d={done[current.id]} decide={decide} undo={undo} back={() => setSel(null)}
                  next={waiting.find((w) => w.id !== current.id)} goNext={setSel} />
              : <div className="hidden flex-1 place-items-center text-sm text-muted-foreground min-[900px]:grid">Pick a request to see what would change.</div>}
          </div>
        )}
        {view === "shipped" && <Shipped />}
        {view === "log" && <Log done={done} undo={undo} />}
        {view === "builder" && <Builder done={done} />}
      </main>
      <Toaster position="bottom-right" toastOptions={{ style: { fontFamily: "inherit" } }} />
    </div>
  )
}

function Queue({ sel, setSel, done, onShipped, hidden }: { sel: string | null; setSel: (s: string) => void; done: Record<string, Decision>; onShipped: () => void; hidden: boolean }) {
  const left = requests.filter((r) => !done[r.id]).length
  return (
    <section data-film="queue" aria-label="Requests" className={cn("flex w-full shrink-0 flex-col overflow-y-auto border-r min-[900px]:w-80", hidden && "max-[899px]:hidden")}>
      <header className="px-5 pt-6 pb-4">
        <h1 className="text-lg font-semibold tracking-tight">{left ? `${left} ${left === 1 ? "app needs" : "apps need"} you` : "Nothing needs you"}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{left ? "Each one would reach something new." : "New requests will show up here."}</p>
      </header>
      <ul className="border-t">
        {requests.map((r) => {
          const Icon = appIcon[r.icon], d = done[r.id]
          return (
            <li key={r.id} className="border-b">
              <button data-req={r.id} onClick={() => setSel(r.id)} aria-current={sel === r.id ? "true" : undefined}
                className={cn("relative flex w-full gap-3 px-5 py-4 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted", sel === r.id && "bg-muted before:absolute before:inset-y-0 before:left-0 before:w-0.75 before:bg-primary")}>
                <Icon className="mt-0.5 size-5 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{r.app}</span>
                  <span className={cn("block text-sm", d ? "text-muted-foreground" : "text-foreground")}>{d ? status(d) : r.listLine}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{r.first}, {r.dept} · {r.asked}</span>
                </span>
                {d && <CheckCircleIcon weight="fill" className={cn("mt-0.5 ml-auto size-4.5 shrink-0", d.kind === "back" ? "text-muted-foreground" : "text-go")} />}
              </button>
            </li>
          )
        })}
      </ul>
      <button data-film="quiet" onClick={onShipped} className="mt-auto flex items-center gap-3 border-t px-5 py-4 text-left text-sm outline-none hover:bg-muted/60 focus-visible:bg-muted">
        <RocketLaunchIcon className="size-5 shrink-0 text-go" />
        <span><span className="block">{shipped.length} updates shipped on their own today</span><span className="text-muted-foreground">They reach nothing new.</span></span>
        <CaretRightIcon className="ml-auto size-4 shrink-0 text-muted-foreground" />
      </button>
    </section>
  )
}
const status = (d: Decision) => d.kind === "back" ? "Sent back" : d.kind === "limited" ? "Approved with limits" : "Approved"

function Detail({ r, d, decide, undo, back, next, goNext }: { r: Request; d?: Decision; decide: (r: Request, d: Decision) => void; undo: (r: Request) => void; back: () => void; next?: Request; goNext: (s: string) => void }) {
  const [showSame, setShowSame] = useState(false)
  const [dialog, setDialog] = useState<"limits" | "back" | null>(null)
  const title = useRef<HTMLHeadingElement>(null), had = useRef(!!d), opener = useRef<HTMLElement | null>(null)
  useEffect(() => { if (had.current !== !!d) { had.current = !!d; setTimeout(() => title.current?.focus(), 0) } }, [d])
  const open = (k: "limits" | "back") => { opener.current = document.activeElement as HTMLElement; setDialog(k) }
  const refocus = (e: Event) => { e.preventDefault(); (opener.current?.isConnected ? opener.current : title.current)?.focus() }
  const fresh = r.same ? r.rows.filter((x) => x.isNew) : r.rows
  const same = r.same ? r.rows.filter((x) => !x.isNew) : []
  const Icon = appIcon[r.icon]
  return (
    <section data-film="detail" aria-label={r.app} className="flex min-w-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-5 py-6 min-[900px]:px-10 min-[900px]:py-8">
          <Button variant="ghost" size="sm" className="mb-3 -ml-2.5 min-[900px]:hidden" onClick={back}><ArrowLeftIcon /> All requests</Button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon className="size-5 text-foreground" /><span className="font-medium text-foreground">{r.app}</span><span>{r.version}</span>
          </div>
          <div data-film="headline">
            <h2 ref={title} tabIndex={-1} className="outline-none mt-4 max-w-[24ch] text-3xl leading-[1.15] font-semibold tracking-tight text-balance">{!d ? r.headline : d.kind === "back" ? `Sent back to ${r.first}.` : d.kind === "limited" ? "Approved, with limits." : "Approved."}</h2>
            {!d && <p className="mt-3 max-w-[58ch] text-base text-muted-foreground">{r.sub}</p>}
          </div>

          {d && <Settled r={r} d={d} undo={undo} next={next} goNext={goNext} />}

          <div data-film="changes" className="mt-7 overflow-hidden rounded-xl border">
            {fresh.map((row) => <ChangeRow key={row.key} row={row} />)}
            {r.same && (
              <>
                <button data-film="same" onClick={() => setShowSame(!showSame)} aria-expanded={showSame}
                  className="flex w-full items-center gap-3 border-t bg-muted/50 px-5 py-3 text-left text-sm text-muted-foreground outline-none hover:bg-muted focus-visible:bg-muted">
                  <span className="flex-1">{r.same}</span><CaretDownIcon className={cn("size-4 shrink-0 transition-transform", showSame && "rotate-180")} />
                </button>
                {showSame && same.map((row) => <ChangeRow key={row.key} row={row} />)}
              </>
            )}
          </div>

          {!d && (
            <div data-film="hint" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-care-soft max-[480px]:items-start px-5 py-4">
              <LightbulbIcon className="size-5 shrink-0 text-care" />
              <div className="min-w-0 flex-1 basis-56 text-sm"><p className="font-medium">{r.hint.title}</p><p className="text-foreground/75">{r.hint.body}</p></div>
              <Button data-act="hint" variant="outline" onClick={() => open("limits")}>{r.hint.action}</Button>
            </div>
          )}

          <dl className="mt-7 grid gap-6 text-sm min-[600px]:grid-cols-2">
            <div><dt className="text-muted-foreground">Why {r.first} needs it</dt><dd className="mt-1.5 leading-relaxed">“{r.why}”</dd></div>
            <div><dt className="text-muted-foreground">Checks</dt>
              {r.checks.map((c) => <dd key={c} className="mt-1.5 flex items-start gap-2"><ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-go" />{c}</dd>)}
            </div>
          </dl>
        </div>
      </div>
      {!d && (
        <footer data-film="actions" className="border-t bg-background py-3.5">
          <div className="mx-auto flex max-w-3xl flex-wrap gap-2 px-5 min-[900px]:px-10">
            <Button data-act="approve" size="lg" className="max-[480px]:px-3 max-[480px]:[&_svg]:hidden" onClick={() => decide(r, { kind: "approved" })}><CheckIcon weight="bold" /> Approve</Button>
            <Button data-act="limits" size="lg" className="max-[480px]:px-3 max-[480px]:[&_svg]:hidden" variant="outline" onClick={() => open("limits")}><SlidersHorizontalIcon /> <span><span className="max-[480px]:hidden">Approve with limits</span><span className="min-[481px]:hidden">With limits</span></span></Button>
            <Button data-act="back" size="lg" className="max-[480px]:px-2.5 max-[480px]:[&_svg]:hidden" variant="ghost" onClick={() => open("back")}><ArrowUUpLeftIcon /> Send back</Button>
          </div>
        </footer>
      )}
      <LimitsDialog r={r} refocus={refocus} open={dialog === "limits"} close={() => setDialog(null)} save={(limits) => { setDialog(null); decide(r, { kind: "limited", limits }) }} />
      <BackDialog r={r} refocus={refocus} open={dialog === "back"} close={() => setDialog(null)} save={(note) => { setDialog(null); decide(r, { kind: "back", note }) }} />
    </section>
  )
}

function ChangeRow({ row }: { row: Row }) {
  const Icon = rowIcon[row.key]
  return (
    <div className="flex gap-4 border-t px-5 py-4 first:border-t-0">
      <Icon className="mt-0.5 size-5 shrink-0" weight={row.isNew ? "fill" : "regular"} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground">{row.label}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          {row.before && <><span className="text-muted-foreground">{row.before}</span>{row.before === "None" ? <ArrowRightIcon className="size-4 text-muted-foreground" aria-label="becomes" /> : <PlusIcon className="size-4 text-muted-foreground" aria-label="and now" />}</>}
          <span className={cn(row.isNew && "font-medium")}>{row.after}</span>
        </p>
      </div>
      {row.isNew && <Badge className="mt-0.5 self-start border-transparent bg-go-soft text-go">New</Badge>}
    </div>
  )
}

function Settled({ r, d, undo, next, goNext }: { r: Request; d: Decision; undo: (r: Request) => void; next?: Request; goNext: (s: string) => void }) {
  return (
    <div data-film="settled" className={cn("mt-6 flex animate-in flex-wrap items-start gap-x-4 gap-y-3 rounded-xl px-5 py-4 fade-in-0 slide-in-from-bottom-2 duration-300", d.kind === "back" ? "bg-muted" : "bg-go-soft")}>
      <CheckCircleIcon weight="fill" className={cn("mt-0.5 size-5 shrink-0", d.kind === "back" ? "text-muted-foreground" : "text-go")} />
      <div className="min-w-0 flex-1 basis-56 text-sm">
        <p className="text-foreground/75">{d.kind === "limited" ? `${limitText(r, d.limits!)} ${dropped(d.limits)}` : d.kind === "back" ? `“${d.note}”` : r.kind === "listing" ? "The app is going live now." : "The update is going live now."}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => undo(r)}>Undo</Button>
        {next && <Button data-act="next" size="sm" onClick={() => goNext(next.id)}>Next request <ArrowRightIcon /></Button>}
      </div>
    </div>
  )
}

function LimitsDialog({ r, open, close, save, refocus }: { r: Request; refocus: (e: Event) => void; open: boolean; close: () => void; save: (l: Limits) => void }) {
  const [l, setL] = useState<Limits>({ drop: r.hintLimits.drop ?? [], people: r.hintLimits.people ?? "all", end: "none" })
  const none = l.drop.length === r.fields.length
  const any = l.drop.length > 0 || l.people !== "all" || l.end !== "none"
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent onCloseAutoFocus={refocus} data-film="limits" className="max-h-[92dvh] gap-5 overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>Approve with limits</DialogTitle><DialogDescription>{r.app} gets only what you leave on.</DialogDescription></DialogHeader>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{r.source} it can {r.verb}</legend>
          <div className="divide-y rounded-lg border">
            {r.fields.map((f) => {
              const on = !l.drop.includes(f.name)
              return (
                <label key={f.name} data-field={f.name} className="flex min-h-10 cursor-pointer items-center gap-3 px-3.5 text-sm">
                  <Checkbox checked={on} onCheckedChange={() => setL({ ...l, drop: on ? [...l.drop, f.name] : l.drop.filter((x) => x !== f.name) })} />
                  <span className={cn(!on && "text-muted-foreground line-through")}>{f.name}</span>
                  {f.unused && <span className="text-xs text-muted-foreground max-[420px]:hidden">Not used by the app</span>}
                  {f.care && <Badge className="ml-auto border-transparent bg-care-soft text-care">{f.care}</Badge>}
                </label>
              )
            })}
          </div>
        </fieldset>
        <div className="grid gap-4 min-[460px]:grid-cols-2">
          <Pick label="Who can open it" value={l.people} set={(people) => setL({ ...l, people })} options={r.people} name="people" />
          <Pick label="Ends" value={l.end} set={(end) => setL({ ...l, end })} options={ends} name="end" />
        </div>
        <p data-film="summary" aria-live="polite" className="rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed">
          {none ? "Leave at least one field on, or send the request back." : limitText(r, l)}
        </p>
        <DialogFooter>
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button data-act="save-limits" disabled={none || !any} onClick={() => save(l)}><CheckIcon weight="bold" /> Approve with these limits</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Pick({ label, value, set, options, name }: { label: string; value: string; set: (v: string) => void; options: { value: string; label: string }[]; name: string }) {
  return (
    <div className="min-w-0">
      <p id={`l-${name}`} className="mb-2 text-sm font-medium">{label}</p>
      <Select value={value} onValueChange={set}>
        <SelectTrigger data-pick={name} aria-labelledby={`l-${name}`} className="w-full [&>span]:truncate"><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o.value} data-opt={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  )
}

function BackDialog({ r, open, close, save, refocus }: { r: Request; refocus: (e: Event) => void; open: boolean; close: () => void; save: (n: string) => void }) {
  const field = r.fields.find((f) => f.care)!.name.toLowerCase()
  const starts = [
    { t: "Ask for less", v: `Please take ${field} out of the request. The app should work without it.` },
    { t: "Explain why", v: `What will people do with ${r.source.toLowerCase()} in this app? One line is enough.` },
    { t: "Test it first", v: "Try it with two colleagues in preview first, then ask again." },
  ]
  const [note, setNote] = useState(starts[0].v)
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent onCloseAutoFocus={refocus} data-film="back" className="max-h-[92dvh] gap-5 overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>Send back to {r.first}</DialogTitle><DialogDescription>{r.first} gets this note, plus a version to paste into a coding agent.</DialogDescription></DialogHeader>
        <div className="flex flex-wrap gap-2">
          {starts.map((s) => <Button key={s.t} size="sm" variant={note === s.v ? "secondary" : "outline"} aria-pressed={note === s.v} onClick={() => setNote(s.v)}>{s.t}</Button>)}
        </div>
        <Textarea aria-label={`Note to ${r.first}`} rows={4} value={note} onChange={(e) => setNote(e.target.value)} />
        <DialogFooter>
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button data-act="save-back" disabled={!note.trim()} onClick={() => save(note.trim())}><ArrowUUpLeftIcon /> Send back</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Page({ title, sub, children, film }: { title: string; sub: string; children: React.ReactNode; film: string }) {
  return (
    <section data-film={film} className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-6 min-[900px]:px-10 min-[900px]:py-10">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 max-w-[60ch] text-muted-foreground">{sub}</p>
        <div className="mt-7">{children}</div>
      </div>
    </section>
  )
}

function Shipped() {
  const [ask, setAsk] = useState<Record<string, boolean>>({})
  return (
    <Page film="shipped" title="Shipped on its own" sub="These updates passed the scan and reach the same data, people and models as before. Turn on Ask me to see the next one from an app before it ships.">
      <div className="rounded-xl border">
        <Table>
          <TableHeader><TableRow><TableHead className="px-5">App</TableHead><TableHead>What changed</TableHead><TableHead className="max-[600px]:hidden">Today</TableHead><TableHead className="px-5 text-right">Ask me</TableHead></TableRow></TableHeader>
          <TableBody>
            {shipped.map((s) => (
              <TableRow key={s.app}>
                <TableCell className="px-5 py-3.5 font-medium">{s.app}</TableCell>
                <TableCell className="whitespace-normal">{s.what}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums max-[600px]:hidden">{s.when}</TableCell>
                <TableCell className="px-5 text-right"><Switch aria-label={`Ask me about the next ${s.app} update`} checked={!!ask[s.app]} onCheckedChange={(v) => setAsk({ ...ask, [s.app]: v })} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Page>
  )
}

function Log({ done, undo }: { done: Record<string, Decision>; undo: (r: Request) => void }) {
  const mine = requests.filter((r) => done[r.id])
  const old = [
    { app: "Freight Audit", what: "Approved. First release, 12 people in Finance.", when: "17 Nov" },
    { app: "Vendor Portal", what: "Approved with limits. Read only, ends 31 Jan 2027.", when: "12 Nov" },
  ]
  return (
    <Page film="log" title="Decisions" sub="What you allowed, in the same words you saw when you decided.">
      <ul className="divide-y rounded-xl border">
        {mine.map((r) => {
          const d = done[r.id]
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm">
              <div className="min-w-0 flex-1 basis-64"><p className="font-medium">{r.app}</p>
                <p className="text-muted-foreground">{status(d)}. {d.kind === "limited" ? `${limitText(r, d.limits!)} ${dropped(d.limits)}` : d.kind === "back" ? `“${d.note}”` : r.headline.replace("If you approve, this", "This").replace(/^If you approve, /, "")}</p></div>
              <span className="text-muted-foreground">Today</span><Button size="sm" variant="outline" onClick={() => undo(r)}>Undo</Button>
            </li>
          )
        })}
        {old.map((o) => (
          <li key={o.when} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm">
            <div className="min-w-0 flex-1 basis-64"><p className="font-medium">{o.app}</p><p className="text-muted-foreground">{o.what}</p></div><span className="text-muted-foreground">{o.when}</span>
          </li>
        ))}
      </ul>
    </Page>
  )
}

function Builder({ done }: { done: Record<string, Decision> }) {
  return (
    <Page film="builder" title="What builders see" sub="The same decision from the other side. Builders get a plain answer and the next step, not a status code.">
      <div className="grid gap-4">
        {requests.map((r) => <BuilderCard key={r.id} r={r} d={done[r.id]} />)}
      </div>
    </Page>
  )
}

function BuilderCard({ r, d }: { r: Request; d?: Decision }) {
  const [copied, setCopied] = useState(false)
  const Icon = appIcon[r.icon]
  const prompt = useMemo(() => {
    if (d?.kind === "limited" && d.limits!.drop.length) {
      const list = d.limits!.drop.map((x) => x.toLowerCase()).join(", "), it = d.limits!.drop.length > 1 ? "them" : "it"
      if (r.kind === "model") return `${r.app} cannot send ${list} to the AI model. Take ${it} out of every model request. If the text needs ${it}, add ${it} in the app afterwards, then check a draft.`
      return `${r.app} cannot use ${list}. Do not add ${it} to any screen or query, and check that everything still works without ${it}.`
    }
    if (d?.kind === "back") return `Update ${r.app} based on this note from IT: "${d.note}" Then list what you changed in plain words.`
    return ""
  }, [r, d])
  const copy = async () => { try { await navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { toast("Select the text to copy it") } }
  return (
    <article className="rounded-xl border p-5 text-sm">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground"><span className="font-medium text-foreground">{r.app}</span> · {r.first}</p>
          <p className="mt-1 text-base font-medium">{!d ? "Waiting for Anil in IT" : d.kind === "back" ? "Anil needs one thing before this can go live" : r.kind === "listing" ? "Your app is live" : "Your update is live"}</p>
          <p className="mt-0.5 text-muted-foreground">{!d ? (r.kind === "listing" ? "Nobody else can open it yet." : "The version people use now keeps running.") : d.kind === "back" ? `“${d.note}”` : d.kind === "limited" ? `${limitText(r, d.limits!)} ${dropped(d.limits)}` : "Approved as you asked."}</p>
        </div>
        {!d ? <HourglassMediumIcon className="size-5 shrink-0 text-muted-foreground" /> : d.kind === "back" ? <ArrowUUpLeftIcon className="size-5 shrink-0 text-care" /> : <CheckCircleIcon weight="fill" className="size-5 shrink-0 text-go" />}
      </div>
      {prompt && (
        <div className="mt-4 flex flex-wrap items-end gap-3 rounded-lg bg-muted px-4 py-3">
          <div className="min-w-0 flex-1 basis-64"><p className="text-xs text-muted-foreground">For your coding agent</p><p className="mt-1 leading-relaxed">{prompt}</p></div>
          <Button size="sm" variant="outline" onClick={copy}>{copied ? <CheckIcon /> : <CopyIcon />}{copied ? "Copied" : "Copy"}</Button>
        </div>
      )}
    </article>
  )
}

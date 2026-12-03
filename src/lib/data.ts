/**
 * data.ts — loads the YAML files in src/data/, checks them, and does the math.
 *
 * Why the checking? If someone makes a typo in a YAML file, we want the BUILD
 * to fail with a plain-English message (and the live site to stay as it was),
 * rather than publishing a page that says "$NaN".
 */
import { parse } from 'yaml';
import { z } from 'astro/zod';

import bagRaw from '../data/bag-items.yaml?raw';
import driveRaw from '../data/drive.yaml?raw';
import trackerRaw from '../data/tracker.yaml?raw';
import contactRaw from '../data/contact.yaml?raw';

// ── helpers ──────────────────────────────────────────────────
const date = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))
  .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v), {
    message: 'Dates must look like 2026-12-13 (year-month-day)',
  });
const money = z.number({ message: 'Money must be a plain number like 12.50 (no $ sign, no commas)' }).min(0);
const count = z.number({ message: 'Bag counts must be whole numbers' }).int().min(0);

function load<T extends z.ZodType>(file: string, raw: string, schema: T): z.infer<T> {
  let doc: unknown;
  try {
    doc = parse(raw);
  } catch (e) {
    throw new Error(`\n\n🛑 ${file} has a formatting problem (usually indentation or a missing quote):\n${(e as Error).message}\n`);
  }
  const result = schema.safeParse(doc);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `   • ${i.path.join(' → ') || '(top)'}: ${i.message}`);
    throw new Error(`\n\n🛑 ${file} has a problem:\n${lines.join('\n')}\n`);
  }
  return result.data;
}

// ── bag items ────────────────────────────────────────────────
export const CATEGORIES = {
  packaging: { label: 'The bag itself', color: 'var(--kraft-dark)' },
  hygiene: { label: 'Hygiene', color: 'var(--sky)' },
  'first-aid': { label: 'First aid', color: 'var(--sky-deep)' },
  food: { label: 'Food & water', color: 'var(--kraft)' },
  warmth: { label: 'Warmth', color: 'var(--cocoa)' },
  connection: { label: 'Stay connected', color: 'var(--butter-deep)' },
  cash: { label: 'A little cash', color: 'var(--mint)' },
} as const;
type Category = keyof typeof CATEGORIES;

const bagSchema = z.object({
  prices_as_of: z.coerce.string(),
  items: z.array(
    z.object({
      name: z.string(),
      category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]], {
        message: `category must be one of: ${Object.keys(CATEGORIES).join(', ')}`,
      }),
      per_bag: z.number().positive(),
      pack_price: money,
      pack_qty: z.number().int().positive(),
      size: z.string().optional(),
      seller: z.string().optional(),
      essential: z.boolean().default(true),
      link: z.url().optional(),
    }),
  ),
});

const bagData = load('bag-items.yaml', bagRaw, bagSchema);

export const bagItems = bagData.items.map((it) => {
  const unit = it.pack_price / it.pack_qty;
  return { ...it, unit, perBagCost: unit * it.per_bag };
});
export const pricesAsOf = bagData.prices_as_of;
export const costPerBag = bagItems.reduce((s, it) => s + it.perBagCost, 0);

export const costByCategory = (Object.keys(CATEGORIES) as Category[])
  .map((key) => ({
    key,
    ...CATEGORIES[key],
    cost: bagItems.filter((i) => i.category === key).reduce((s, i) => s + i.perBagCost, 0),
  }))
  .filter((c) => c.cost > 0)
  .sort((a, b) => b.cost - a.cost);

// ── drive ────────────────────────────────────────────────────
const driveSchema = z.object({
  title: z.string(),
  year: z.number(),
  bag_goal: count,
  giveaway: z.object({
    date,
    time: z.string(),
    place: z.string(),
    place_detail: z.string().optional(),
    map_link: z.url().optional(),
  }),
  collecting: z.object({
    last_day: date,
    last_day_note: z.string().optional(),
    area: z.string(),
    dropoff_points: z.array(z.object({ name: z.string(), detail: z.string().optional() })).nullish().transform((v) => v ?? []),
  }),
  leftovers: z.object({ date, note: z.string() }),
  needs: z.object({
    warm: z.array(z.string()),
    food: z.array(z.string()),
    care: z.array(z.string()),
  }),
});
export const drive = load('drive.yaml', driveRaw, driveSchema);

// ── tracker ──────────────────────────────────────────────────
const list = <T extends z.ZodType>(s: T) => z.array(s).nullish().transform((v) => v ?? []);
const trackerSchema = z.object({
  money_in: list(z.object({ date, from: z.string().optional(), amount: money })),
  bags_packed: list(z.object({ date, bags: count, cost: money, note: z.string().optional() })),
  bags_delivered: list(z.object({ date, where: z.string(), bags: count })),
  other_spending: list(z.object({ date, what: z.string(), amount: money })),
});
const tracker = load('tracker.yaml', trackerRaw, trackerSchema);

const sum = <T>(arr: T[], f: (x: T) => number) => arr.reduce((s, x) => s + f(x), 0);

export const stats = (() => {
  const raised = sum(tracker.money_in, (m) => m.amount);
  const spentOnBags = sum(tracker.bags_packed, (b) => b.cost);
  const spentOther = sum(tracker.other_spending, (o) => o.amount);
  const spent = spentOnBags + spentOther;
  const packed = sum(tracker.bags_packed, (b) => b.bags);
  const delivered = sum(tracker.bags_delivered, (b) => b.bags);
  const actualCostPerBag = packed > 0 ? spentOnBags / packed : null;
  return {
    raised,
    spent,
    spentOnBags,
    spentOther,
    balance: raised - spent,
    packed,
    delivered,
    onHand: Math.max(packed - delivered, 0),
    goal: drive.bag_goal,
    estCostPerBag: costPerBag,
    actualCostPerBag,
    // How many more bags the money on hand could pack, at the actual (or estimated) price
    canStillPack: Math.max(Math.floor((raised - spent) / (actualCostPerBag ?? costPerBag)), 0),
    estimatedGoalCost: drive.bag_goal * costPerBag,
    // value of bags handed out vs bags still waiting, for the spending bar
    spentDelivered: (actualCostPerBag ?? 0) * Math.min(delivered, packed),
    spentWaiting: (actualCostPerBag ?? 0) * Math.max(packed - delivered, 0),
    log: [
      ...tracker.money_in.map((m) => ({ date: m.date, kind: 'in' as const, text: `Donations${m.from ? ` via ${m.from}` : ''}`, amount: m.amount })),
      ...tracker.bags_packed.map((b) => ({ date: b.date, kind: 'packed' as const, text: `Packed ${b.bags} bags${b.note ? ` (${b.note})` : ''}`, amount: -b.cost })),
      ...tracker.bags_delivered.map((b) => ({ date: b.date, kind: 'delivered' as const, text: `Handed out ${b.bags} bags at ${b.where}`, amount: null })),
      ...tracker.other_spending.map((o) => ({ date: o.date, kind: 'other' as const, text: o.what, amount: -o.amount })),
    ].sort((a, b) => b.date.localeCompare(a.date)),
  };
})();

// ── contact ──────────────────────────────────────────────────
const contactSchema = z.object({
  phone: z.string().nullish().transform((v) => v ?? ''),
  email: z.string().nullish().transform((v) => v ?? ''),
  social: z.object({ instagram: z.string().nullish(), facebook: z.string().nullish() }).partial().default({}),
  donate: z.object({
    venmo: z.string().nullish(),
    cashapp: z.string().nullish(),
    paypal: z.string().nullish(),
    venmo_note: z.string().nullish(),
    wishlist_url: z.string().nullish(),
    wishlist_label: z.string().default('Shop our wishlist'),
  }),
  web3forms_key: z.string().nullish(),
});
export const contact = load('contact.yaml', contactRaw, contactSchema);

const clean = (s?: string | null) => (s ?? '').trim().replace(/^[@$]/, '');
export const venmoNote = (contact.donate.venmo_note ?? '').trim();
// Venmo payment links can pre-fill the note: venmo.com/<user>?txn=pay&note=...
const venmoUrl = `https://venmo.com/${clean(contact.donate.venmo)}?txn=pay` + (venmoNote ? `&note=${encodeURIComponent(venmoNote)}` : '');
export const payLinks = [
  contact.donate.venmo && { name: 'Venmo', handle: '@' + clean(contact.donate.venmo), url: venmoUrl, note: venmoNote },
  contact.donate.cashapp && { name: 'Cash App', handle: '$' + clean(contact.donate.cashapp), url: `https://cash.app/$${clean(contact.donate.cashapp)}` },
  contact.donate.paypal && { name: 'PayPal', handle: clean(contact.donate.paypal), url: `https://paypal.me/${clean(contact.donate.paypal)}` },
].filter(Boolean) as { name: string; handle: string; url: string; note?: string }[];

// ── formatting ───────────────────────────────────────────────
export const telHref = (p: string) => 'tel:+1' + p.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

export const usd = (n: number, cents = true) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

export const prettyDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' }) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { ...opts, timeZone: 'America/Chicago' });

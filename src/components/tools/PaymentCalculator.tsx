"use client";

import PriceInWords from "@/components/ui/PriceInWords";

import { useEffect, useMemo, useState } from "react";
import PrintablePlan from "@/components/tools/PrintablePlan";
import { useAuth } from "@/context/AuthContext";
import {
  createSavedPlan,
  getSavedPlan,
  type SavedPlanInputs,
} from "@/lib/api/savedPlans";
import {
  applyDiscount,
  areaUnit,
  AREA_UNITS,
  buildDatedSchedule,
  computePlan,
  DISCOUNT_TARGETS,
  FREQUENCIES,
  formatDueDate,
  formatExact,
  formatPKR,
  netPlan,
  planDurationMonths,
  toSqft,
  type AreaUnit,
  type DiscountTarget,
  type Frequency,
  type PlanComponent,
} from "@/lib/paymentPlanBuilder";

type Props = {
  /** Pre-fills from a listing, so "Calculate" on a property lands ready to use. */
  initialArea?: number;
  initialRate?: number;
  initialPrice?: number;
  title?: string;
  /** Reopens a plan the buyer saved, by its id. */
  savedPlanId?: string;
};

/**
 * Buyer-facing payment calculator.
 *
 * Mirrors the admin plan builder exactly — same engine, same components, same
 * two-way behaviour — so a buyer's estimate and the published plan cannot
 * drift apart. Set either a percentage or an instalment amount on any row;
 * whatever is left blank shares the remainder so the plan totals 100%.
 */

/** The components a plan can be split across, in the order they fall due. */
const FIELDS = [
  { key: "booking", label: "Booking", countable: false },
  { key: "confirmation", label: "Confirmation", countable: false },
  { key: "monthly", label: "Monthly", countable: true },
  { key: "quarterly", label: "Quarterly", countable: true },
  { key: "biannual", label: "Bi-Annual", countable: true },
  { key: "balloon", label: "Balloon", countable: true },
  { key: "grey", label: "Grey Structure", countable: false },
  { key: "possession", label: "Possession", countable: false },
] as const;

/** How many months apart each component's instalments fall. */
const FREQ_MONTHS: Record<string, number> = {
  monthly: 1,
  quarterly: 3,
  biannual: 6,
  balloon: 6,
};

const DEFAULT_FREQ: Record<string, Frequency> = {
  booking: "once",
  confirmation: "once",
  monthly: "monthly",
  quarterly: "quarterly",
  biannual: "biannual",
  balloon: "balloon",
  grey: "once",
  possession: "once",
};

/**
 * Instalment count implied by the plan duration — a 3-year plan paid monthly
 * is 36 instalments, quarterly is 12 — so the duration is set once rather
 * than counted by hand.
 */
function deriveCount(componentKey: string, years: number): number | null {
  const months = FREQ_MONTHS[componentKey];
  if (!months || years <= 0) return null;
  return Math.max(1, Math.round((years * 12) / months));
}

function num(value: string | null | undefined): number {
  if (!value || value.trim() === "") return 0;
  const n = Number(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/*
 * Null-tolerant on purpose: a blank field is an empty string here but comes
 * back as null through JSON, so a plan reopened from the API would crash
 * this on `.trim()` if it insisted on a string.
 */
function has(value: string | null | undefined): boolean {
  return !!value && value.trim() !== "";
}

/** One row's two inputs plus its count, all held as typed text. */
type RowState = { percent: string; amount: string; count: string };

/**
 * Restores a saved plan's rows to the typed-text shape the inputs need.
 *
 * Every blank field goes out as "" and comes back as null, and a missing
 * component -- one added to FIELDS after the plan was saved -- is absent
 * altogether, so both are filled in here rather than at each use.
 */
function normaliseRows(
  saved: Record<string, Partial<Record<keyof RowState, string | null>>>,
): Record<string, RowState> {
  return Object.fromEntries(
    FIELDS.map((f) => {
      const row = saved[f.key] ?? {};
      return [
        f.key,
        {
          percent: row.percent ?? "",
          amount: row.amount ?? "",
          count: row.count ?? "",
        },
      ];
    }),
  );
}

const emptyRow: RowState = { percent: "", amount: "", count: "" };

export default function PaymentCalculator({
  initialArea,
  initialRate,
  initialPrice,
  title,
  savedPlanId,
}: Props) {
  const [mode, setMode] = useState<"area" | "price">(
    initialPrice && !initialArea ? "price" : "area",
  );
  const [area, setArea] = useState(initialArea ? String(initialArea) : "");
  const [unit, setUnit] = useState<AreaUnit>("sqft");
  const [startDate, setStartDate] = useState("");
  const [rate, setRate] = useState(initialRate ? String(initialRate) : "");
  const [price, setPrice] = useState(initialPrice ? String(initialPrice) : "");
  /*
   * Defaulted rather than left blank: an empty duration silently leaves
   * every instalment count at 1, and the placeholder made the field look
   * filled when it was not.
   */
  const [duration, setDuration] = useState("4");

  /* Money off, and which part of the plan it comes off. */
  const [discount, setDiscount] = useState("");
  const [discountTarget, setDiscountTarget] = useState<DiscountTarget>("total");

  const [rows, setRows] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(FIELDS.map((f) => [f.key, { ...emptyRow }])),
  );

  /*
   * The rate is quoted per whichever unit is selected, so the two multiply
   * directly — converting the area to sq ft here would double-count.
   */
  const totalPrice = mode === "area" ? num(area) * num(rate) : num(price);
  const unitShort = areaUnit(unit).short;

  /* Placeholders in the selected unit, so the hint is never misleading. */
  const areaPlaceholder =
    unit === "sqft" ? "1125" : unit === "marla" ? "5" : "1";
  const ratePlaceholder =
    unit === "sqft" ? "14850" : unit === "marla" ? "3300000" : "66000000";

  /* Dates come off the input as yyyy-mm-dd; parse as local, not UTC. */
  const startDateValue = useMemo(() => {
    if (!startDate) return null;
    const [y, m, d] = startDate.split("-").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }, [startDate]);
  const hasPrice = totalPrice > 0;
  const durationYears = num(duration);

  const components: PlanComponent[] = useMemo(
    () =>
      FIELDS.map((f) => {
        const row = rows[f.key] ?? emptyRow;
        const pctSet = has(row.percent);
        const amtSet = has(row.amount);

        // A typed percentage wins; otherwise a typed amount drives the split.
        const pinned: PlanComponent["pinned"] = pctSet
          ? "percent"
          : amtSet
            ? "amount"
            : "none";

        return {
          key: f.key as PlanComponent["key"],
          label: f.label,
          percent: pctSet ? num(row.percent) : undefined,
          amount: amtSet ? num(row.amount) : undefined,
          // A typed count wins; otherwise the duration decides how many.
          count: !f.countable
            ? 1
            : has(row.count)
              ? Math.max(1, num(row.count))
              : (deriveCount(f.key, durationYears) ?? 1),
          frequency: DEFAULT_FREQ[f.key],
          pinned,
        };
      }),
    [rows, durationYears],
  );

  const plan = useMemo(
    () => computePlan(components, totalPrice),
    [components, totalPrice],
  );
  const months = planDurationMonths(plan);

  /*
   * The discount is applied after the split, so the percentages still
   * describe the list price while every amount shown is what is payable.
   */
  const discounted = useMemo(
    () => applyDiscount(plan, num(discount), discountTarget),
    [plan, discount, discountTarget],
  );
  const hasDiscount = discounted.applied > 0.005;

  /* Net figures in, so the schedule and the printout need no discount logic. */
  const netted = useMemo(() => netPlan(plan, discounted), [plan, discounted]);

  const datedRows = useMemo(
    () => buildDatedSchedule(netted, startDateValue),
    [netted, startDateValue],
  );

  const targetLabel =
    DISCOUNT_TARGETS.find((t) => t.value === discountTarget)?.label ?? "";

  /*
   * Which document the printer gets. Setting it and calling window.print()
   * in the same handler would print the previous one, because React has not
   * re-rendered yet — so the dialog is opened from an effect, after the
   * chosen document is on the page.
   */
  const [printMode, setPrintMode] = useState<"summary" | "full">("full");
  const [printQueued, setPrintQueued] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!printQueued) return;
    setPrintQueued(false);
    window.print();
  }, [printQueued]);

  const printAs = (mode: "summary" | "full") => {
    setPrintMode(mode);
    setPrintQueued(true);
  };

  /*
   * Saving needs an account, because a plan has to come back on another
   * device and after the browser is cleared -- which is the whole point of
   * keeping one.
   */
  const { user } = useAuth();
  const [saveTitle, setSaveTitle] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  /** Everything needed to rebuild this plan exactly as it stands. */
  const planInputs = (): SavedPlanInputs => ({
    mode,
    area,
    unit,
    rate,
    price,
    startDate,
    duration,
    discount,
    discountTarget,
    rows,
  });

  const savePlan = async () => {
    const name = saveTitle.trim();
    if (!name) return;

    setSaving(true);
    setSaveNotice(null);
    try {
      const { data } = await createSavedPlan({
        title: name,
        inputs: planInputs(),
        totalPrice,
        netTotal: discounted.netTotal,
      });
      setSavedId(data.id);
      setSaveOpen(false);
      setSaveTitle("");
      setSaveNotice(`Saved as "${data.title}".`);
    } catch (err) {
      const e = err as Error;
      setSaveNotice(e.message || "Could not save this plan.");
    } finally {
      setSaving(false);
    }
  };

  /* Reopening a saved plan restores every field it was built from. */
  const [loadingSaved, setLoadingSaved] = useState(Boolean(savedPlanId));

  useEffect(() => {
    if (!savedPlanId) return;
    let cancelled = false;

    getSavedPlan(savedPlanId)
      .then(({ data }) => {
        if (cancelled || !data.inputs) return;
        const i = data.inputs;
        setMode(i.mode === "price" ? "price" : "area");
        setArea(i.area ?? "");
        setUnit((i.unit as AreaUnit) ?? "sqft");
        setRate(i.rate ?? "");
        setPrice(i.price ?? "");
        setStartDate(i.startDate ?? "");
        setDuration(i.duration ?? "4");
        setDiscount(i.discount ?? "");
        setDiscountTarget((i.discountTarget as DiscountTarget) ?? "total");
        // JSON turns every blank field into null; the inputs are typed text.
        if (i.rows) setRows(normaliseRows(i.rows));
        setSavedId(data.id);
        setSaveNotice(`Opened "${data.title}".`);
      })
      .catch(() => {
        if (!cancelled) setSaveNotice("Could not open that saved plan.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSaved(false);
      });

    return () => {
      cancelled = true;
    };
  }, [savedPlanId]);

  /** The plan as pasteable text, for WhatsApp and email. */
  const planAsText = () => {
    const lines: string[] = ["Payment Plan | SarzameenX"];
    if (title) lines.push(title);
    lines.push("");

    if (mode === "area" && num(area) > 0) {
      lines.push(`Property Size: ${num(area).toLocaleString()} ${unitShort}`);
      lines.push(`Rate: ${formatPKR(num(rate))} / ${unitShort}`);
    }
    lines.push(`Total Price: ${formatPKR(totalPrice)}`);

    if (hasDiscount) {
      lines.push(
        `Discount: ${formatPKR(discounted.applied)} off ${
          discountTarget === "total" ? "the total" : targetLabel
        }`,
      );
      lines.push(`Net Payable: ${formatPKR(discounted.netTotal)}`);
    }

    if (startDateValue) {
      lines.push(`Booking Date: ${formatDueDate(startDateValue)}`);
    }
    if (months > 0) {
      lines.push(`Duration: about ${Math.ceil(months / 12)} years`);
    }

    lines.push("", "PAYMENT PLAN");
    for (const c of netted.components) {
      if (c.resolvedTotal <= 0.005) continue;
      lines.push(
        c.count > 1
          ? `- ${c.label}: ${formatExact(c.resolvedEach)} × ${c.count} = ${formatPKR(c.resolvedTotal)}`
          : `- ${c.label}: ${formatPKR(c.resolvedTotal)} (one payment)`,
      );
    }

    lines.push("", `Total: ${formatPKR(discounted.netTotal)}`, "");
    lines.push(
      "An estimate only. Actual plans vary by developer and project. Contact the agent for the published schedule.",
    );

    return lines.join("\n");
  };

  const copyPlan = async () => {
    const text = planAsText();

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /*
       * Clipboard access is refused in some in-app browsers, so fall back to
       * the old selection trick rather than leaving the button dead.
       */
      const box = document.createElement("textarea");
      box.value = text;
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      try {
        document.execCommand("copy");
      } catch {
        /* Nothing more to try; the button simply does not confirm. */
        document.body.removeChild(box);
        return;
      }
      document.body.removeChild(box);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  /** Clearing the other side lets one drive, so the two never fight. */
  const setPercent = (key: string, value: string) =>
    setRows((prev) => ({
      ...prev,
      [key]: { ...prev[key], percent: value, amount: "" },
    }));

  const setAmount = (key: string, value: string) =>
    setRows((prev) => ({
      ...prev,
      [key]: { ...prev[key], amount: value, percent: "" },
    }));

  const setCount = (key: string, value: string) =>
    setRows((prev) => ({ ...prev, [key]: { ...prev[key], count: value } }));

  const resetAll = () => {
    setRows(Object.fromEntries(FIELDS.map((f) => [f.key, { ...emptyRow }])));
    setDiscount("");
    setDiscountTarget("total");
  };

  return (
    <div className="print-root">
      {/* Hidden on screen; the browser prints this instead of the page. */}
      <PrintablePlan
        plan={netted}
        totalPrice={totalPrice}
        discount={hasDiscount ? discounted.applied : 0}
        discountLabel={targetLabel}
        netTotal={discounted.netTotal}
        mode={printMode}
        area={mode === "area" ? num(area) : null}
        unit={unit}
        rate={num(rate)}
        startDate={startDateValue}
        title={title}
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      {/* Price inputs */}
      <div className="min-w-0 rounded-lg border border-border bg-white p-5">
        <h2 className="text-[15px] font-bold text-heading">
          {title ? `Plan for ${title}` : "Your details"}
        </h2>

        <div className="mt-4 flex rounded-md border border-border p-1">
          {(["area", "price"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={[
                "flex-1 rounded px-3 py-1.5 text-[12px] font-semibold transition-colors",
                mode === m
                  ? "bg-primary text-white"
                  : "text-muted hover:text-heading",
              ].join(" ")}
            >
              {m === "area" ? "Area × Rate" : "Total price"}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {mode === "area" ? (
            <>
              <Field label="Unit">
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as AreaUnit)}
                  className={inputClass}
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label={`Area (${unitShort})`}>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder={areaPlaceholder}
                    className={inputClass}
                  />
                  {/* Same size in sq ft, for comparing against a sq ft rate. */}
                  {unit !== "sqft" && num(area) > 0 && (
                    <p className="mt-1 text-[10.5px] text-muted">
                      = {toSqft(num(area), unit).toLocaleString()} sq ft
                    </p>
                  )}
                </Field>

                <Field label={`Rate / ${unitShort}`}>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    placeholder={ratePlaceholder}
                    className={inputClass}
                  />
                  <PriceInWords
                    value={num(rate)}
                    className="mt-1 text-[10.5px] text-muted"
                  />
                </Field>
              </div>
            </>
          ) : (
            <Field label="Total price (PKR)">
              <input
                type="number"
                min={0}
                step="any"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 4885650"
                className={inputClass}
              />
              <PriceInWords
                value={num(price)}
                className="mt-1 text-[10.5px] text-muted"
              />
            </Field>
          )}

          <div className="rounded-md bg-primary-light px-3 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
              Total price
            </p>
            <p className="mt-0.5 text-[17px] font-bold text-primary">
              {hasPrice ? formatPKR(totalPrice) : "—"}
            </p>
            <PriceInWords
              value={totalPrice}
              className="mt-0.5 text-[11px] font-medium text-primary/80"
            />
            {mode === "area" && hasPrice && (
              <p className="mt-0.5 text-[10.5px] text-primary/70">
                {num(area).toLocaleString()} × {num(rate).toLocaleString()}
              </p>
            )}

            {hasDiscount && (
              <div className="mt-2.5 border-t border-primary/20 pt-2">
                <p className="flex items-center justify-between text-[11.5px] font-semibold text-red-600">
                  <span>Less discount</span>
                  <span>− {formatPKR(discounted.applied)}</span>
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  Net payable
                </p>
                <p className="mt-0.5 text-[17px] font-bold text-primary">
                  {formatPKR(discounted.netTotal)}
                </p>
                <PriceInWords
                  value={discounted.netTotal}
                  className="mt-0.5 text-[11px] font-medium text-primary/80"
                />
              </div>
            )}
          </div>

          <Field label="Booking date">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1 text-[10.5px] text-muted">
              Dates every instalment on the printout.
            </p>
          </Field>

          <Field label="Plan duration (years)">
            <input
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 4"
              className={inputClass}
            />
            <p className="mt-1 text-[10px] text-muted">
              {durationYears > 0
                ? "Sets the instalment counts"
                : "Fills the counts automatically"}
            </p>
          </Field>

          {/*
           * Discount.
           *
           * Taken off after the split, so the percentages above keep
           * describing the list price while the amounts below are what is
           * actually payable.
           */}
          <div className="rounded-md border border-border bg-surface p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-heading">
              Discount
            </p>

            <div className="mt-2.5 flex flex-col gap-2.5">
              <Field label="Discount amount (PKR)">
                <input
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="e.g. 250000"
                  className={inputClass}
                />
                <PriceInWords
                  value={num(discount)}
                  className="mt-1 text-[10.5px] text-muted"
                />
              </Field>

              <Field label="Apply discount to">
                <select
                  value={discountTarget}
                  onChange={(e) =>
                    setDiscountTarget(e.target.value as DiscountTarget)
                  }
                  className={inputClass}
                >
                  {DISCOUNT_TARGETS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/*
             * A discount larger than the part it comes off would turn an
             * instalment negative, so it is capped and the buyer is told.
             */}
            {discounted.capped && (
              <p className="mt-2 rounded bg-amber-50 px-2 py-1.5 text-[10.5px] leading-4 text-amber-700">
                {discountTarget === "total"
                  ? `The discount is more than the plan total, so only ${formatPKR(discounted.applied)} could be applied.`
                  : `${targetLabel} is only ${formatPKR(discounted.applied)}, so the rest of the discount could not be applied there. Pick another section or Total Amount.`}
              </p>
            )}

            {hasDiscount && !discounted.capped && (
              <p className="mt-2 text-[10.5px] leading-4 text-muted">
                {discountTarget === "total"
                  ? "Spread across every section in proportion to its share."
                  : `Taken off ${targetLabel} only.`}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Plan table */}
      {/* `min-w-0` lets this column shrink; without it the wide table inside
          pushed the whole page past the right edge on a phone. */}
      <div className="min-w-0 rounded-lg border border-border bg-white p-5">
        <h2 className="text-[15px] font-bold text-heading">Your payment plan</h2>
        <p className="mt-1 text-[11.5px] leading-5 text-muted">
          Set <strong>either</strong> a percentage <strong>or</strong> an
          instalment amount for each component. Anything left blank shares the
          remainder automatically so the plan totals 100%.
        </p>

        {hasDiscount && (
          <p className="mt-2 rounded-md bg-primary-light px-3 py-2 text-[11px] leading-5 text-primary">
            The percentage and amount columns still describe the{" "}
            <strong>list price</strong>. The Discount and Payable columns show
            what you pay after {formatPKR(discounted.applied)} off
            {discountTarget === "total" ? " the total" : ` ${targetLabel}`}.
          </p>
        )}

        {/*
          Five columns cannot be read on a phone — scrolling sideways to reach
          Count and Total makes the plan hard to follow. Below md: each
          component becomes a card instead.
        */}
        <div className="mt-4 flex flex-col gap-3 md:hidden">
          {FIELDS.map((f, i) => {
            const c = plan.components[i];
            const d = discounted.components[i];
            const row = rows[f.key] ?? emptyRow;
            const auto = c?.derived ?? false;

            return (
              <div
                key={f.key}
                className="rounded-md border border-border bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-heading">
                    {f.label}
                    {auto && hasPrice && (
                      <span className="ml-1.5 rounded bg-primary-light px-1.5 py-0.5 text-[9px] font-semibold uppercase text-primary">
                        auto
                      </span>
                    )}
                  </span>
                  <span className="text-right text-[13px] font-bold text-primary">
                    {hasPrice && d && d.netTotal > 0 ? formatPKR(d.netTotal) : "—"}
                    {/* The list figure stays visible, so the saving is clear. */}
                    {d && d.discount > 0.005 && (
                      <span className="mt-0.5 block text-[10px] font-medium text-muted line-through">
                        {formatPKR(c.resolvedTotal)}
                      </span>
                    )}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] uppercase tracking-wide text-muted">
                      Percentage
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={row.percent}
                      onChange={(e) => setPercent(f.key, e.target.value)}
                      placeholder={
                        auto && hasPrice && c ? c.resolvedPercent.toFixed(2) : "—"
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-[10px] uppercase tracking-wide text-muted">
                      Amount each
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={row.amount}
                      onChange={(e) => setAmount(f.key, e.target.value)}
                      placeholder={
                        hasPrice && c ? String(Math.round(c.resolvedEach)) : "—"
                      }
                      className={inputClass}
                    />
                    {/* Spelled out, so a mistyped zero is obvious. */}
                    {c && c.resolvedEach > 0 && (
                      <PriceInWords
                        value={c.resolvedEach}
                        className="mt-1 text-[10px] text-muted"
                      />
                    )}
                  </label>
                </div>

                {f.countable && (
                  <label className="mt-2 block">
                    <span className="mb-1 block text-[10px] uppercase tracking-wide text-muted">
                      Number of payments
                    </span>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={row.count}
                      onChange={(e) => setCount(f.key, e.target.value)}
                      placeholder={String(deriveCount(f.key, durationYears) ?? 1)}
                      className={inputClass}
                    />
                  </label>
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2.5">
            <span className="text-[13px] font-bold text-heading">
              Total · {plan.percentTotal.toFixed(2)}%
            </span>
            <span className="text-[13px] font-bold text-primary">
              {hasPrice ? formatPKR(discounted.netTotal) : "—"}
            </span>
          </div>
        </div>

        <div className="mt-4 hidden overflow-x-auto rounded-md border border-border md:block">
          <table className="w-full min-w-[640px] text-[12px]">
            <thead>
              <tr className="bg-surface text-left text-[10px] uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">Component</th>
                <th className="px-3 py-2 font-medium">Percentage</th>
                <th className="px-3 py-2 font-medium">Amount each</th>
                <th className="px-3 py-2 font-medium">Count</th>
                {hasDiscount && (
                  <th className="px-3 py-2 text-right font-medium">Discount</th>
                )}
                <th className="px-3 py-2 text-right font-medium">
                  {hasDiscount ? "Payable" : "Total"}
                </th>
              </tr>
            </thead>
            <tbody>
              {FIELDS.map((f, i) => {
                const c = plan.components[i];
                const d = discounted.components[i];
                const row = rows[f.key] ?? emptyRow;
                const auto = c?.derived ?? false;

                return (
                  <tr key={f.key} className="border-t border-border">
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-heading">
                      {f.label}
                      {auto && hasPrice && (
                        <span className="ml-1.5 rounded bg-primary-light px-1.5 py-0.5 text-[9px] font-semibold uppercase text-primary">
                          auto
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.percent}
                        onChange={(e) => setPercent(f.key, e.target.value)}
                        placeholder={
                          auto && hasPrice && c
                            ? c.resolvedPercent.toFixed(2)
                            : "—"
                        }
                        className={inputClass}
                      />
                    </td>

                    <td className="px-3 py-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.amount}
                        onChange={(e) => setAmount(f.key, e.target.value)}
                        placeholder={
                          hasPrice && c ? String(Math.round(c.resolvedEach)) : "—"
                        }
                        className={inputClass}
                      />
                      {c && c.resolvedEach > 0 && (
                        <PriceInWords
                          value={c.resolvedEach}
                          className="mt-1 text-[10px] text-muted"
                        />
                      )}
                    </td>

                    <td className="px-3 py-1.5">
                      {f.countable ? (
                        <input
                          type="number"
                          min={1}
                          step={1}
                          inputMode="numeric"
                          value={row.count}
                          onChange={(e) => setCount(f.key, e.target.value)}
                          placeholder={String(
                            deriveCount(f.key, durationYears) ?? 1,
                          )}
                          className={inputClass}
                        />
                      ) : (
                        <span className="text-muted">1</span>
                      )}
                    </td>

                    {hasDiscount && (
                      <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-red-600">
                        {d && d.discount > 0.005
                          ? `− ${formatPKR(d.discount)}`
                          : "—"}
                      </td>
                    )}

                    <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-heading">
                      {hasPrice && d && d.netTotal > 0
                        ? formatPKR(d.netTotal)
                        : "—"}
                    </td>
                  </tr>
                );
              })}

              <tr className="border-t border-border bg-surface font-bold text-heading">
                <td className="px-3 py-2">Total</td>
                <td className="px-3 py-2">{plan.percentTotal.toFixed(2)}%</td>
                <td className="px-3 py-2" />
                <td className="px-3 py-2" />
                {hasDiscount && (
                  <td className="whitespace-nowrap px-3 py-2 text-right text-red-600">
                    − {formatPKR(discounted.applied)}
                  </td>
                )}
                <td className="whitespace-nowrap px-3 py-2 text-right text-primary">
                  {hasPrice ? formatPKR(discounted.netTotal) : "—"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Balance banner */}
        <div
          className={[
            "mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md px-3 py-2 text-[11.5px] font-medium",
            !hasPrice
              ? "bg-surface text-muted"
              : plan.overAllocated
                ? "bg-red-50 text-red-700"
                : plan.valid
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700",
          ].join(" ")}
        >
          <span>
            {!hasPrice
              ? "Enter the area and rate to start."
              : plan.overAllocated
                ? `Over-allocated by ${(plan.pinnedPercent - 100).toFixed(2)}%, reduce one of the values you set.`
                : plan.valid
                  ? `Adds up to 100%${
                      months > 0
                        ? ` over roughly ${Math.ceil(months / 12)} year${months > 12 ? "s" : ""}`
                        : ""
                    }, good to go.`
                  : `${plan.percentTotal.toFixed(2)}% assigned, set a value for at least one more component.`}
          </span>

          <button
            type="button"
            onClick={resetAll}
            className="rounded border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-muted transition-colors hover:text-heading"
          >
            Reset
          </button>
        </div>

        {/*
         * The table above is the working view; this is the plan as a buyer
         * would read it — what to pay and when, without the inputs.
         */}
        {hasPrice && plan.valid && (
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-heading">
                Your payment schedule
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyPlan}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-1.5 text-[11.5px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                >
                  <CopyIcon />
                  {copied ? "Copied" : "Copy plan"}
                </button>

                <button
                  type="button"
                  onClick={() => printAs("summary")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-1.5 text-[11.5px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                >
                  <PrinterIcon />
                  Print summary
                </button>

                <button
                  type="button"
                  onClick={() => printAs("full")}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <PrinterIcon />
                  Print full plan
                </button>

                {/*
                  Saving needs an account: a plan kept only in this browser
                  is gone on the next device, which defeats keeping it.
                */}
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSaveOpen((o) => !o);
                      setSaveNotice(null);
                      if (!saveTitle.trim()) {
                        setSaveTitle(title ?? "My payment plan");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-1.5 text-[11.5px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                  >
                    <SaveIcon />
                    Save plan
                  </button>
                ) : (
                  <a
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary"
                  >
                    <SaveIcon />
                    Log in to save
                  </a>
                )}
              </div>
            </div>

            {saveOpen && user && (
              <div className="mt-3 flex flex-wrap items-end gap-2 rounded-md border border-border bg-surface p-3">
                <label className="min-w-0 flex-1">
                  <span className="mb-1 block text-[10px] uppercase tracking-wide text-muted">
                    Name this plan
                  </span>
                  <input
                    value={saveTitle}
                    onChange={(e) => setSaveTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") savePlan();
                    }}
                    maxLength={120}
                    placeholder="e.g. DHA Phase 6, 10 Marla"
                    className={inputClass}
                  />
                </label>

                <button
                  type="button"
                  onClick={savePlan}
                  disabled={saving || !saveTitle.trim()}
                  className="rounded-md bg-primary px-3.5 py-2 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {saving ? "Saving…" : "Save"}
                </button>

                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className="rounded-md border border-border bg-white px-3 py-2 text-[11.5px] font-semibold text-muted transition-colors hover:text-heading"
                >
                  Cancel
                </button>
              </div>
            )}

            {saveNotice && (
              <p className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-primary-light px-3 py-2 text-[11.5px] font-medium text-primary">
                <span>{saveNotice}</span>
                {savedId && (
                  <a href="/my-plans" className="font-semibold underline">
                    See your saved plans
                  </a>
                )}
              </p>
            )}

            {!startDateValue && (
              <p className="mt-1.5 text-[11px] text-muted">
                Set a booking date to put a due date on every instalment.
              </p>
            )}
            <div className="mt-2 overflow-x-auto rounded-md border border-border">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="bg-surface text-left text-[10px] uppercase tracking-wide text-muted">
                    <th className="px-3 py-2 font-medium">Payment</th>
                    <th className="px-3 py-2 text-right font-medium">Amount</th>
                    <th className="px-3 py-2 font-medium">
                      {startDateValue ? "Due date" : "Schedule"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/*
                   * With a booking date the buyer gets one dated row per
                   * instalment, which is what a developer's statement looks
                   * like; without one, the components stay grouped.
                   */}
                  {startDateValue
                    ? datedRows.map((row, index) => (
                        <tr
                          key={`${row.label}-${index}`}
                          className="border-t border-border text-text"
                        >
                          <td className="px-3 py-2">{row.label}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-heading">
                            {formatExact(row.amount)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-muted">
                            {formatDueDate(row.dueDate)}
                          </td>
                        </tr>
                      ))
                    : netted.components
                        .filter((c) => c.resolvedTotal > 0.005)
                        .map((c) => (
                          <tr key={c.key} className="border-t border-border text-text">
                            <td className="px-3 py-2">{c.label}</td>
                            <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-heading">
                              {formatExact(c.resolvedEach)}
                            </td>
                            <td className="px-3 py-2 text-muted">
                              {c.count > 1
                                ? `× ${c.count} ${
                                    FREQUENCIES.find((x) => x.value === c.frequency)
                                      ?.label.toLowerCase() ?? "payments"
                                  }`
                                : "One payment"}
                            </td>
                          </tr>
                        ))}
                  {hasDiscount && (
                    <>
                      <tr className="border-t border-border text-muted">
                        <td className="px-3 py-2">List price</td>
                        <td className="whitespace-nowrap px-3 py-2 text-right">
                          {formatPKR(totalPrice)}
                        </td>
                        <td className="px-3 py-2">Before discount</td>
                      </tr>
                      <tr className="border-t border-border text-red-600">
                        <td className="px-3 py-2">Discount</td>
                        <td className="whitespace-nowrap px-3 py-2 text-right font-semibold">
                          − {formatPKR(discounted.applied)}
                        </td>
                        <td className="px-3 py-2">
                          {discountTarget === "total"
                            ? "Spread across all sections"
                            : `On ${targetLabel}`}
                        </td>
                      </tr>
                    </>
                  )}
                  <tr className="border-t border-border bg-surface font-bold text-heading">
                    <td className="px-3 py-2">
                      {hasDiscount ? "Net payable" : "Total"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right text-primary">
                      {formatPKR(discounted.netTotal)}
                    </td>
                    <td className="px-3 py-2 text-muted">
                      {hasDiscount
                        ? `${((discounted.netTotal / totalPrice) * 100).toFixed(2)}% of list`
                        : "100%"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <p className="mt-3 text-[11px] leading-5 text-muted">
          An estimate only. Actual plans vary by developer and project.
          Contact the agent for the published schedule.
        </p>
        </div>
      </div>
    </div>
  );
}

function SaveIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M17 21v-8H7v8M7 3v5h8" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function PrinterIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.5 9V3.5h11V9" />
      <path d="M6.5 18H5a2 2 0 0 1-2-2v-4.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2h-1.5" />
      <rect x="6.5" y="14" width="11" height="6.5" rx="1" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-md border border-border bg-white px-3 py-2 text-[12.5px] text-heading outline-none transition-colors focus:border-primary";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-medium text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

import { z } from "zod";

// ─── Zod schemas (sent to LLM as JSON Schema constraints) ────────────────────

export const WeatherDashboardSchema = z.object({
  city: z.string(),
  country: z.string(),
  unit: z.enum(["C", "F"]),
  current: z.object({
    temp: z.number(),
    feels_like: z.number(),
    humidity: z.number(),
    wind_speed: z.number(),
    condition: z.string(),
    icon: z.string(),
  }),
  forecast: z.array(
    z.object({
      day: z.string(),
      high: z.number(),
      low: z.number(),
      condition: z.string(),
      icon: z.string(),
    })
  ),
});

export const StockTickerSchema = z.object({
  stocks: z.array(
    z.object({
      symbol: z.string(),
      name: z.string(),
      price: z.number(),
      change: z.number(),
      changePct: z.number(),
      marketCap: z.string(),
      history: z.array(z.number()),
    })
  ),
});

export const AnalyticsTableSchema = z.object({
  title: z.string(),
  columns: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      type: z.enum(["string", "number", "percent"]),
    })
  ),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
});

export const FormWizardSchema = z.object({
  title: z.string(),
  steps: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      fields: z.array(
        z.object({
          name: z.string(),
          label: z.string(),
          type: z.enum(["text", "email", "tel", "select", "radio"]),
          required: z.boolean().optional(),
          options: z.array(z.string()).optional(),
        })
      ),
    })
  ),
});

// ─── Component selector schema (what the LLM returns) ───────────────────────

export const ComponentSelectorSchema = z.discriminatedUnion("component", [
  z.object({ component: z.literal("WeatherDashboard"), props: WeatherDashboardSchema }),
  z.object({ component: z.literal("StockTicker"), props: StockTickerSchema }),
  z.object({ component: z.literal("AnalyticsTable"), props: AnalyticsTableSchema }),
  z.object({ component: z.literal("FormWizard"), props: FormWizardSchema }),
  z.object({ component: z.literal("none"), props: z.object({}) }),
]);

export type ComponentSelection = z.infer<typeof ComponentSelectorSchema>;

// ─── Catalog description injected into the system prompt ────────────────────

export const COMPONENT_CATALOG = `
You have access to a set of rich UI components. When the user's request is best served by displaying structured data visually, respond with a JSON object selecting the appropriate component and providing its props.

Available components:

1. **WeatherDashboard** — Shows current weather conditions and 7-day forecast.
   Props: city (string), country (string), unit ("C"|"F"), current (temp, feels_like, humidity, wind_speed, condition, icon), forecast (array of day/high/low/condition/icon)

2. **StockTicker** — Displays a list of stocks with sparklines and % change.
   Props: stocks (array of symbol/name/price/change/changePct/marketCap/history[])

3. **AnalyticsTable** — Sortable/filterable data table with column types.
   Props: title, columns (key/label/type), rows (array of record)

4. **FormWizard** — Multi-step form with field definitions per step.
   Props: title, steps (array of id/title/fields[])

5. **none** — Use when a plain text answer is sufficient; props: {}

Respond ONLY with a valid JSON object matching one of the above schemas. Do not wrap it in markdown code blocks.
`.trim();

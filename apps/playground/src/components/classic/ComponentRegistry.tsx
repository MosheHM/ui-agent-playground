"use client";

import { WeatherDashboard, WeatherDashboardProps } from "@/components/shared/WeatherDashboard";
import { StockTicker, StockTickerProps } from "@/components/shared/StockTicker";
import { AnalyticsTable, AnalyticsTableProps } from "@/components/shared/AnalyticsTable";
import { FormWizard, FormWizardProps } from "@/components/shared/FormWizard";

type ComponentName = "WeatherDashboard" | "StockTicker" | "AnalyticsTable" | "FormWizard";

interface RegistryEntry {
  component: ComponentName;
  props: Record<string, unknown>;
}

export function ComponentRegistry({ component, props }: RegistryEntry) {
  switch (component) {
    case "WeatherDashboard":
      return <WeatherDashboard {...(props as unknown as WeatherDashboardProps)} />;
    case "StockTicker":
      return <StockTicker {...(props as unknown as StockTickerProps)} />;
    case "AnalyticsTable":
      return <AnalyticsTable {...(props as unknown as AnalyticsTableProps)} />;
    case "FormWizard":
      return <FormWizard {...(props as unknown as FormWizardProps)} />;
    default:
      return null;
  }
}

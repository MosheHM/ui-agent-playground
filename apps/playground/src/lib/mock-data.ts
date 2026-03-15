// Realistic mock data used across all three demo approaches

export const WEATHER_MOCK = {
  tokyo: {
    city: "Tokyo",
    country: "JP",
    unit: "C" as const,
    current: { temp: 18, feels_like: 16, humidity: 72, wind_speed: 14, condition: "Partly Cloudy", icon: "⛅" },
    forecast: [
      { day: "Mon", high: 19, low: 12, condition: "Sunny", icon: "☀️" },
      { day: "Tue", high: 17, low: 11, condition: "Cloudy", icon: "☁️" },
      { day: "Wed", high: 15, low: 10, condition: "Rain", icon: "🌧️" },
      { day: "Thu", high: 16, low: 11, condition: "Showers", icon: "🌦️" },
      { day: "Fri", high: 20, low: 13, condition: "Sunny", icon: "☀️" },
      { day: "Sat", high: 22, low: 14, condition: "Sunny", icon: "☀️" },
      { day: "Sun", high: 21, low: 13, condition: "Partly Cloudy", icon: "⛅" },
    ],
  },
  london: {
    city: "London",
    country: "GB",
    unit: "C" as const,
    current: { temp: 9, feels_like: 6, humidity: 85, wind_speed: 22, condition: "Overcast", icon: "☁️" },
    forecast: [
      { day: "Mon", high: 10, low: 5, condition: "Rain", icon: "🌧️" },
      { day: "Tue", high: 11, low: 6, condition: "Showers", icon: "🌦️" },
      { day: "Wed", high: 12, low: 7, condition: "Partly Cloudy", icon: "⛅" },
      { day: "Thu", high: 13, low: 7, condition: "Sunny", icon: "☀️" },
      { day: "Fri", high: 11, low: 6, condition: "Cloudy", icon: "☁️" },
      { day: "Sat", high: 10, low: 5, condition: "Rain", icon: "🌧️" },
      { day: "Sun", high: 9, low: 4, condition: "Rain", icon: "🌧️" },
    ],
  },
};

function sparkline(base: number, volatility: number, length = 30) {
  const points: number[] = [base];
  for (let i = 1; i < length; i++) {
    const prev = points[i - 1];
    const delta = (Math.random() - 0.5) * volatility;
    points.push(parseFloat((prev + delta).toFixed(2)));
  }
  return points;
}

export const STOCKS_MOCK = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 189.45,
    change: +2.34,
    changePct: +1.25,
    marketCap: "2.94T",
    history: sparkline(185, 3),
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    price: 173.22,
    change: -0.88,
    changePct: -0.51,
    marketCap: "2.15T",
    history: sparkline(172, 2.5),
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    price: 415.67,
    change: +5.12,
    changePct: +1.25,
    marketCap: "3.09T",
    history: sparkline(410, 4),
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    price: 879.44,
    change: +22.30,
    changePct: +2.60,
    marketCap: "2.16T",
    history: sparkline(855, 15),
  },
  {
    symbol: "META",
    name: "Meta Platforms",
    price: 504.11,
    change: -3.45,
    changePct: -0.68,
    marketCap: "1.28T",
    history: sparkline(506, 5),
  },
];

export const ANALYTICS_MOCK = {
  title: "Q1 2025 — Regional Sales Breakdown",
  columns: [
    { key: "region", label: "Region", type: "string" as const },
    { key: "revenue", label: "Revenue ($)", type: "number" as const },
    { key: "units", label: "Units Sold", type: "number" as const },
    { key: "growth", label: "YoY Growth", type: "percent" as const },
    { key: "topProduct", label: "Top Product", type: "string" as const },
  ],
  rows: [
    { region: "North America", revenue: 4_820_000, units: 38_200, growth: 12.4, topProduct: "Pro Max X" },
    { region: "Europe", revenue: 3_140_000, units: 25_600, growth: 8.7, topProduct: "Studio Bundle" },
    { region: "Asia-Pacific", revenue: 5_670_000, units: 61_000, growth: 21.3, topProduct: "Lite Edition" },
    { region: "Latin America", revenue: 980_000, units: 14_300, growth: 5.1, topProduct: "Starter Pack" },
    { region: "Middle East & Africa", revenue: 620_000, units: 9_800, growth: 18.9, topProduct: "Lite Edition" },
  ],
};

export const FORM_WIZARD_MOCK = {
  title: "Enterprise Onboarding",
  steps: [
    {
      id: "company",
      title: "Company Info",
      fields: [
        { name: "companyName", label: "Company Name", type: "text", required: true },
        { name: "industry", label: "Industry", type: "select", options: ["SaaS", "Finance", "Healthcare", "Retail", "Manufacturing"], required: true },
        { name: "size", label: "Company Size", type: "select", options: ["1-10", "11-50", "51-200", "201-1000", "1000+"], required: true },
      ],
    },
    {
      id: "contact",
      title: "Primary Contact",
      fields: [
        { name: "firstName", label: "First Name", type: "text", required: true },
        { name: "lastName", label: "Last Name", type: "text", required: true },
        { name: "email", label: "Work Email", type: "email", required: true },
        { name: "phone", label: "Phone", type: "tel", required: false },
      ],
    },
    {
      id: "plan",
      title: "Select Plan",
      fields: [
        { name: "plan", label: "Plan", type: "radio", options: ["Starter — Free", "Growth — $49/mo", "Enterprise — Custom"], required: true },
        { name: "billing", label: "Billing Cycle", type: "select", options: ["Monthly", "Annually (save 20%)"], required: true },
      ],
    },
    {
      id: "summary",
      title: "Review & Submit",
      fields: [],
    },
  ],
};

// Simulated AI response scenarios used in demo-mode (no API key needed)
export const DEMO_SCENARIOS = {
  classic: [
    {
      keywords: ["weather", "forecast", "temperature", "rain", "sunny"],
      component: "WeatherDashboard",
      response: "Sure! Here's the weather forecast for Tokyo:",
      props: WEATHER_MOCK.tokyo,
    },
    {
      keywords: ["stock", "share", "market", "nasdaq", "tech"],
      component: "StockTicker",
      response: "Here are the top 5 tech stocks right now:",
      props: { stocks: STOCKS_MOCK },
    },
    {
      keywords: ["sales", "data", "analytics", "revenue", "report", "table"],
      component: "AnalyticsTable",
      response: "Here's the Q1 2025 regional sales breakdown:",
      props: ANALYTICS_MOCK,
    },
    {
      keywords: ["form", "onboard", "signup", "register", "wizard"],
      component: "FormWizard",
      response: "I'll launch the onboarding wizard for you:",
      props: FORM_WIZARD_MOCK,
    },
  ],
};

"use client";

import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import { useOrders, type Order } from "@/hooks/useOrders";
import { useCategories, useProducts } from "@/hooks/useShopData";
import { format } from "date-fns";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Boxes,
  CalendarDays,
  Clock3,
  Package,
  ShoppingBag,
  ShoppingCart,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import CustomerDashboard from "./CustomerDashboard";

type DateFilter = "all" | "today" | "7d" | "30d" | "custom";

interface SalesPoint {
  date: Date;
  label: string;
  revenue: number;
  orders: number;
}

const EMPTY_ORDERS: Order[] = [];

const orderStatusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-800 ring-sky-200",
  processing: "bg-blue-50 text-blue-800 ring-blue-200",
  shipped: "bg-violet-50 text-violet-800 ring-violet-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 ring-rose-200",
};

const dateFilterOptions: { key: Exclude<DateFilter, "custom">; label: string }[] = [
  { key: "all", label: "All time" },
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
];

const dateKeyFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Dhaka",
});

function getDateKey(date: Date) {
  const parts = dateKeyFormatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not format order date.");
  }

  return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return getDateKey(date);
}

function buildSalesTrend(
  orders: Order[],
  startDateKey: string,
  endDateKey: string,
): SalesPoint[] {
  const startDate = new Date(`${startDateKey}T00:00:00.000Z`);
  const endDate = new Date(`${endDateKey}T00:00:00.000Z`);
  const dayCount =
    Math.floor((endDate.getTime() - startDate.getTime()) / 86_400_000) + 1;
  const groupByMonth = dayCount > 31;
  const points = new Map<string, SalesPoint>();

  if (groupByMonth) {
    const labelFormatter = new Intl.DateTimeFormat("en", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });
    const month = new Date(
      Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1),
    );
    const lastMonth = new Date(
      Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 1),
    );

    while (month <= lastMonth) {
      const key = month.toISOString().slice(0, 7);
      points.set(key, {
        date: new Date(month),
        label: labelFormatter.format(month),
        revenue: 0,
        orders: 0,
      });
      month.setUTCMonth(month.getUTCMonth() + 1);
    }
  } else {
    const labelFormatter = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    for (let offset = 0; offset < dayCount; offset += 1) {
      const date = new Date(startDate);
      date.setUTCDate(date.getUTCDate() + offset);
      points.set(getDateKey(date), {
        date,
        label: labelFormatter.format(date),
        revenue: 0,
        orders: 0,
      });
    }
  }

  for (const order of orders) {
    const createdAt = new Date(order.created_at);
    if (Number.isNaN(createdAt.getTime())) continue;

    const orderDateKey = getDateKey(createdAt);
    if (orderDateKey < startDateKey || orderDateKey > endDateKey) continue;

    const pointKey = groupByMonth
      ? orderDateKey.slice(0, 7)
      : orderDateKey;
    const point = points.get(pointKey);
    if (!point) continue;

    if (order.status === "delivered") {
      point.orders += 1;
      const amount = Number(order.total);
      if (Number.isFinite(amount)) point.revenue += amount;
    }
  }

  return Array.from(points.values());
}

export default function AdminDashboard() {
  const { isAdmin, isStaff } = useAuth();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const {
    data: orders = EMPTY_ORDERS,
    isLoading: ordersLoading,
    error: ordersError,
  } = useOrders();
  const { formatCurrency } = useSiteSettings();
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customStart, setCustomStart] = useState(() =>
    shiftDateKey(getDateKey(new Date()), -6),
  );
  const [customEnd, setCustomEnd] = useState(() => getDateKey(new Date()));
  const [appliedCustomRange, setAppliedCustomRange] = useState<{
    start: string;
    end: string;
  } | null>(null);
  const todayKey = getDateKey(new Date());
  const earliestOrderDate = orders
    .map((order) => new Date(order.created_at))
    .filter((date) => !Number.isNaN(date.getTime()))
    .map(getDateKey)
    .sort()[0];
  const dateRange = {
    start:
      dateFilter === "custom"
        ? appliedCustomRange?.start || todayKey
        : dateFilter === "today"
          ? todayKey
          : dateFilter === "7d"
            ? shiftDateKey(todayKey, -6)
            : dateFilter === "30d"
              ? shiftDateKey(todayKey, -29)
              : earliestOrderDate || shiftDateKey(todayKey, -29),
    end:
      dateFilter === "custom"
        ? appliedCustomRange?.end || todayKey
        : todayKey,
  };
  const dateRangeLabel =
    dateFilter === "today"
      ? "Today"
      : dateFilter === "7d"
        ? "Last 7 days"
        : dateFilter === "30d"
          ? "Last 30 days"
          : dateFilter === "custom"
            ? `${dateRange.start} – ${dateRange.end}`
            : "All time";
  const filteredOrders = useMemo(() => {
    if (dateFilter === "all") return orders;

    return orders.filter((order) => {
      const createdAt = new Date(order.created_at);
      if (Number.isNaN(createdAt.getTime())) return false;
      const orderDateKey = getDateKey(createdAt);
      return (
        orderDateKey >= dateRange.start && orderDateKey <= dateRange.end
      );
    });
  }, [orders, dateFilter, dateRange.start, dateRange.end]);
  const chartRangeStart =
    dateFilter === "all"
      ? earliestOrderDate || shiftDateKey(todayKey, -29)
      : dateRange.start;

  const salesTrend = useMemo(
    () => buildSalesTrend(filteredOrders, chartRangeStart, dateRange.end),
    [filteredOrders, chartRangeStart, dateRange.end],
  );

  if (!isAdmin && !isStaff) {
    return <CustomerDashboard />;
  }

  const pendingOrders = filteredOrders.filter(
    (order) => order.status === "pending",
  ).length;
  const revenueOrders = filteredOrders.filter(
    (order) => order.status === "delivered",
  );
  const revenue = revenueOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0,
  );
  const averageOrder = revenueOrders.length ? revenue / revenueOrders.length : 0;
  const uniqueCustomers = new Set(
    filteredOrders.map((order) => order.customer_phone).filter(Boolean),
  ).size;
  const recentOrders = filteredOrders.slice(0, 5);
  const chartRevenue = salesTrend.reduce((sum, point) => sum + point.revenue, 0);
  const chartOrderCount = salesTrend.reduce((sum, point) => sum + point.orders, 0);
  const chartMax = Math.max(...salesTrend.map((point) => point.revenue), 0);
  const plot = { left: 58, right: 784, top: 18, bottom: 208 };
  const chartCoordinates = salesTrend.map((point, index) => ({
    ...point,
    x:
      plot.left +
      (index / Math.max(salesTrend.length - 1, 1)) * (plot.right - plot.left),
    y:
      plot.bottom -
      (point.revenue / (chartMax || 1)) * (plot.bottom - plot.top),
  }));
  const linePath = chartCoordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = chartCoordinates.length
    ? `${linePath} L ${plot.right} ${plot.bottom} L ${plot.left} ${plot.bottom} Z`
    : "";
  const statusBreakdown = [
    { key: "pending", label: "Pending", color: "bg-amber-400" },
    {
      key: "processing",
      label: "Processing",
      color: "bg-blue-500",
      include: ["confirmed", "processing"],
    },
    { key: "shipped", label: "Shipped", color: "bg-violet-500" },
    { key: "delivered", label: "Delivered", color: "bg-emerald-500" },
    { key: "cancelled", label: "Cancelled", color: "bg-rose-400" },
  ];

  const metricCards = [
    {
      label: "Total revenue",
      value: ordersError ? "—" : formatCurrency(revenue),
      note: "Delivered orders only",
      icon: <Banknote className="h-5 w-5" />,
      color: "bg-emerald-50 text-emerald-700",
      href: "/admin/orders",
    },
    {
      label: "Total orders",
      value: ordersError ? "—" : filteredOrders.length.toLocaleString(),
      note: revenueOrders.length
        ? `Avg. ${formatCurrency(averageOrder)}`
        : "No delivered orders yet",
      icon: <ShoppingBag className="h-5 w-5" />,
      color: "bg-sky-50 text-sky-700",
      href: "/admin/orders",
    },
    {
      label: "Needs attention",
      value: ordersError ? "—" : pendingOrders.toLocaleString(),
      note: "Pending orders",
      icon: <Clock3 className="h-5 w-5" />,
      color: "bg-amber-50 text-amber-700",
      href: "/admin/orders",
    },
    {
      label: "Products",
      value: productsLoading ? "…" : products.length.toLocaleString(),
      note: `${categories.length} product categories`,
      icon: <Package className="h-5 w-5" />,
      color: "bg-violet-50 text-violet-700",
      href: "/admin/products",
    },
    {
      label: "Customers",
      value: ordersError ? "—" : uniqueCustomers.toLocaleString(),
      note: "Unique phone numbers",
      icon: <Users className="h-5 w-5" />,
      color: "bg-rose-50 text-rose-700",
      href: "/admin/users",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-brand-forest px-6 py-7 text-white shadow-[0_20px_55px_rgba(16,44,36,0.16)] sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="absolute -right-14 -top-28 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.045]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-36 -z-10 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
        />
        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-brand-gold-light sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-brand-gold shadow-[0_0_14px_rgba(223,189,120,0.8)]" />
              Store overview
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your dashboard
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              A clear view of your store performance, orders, and customers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/orders"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-light"
            >
              View orders <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/products"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-gold px-4 text-sm font-semibold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Package className="h-4 w-4" /> Add product
            </Link>
          </div>
        </div>
        <div className="relative mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/60">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-brand-gold-light" />
            Live store summary
          </span>
          <span className="inline-flex items-center gap-2">
            <Boxes className="h-4 w-4 text-brand-gold-light" />
            {products.length} products across {categories.length} categories
          </span>
        </div>
      </section>

      <section
        aria-label="Filter dashboard by order date"
        className="rounded-2xl border border-brand-forest/[0.08] bg-white px-4 py-4 shadow-[0_5px_22px_rgba(16,44,36,0.035)] sm:px-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-brand-forest">
              Filter by order date
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Revenue includes delivered orders in the selected range.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-brand-cream/70 p-1">
            {dateFilterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={dateFilter === option.key}
                onClick={() => {
                  setDateFilter(option.key);
                  setCustomRangeOpen(false);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  dateFilter === option.key
                    ? "bg-brand-forest text-white shadow-sm"
                    : "text-brand-muted hover:text-brand-forest"
                }`}
              >
                {option.label}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={dateFilter === "custom"}
              onClick={() => {
                if (appliedCustomRange) {
                  setCustomStart(appliedCustomRange.start);
                  setCustomEnd(appliedCustomRange.end);
                }
                setCustomRangeOpen(true);
              }}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                dateFilter === "custom"
                  ? "bg-brand-forest text-white shadow-sm"
                  : "text-brand-muted hover:text-brand-forest"
              }`}
            >
              Custom range
            </button>
          </div>
        </div>
        {customRangeOpen && (
          <div className="mt-4 flex flex-col gap-3 border-t border-brand-forest/[0.07] pt-4 sm:flex-row sm:items-end">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-brand-forest">
              From
              <input
                type="date"
                value={customStart}
                max={customEnd || todayKey}
                onChange={(event) => setCustomStart(event.target.value)}
                className="h-10 rounded-lg border border-brand-forest/15 bg-white px-3 text-sm font-normal text-brand-forest outline-none focus:border-brand-gold-dark focus:ring-2 focus:ring-brand-gold/20"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-brand-forest">
              To
              <input
                type="date"
                value={customEnd}
                min={customStart || undefined}
                max={todayKey}
                onChange={(event) => setCustomEnd(event.target.value)}
                className="h-10 rounded-lg border border-brand-forest/15 bg-white px-3 text-sm font-normal text-brand-forest outline-none focus:border-brand-gold-dark focus:ring-2 focus:ring-brand-gold/20"
              />
            </label>
            <button
              type="button"
              disabled={
                !customStart ||
                !customEnd ||
                customStart > customEnd ||
                customEnd > todayKey
              }
              onClick={() => {
                setAppliedCustomRange({
                  start: customStart,
                  end: customEnd,
                });
                setDateFilter("custom");
                setCustomRangeOpen(false);
              }}
              className="h-10 rounded-lg bg-brand-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-forest/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Apply dates
            </button>
          </div>
        )}
        <p className="mt-3 text-[11px] text-brand-muted">
          Showing:{" "}
          <span className="font-semibold text-brand-forest">
            {dateRangeLabel}
          </span>
        </p>
      </section>

      <section
        aria-label="Store performance metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5"
      >
        {metricCards.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href}
            className="group rounded-2xl border border-brand-forest/[0.08] bg-white p-4 shadow-[0_5px_22px_rgba(16,44,36,0.035)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/35 hover:shadow-[0_12px_30px_rgba(16,44,36,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.color}`}
              >
                {metric.icon}
              </span>
              <ArrowUpRight className="h-4 w-4 text-brand-muted/45 transition-colors group-hover:text-brand-forest" />
            </div>
            <p className="mt-5 truncate text-xl font-semibold tracking-tight text-brand-forest">
              {metric.value}
            </p>
            <p className="mt-1 text-xs font-semibold text-brand-forest/80">
              {metric.label}
            </p>
            <p className="mt-1 truncate text-[11px] text-brand-muted">
              {metric.note}
            </p>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
        <div className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.045)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-forest/[0.07] px-5 py-5 sm:px-6">
            <div>
              <p className="text-xs font-semibold text-brand-muted">
                Sales performance
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-brand-forest">
                Revenue trend
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                {ordersError
                  ? "Sales data is unavailable right now."
                  : `${chartOrderCount} delivered orders · ${formatCurrency(chartRevenue)} revenue`}
              </p>
            </div>
            <span className="rounded-xl bg-brand-cream/75 px-3 py-2 text-xs font-semibold text-brand-forest">
              {dateRangeLabel}
            </span>
          </div>
          {ordersLoading ? (
            <div className="flex h-[280px] items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-forest/15 border-t-brand-gold-dark" />
            </div>
          ) : ordersError ? (
            <div className="flex h-[280px] items-center justify-center px-6 text-center text-sm text-brand-muted">
              Could not load sales data. Please check your database permissions.
            </div>
          ) : (
            <div className="px-3 pb-3 pt-4 sm:px-5">
              <svg
                viewBox="0 0 800 260"
                role="img"
                aria-label={`Revenue trend for ${dateRangeLabel}`}
                className="h-[250px] w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="sales-area-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#dfbd78" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#dfbd78" stopOpacity="0.015" />
                  </linearGradient>
                </defs>
                {[0, 1, 2, 3, 4].map((step) => {
                  const y =
                    plot.bottom - (step / 4) * (plot.bottom - plot.top);
                  const value = (chartMax * step) / 4;
                  return (
                    <g key={step}>
                      <line
                        x1={plot.left}
                        x2={plot.right}
                        y1={y}
                        y2={y}
                        stroke="#102c24"
                        strokeOpacity="0.08"
                        strokeDasharray={step === 0 ? "0" : "4 6"}
                      />
                      <text
                        x="2"
                        y={y + 4}
                        fill="#748078"
                        fontSize="10"
                      >
                        {Intl.NumberFormat("en", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(value)}
                      </text>
                    </g>
                  );
                })}
                {areaPath && (
                  <path d={areaPath} fill="url(#sales-area-fill)" />
                )}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#b48a3a"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                  />
                )}
                {chartCoordinates.map((point, index) => {
                  const showLabel =
                    chartCoordinates.length <= 7 ||
                    index % Math.ceil(chartCoordinates.length / 7) === 0 ||
                    index === chartCoordinates.length - 1;
                  return (
                    <g key={getDateKey(point.date)}>
                      {(showLabel || point.orders > 0) && (
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r={point.orders > 0 ? 4 : 2}
                          fill={point.orders > 0 ? "#102c24" : "#b48a3a"}
                          stroke="white"
                          strokeWidth="2"
                        >
                          <title>
                            {point.label}: {formatCurrency(point.revenue)} ·{" "}
                            {point.orders} orders
                          </title>
                        </circle>
                      )}
                      {showLabel && (
                        <text
                          x={point.x}
                          y="238"
                          textAnchor="middle"
                          fill="#748078"
                          fontSize="10"
                        >
                          {point.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="mt-1 flex items-center gap-2 px-2 text-[11px] text-brand-muted">
                <span className="h-2 w-2 rounded-full bg-brand-gold-dark" />
                Revenue from delivered orders
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-brand-forest/[0.08] bg-white p-5 shadow-[0_8px_28px_rgba(16,44,36,0.045)] sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-brand-muted">
                Order pipeline
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-brand-forest">
                Order status
              </h2>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
              <ShoppingCart className="h-5 w-5" />
            </span>
          </div>
          {ordersError ? (
            <p className="mt-8 text-sm text-brand-muted">
              Order status data is unavailable.
            </p>
          ) : (
            <>
              <div className="mt-6 flex items-end justify-between border-b border-brand-forest/[0.07] pb-5">
                <div>
                  <p className="text-3xl font-semibold tracking-tight text-brand-forest">
                    {filteredOrders.length.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">Total orders</p>
                </div>
                <Link
                  href="/admin/orders"
                  className="text-xs font-semibold text-brand-forest hover:text-brand-gold-dark"
                >
                  View orders <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="mt-5 space-y-4">
                {statusBreakdown.map((status) => {
                  const count = filteredOrders.filter((order) =>
                    status.include
                      ? status.include.includes(order.status)
                      : order.status === status.key,
                  ).length;
                  const percentage = filteredOrders.length
                    ? (count / filteredOrders.length) * 100
                    : 0;

                  return (
                    <div key={status.key}>
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="font-medium text-brand-forest/80">
                          {status.label}
                        </span>
                        <span className="font-semibold text-brand-forest">
                          {count}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-brand-cream">
                        <div
                          className={`h-full rounded-full ${status.color} transition-[width]`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.045)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-forest/[0.07] px-5 py-5 sm:px-6">
          <div>
            <p className="text-xs font-semibold text-brand-muted">
              Latest activity
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-brand-forest">
              Recent orders
            </h2>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-brand-forest/15 px-3.5 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-forest hover:bg-brand-forest hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark"
          >
            View all orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {ordersLoading ? (
          <div className="flex items-center justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-forest/15 border-t-brand-gold-dark" />
          </div>
        ) : ordersError ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-rose-700">
              Could not load recent orders.
            </p>
            <p className="mt-1 text-xs text-brand-muted">
              Check your database permissions and try again.
            </p>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <h3 className="font-semibold text-brand-forest">No orders yet</h3>
            <p className="mt-1 text-sm text-brand-muted">
              New orders from your store will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead className="bg-brand-cream/55">
                <tr>
                  {["Order", "Customer", "Date", "Status", "Amount", ""].map(
                    (heading, index) => (
                      <th
                        key={`${heading}-${index}`}
                        className={`px-5 py-3 text-left text-[10px] font-bold uppercase tracking-[0.13em] text-brand-muted sm:px-6 ${
                          index === 5 ? "w-10" : ""
                        }`}
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-forest/[0.06]">
                {recentOrders.map((order) => {
                  const initials = order.customer_name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0] || "")
                    .join("")
                    .toUpperCase();

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-brand-cream/35"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-brand-forest sm:px-6">
                        #{order.order_number}
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-cream text-[11px] font-bold text-brand-forest">
                            {initials || "C"}
                          </span>
                          <span className="max-w-[180px] truncate text-sm font-medium text-brand-forest/85">
                            {order.customer_name}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-brand-muted sm:px-6">
                        {format(new Date(order.created_at), "MMM d, yyyy")}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ring-1 ring-inset ${
                            orderStatusStyles[order.status] ||
                            "bg-brand-cream text-brand-muted ring-brand-forest/10"
                          }`}
                        >
                          {order.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-brand-forest sm:px-6">
                        {formatCurrency(Number(order.total))}
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          aria-label={`View order ${order.order_number}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-cream hover:text-brand-forest"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

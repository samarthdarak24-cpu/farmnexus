import React, { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  Users, Package, TrendingUp, DollarSign, Layers, Warehouse,
  ArrowUpRight, Bell, CheckCircle, AlertTriangle, Clock, Truck,
  Sparkles, Brain, BarChart3, Leaf, Plus, RefreshCw, ChevronRight,
  ShoppingBag, IndianRupee, Star, Activity, CloudSun, MapPin,
  Zap, Shield, GitMerge, FileText, Eye, TrendingDown, Award,
  Boxes,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { httpFpo } from '../../system/http';
import {
  FPO_PROFILE,
  AGGREGATION_DATA,
  MEMBER_FARMERS,
  FPO_ORDERS,
  INVENTORY,
  AI_INSIGHTS,
  FPO_NOTIFICATIONS,
  FPO_PAYMENTS,
  REVENUE_CHART_DATA,
  INVENTORY_MOVEMENT_DATA,
} from './fpoData';

// ─── helpers ────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  n >= 1_00_00_000
    ? `₹${(n / 1_00_00_000).toFixed(1)}Cr`
    : n >= 1_00_000
    ? `₹${(n / 1_00_000).toFixed(1)}L`
    : n >= 1000
    ? `₹${(n / 1000).toFixed(0)}K`
    : `₹${n}`;

const statusColor: Record<string, string> = {
  Confirmed: 'bg-sky-100 text-sky-700',
  Processing: 'bg-blue-100 text-blue-700',
  Ready: 'bg-violet-100 text-violet-700',
  'In Transit': 'bg-indigo-100 text-indigo-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  New: 'bg-amber-100 text-amber-700',
  Cancelled: 'bg-red-100 text-red-600',
};

const typeIcon: Record<string, JSX.Element> = {
  order: <ShoppingBag className="w-3.5 h-3.5" />,
  payment: <IndianRupee className="w-3.5 h-3.5" />,
  quality: <Shield className="w-3.5 h-3.5" />,
  alert: <AlertTriangle className="w-3.5 h-3.5" />,
  system: <Bell className="w-3.5 h-3.5" />,
};

const typeColor: Record<string, string> = {
  order: 'bg-blue-100 text-blue-600',
  payment: 'bg-emerald-100 text-emerald-600',
  quality: 'bg-violet-100 text-violet-600',
  alert: 'bg-amber-100 text-amber-600',
  system: 'bg-gray-100 text-gray-600',
};

// ─── subcomponents ───────────────────────────────────────────────────────────

const KpiCard: React.FC<{
  label: string; value: string | number; delta?: string; up?: boolean;
  icon: React.ReactNode; iconBg: string; accent?: boolean; delay?: number;
}> = ({ label, value, delta, up, icon, iconBg, accent, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, delay }}
    className={`rounded-2xl border p-4 hover:shadow-card transition-shadow ${
      accent
        ? 'bg-gradient-to-br from-[#18221C] to-[#1c3024] border-brand-fresh/20 text-white'
        : 'bg-white border-border/70'
    }`}
  >
    <div className="flex items-center justify-between mb-2">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent ? 'bg-white/10' : iconBg}`}>
        {icon}
      </div>
      {delta && (
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
          up
            ? accent ? 'bg-brand-fresh/20 text-brand-fresh' : 'bg-green-50 text-green-700'
            : 'bg-red-50 text-red-600'
        }`}>
          {up ? '↑' : '↓'} {delta}
        </span>
      )}
    </div>
    <div className={`text-2xl font-display font-extrabold ${accent ? 'text-white' : 'text-foreground'}`}>{value}</div>
    <div className={`text-xs mt-0.5 ${accent ? 'text-white/60' : 'text-foreground-secondary'}`}>{label}</div>
  </motion.div>
);

const QuickAction: React.FC<{
  label: string; icon: React.ReactNode; color: string; to: string;
}> = ({ label, icon, color, to }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border bg-white
                 hover:shadow-card hover:border-brand-fresh/30 transition-all text-left group"
    >
      <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center shrink-0`}>{icon}</div>
      <span className="text-sm font-semibold text-foreground group-hover:text-brand-deep transition-colors">
        {label}
      </span>
    </button>
  );
};

// ─── main dashboard ───────────────────────────────────────────────────────────

const FpoDashboard: React.FC = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);

  // API state with mock fallback
  const [analytics, setAnalytics] = useState<any>(null);
  const [farmers, setFarmers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  // UI state
  const [activeTab, setActiveTab] = useState<'overview' | 'farmers' | 'orders'>('overview');
  const [aiInsightIdx, setAiInsightIdx] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, farmersRes, ordersRes, inventoryRes, notifRes] = await Promise.all([
        httpFpo.getAnalytics(),
        httpFpo.getFarmers(),
        httpFpo.getOrders({ limit: 10 }),
        httpFpo.getInventory(),
        httpFpo.getNotifications({ limit: 6 }),
      ]);

      const gotReal =
        analyticsRes.success || farmersRes.success || ordersRes.success;

      if (gotReal) {
        if (analyticsRes.success) setAnalytics(analyticsRes.data);
        if (farmersRes.success) setFarmers(farmersRes.data?.farmers || []);
        if (ordersRes.success) setOrders(ordersRes.data?.orders || []);
        if (inventoryRes.success) setInventory(inventoryRes.data?.inventory || []);
        if (notifRes.success) setNotifications(notifRes.data?.notifications || []);
        setApiError(false);
      } else {
        throw new Error('API unavailable');
      }
    } catch {
      // graceful fallback to rich mock data
      setAnalytics({
        totalFarmers: FPO_PROFILE.memberCount,
        totalInventory: INVENTORY.reduce((s, i) => s + i.totalStock, 0),
        activeOrders: FPO_ORDERS.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length,
        totalRevenue: FPO_PAYMENTS.filter((p) => p.status === 'Completed').reduce((s, p) => s + p.amount, 0),
        pendingPayments: FPO_PAYMENTS.filter((p) => p.status === 'Pending').reduce((s, p) => s + p.amount, 0),
        totalBatches: 14,
        inventoryByCrop: AGGREGATION_DATA.cropBreakdown.map((c) => ({
          cropName: c.crop,
          available: Math.round((c.quantity * 1000)),
        })),
      });
      setFarmers(MEMBER_FARMERS.slice(0, 6).map((f) => ({
        id: f.id,
        user: { name: f.name, email: `${f.name.toLowerCase().replace(' ', '.')}@example.com` },
        village: f.village,
        district: FPO_PROFILE.district,
        produce: f.crops.map((c, i) => ({ id: `${f.id}-${i}`, cropName: c })),
        quality: f.quality,
        status: f.status,
        totalQuantity: f.totalQuantity,
      })));
      setOrders(
        FPO_ORDERS.slice(0, 8).map((o) => ({
          id: o.id,
          buyer: { name: o.buyer },
          items: [{ produce: { cropName: o.crop }, quantity: o.quantity }],
          totalAmount: o.amount,
          status: o.status,
          createdAt: o.orderDate,
          paymentStatus: o.paymentStatus,
        }))
      );
      setInventory(
        INVENTORY.map((i) => ({
          id: i.id,
          cropName: i.crop,
          available: i.available,
          reserved: i.reserved,
          sold: i.totalStock - i.available - i.reserved,
          pricePerKg: 28,
          avgGrade: i.quality,
          storageType: i.storageType,
          status: i.status,
        }))
      );
      setNotifications(
        FPO_NOTIFICATIONS.map((n) => ({
          id: n.id,
          type: n.type,
          message: n.message,
          read: n.read,
          createdAt: n.time,
        }))
      );
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => setAiInsightIdx((i) => (i + 1) % AI_INSIGHTS.length), 6000);
    return () => clearInterval(interval);
  }, [loadData]);

  // GSAP hero parallax
  useLayoutEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const img = el.querySelector('img');
    if (!img) return;
    gsap.fromTo(img, { scale: 1.14, opacity: 0 }, { scale: 1.04, opacity: 1, duration: 1.4, ease: 'power2.out' });
    gsap.to(img, { scale: 1.1, yoyo: true, repeat: -1, duration: 9, ease: 'sine.inOut', delay: 1.4 });
  }, []);

  // Derived metrics
  const totalFarmers = analytics?.totalFarmers ?? FPO_PROFILE.memberCount;
  const totalInventoryKg = analytics?.totalInventory ?? 0;
  const activeOrders = analytics?.activeOrders ?? 0;
  const totalRevenue = analytics?.totalRevenue ?? 0;
  const pendingPayments = analytics?.pendingPayments ?? 0;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const topFarmers = [...farmers]
    .sort((a, b) => (b.totalQuantity || 0) - (a.totalQuantity || 0))
    .slice(0, 5);
  const recentOrders = orders.slice(0, 5);
  const currentInsight = AI_INSIGHTS[aiInsightIdx];

  // ─── loading skeleton ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-52 rounded-3xl bg-gradient-to-r from-[#18221C] to-[#1c3024] opacity-60" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-border" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-white border border-border" />
          <div className="h-64 rounded-2xl bg-white border border-border" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── HERO BANNER ───────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative rounded-3xl overflow-hidden min-h-[220px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1400&q=80"
          alt="FPO collection center"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1a10]/90 via-[#0d1a10]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1a10]/80 via-transparent to-transparent" />

        {/* live badge */}
        <div className="absolute top-5 left-6 flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-fresh/20 border border-brand-fresh/40 text-brand-fresh text-[11px] font-bold backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-fresh animate-pulse" />
            LIVE · FPO Portal
          </span>
          {apiError && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-semibold backdrop-blur-sm">
              Demo Data
            </span>
          )}
        </div>

        {/* notification bell */}
        <div className="absolute top-5 right-6">
          <button
            onClick={() => navigate('/fpo/notifications')}
            className="relative w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-brand-fresh border-2 border-[#0d1a10] animate-pulse" />
            )}
          </button>
        </div>

        {/* content */}
        <div className="relative z-10 p-7 w-full">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-brand-fresh/80 text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2">
                <MapPin className="w-3 h-3" /> {FPO_PROFILE.location}
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
                Good Morning, {FPO_PROFILE.name} 🌾
              </h1>
              <p className="text-white/60 text-sm mt-2 max-w-lg">
                Aggregate member produce, track batches and move stock efficiently.
                <span className="ml-2 text-brand-fresh font-semibold">{totalFarmers} member farmers.</span>
              </p>
            </div>

            {/* mini stats strip */}
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: 'Revenue', val: fmt(totalRevenue), icon: <DollarSign className="w-4 h-4" /> },
                { label: 'Inventory', val: `${(totalInventoryKg / 1000).toFixed(0)} T`, icon: <Warehouse className="w-4 h-4" /> },
                { label: 'Active Orders', val: String(activeOrders), icon: <Layers className="w-4 h-4" /> },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5">
                  <span className="text-brand-fresh">{s.icon}</span>
                  <div>
                    <div className="text-lg font-display font-extrabold text-white leading-none">{s.val}</div>
                    <div className="text-[10px] text-white/50 mt-0.5">{s.label}</div>
                  </div>
                </div>
              ))}
              <button
                onClick={loadData}
                className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── QUICK ACTIONS ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <QuickAction label="Aggregate Produce" icon={<GitMerge className="w-4 h-4" />} color="bg-brand-subtle text-brand-deep" to="/fpo/stock-hub" />
        <QuickAction label="Add Farmer" icon={<Plus className="w-4 h-4" />} color="bg-blue-50 text-blue-700" to="/fpo/farmers" />
        <QuickAction label="View Orders" icon={<FileText className="w-4 h-4" />} color="bg-amber-50 text-amber-700" to="/fpo/orders" />
        <QuickAction label="Analytics" icon={<BarChart3 className="w-4 h-4" />} color="bg-purple-50 text-purple-700" to="/fpo/analytics" />
      </div>

      {/* ── KPI ROW ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="Member Farmers"
          value={totalFarmers}
          delta="4.2%"
          up
          icon={<Users className="w-4 h-4 text-blue-600" />}
          iconBg="bg-blue-50"
          delay={0}
        />
        <KpiCard
          label="Inventory (KG)"
          value={`${(totalInventoryKg / 1000).toFixed(1)} T`}
          delta="12%"
          up
          icon={<Warehouse className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          delay={0.05}
        />
        <KpiCard
          label="Active Orders"
          value={activeOrders}
          delta="3 new"
          up
          icon={<Boxes className="w-4 h-4 text-amber-600" />}
          iconBg="bg-amber-50"
          delay={0.1}
        />
        <KpiCard
          label="Revenue (YTD)"
          value={fmt(totalRevenue)}
          delta="24% YoY"
          up
          icon={<DollarSign className="w-4 h-4 text-brand-fresh" />}
          iconBg="bg-brand-subtle"
          accent
          delay={0.15}
        />
      </div>

      {/* ── CHARTS ROW ──────────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Revenue Trend */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-foreground">Revenue Trend</h3>
              <p className="text-[11px] text-foreground-secondary">Monthly revenue, expenses & profit</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-foreground-muted">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-brand-deep inline-block" /> Revenue</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-brand-fresh inline-block" /> Profit</span>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_CHART_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#18221C" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#18221C" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9CCB45" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#9CCB45" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 10, fontSize: 12 }}
                  formatter={(v: number, name: string) => [fmt(v), name === 'revenue' ? 'Revenue' : 'Profit']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#18221C" strokeWidth={2} fill="url(#revGrad)" strokeLinejoin="round" />
                <Area type="monotone" dataKey="profit" stroke="#9CCB45" strokeWidth={2} fill="url(#profGrad)" strokeLinejoin="round" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* FPO Health + AI Insight */}
        <div className="flex flex-col gap-4">
          {/* Health scores */}
          <div className="rounded-2xl border border-border bg-white p-5 flex-1">
            <h3 className="font-display font-bold text-base text-foreground mb-3">FPO Health</h3>
            <div className="space-y-3">
              {[
                { label: 'Farmer Retention', value: 94, color: '#3F6B3F' },
                { label: 'Avg Quality Score', value: 91, color: '#9CCB45' },
                { label: 'Order Fulfillment', value: 97, color: '#4CAF50' },
                { label: 'Payment On-Time', value: 88, color: '#06b6d4' },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-foreground-secondary">{m.label}</span>
                    <span className="text-xs font-bold text-foreground">{m.value}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-background-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${m.value}%`, backgroundColor: m.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insight card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={aiInsightIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-violet-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-foreground">AI Insight</div>
                  <div className="text-[10px] text-foreground-secondary capitalize">{currentInsight?.type} · {currentInsight?.priority} priority</div>
                </div>
                <span className={`ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                  currentInsight?.priority === 'high'
                    ? 'bg-red-50 text-red-600 border-red-200'
                    : currentInsight?.priority === 'medium'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-green-50 text-green-700 border-green-200'
                }`}>
                  {currentInsight?.priority?.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-foreground leading-relaxed">{currentInsight?.message}</p>
              {currentInsight?.action && (
                <button className="mt-2.5 flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800 transition-colors">
                  {currentInsight.action} <ChevronRight className="w-3 h-3" />
                </button>
              )}
              {/* dots */}
              <div className="flex items-center gap-1 mt-2.5">
                {AI_INSIGHTS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setAiInsightIdx(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${i === aiInsightIdx ? 'bg-violet-600' : 'bg-foreground-muted/30'}`}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── INVENTORY MOVEMENT ──────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-foreground">Inventory Movement (10 days)</h3>
            <p className="text-[11px] text-foreground-secondary">Incoming vs outgoing produce (KG)</p>
          </div>
          <button onClick={() => navigate('/fpo/stock-hub')} className="text-[11px] font-semibold text-brand-primary hover:underline flex items-center gap-1">
            Manage <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={INVENTORY_MOVEMENT_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}T`} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 10, fontSize: 11 }}
                formatter={(v: number, name: string) => [`${v} KG`, name === 'incoming' ? 'Incoming' : 'Outgoing']}
              />
              <Bar dataKey="incoming" fill="#3F6B3F" name="Incoming" radius={[3, 3, 0, 0]} />
              <Bar dataKey="outgoing" fill="#9CCB45" name="Outgoing" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1.5 text-[10px] text-foreground-secondary"><span className="w-2.5 h-2.5 rounded-sm bg-[#3F6B3F] inline-block" /> Incoming</span>
          <span className="flex items-center gap-1.5 text-[10px] text-foreground-secondary"><span className="w-2.5 h-2.5 rounded-sm bg-[#9CCB45] inline-block" /> Outgoing</span>
        </div>
      </div>

      {/* ── TABBED SECTION: OVERVIEW / FARMERS / ORDERS ─────────────────────── */}
      <div className="rounded-2xl border border-border bg-white overflow-hidden">
        {/* tab bar */}
        <div className="flex border-b border-border">
          {(
            [
              { key: 'overview', label: 'Inventory Overview', icon: <Warehouse className="w-3.5 h-3.5" /> },
              { key: 'farmers', label: 'Top Farmers', icon: <Users className="w-3.5 h-3.5" /> },
              { key: 'orders', label: 'Recent Orders', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-colors border-b-2 ${
                activeTab === t.key
                  ? 'border-brand-deep text-brand-deep bg-brand-subtle/30'
                  : 'border-transparent text-foreground-secondary hover:text-foreground hover:bg-background-secondary/60'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* INVENTORY OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-3">
              {inventory.length === 0 ? (
                <div className="text-center py-8 text-foreground-secondary text-sm">No inventory data.</div>
              ) : (
                inventory.map((i) => (
                  <div key={i.id} className="flex items-center gap-4 p-3 rounded-xl border border-border hover:bg-background-secondary/40 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground">{i.cropName}</span>
                        {i.avgGrade && (
                          <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">
                            Grade {i.avgGrade}
                          </span>
                        )}
                        {i.storageType && (
                          <span className="text-[10px] text-foreground-muted border border-border rounded px-1.5 py-0.5">
                            {i.storageType}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-4 text-[11px] text-foreground-secondary">
                        <span>Available: <span className="font-mono font-semibold text-green-600">{(i.available || 0).toLocaleString()} KG</span></span>
                        <span>Reserved: <span className="font-mono font-semibold text-amber-600">{(i.reserved || 0).toLocaleString()} KG</span></span>
                        {i.pricePerKg && (
                          <span>Value: <span className="font-mono font-semibold text-brand-deep">₹{(((i.available || 0) * i.pricePerKg) / 1000).toFixed(0)}K</span></span>
                        )}
                      </div>
                    </div>
                    {/* usage bar */}
                    <div className="w-28 shrink-0">
                      <div className="flex justify-between text-[10px] text-foreground-muted mb-1">
                        <span>Usage</span>
                        <span>{i.available && i.reserved ? Math.round((i.reserved / (i.available + i.reserved)) * 100) : 0}%</span>
                      </div>
                      <div className="h-1.5 bg-background-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-fresh rounded-full"
                          style={{ width: `${i.available && i.reserved ? Math.round((i.reserved / (i.available + i.reserved)) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => navigate('/fpo/stock-hub')}
                      className="shrink-0 text-[11px] font-semibold text-brand-primary hover:text-brand-deep transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
              <div className="pt-2">
                <button
                  onClick={() => navigate('/fpo/produce')}
                  className="text-[11px] font-semibold text-brand-primary hover:underline flex items-center gap-1"
                >
                  View Full Inventory <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* FARMERS */}
          {activeTab === 'farmers' && (
            <div className="space-y-2">
              {topFarmers.length === 0 ? (
                <div className="text-center py-8 text-foreground-secondary text-sm">No farmer data.</div>
              ) : (
                topFarmers.map((f, i) => (
                  <div key={f.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-background-secondary/50 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      i === 0 ? 'bg-amber-100 text-amber-700' :
                      i === 1 ? 'bg-gray-100 text-gray-600' :
                      i === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-brand-subtle text-brand-deep'
                    }`}>
                      {i < 3 ? (i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉') : f.user?.name?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{f.user?.name || f.id}</span>
                        <span className={`text-[10px] font-semibold ${
                          f.status === 'Active' ? 'text-green-600' :
                          f.status === 'New' ? 'text-blue-600' : 'text-foreground-muted'
                        }`}>● {f.status || 'Active'}</span>
                      </div>
                      <div className="text-[11px] text-foreground-secondary">
                        {f.village || 'Nashik'} · {(f.produce || []).slice(0, 2).map((p: any) => p.cropName).join(', ') || 'Multiple crops'}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono font-bold text-foreground">
                        {f.totalQuantity ? `${(f.totalQuantity / 1000).toFixed(1)} T` : '-'}
                      </div>
                      {f.quality && (
                        <span className="text-[10px] text-brand-primary font-semibold">Grade {f.quality}</span>
                      )}
                    </div>
                  </div>
                ))
              )}
              <div className="pt-2">
                <button
                  onClick={() => navigate('/fpo/farmers')}
                  className="text-[11px] font-semibold text-brand-primary hover:underline flex items-center gap-1"
                >
                  View All {totalFarmers} Farmers <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-2">
              {recentOrders.length === 0 ? (
                <div className="text-center py-8 text-foreground-secondary text-sm">No orders yet.</div>
              ) : (
                recentOrders.map((o) => {
                  const item = o.items?.[0];
                  const cropName = item?.produce?.cropName || item?.cropName || 'Produce';
                  const qty = item?.quantity || 0;
                  const statusLabel = o.status;
                  const cls = statusColor[statusLabel] || 'bg-gray-100 text-gray-600';
                  return (
                    <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-background-secondary/40 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-brand-subtle flex items-center justify-center text-base shrink-0">
                          {cropName === 'Tomato' ? '🍅' : cropName === 'Onion' ? '🧅' : cropName === 'Wheat' ? '🌾' : cropName === 'Pomegranate' ? '🍎' : '📦'}
                        </div>
                        <div>
                          <div className="text-xs font-mono font-bold text-brand-deep">{o.id}</div>
                          <div className="text-[11px] text-foreground-secondary">{o.buyer?.name || 'Buyer'} · {cropName} {qty > 0 ? `${qty.toLocaleString()} KG` : ''}</div>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <div>
                          <div className="text-xs font-mono font-bold text-foreground">₹{(o.totalAmount / 1000).toFixed(0)}K</div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls}`}>{statusLabel}</span>
                        </div>
                        {/* action for pending orders */}
                        {statusLabel === 'PENDING' || statusLabel === 'New' ? (
                          <button
                            onClick={() => navigate('/fpo/orders')}
                            className="px-2.5 py-1 rounded-lg bg-brand-deep text-white text-[10px] font-bold hover:bg-[#1c2e24] transition-colors"
                          >
                            Review
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
              <div className="pt-2">
                <button
                  onClick={() => navigate('/fpo/orders')}
                  className="text-[11px] font-semibold text-brand-primary hover:underline flex items-center gap-1"
                >
                  View All Orders <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM ROW: Crop Distribution + Activity Feed ────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-4">

        {/* Crop Distribution Donut */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <h3 className="font-display font-bold text-base text-foreground mb-4">Crop Distribution</h3>
          <div className="flex items-center gap-4">
            <div className="w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={AGGREGATION_DATA.cropBreakdown}
                    cx="50%" cy="50%"
                    innerRadius={30} outerRadius={48}
                    paddingAngle={2}
                    dataKey="quantity"
                  >
                    {AGGREGATION_DATA.cropBreakdown.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 8, fontSize: 11 }}
                    formatter={(v: number) => [`${v} T`, 'Collected']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {AGGREGATION_DATA.cropBreakdown.slice(0, 5).map((c) => (
                <div key={c.crop} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span className="text-xs text-foreground-secondary">{c.crop}</span>
                  </div>
                  <span className="text-xs font-bold text-foreground">{c.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
          {/* pending payments banner */}
          {pendingPayments > 0 && (
            <div className="mt-4 flex items-center justify-between p-2.5 rounded-lg bg-amber-50 border border-amber-200">
              <span className="text-xs text-amber-700 font-medium">Pending Receivables</span>
              <span className="text-sm font-display font-extrabold text-amber-700">{fmt(pendingPayments)}</span>
            </div>
          )}
        </div>

        {/* Market Snapshot */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-base text-foreground">Market Snapshot</h3>
            <span className="text-[10px] text-foreground-muted font-medium">Live · Nashik APMC</span>
          </div>
          <div className="space-y-2.5">
            {[
              { crop: 'Tomato', emoji: '🍅', price: 2780, change: 4.2 },
              { crop: 'Onion', emoji: '🧅', price: 2350, change: 2.1 },
              { crop: 'Wheat', emoji: '🌾', price: 2520, change: -0.8 },
              { crop: 'Pomegranate', emoji: '🍎', price: 7200, change: 5.4 },
              { crop: 'Grapes', emoji: '🍇', price: 4200, change: 1.8 },
            ].map((m) => (
              <div key={m.crop} className="flex items-center justify-between p-2.5 rounded-lg bg-background-secondary/40 hover:bg-background-secondary/70 transition-colors">
                <span className="text-sm flex items-center gap-2">
                  <span className="text-base">{m.emoji}</span>
                  <span className="font-medium text-foreground">{m.crop}</span>
                </span>
                <div className="text-right">
                  <span className="text-sm font-mono font-bold text-foreground">₹{m.price.toLocaleString()}/q</span>
                  <span className={`ml-1.5 text-[10px] font-bold ${m.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {m.change >= 0 ? '↑' : '↓'} {Math.abs(m.change)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/fpo/analytics')} className="mt-3 text-[11px] font-semibold text-brand-primary hover:underline flex items-center gap-1">
            Full Mandi Prices <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Activity Feed */}
        <div className="rounded-2xl border border-border bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-primary" /> Recent Activity
            </h3>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold text-brand-deep bg-brand-subtle px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 6).map((n) => (
              <div
                key={n.id}
                className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors ${!n.read ? 'bg-brand-subtle/40' : 'hover:bg-background-secondary/50'}`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${typeColor[n.type] || 'bg-gray-100 text-gray-600'}`}>
                  {typeIcon[n.type] || <Bell className="w-3.5 h-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs leading-snug ${!n.read ? 'font-semibold text-foreground' : 'text-foreground-secondary'}`}>
                    {n.message}
                  </p>
                  <span className="text-[10px] text-foreground-muted">{n.createdAt || n.time}</span>
                </div>
                {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-brand-fresh shrink-0 mt-1" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── PHOTO CARD ──────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white overflow-hidden">
        <div className="h-40 relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
            alt="Collection center"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 text-white">
            <div className="text-sm font-semibold">{FPO_PROFILE.name} · {FPO_PROFILE.location}</div>
            <div className="text-[11px] text-white/70">Est. {FPO_PROFILE.established} · Reg: {FPO_PROFILE.registrationNo}</div>
          </div>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {[
              { icon: <Warehouse className="w-3.5 h-3.5 text-brand-primary" />, label: 'Cold-chain', value: 'Active' },
              { icon: <Truck className="w-3.5 h-3.5 text-foreground-muted" />, label: 'Transport', value: 'Ready' },
              { icon: <Award className="w-3.5 h-3.5 text-foreground-muted" />, label: 'FSSAI', value: 'Certified' },
              { icon: <Shield className="w-3.5 h-3.5 text-foreground-muted" />, label: 'Quality', value: 'Grade A' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                {item.icon}
                <span className="text-xs text-foreground-secondary">{item.label}: <span className="font-semibold text-green-600">{item.value}</span></span>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/fpo/analytics')} className="text-[11px] text-brand-primary font-semibold hover:underline flex items-center gap-1">
            FPO Profile Details <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FpoDashboard;

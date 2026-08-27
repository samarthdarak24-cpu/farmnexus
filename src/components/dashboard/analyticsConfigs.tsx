import React from 'react';
import {
  CloudSun, Globe, PieChart, Users, IndianRupee, ClipboardList,
  Wheat, Carrot, Apple, Bean, Sprout, ShieldCheck, BarChart3, ShoppingCart,
  TrendingUp, Leaf, Droplets, Sun, Layers, Truck, Award,
} from 'lucide-react';
import type { AnalyticsConfig } from './AnalyticsDashboard';
import AnalyticsDashboard from './AnalyticsDashboard';
import { DashboardLayout } from './DashboardLayout';

/* Shared status pill classes (kept literal so Tailwind can scan them) */
const ST = {
  pending: 'bg-amber-100 text-amber-800',
  progress: 'bg-blue-100 text-blue-800',
  done: 'bg-emerald-100 text-emerald-700',
  shipped: 'bg-violet-100 text-violet-700',
  confirmed: 'bg-sky-100 text-sky-700',
};

const CHART_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

/* ============================ FARMER ============================ */
export const FARMER_ANALYTICS_CONFIG: AnalyticsConfig = {
  role: 'farmer',
  greeting: 'Good Morning, Samarth 👋',
  subtitle: 'Optimize Your Farm Operations with Real-Time Insights',
  location: 'Pune, Maharashtra',
  weather: {
    day: 'Thursday', date: '27 Aug, 2026', temp: '28°', unit: 'C',
    high: 'High: 31°', low: 'Low: 19°', feels: 'Feels Like 30°',
    cond: 'Partly Cloudy',
    icon: <CloudSun className="w-14 h-14 text-amber-400" />,
    iconCls: 'text-amber-400',
  },
  gauge: {
    title: 'Production Overview',
    total: '585 qtl',
    totalLabel: 'Total Production',
    segments: [
      { label: 'Wheat', value: '40%', color: '#3b82f6' },
      { label: 'Tomato', value: '33%', color: '#8b5cf6' },
      { label: 'Onion', value: '27%', color: '#10b981' },
    ],
  },
  chartTitle: 'Monthly Yield Analysis',
  chartSeries: CHART_MONTHS.map((name, i) => ({
    name,
    value: [320, 240, 330, 240, 200, 300, 160, 240, 380][i],
  })),
  chartAggregate: 'Yield',
  chartUnit: ' qtl',
  kpis: [
    {
      label: 'Total Land Area', value: '12.4 acres', delta: '+8.08%', up: true,
      icon: <Globe className="w-5 h-5" />, iconBg: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Revenue', value: '₹4.82L', delta: '+12.45%', up: true,
      icon: <PieChart className="w-5 h-5" />, iconBg: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Expected Yield', value: '585 qtl', delta: '+6.2%', up: true,
      icon: <Wheat className="w-5 h-5" />, iconBg: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Active Listings', value: '7', delta: '+2', up: true,
      icon: <ShoppingCart className="w-5 h-5" />, iconBg: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Pending Orders', value: '5', delta: '-2', up: false,
      icon: <ClipboardList className="w-5 h-5" />, iconBg: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'Quality Score', value: '92%', delta: '+3%', up: true,
      icon: <ShieldCheck className="w-5 h-5" />, iconBg: 'bg-emerald-100 text-emerald-600',
    },
  ],
  highlight: {
    name: 'Wheat Field — Plot 3',
    src: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80',
    stats: [
      { label: 'Crop Health', value: 'Good' },
      { label: 'Planting Date', value: '16 Mar 2026' },
      { label: 'Harvest Time', value: '6 months' },
    ],
  },
  tableTitle: 'Task Management',
  tableColumns: ['Task Name', 'Assigned To', 'Due Date', 'Status'],
  tableRows: [
    { id: 'Apply fertilizer — Wheat', assignee: 'Jane Smith', due: '29-Aug-26', badge: 'Pending', statusCls: ST.pending },
    { id: 'Harvest Tomatoes', assignee: 'Tom Richards', due: '02-Sep-26', badge: 'In Progress', statusCls: ST.progress },
    { id: 'Schedule quality check', assignee: 'Priya Nair', due: '05-Sep-26', badge: 'Completed', statusCls: ST.done },
    { id: 'Book transport to mandi', assignee: 'Amit Patil', due: '08-Sep-26', badge: 'Pending', statusCls: ST.pending },
    { id: 'Irrigation — Plot 2', assignee: 'Ravi Kumar', due: '30-Aug-26', badge: 'Pending', statusCls: ST.pending },
    { id: 'Update listing prices', assignee: 'Samarth Patil', due: '28-Aug-26', badge: 'Completed', statusCls: ST.done },
  ],
  summaryTitle: 'Vegetable Harvest Summary',
  summaryItems: [
    { icon: <Apple className="w-5 h-5" />, label: 'Tomatoes', value: '150 qtl', iconBg: 'bg-red-100 text-red-500', iconText: '' },
    { icon: <Carrot className="w-5 h-5" />, label: 'Onions', value: '120 qtl', iconBg: 'bg-orange-100 text-orange-500', iconText: '' },
    { icon: <Wheat className="w-5 h-5" />, label: 'Wheat', value: '200 qtl', iconBg: 'bg-yellow-100 text-yellow-600', iconText: '' },
    { icon: <Sprout className="w-5 h-5" />, label: 'Pomegranate', value: '115 qtl', iconBg: 'bg-emerald-100 text-emerald-500', iconText: '' },
  ],
  quickActions: [
    { label: 'List Produce', icon: <ShoppingCart className="w-4 h-4" />, href: '/farmer/produce' },
    { label: 'Verify Quality', icon: <ShieldCheck className="w-4 h-4" />, href: '/farmer/quality-verify' },
    { label: 'Check Mandi', icon: <BarChart3 className="w-4 h-4" />, href: '/farmer/price' },
    { label: 'View Orders', icon: <ClipboardList className="w-4 h-4" />, href: '/farmer/orders' },
  ],
  marketSnapshot: [
    { crop: 'Tomato', price: 2780, change: 4.2, unit: 'q' },
    { crop: 'Onion', price: 2350, change: 2.1, unit: 'q' },
    { crop: 'Wheat', price: 2520, change: -0.8, unit: 'q' },
    { crop: 'Pomegranate', price: 7200, change: 5.4, unit: 'q' },
  ],
  aiInsight: {
    message: 'Tomato demand is expected to increase by 14% over the next 7 days. Consider listing 100–120 qtl before September 5 for optimal pricing.',
    type: 'success',
    action: 'View Forecast',
  },
  recentOrders: [
    { id: 'KNX-10482', buyer: 'FreshMart Foods', amount: '₹4.27L', status: 'Confirmed', statusCls: ST.confirmed },
    { id: 'KNX-10478', buyer: 'AgroTrade India', amount: '₹2.18L', status: 'Shipped', statusCls: ST.shipped },
    { id: 'KNX-10475', buyer: 'GreenBasket', amount: '₹1.95L', status: 'Processing', statusCls: ST.progress },
    { id: 'KNX-10471', buyer: 'Nashik Agro Mart', amount: '₹3.42L', status: 'Delivered', statusCls: ST.done },
  ],
  cropHealth: [
    { crop: 'Wheat', status: 'Healthy', progress: 92 },
    { crop: 'Tomato', status: 'Healthy', progress: 88 },
    { crop: 'Onion', status: 'Attention', progress: 65 },
    { crop: 'Pomegranate', status: 'Healthy', progress: 95 },
  ],
  weatherForecast: [
    { day: 'Thu', date: '27 Aug', icon: '⛅', high: 28, low: 19, condition: 'Partly Cloudy' },
    { day: 'Fri', date: '28 Aug', icon: '☀️', high: 30, low: 20, condition: 'Sunny' },
    { day: 'Sat', date: '29 Aug', icon: '🌧️', high: 26, low: 18, condition: 'Light Rain' },
    { day: 'Sun', date: '30 Aug', icon: '⛅', high: 27, low: 19, condition: 'Partly Cloudy' },
    { day: 'Mon', date: '31 Aug', icon: '☀️', high: 29, low: 20, condition: 'Sunny' },
  ],
  irrigationSchedule: [
    { plot: 'Plot 1 — Onion', crop: 'Onion', time: '6:00 AM', duration: '45 min', status: 'Done' },
    { plot: 'Plot 3 — Wheat', crop: 'Wheat', time: '7:30 AM', duration: '60 min', status: 'In Progress' },
    { plot: 'Plot 4 — Potato', crop: 'Potato', time: '9:00 AM', duration: '30 min', status: 'Pending' },
  ],
  pestAlerts: [
    { crop: 'Tomato', issue: 'Early blight detected in Plot 2. Humidity levels high.', severity: 'Medium', action: 'Apply fungicide within 48 hours' },
    { crop: 'Onion', issue: 'Thrips population increasing. Monitor closely.', severity: 'Low', action: 'Release biocontrol agents' },
  ],
  financialSummary: {
    revenue: 482000,
    expenses: 128000,
    profit: 354000,
    pendingPayments: 128000,
  },
  activityFeed: [
    { id: 'AC1', action: 'Order Confirmed', detail: 'KNX-10482 from FreshMart Foods — ₹4.27L', time: '2 hours ago', type: 'order' },
    { id: 'AC2', action: 'Payment Received', detail: '₹2.18L from AgroTrade India for KNX-10478', time: '5 hours ago', type: 'payment' },
    { id: 'AC3', action: 'Quality Scan Completed', detail: 'Tomato Grade A+ — Score 92/100', time: '1 day ago', type: 'quality' },
    { id: 'AC4', action: 'Listing Published', detail: '150 qtl Tomato listed on marketplace', time: '2 days ago', type: 'listing' },
    { id: 'AC5', action: 'Task Completed', detail: 'Fertilizer applied to Wheat Plot 3', time: '3 days ago', type: 'task' },
  ],
};

/* ============================ FPO ============================ */
export const FPO_ANALYTICS_CONFIG: AnalyticsConfig = {
  role: 'fpo',
  greeting: 'Good Morning, Sahyadri FPO 🌾',
  subtitle: 'Aggregate member produce, track batches and move stock efficiently.',
  location: 'Nashik, Maharashtra',
  weather: {
    day: 'Thursday', date: '27 Aug, 2026', temp: '27°', unit: 'C',
    high: 'High: 30°', low: 'Low: 20°', feels: 'Feels Like 29°',
    cond: 'Light Showers',
    icon: <CloudSun className="w-14 h-14 text-sky-400" />,
    iconCls: 'text-sky-400',
  },
  gauge: {
    title: 'Aggregation Overview',
    total: '48 T',
    totalLabel: 'Total Collected',
    segments: [
      { label: 'Grains', value: '45%', color: '#3b82f6' },
      { label: 'Vegetables', value: '32%', color: '#8b5cf6' },
      { label: 'Fruits', value: '23%', color: '#10b981' },
    ],
  },
  chartTitle: 'Monthly Aggregation Trend',
  chartSeries: CHART_MONTHS.map((name, i) => ({
    name,
    value: [18, 24, 21, 28, 26, 32, 30, 36, 38][i],
  })),
  chartAggregate: 'Collected',
  chartUnit: ' T',
  kpis: [
    {
      label: 'Member Farmers', value: '214', delta: '+4.2%', up: true,
      icon: <Users className="w-5 h-5" />, iconBg: 'bg-sky-100 text-sky-600',
    },
    {
      label: 'Procurement Value', value: '₹18.6L', delta: '+9.6%', up: true,
      icon: <IndianRupee className="w-5 h-5" />, iconBg: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Active Batches', value: '14', delta: '+3', up: true,
      icon: <Layers className="w-5 h-5" />, iconBg: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Dispatched', value: '8', delta: '+2', up: true,
      icon: <Truck className="w-5 h-5" />, iconBg: 'bg-emerald-100 text-emerald-600',
    },
  ],
  highlight: {
    name: 'Nashik Collection Center',
    src: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=900&q=80',
    stats: [
      { label: 'Capacity Used', value: '82%' },
      { label: 'Intake Today', value: '6.2 T' },
      { label: 'Active Batches', value: '14' },
    ],
  },
  tableTitle: 'Batch Operations',
  tableColumns: ['Batch', 'Operator', 'Dispatch Due', 'Status'],
  tableRows: [
    { id: 'BATCH-NK-114 dispatch', assignee: 'Ravi Deshmukh', due: '29-Aug-26', badge: 'In Progress', statusCls: ST.progress },
    { id: 'BATCH-NK-113 QC review', assignee: 'Meena Joshi', due: '28-Aug-26', badge: 'Completed', statusCls: ST.done },
    { id: 'BATCH-NK-112 packing', assignee: 'Suresh Kale', due: '26-Aug-26', badge: 'Completed', statusCls: ST.done },
    { id: 'Farmer payout run', assignee: 'Anil More', due: '01-Sep-26', badge: 'Pending', statusCls: ST.pending },
  ],
  summaryTitle: 'Top Crop Intake',
  summaryItems: [
    { icon: <Wheat className="w-5 h-5" />, label: 'Grains', value: '48 T', iconBg: 'bg-blue-100 text-blue-600', iconText: '' },
    { icon: <Carrot className="w-5 h-5" />, label: 'Vegetables', value: '36 T', iconBg: 'bg-orange-100 text-orange-600', iconText: '' },
    { icon: <Apple className="w-5 h-5" />, label: 'Fruits', value: '29 T', iconBg: 'bg-rose-100 text-rose-600', iconText: '' },
  ],
};

/* ============================ BUYER ============================ */
export const BUYER_ANALYTICS_CONFIG: AnalyticsConfig = {
  role: 'buyer',
  greeting: 'Good Morning, FreshRoots Team 🛒',
  subtitle: 'Source verified produce at the best prices across Maharashtra.',
  location: 'Mumbai, Maharashtra',
  weather: {
    day: 'Thursday', date: '27 Aug, 2026', temp: '29°', unit: 'C',
    high: 'High: 32°', low: 'Low: 21°', feels: 'Feels Like 31°',
    cond: 'Humid & Clear',
    icon: <CloudSun className="w-14 h-14 text-orange-400" />,
    iconCls: 'text-orange-400',
  },
  gauge: {
    title: 'Procurement Overview',
    total: '62 T',
    totalLabel: 'Total Purchased',
    segments: [
      { label: 'Tomato', value: '38%', color: '#3b82f6' },
      { label: 'Onion', value: '34%', color: '#8b5cf6' },
      { label: 'Potato', value: '28%', color: '#10b981' },
    ],
  },
  chartTitle: 'Monthly Purchase Analysis',
  chartSeries: CHART_MONTHS.map((name, i) => ({
    name,
    value: [12, 15, 14, 19, 17, 22, 20, 25, 27][i],
  })),
  chartAggregate: 'Purchased',
  chartUnit: ' T',
  kpis: [
    {
      label: 'Active RFQs', value: '12', delta: '+3.1%', up: true,
      icon: <ClipboardList className="w-5 h-5" />, iconBg: 'bg-sky-100 text-sky-600',
    },
    {
      label: 'Spend This Month', value: '₹22.4L', delta: '+15.2%', up: true,
      icon: <IndianRupee className="w-5 h-5" />, iconBg: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Suppliers', value: '34', delta: '+5', up: true,
      icon: <Users className="w-5 h-5" />, iconBg: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Avg Quality', value: 'A', delta: '+0.3', up: true,
      icon: <Award className="w-5 h-5" />, iconBg: 'bg-amber-100 text-amber-600',
    },
  ],
  highlight: {
    name: 'Nashik Tomato Belt',
    src: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
    stats: [
      { label: 'Avg Price', value: '₹2,750/q' },
      { label: 'Supply', value: 'High' },
      { label: 'Distance', value: '185 km' },
    ],
  },
  tableTitle: 'Procurement Pipeline',
  tableColumns: ['Order', 'Supplier', 'ETA', 'Status'],
  tableRows: [
    { id: 'ORD-BR-201 · Tomato 5T', assignee: 'Kulkarni Farms', due: '29-Aug-26', badge: 'Shipped', statusCls: ST.shipped },
    { id: 'ORD-BR-198 · Onion 8T', assignee: 'Green Valley FPO', due: '01-Sep-26', badge: 'Confirmed', statusCls: ST.confirmed },
    { id: 'ORD-BR-195 · Wheat 12T', assignee: 'Nashik Agro Mart', due: '12-Aug-26', badge: 'Delivered', statusCls: ST.done },
    { id: 'ORD-BR-203 · Pomegranate 2T', assignee: 'Bhagwa Growers', due: '04-Sep-26', badge: 'Pending', statusCls: ST.pending },
  ],
  summaryTitle: 'Procurement Basket',
  summaryItems: [
    { icon: <Apple className="w-5 h-5" />, label: 'Tomatoes', value: '8.2 T', iconBg: 'bg-red-100 text-red-500', iconText: '' },
    { icon: <Carrot className="w-5 h-5" />, label: 'Onions', value: '6.5 T', iconBg: 'bg-orange-100 text-orange-500', iconText: '' },
    { icon: <Bean className="w-5 h-5" />, label: 'Potatoes', value: '4.8 T', iconBg: 'bg-lime-100 text-lime-700', iconText: '' },
  ],
};

/* ============================ PAGE WRAPPERS ============================ */
export const FarmerAnalyticsDashboard: React.FC = () => (
  <DashboardLayout role="farmer">
    <AnalyticsDashboard config={FARMER_ANALYTICS_CONFIG} />
  </DashboardLayout>
);

export { default as FpoAnalyticsDashboard } from './FpoDashboardPage';

export const BuyerAnalyticsDashboard: React.FC = () => (
  <DashboardLayout role="buyer">
    <AnalyticsDashboard config={BUYER_ANALYTICS_CONFIG} />
  </DashboardLayout>
);
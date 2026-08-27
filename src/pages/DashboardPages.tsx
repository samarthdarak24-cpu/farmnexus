import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout, ShoppingBag, TrendingUp, Users, Package, BarChart3, DollarSign,
  Plus, Trash2, Check, X, Truck, QrCode, Sparkles, Search, MapPin, ArrowUpRight,
  Bell, CreditCard, Filter, MessageSquare, BrainCircuit, Award, Activity, Send,
  Star, ArrowRight, Landmark, Settings, Eye, EyeOff, Edit3, Save, ThumbsUp,
  Layers, Boxes, ChevronRight, Loader2, AlertCircle, RefreshCw, BellOff, TrendingDown, Phone,
  Store, Warehouse, BadgeCheck, SlidersHorizontal, FileText, CheckCircle,
} from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { Panel, Recommendation } from '../components/dashboard/parts';
import { useSystem } from '../system/SystemContext';
import { db } from '../system/store';
import {
  httpFarmer, httpMarketplace, httpOrders, httpPayments,
  httpAI, httpTrace, httpSchemes, httpAdmin, httpBuyer, httpFpo, httpMandi, httpCrops,
} from '../system/http';
import { CropQualityPage } from './CropQualityPage';
import { BlockchainVerifyPage } from './BlockchainVerifyPage';
import { PaymentsPage } from '../components/dashboard/PaymentsPage';
import { ProducePage } from '../components/dashboard/ProducePage';
import { LiveMandiPage } from '../components/dashboard/LiveMandiPage';
import FpoFarmersPageNew from '../components/dashboard/FpoFarmersPage';
import FpoProducePageNew from '../components/dashboard/FpoProducePage';
import FpoStockHubPageNew from '../components/dashboard/FpoStockHubPage';

const crops = ['Tomato', 'Onion', 'Wheat', 'Pomegranate', 'Potato', 'Soybean', 'Cotton'];
const states = ['Maharashtra', 'Karnataka', 'Madhya Pradesh', 'Gujarat', 'Rajasthan', 'Punjab'];

// ====================== MOCK DATA ======================
const MOCK_FARMER_PRODUCE_LIST = [
  { id: 'P001', cropName: 'Tomato', quantity: 5000, availableQuantity: 3200, expectedPrice: 2850, minimumPrice: 2200, location: 'Nashik, Maharashtra', images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', qualityScore: 92, harvestDate: '2026-08-10', status: 'ACTIVE' },
  { id: 'P002', cropName: 'Onion', quantity: 3500, availableQuantity: 2800, expectedPrice: 2200, minimumPrice: 1800, location: 'Nashik, Maharashtra', images: ['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', qualityScore: 88, harvestDate: '2026-08-05', status: 'ACTIVE' },
  { id: 'P003', cropName: 'Wheat', quantity: 8000, availableQuantity: 0, expectedPrice: 2400, minimumPrice: 2100, location: 'Nashik, Maharashtra', images: [], qualityGrade: 'B', qualityScore: 78, harvestDate: '2026-04-20', status: 'SOLD_OUT' },
  { id: 'P004', cropName: 'Pomegranate', quantity: 2000, availableQuantity: 1200, expectedPrice: 6500, minimumPrice: 5500, location: 'Nashik, Maharashtra', images: ['https://images.unsplash.com/photo-1541344999736-4a98982f3427?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', qualityScore: 95, harvestDate: '2026-07-28', status: 'ACTIVE' },
  { id: 'P005', cropName: 'Soybean', quantity: 4200, availableQuantity: 4200, expectedPrice: 4800, minimumPrice: 4200, location: 'Nashik, Maharashtra', images: [], qualityGrade: 'B', qualityScore: 81, harvestDate: '2026-08-01', status: 'ACTIVE' },
];

const MOCK_FARMER_ORDERS_LIST = [
  { id: 'ORD-FN-001', items: [{ produce: { cropName: 'Tomato' }, quantity: 800 }], totalAmount: 22800, status: 'DELIVERED', deliveryLocation: 'Mumbai, Maharashtra', createdAt: '2026-08-15', deliveredAt: '2026-08-18', payments: [{ status: 'PAID' }] },
  { id: 'ORD-FN-002', items: [{ produce: { cropName: 'Onion' }, quantity: 1500 }], totalAmount: 33000, status: 'SHIPPED', deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-20' },
  { id: 'ORD-FN-003', items: [{ produce: { cropName: 'Tomato' }, quantity: 500 }, { produce: { cropName: 'Pomegranate' }, quantity: 200 }], totalAmount: 28900, status: 'PENDING', deliveryLocation: 'Nashik, Maharashtra', createdAt: '2026-08-23' },
  { id: 'ORD-FN-004', items: [{ produce: { cropName: 'Soybean' }, quantity: 2000 }], totalAmount: 96000, status: 'ACCEPTED', deliveryLocation: 'Surat, Gujarat', createdAt: '2026-08-22' },
  { id: 'ORD-FN-005', items: [{ produce: { cropName: 'Tomato' }, quantity: 1200 }], totalAmount: 34200, status: 'CANCELLED', deliveryLocation: 'Mumbai, Maharashtra', createdAt: '2026-08-10' },
];

const MOCK_MARKETPLACE_LISTINGS = [
  { id: 'ML-001', cropName: 'Tomato', variety: 'Roma', availableQuantity: 6500, expectedPrice: 2750, location: 'Solapur, Maharashtra', images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', farmerName: 'Santosh Patil', farmLocation: 'Solapur', status: 'ACTIVE', viewCount: 142 },
  { id: 'ML-002', cropName: 'Tomato', variety: 'Cherry', availableQuantity: 2200, expectedPrice: 3200, location: 'Sangli, Maharashtra', images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', farmerName: 'Mohan Rao', farmLocation: 'Sangli', status: 'ACTIVE', viewCount: 89 },
  { id: 'ML-003', cropName: 'Onion', variety: 'Nashik Red', availableQuantity: 18000, expectedPrice: 2150, location: 'Nashik, Maharashtra', images: ['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', farmerName: 'Maheshwari FPO', farmLocation: 'Nashik', status: 'ACTIVE', viewCount: 231 },
  { id: 'ML-004', cropName: 'Pomegranate', variety: 'Bhagwa', availableQuantity: 4000, expectedPrice: 6700, location: 'Solapur, Maharashtra', images: ['https://images.unsplash.com/photo-1541344999736-4a98982f3427?auto=format&fit=crop&w=600&q=80'], qualityGrade: 'A', farmerName: 'Vijay Thombre', farmLocation: 'Solapur', status: 'ACTIVE', viewCount: 167 },
  { id: 'ML-005', cropName: 'Soybean', variety: 'JS-9304', availableQuantity: 12000, expectedPrice: 4750, location: 'Nagpur, Maharashtra', images: [], qualityGrade: 'B', farmerName: 'Vidarbha Agri Co.', farmLocation: 'Nagpur', status: 'ACTIVE', viewCount: 54 },
];

const MOCK_BUYER_ORDERS = [
  { id: 'ORD-B-001', items: [{ produce: { cropName: 'Tomato' }, quantity: 500 }], totalAmount: 14250, status: 'DELIVERED', deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-15', deliveredAt: '2026-08-18', seller: { name: 'Rajesh Kulkarni' }, shipment: { status: 'DELIVERED' } },
  { id: 'ORD-B-002', items: [{ produce: { cropName: 'Onion' }, quantity: 800 }], totalAmount: 17600, status: 'SHIPPED', deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-20', seller: { name: 'Santosh Patil' }, shipment: { status: 'IN_TRANSIT' } },
  { id: 'ORD-B-003', items: [{ produce: { cropName: 'Pomegranate' }, quantity: 200 }], totalAmount: 13000, status: 'PENDING', deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-23', seller: { name: 'Vijay Thombre' } },
  { id: 'ORD-B-004', items: [{ produce: { cropName: 'Tomato' }, quantity: 1000 }, { produce: { cropName: 'Soybean' }, quantity: 500 }], totalAmount: 49200, status: 'CONFIRMED', deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-22', seller: { name: 'Mohan Rao' } },
];

const MOCK_SUPPLIERS = [
  { id: 'S001', name: 'Santosh Patil', location: 'Solapur, Maharashtra', crops: ['Tomato', 'Onion'], activeListings: 4, avgQuality: 0.91, rating: 5 },
  { id: 'S002', name: 'Maheshwari FPO', location: 'Nashik, Maharashtra', crops: ['Onion', 'Wheat'], activeListings: 6, avgQuality: 0.89, rating: 4 },
  { id: 'S003', name: 'Vijay Thombre', location: 'Solapur, Maharashtra', crops: ['Pomegranate', 'Grape'], activeListings: 3, avgQuality: 0.96, rating: 5 },
  { id: 'S004', name: 'Vidarbha Agri Co.', location: 'Nagpur, Maharashtra', crops: ['Soybean', 'Tur Dal'], activeListings: 5, avgQuality: 0.82, rating: 4 },
  { id: 'S005', name: 'KisanGrow FPO', location: 'Pune, Maharashtra', crops: ['Tomato', 'Capsicum'], activeListings: 8, avgQuality: 0.88, rating: 4 },
];

const MOCK_FPO_FARMERS = [
  { id: 'FF001', user: { name: 'Balu Shinde', email: 'balu@example.com' }, village: 'Dighoi', district: 'Nashik', produce: [{ id: '1', cropName: 'Tomato' }, { id: '2', cropName: 'Onion' }] },
  { id: 'FF002', user: { name: 'Ganesh Jadhav', email: 'ganesh@example.com' }, village: 'Nandur', district: 'Nashik', produce: [{ id: '3', cropName: 'Tomato' }] },
  { id: 'FF003', user: { name: 'Sunil Pawar', email: 'sunil@example.com' }, village: 'Dighoi', district: 'Nashik', produce: [{ id: '4', cropName: 'Pomegranate' }] },
  { id: 'FF004', user: { name: 'Ramesh Kulkarni', email: 'ramesh@example.com' }, village: 'Saswand', district: 'Thane', produce: [{ id: '5', cropName: 'Onion' }] },
];

const MOCK_FPO_INVENTORY = [
  { id: 'INV001', cropName: 'Tomato', available: 12400, reserved: 3200, sold: 8500, pricePerKg: 28.5, avgGrade: 'A' },
  { id: 'INV002', cropName: 'Onion', available: 8200, reserved: 1500, sold: 4300, pricePerKg: 22, avgGrade: 'A' },
  { id: 'INV003', cropName: 'Wheat', available: 15000, reserved: 0, sold: 22000, pricePerKg: 24, avgGrade: 'B' },
  { id: 'INV004', cropName: 'Pomegranate', available: 3800, reserved: 800, sold: 1200, pricePerKg: 65, avgGrade: 'A' },
  { id: 'INV005', cropName: 'Soybean', available: 9500, reserved: 2000, sold: 6000, pricePerKg: 48, avgGrade: 'B' },
];

const MOCK_FPO_BATCHES = [
  { id: 'B001', cropName: 'Tomato', totalQuantity: 4500, status: 'READY_FOR_SALE', items: [{ id: 'i1', quantity: 2000 }, { id: 'i2', quantity: 1500 }, { id: 'i3', quantity: 1000 }] },
  { id: 'B002', cropName: 'Onion', totalQuantity: 3200, status: 'PROCESSING', items: [{ id: 'i4', quantity: 3200 }] },
  { id: 'B003', cropName: 'Pomegranate', totalQuantity: 1200, status: 'READY_FOR_SALE', items: [{ id: 'i5', quantity: 1200 }] },
];

const MOCK_TRACE_BATCHES = [
  { id: 'TB001', batchCode: 'KNX-TMT-2026-01000', cropName: 'Tomato', origin: 'Nashik, Maharashtra', harvestDate: '2026-08-10', qualityGrade: 'A', verified: true, destination: 'Mumbai, Maharashtra', events: [
    { eventType: 'Harvested', description: 'Fresh harvest at farm gate', location: 'Nashik, Maharashtra', timestamp: '2026-08-10T08:00:00' },
    { eventType: 'Quality Check', description: 'Grade A certified by FPO inspector', location: 'Nashik, Maharashtra', timestamp: '2026-08-10T10:30:00' },
    { eventType: 'Packed', description: 'Standard packaging, 25KG crates', location: 'Nashik, Maharashtra', timestamp: '2026-08-10T12:00:00' },
    { eventType: 'Shipped', description: 'Loaded onto refrigerated truck', location: 'Nashik, Maharashtra', timestamp: '2026-08-10T14:00:00' },
    { eventType: 'Delivered', description: 'Arrived at FreshRoots distribution center', location: 'Mumbai, Maharashtra', timestamp: '2026-08-11T06:00:00' },
  ]},
  { id: 'TB002', batchCode: 'KNX-ONN-2026-00847', cropName: 'Onion', origin: 'Nashik, Maharashtra', harvestDate: '2026-08-05', qualityGrade: 'A', verified: true, events: [] },
];

const MOCK_SETTLEMENTS = [
  { id: 'S001', farmer: { id: 'FF001', name: 'Balu Shinde' }, cropName: 'Tomato', quantity: 2000, amount: 57000, commission: 2850, status: 'PAID', dueDate: '2026-08-25', paidAt: '2026-08-24' },
  { id: 'S002', farmer: { id: 'FF002', name: 'Ganesh Jadhav' }, cropName: 'Tomato', quantity: 1500, amount: 42750, commission: 2138, status: 'PAID', dueDate: '2026-08-25', paidAt: '2026-08-24' },
  { id: 'S003', farmer: { id: 'FF003', name: 'Sunil Pawar' }, cropName: 'Pomegranate', quantity: 800, amount: 52000, commission: 2600, status: 'PENDING', dueDate: '2026-09-05' },
  { id: 'S004', farmer: { id: 'FF004', name: 'Ramesh Kulkarni' }, cropName: 'Onion', quantity: 1200, amount: 26400, commission: 1320, status: 'PENDING', dueDate: '2026-09-05' },
];

const MOCK_PAYMENTS = [
  { id: 'PAY001', transactionId: 'TXN-FN-20260815', orderId: 'ORD-FN-001', amount: 22800, status: 'PAID', method: 'UPI', createdAt: '2026-08-18' },
  { id: 'PAY002', transactionId: 'TXN-FN-20260820', orderId: 'ORD-FN-002', amount: 33000, status: 'PENDING', method: 'ESCROW', createdAt: '2026-08-20' },
];

const MOCK_SCHEMES = [
  { id: 'SCH001', name: 'PM-Kisan Samman Nidhi', description: '₹6000 per year direct benefit transfer to farmer accounts. Eligible for all farmers with cultivable land.', eligibility: 'All landholding farmers with valid Aadhaar', benefits: '₹6000/year in 3 installments', deadline: '31 Dec 2026', officialSource: 'pmkisan.gov.in', category: 'Central', state: 'All' },
  { id: 'SCH002', name: 'Maharashtra State Agricultural subsidy', description: '50% subsidy on drip irrigation systems for farmers. Supports water conservation and yield improvement.', eligibility: 'Maharashtra farmers with own land, valid land records', benefits: '50% cost subsidy on drip irrigation (max ₹50,000)', deadline: '31 Mar 2027', officialSource: 'maharashtra.gov.in/agriculture', category: 'State', state: 'Maharashtra' },
  { id: 'SCH003', name: 'Kisan Credit Card', description: 'Flexible credit up to ₹3 lakhs at subsidized interest rates (4% p.a.) for agricultural needs.', eligibility: 'All farmers including tenant farmers', benefits: 'Credit up to ₹3L at 4% interest rate', deadline: 'Open', officialSource: ' RBI kcc guidelines', category: 'Credit', state: 'All' },
  { id: 'SCH004', name: 'Solar Pump Subsidy Scheme', description: 'Up to 90% subsidy on solar-powered agricultural pumps for farmers in drought-prone areas.', eligibility: 'Farmers in drought-declared districts with own land', benefits: 'Up to 90% subsidy on solar pump installation', deadline: '31 Dec 2026', officialSource: 'mnre.gov.in', category: 'Equipment', state: 'All' },
];

const MOCK_MANDI_PRICES = [
  { commodity: 'Tomato', variety: 'Hybrid', state: 'Maharashtra', district: 'Nashik', market: 'Nashik Pazar', minPrice: 2200, maxPrice: 2800, modalPrice: 2500, change: 8.5, demand: 'high' },
  { commodity: 'Tomato', variety: 'Roma', state: 'Maharashtra', district: 'Pune', market: 'Pune Market', minPrice: 2400, maxPrice: 3000, modalPrice: 2700, change: 5.2, demand: 'high' },
  { commodity: 'Onion', variety: 'Red', state: 'Maharashtra', district: 'Nashik', market: 'Nashik Pazar', minPrice: 1800, maxPrice: 2300, modalPrice: 2100, change: -3.1, demand: 'medium' },
  { commodity: 'Onion', variety: 'Nashik Red', state: 'Maharashtra', district: 'Solapur', market: 'Solapur Market', minPrice: 2000, maxPrice: 2500, modalPrice: 2250, change: 1.8, demand: 'medium' },
  { commodity: 'Wheat', variety: 'Sharbati', state: 'Madhya Pradesh', district: 'Ujjain', market: 'Ujjain Mandi', minPrice: 2100, maxPrice: 2400, modalPrice: 2300, change: -1.2, demand: 'low' },
  { commodity: 'Pomegranate', variety: 'Bhagwa', state: 'Maharashtra', district: 'Solapur', market: 'Solapur Market', minPrice: 6000, maxPrice: 7000, modalPrice: 6500, change: 4.5, demand: 'high' },
  { commodity: 'Soybean', variety: 'JS-335', state: 'Madhya Pradesh', district: 'Bhopal', market: 'Bhopal Mandi', minPrice: 4500, maxPrice: 5000, modalPrice: 4800, change: 2.3, demand: 'medium' },
  { commodity: 'Potato', variety: 'Kufri', state: 'Punjab', district: 'Jalandhar', market: 'Jalandhar Market', minPrice: 1200, maxPrice: 1600, modalPrice: 1400, change: -2.8, demand: 'medium' },
];

const MOCK_ADMIN_STATS = { totalUsers: 1247, totalFarmers: 892, totalFpos: 34, totalBuyers: 298, totalOrders: 4821, totalGMV: 84200000, pendingOrders: 127, completedOrders: 3892, totalListings: 2341, activeListings: 892, soldOut: 412 };

// ====================== SHARED UI PIECES ======================
const Section: React.FC<{ title: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode }> = ({ title, subtitle, right, children }) => (
  <div className="mt-7">
    <div className="flex items-end justify-between mb-3">
      <div><h2 className="font-display font-bold text-lg text-foreground">{title}</h2>{subtitle && <p className="text-xs text-foreground-secondary">{subtitle}</p>}</div>
      {right}
    </div>
    {children}
  </div>
);

const Empty: React.FC<{ text: string }> = ({ text }) => (
  <div className="text-center text-sm text-foreground-secondary py-8 rounded-2xl border border-dashed border-border bg-background-secondary/40">{text}</div>
);

const Loading: React.FC<{ text?: string }> = ({ text }) => (
  <div className="flex items-center justify-center py-12 gap-3 text-foreground-secondary">
    <Loader2 className="w-5 h-5 animate-spin" />
    <span className="text-sm">{text || 'Loading...'}</span>
  </div>
);

const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-12 gap-3 text-red-500">
    <AlertCircle className="w-6 h-6" />
    <span className="text-sm">{message}</span>
    {onRetry && (
      <button onClick={onRetry} className="flex items-center gap-1 text-sm text-brand-deep hover:underline">
        <RefreshCw className="w-4 h-4" /> Retry
      </button>
    )}
  </div>
);

const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string }> = ({ label, children, hint }) => (
  <label className="block"><span className="text-xs font-semibold text-foreground-secondary">{label}</span><div className="mt-1.5">{children}</div>{hint && <span className="text-[11px] text-foreground-muted block mt-1">{hint}</span>}</label>
);

const Button: React.FC<{
  children: React.ReactNode; onClick?: () => void; disabled?: boolean;
  variant?: 'primary' | 'lime' | 'ghost' | 'danger' | 'soft';
  className?: string; type?: 'button' | 'submit'; loading?: boolean;
}> = ({ children, onClick, disabled, variant = 'primary', className = '', type = 'button', loading }) => {
  const v = {
    primary: 'bg-brand-deep text-white hover:bg-[#1c2e24]',
    lime: 'bg-brand-fresh text-brand-dark hover:bg-[#8cba36]',
    ghost: 'bg-white border border-border text-foreground hover:bg-background-secondary',
    danger: 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100',
    soft: 'bg-brand-subtle text-brand-deep hover:bg-brand-fresh/20',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all disabled:opacity-50 ${v} ${className}`}>
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

const Modal: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode; maxW?: string }> = ({ open, onClose, title, children, maxW = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className={`bg-white rounded-3xl p-6 w-full ${maxW} max-h-[88vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-display font-bold text-lg text-foreground">{title}</h3><button onClick={onClose} className="text-foreground-muted"><X className="w-5 h-5" /></button></div>
        {children}
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
    CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
    PROCESSING: 'bg-purple-50 text-purple-700 border-purple-200',
    PACKED: 'bg-purple-50 text-purple-700 border-purple-200',
    READY_FOR_PICKUP: 'bg-purple-50 text-purple-700 border-blue-200',
    SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    DELIVERED: 'bg-green-50 text-green-700 border-green-200',
    COMPLETED: 'bg-green-50 text-green-700 border-green-200',
    CANCELLED: 'bg-red-50 text-red-600 border-red-200',
    REJECTED: 'bg-red-50 text-red-600 border-red-200',
    ACTIVE: 'bg-green-50 text-green-700 border-green-200',
    DRAFT: 'bg-gray-50 text-gray-600 border-gray-200',
    SOLD_OUT: 'bg-red-50 text-red-600 border-red-200',
    RESERVED: 'bg-amber-50 text-amber-700 border-amber-200',
    PENDING_VERIFICATION: 'bg-amber-50 text-amber-700 border-amber-200',
    VERIFIED: 'bg-green-50 text-green-700 border-green-200',
    PAID: 'bg-green-50 text-green-700 border-green-200',
    FAILED: 'bg-red-50 text-red-600 border-red-200',
    REFUNDED: 'bg-blue-50 text-blue-700 border-blue-200',
    PENDING_PAYMENT: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  const cls = colors[status] || 'bg-gray-50 text-gray-600 border-gray-200';
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${cls}`}>{status}</span>;
};

// ====================== MOCK FARMER MARKETPLACE DATA ======================
const MOCK_FARMER_BUYERS = [
  { id: 'R1', buyerName: 'FreshMart Pune', location: 'Pune', type: 'store', verified: true, crops: ['Tomato', 'Onion', 'Potato'], qtyLabel: '2.5 tonnes', pricePerQtl: 2750, priceLabel: '₹2,750/quintal', match: 94 },
  { id: 'R2', buyerName: 'GreenBasket', location: 'Mumbai', type: 'warehouse', verified: false, crops: ['Tomato', 'Potato'], qtyLabel: '2.5 tonnes', pricePerQtl: 2750, priceLabel: '₹2,750/quintal', match: 92 },
  { id: 'R3', buyerName: 'AgroMart', location: 'Nashik', type: 'store', verified: true, crops: ['Onion', 'Potato'], qtyLabel: '2.25 tonnes', pricePerQtl: 2850, priceLabel: '₹2,850/quintal', match: 90 },
];

const MOCK_FARMER_OPPORTUNITIES = [
  { crop: 'Tomato', demand: 'HIGH', demandColor: 'bg-green-100 text-green-700', price: '₹2,700 – ₹2,900', qty: '2.5 tonnes', location: 'Pune', distance: '25 km', match: 94, grade: 'A' },
  { crop: 'Soybean', demand: 'HIGH', demandColor: 'bg-green-100 text-green-700', price: '₹4,700 – ₹5,000', qty: '2 tonnes', location: 'Solapur', distance: '210 km', match: 88, grade: 'A' },
  { crop: 'Pomegranate', demand: 'MEDIUM', demandColor: 'bg-amber-100 text-amber-700', price: '₹6,200 – ₹6,800', qty: '1.5 tonnes', location: 'Pune', distance: '60 km', match: 86, grade: 'A' },
  { crop: 'Potato', demand: 'HIGH', demandColor: 'bg-green-100 text-green-700', price: '₹1,900 – ₹2,150', qty: '2.5 tonnes', location: 'Pune', distance: '35 km', match: 94, grade: 'B' },
  { crop: 'Onion', demand: 'MEDIUM', demandColor: 'bg-amber-100 text-amber-700', price: '₹2,300 – ₹2,600', qty: '2.25 tonnes', location: 'Nashik', distance: '48 km', match: 90, grade: 'A' },
];

// ====================== FARMER MARKETPLACE PAGE ======================
const FarmerMarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [qtyFilter, setQtyFilter] = useState('All');
  const [locFilter, setLocFilter] = useState('All');
  const [qualityFilter, setQualityFilter] = useState('All');
  const [priceMin, setPriceMin] = useState(20);
  const [priceMax, setPriceMax] = useState(80);
  const [selectedReq, setSelectedReq] = useState<any>(null);
  const [offerQty, setOfferQty] = useState(500);
  const [offerPrice, setOfferPrice] = useState(2750);
  const [offerMsg, setOfferMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [myListings, setMyListings] = useState<any[]>(() =>
    MOCK_FARMER_PRODUCE_LIST.filter((p) => p.status === 'ACTIVE')
  );

  const buyers = MOCK_FARMER_BUYERS.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q || b.buyerName.toLowerCase().includes(q) || b.location.toLowerCase().includes(q) ||
      b.crops.some((c) => c.toLowerCase().includes(q));
    const matchesCrop = cropFilter === 'All' || b.crops.includes(cropFilter);
    const matchesLoc = locFilter === 'All' || b.location === locFilter;
    return matchesQ && matchesCrop && matchesLoc;
  });

  const opportunities = MOCK_FARMER_OPPORTUNITIES.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchesQ = !q || o.crop.toLowerCase().includes(q) || o.location.toLowerCase().includes(q);
    const matchesCrop = cropFilter === 'All' || o.crop === cropFilter;
    const matchesLoc = locFilter === 'All' || o.location === locFilter;
    const matchesGrade = qualityFilter === 'All' || o.grade === qualityFilter;
    return matchesQ && matchesCrop && matchesLoc && matchesGrade;
  });

  const stats = [
    { label: 'Active Listings', value: String(myListings.length), icon: Package },
    { label: 'Interested Buyers', value: '18', icon: Users },
    { label: 'Orders This Month', value: '24', icon: TrendingUp },
    { label: 'Sales This Month', value: '₹1.82L', icon: DollarSign },
  ];

  const openOffer = (b: any, fallback: any) => {
    const req = b || fallback;
    setSelectedReq(req);
    setOfferQty(500);
    setOfferPrice(req.pricePerQtl);
    setOfferMsg('');
    setSuccess('');
  };

  const submitOffer = async () => {
    if (!selectedReq) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 700));
    setSubmitting(false);
    setSuccess(`Offer submitted to ${selectedReq.buyerName}! They'll be notified shortly.`);
    setTimeout(() => { setSelectedReq(null); setSuccess(''); }, 2400);
  };

  const togglePause = (id: string) =>
    setMyListings((prev) => prev.map((p) => p.id === id ? { ...p, status: p.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : p));
  const deleteListing = (id: string) => setMyListings((prev) => prev.filter((p) => p.id !== id));

  const buyerIcon = (type: string, cls: string) => {
    if (type === 'warehouse') return <Warehouse className={cls} />;
    if (type === 'store') return <Store className={cls} />;
    return <ShoppingBag className={cls} />;
  };

  return (
    <DashboardLayout role="farmer">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Marketplace</h1>
          <p className="text-foreground-secondary text-sm mt-1">Connect with verified buyers and sell your produce at the best prices.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="primary" onClick={() => navigate('/farmer/produce')}><Search className="w-4 h-4" /> Find Buyers</Button>
          <Button variant="ghost" onClick={() => navigate('/farmer/produce')}><Plus className="w-4 h-4" /> Post Produce</Button>
          <Button variant="ghost" onClick={() => navigate('/farmer/produce')}><Package className="w-4 h-4" /> My Listings</Button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-border bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-foreground-secondary mb-1">{s.label}</div>
                  <div className="font-display font-bold text-xl text-foreground">{s.value}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-subtle text-brand-deep grid place-items-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 mt-6">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search crops, buyers, location..." className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh" />
        </div>
        <select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', ...crops].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={qtyFilter} onChange={(e) => setQtyFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', '1-2T', '2-3T', '3T+'].map((q) => <option key={q}>{q}</option>)}
        </select>
        <select value={locFilter} onChange={(e) => setLocFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', 'Pune', 'Mumbai', 'Nashik', 'Solapur'].map((l) => <option key={l}>{l}</option>)}
        </select>
        <select value={qualityFilter} onChange={(e) => setQualityFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', 'A', 'B', 'C'].map((q) => <option key={q}>{q === 'All' ? 'Any grade' : `Grade ${q}`}</option>)}
        </select>
        <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-border bg-white shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-foreground-muted" />
          <span className="text-xs text-foreground-secondary whitespace-nowrap">₹{(priceMin * 45).toLocaleString()}–₹{(priceMax * 45).toLocaleString()}</span>
          <input type="range" min={10} max={100} value={priceMin} onChange={(e) => setPriceMin(+e.target.value)} className="w-20" />
          <input type="range" min={10} max={100} value={priceMax} onChange={(e) => setPriceMax(+e.target.value)} className="w-20" />
        </div>
      </div>

      {/* Recommended buyers */}
      <Section title="Recommended Buyers" subtitle="AI-matched procurement requirements near you">
        {buyers.length === 0 ? (
          <Empty text="No buyers match your filters. Try adjusting the search." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {buyers.map((b) => (
              <div key={b.id} className="rounded-2xl border border-border bg-white p-4 shadow-card flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-subtle text-brand-deep flex items-center justify-center shrink-0">
                      {buyerIcon(b.type, 'w-5 h-5')}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                        {b.buyerName}
                        {b.verified && <BadgeCheck className="w-4 h-4 text-brand-primary" />}
                      </div>
                      <div className="text-xs text-foreground-secondary flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {b.location}
                      </div>
                    </div>
                  </div>
                  <div className="bg-brand-subtle px-2.5 py-1 rounded-lg text-center border border-brand-fresh/30">
                    <div className="text-[10px] font-medium text-foreground-secondary">Match</div>
                    <div className="font-bold text-sm text-brand-deep">{b.match}%</div>
                  </div>
                </div>
                <div className="text-xs text-foreground-secondary space-y-1 mb-4 flex-1">
                  <div><span className="text-foreground font-medium">Required crops:</span> {b.crops.join(', ')}</div>
                  <div><span className="text-foreground font-medium">Total Requirement:</span> {b.qtyLabel}</div>
                  <div><span className="text-foreground font-medium">Expected Price:</span> {b.priceLabel}</div>
                </div>
                <Button onClick={() => openOffer(b, b)} variant="soft" className="w-full text-xs py-2">View Requirement</Button>
              </div>
            ))}
          </div>
        )}
      </Section>

{/* Bottom section */}
      <div className="grid lg:grid-cols-3 gap-4 mt-7">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-foreground">Market Opportunities</h2>
              <p className="text-xs text-foreground-secondary">Verified requirements near you</p>
            </div>
            <span className="text-xs text-foreground-muted">{opportunities.length} opportunities</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-foreground">
              <thead className="text-[11px] uppercase text-foreground-secondary border-b border-border">
                <tr>
                  <th className="py-3 pr-2 font-semibold">Crop</th>
                  <th className="py-3 pr-2 font-semibold">Demand</th>
                  <th className="py-3 pr-2 font-semibold">Expected Price</th>
                  <th className="py-3 pr-2 font-semibold">Qty</th>
                  <th className="py-3 pr-2 font-semibold">Location</th>
                  <th className="py-3 pr-2 font-semibold">Distance</th>
                  <th className="py-3 pr-2 font-semibold">Match</th>
                  <th className="py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {opportunities.map((o, i) => (
                  <tr key={i} className="hover:bg-background-secondary/40 transition-colors">
                    <td className="py-3 pr-2 font-medium text-foreground">{o.crop}</td>
                    <td className="py-3 pr-2"><span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${o.demandColor}`}>{o.demand}</span></td>
                    <td className="py-3 pr-2 font-mono">{o.price}/q</td>
                    <td className="py-3 pr-2">{o.qty}</td>
                    <td className="py-3 pr-2">{o.location}</td>
                    <td className="py-3 pr-2">{o.distance}</td>
                    <td className="py-3 pr-2 font-semibold text-brand-deep">{o.match}%</td>
                    <td className="py-3 text-right">
                      <button onClick={() => openOffer(MOCK_FARMER_BUYERS.find((x) => x.location === o.location), MOCK_FARMER_BUYERS[0])} className="text-brand-deep font-semibold hover:underline">View Requirement</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-sm text-foreground">My Active Listings</h2>
              <button onClick={() => navigate('/farmer/produce')} className="text-[11px] font-bold text-brand-deep hover:underline">View all</button>
            </div>
            {myListings.length === 0 ? (
              <Empty text="No active listings right now." />
            ) : (
              <div className="space-y-3">
                {myListings.map((l) => (
                  <div key={l.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-border bg-brand-light">
                        {l.images?.[0] && <img src={l.images[0]} alt={l.cropName} className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">{l.cropName}</div>
                        <div className={`text-[10px] font-medium ${l.status === 'ACTIVE' ? 'text-green-600' : 'text-foreground-muted'}`}>{l.status}</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-foreground-secondary flex gap-2">
                      <button onClick={() => togglePause(l.id)} className="hover:text-brand-deep transition-colors">Pause</button>/<button onClick={() => deleteListing(l.id)} className="hover:text-red-500 transition">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-white p-4 shadow-card relative overflow-hidden">
            <h2 className="font-display font-bold text-sm text-foreground mb-2">Market Insight</h2>
            <div className="text-xs text-foreground-secondary mb-1">Tomato · Average Price</div>
            <div className="flex items-end gap-2">
              <span className="font-mono font-bold text-xl text-foreground">₹2,745/q</span>
              <span className="text-xs font-medium text-green-600 flex items-center mb-0.5">
                <TrendingUp className="w-3 h-3 mr-0.5" /> 4.2%
              </span>
            </div>
            <svg className="absolute bottom-3 right-4 w-24 h-10 text-brand-fresh opacity-70" preserveAspectRatio="none" viewBox="0 0 100 30">
              <path d="M0 25 L20 15 L40 20 L60 5 L80 10 L100 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>
      {/* Offer Modal */}
      <Modal open={!!selectedReq} onClose={() => setSelectedReq(null)} title="Submit Produce Offer" maxW="max-w-md">
        {selectedReq && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-brand-subtle border border-brand-fresh/30 flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-brand-deep text-white grid place-items-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-foreground text-sm">{selectedReq.buyerName}</div>
                <div className="text-xs text-foreground-secondary">Needs: {selectedReq.crops.join(', ')} · {selectedReq.qtyLabel} · {selectedReq.priceLabel}</div>
              </div>
            </div>
            <Field label="Your Offer Quantity (KG)">
              <input type="number" value={offerQty} onChange={(e) => setOfferQty(+e.target.value)} min={100} step={50}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <Field label="Your Price (₹/Qtl)">
              <input type="number" value={offerPrice} onChange={(e) => setOfferPrice(+e.target.value)} min={0}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <Field label="Message to Buyer (optional)">
              <textarea value={offerMsg} onChange={(e) => setOfferMsg(e.target.value)} rows={3} placeholder="Describe your produce quality, farm location..."
                className="w-full p-3 rounded-xl border border-border bg-white text-sm" />
            </Field>
            <div className="flex justify-between font-semibold text-sm">
              <span>Total Value</span>
              <span className="font-mono text-brand-deep">₹{((offerQty / 100) * offerPrice).toLocaleString()}</span>
            </div>
            {success && <div className="text-green-600 text-sm font-semibold">{success}</div>}
            <Button onClick={submitOffer} loading={submitting} className="w-full" variant="lime">
              Submit Offer
            </Button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

// ====================== FARMER MY FARM PAGE ======================
const FarmerFarmPage: React.FC = () => {
  const { currentUser } = useSystem();
  const [profile, setProfile] = useState<any>(null);
  const [farms, setFarms] = useState<any[]>([]);
  const [totalAcreage, setTotalAcreage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(false);
  const [addFarmOpen, setAddFarmOpen] = useState(false);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const mockProfile = { code: 'FRM-NSK-2026-00847', name: 'Rajesh Kulkarni', village: 'Dighoi', district: 'Nashik', state: 'Maharashtra', verificationStatus: 'VERIFIED', phone: '+91 98765 43210' };
  const mockFarms = [
    { id: 'F001', name: 'Main Field', location: 'Dighoi, Nashik', village: 'Dighoi', district: 'Nashik', state: 'Maharashtra', totalAcreage: 4.5, soilType: 'Black / Regur', irrigationType: 'Drip', farmCrops: [{ id: 'C001', cropName: 'Tomato' }, { id: 'C002', cropName: 'Onion' }] },
    { id: 'F002', name: 'River Side Plot', location: 'Nandur, Nashik', village: 'Nandur', district: 'Nashik', state: 'Maharashtra', totalAcreage: 2.0, soilType: 'Alluvial', irrigationType: 'Canal', farmCrops: [{ id: 'C003', cropName: 'Pomegranate' }] },
  ];

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setProfile(mockProfile);
    setFarms(mockFarms);
    setTotalAcreage(6.5);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const saveProfile = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setEdit(false);
  };

  const saveNewFarm = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    setAddFarmOpen(false);
    setForm({});
    setFarms((prev) => [...prev, { id: `F${Date.now()}`, name: form.name || 'New Farm', ...form, farmCrops: [] }]);
    setTotalAcreage((prev) => prev + (form.totalAcreage || 0));
  };

  if (loading) return <DashboardLayout role="farmer"><Loading text="Loading farm data..." /></DashboardLayout>;

  return (
    <DashboardLayout role="farmer">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">My Farm</h1><p className="text-foreground-secondary text-sm">Manage your farm details and track your cultivated land.</p></div>
        <Button onClick={() => setAddFarmOpen(true)}><Plus className="w-4 h-4" /> Add Farm</Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{farms.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Registered Farms</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{totalAcreage.toFixed(1)}</div>
          <div className="text-xs text-foreground-secondary mt-1">Total Acres</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{farms.reduce((s, f) => s + (f.farmCrops?.length || 0), 0)}</div>
          <div className="text-xs text-foreground-secondary mt-1">Active Crops</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <Panel title="Profile" action={!edit ? (
          <Button variant="ghost" onClick={() => { setForm({}); setEdit(true); }}><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setEdit(false)}>Cancel</Button>
            <Button variant="lime" onClick={saveProfile} loading={saving}><Save className="w-3.5 h-3.5" /> Save</Button>
          </div>
        )}>
          <div className="space-y-3">
            <Field label="Farmer Code"><input value={profile?.code} disabled className="w-full h-11 px-3 rounded-xl border border-border bg-background-secondary/60" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Village"><input value={edit ? (form.village ?? profile?.village) : profile?.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" /></Field>
              <Field label="District"><input value={edit ? (form.district ?? profile?.district) : profile?.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" /></Field>
            </div>
            <Field label="State">
              <select value={edit ? (form.state ?? profile?.state) : profile?.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                {states.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Verification Status">
              <div className="mt-2"><StatusBadge status={profile?.verificationStatus || 'PENDING'} /></div>
            </Field>
          </div>
        </Panel>

        <Panel title="Farms">
          {farms.length === 0 ? <Empty text="No farms registered. Add your first farm." /> : (
            <div className="space-y-3">
              {farms.map((f: any) => (
                <div key={f.id} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-foreground">{f.name}</div>
                      <div className="text-xs text-foreground-secondary mt-0.5">{f.village}, {f.district}, {f.state}</div>
                    </div>
                    <Button variant="ghost" onClick={() => setFarms((prev) => prev.filter((x) => x.id !== f.id))} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div><span className="text-foreground-secondary">Area:</span> <span className="font-mono font-semibold">{f.totalAcreage} ac</span></div>
                    <div><span className="text-foreground-secondary">Soil:</span> <span className="font-semibold">{f.soilType || 'N/A'}</span></div>
                    <div><span className="text-foreground-secondary">Irrigation:</span> <span className="font-semibold">{f.irrigationType || 'N/A'}</span></div>
                  </div>
                  {f.farmCrops?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {f.farmCrops.map((fc: any) => (
                        <span key={fc.id} className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">{fc.cropName}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Modal open={addFarmOpen} onClose={() => setAddFarmOpen(false)} title="Add New Farm">
        <div className="space-y-3">
          <Field label="Farm Name"><input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" placeholder="e.g. Main Field" /></Field>
          <Field label="Location"><input value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" placeholder="Village, District" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Total Acreage"><input type="number" value={form.totalAcreage || ''} onChange={(e) => setForm({ ...form, totalAcreage: +e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" /></Field>
            <Field label="Soil Type">
              <select value={form.soilType || ''} onChange={(e) => setForm({ ...form, soilType: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                <option value="">Select</option>
                <option>Black / Regur</option><option>Red</option><option>Alluvial</option><option>Laterite</option><option>Sandy</option>
              </select>
            </Field>
          </div>
          <Field label="Irrigation Type">
            <select value={form.irrigationType || ''} onChange={(e) => setForm({ ...form, irrigationType: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
              <option value="">Select</option>
              <option>Drip</option><option>Sprinkler</option><option>Flood</option><option>Borewell</option><option>Canal</option>
            </select>
          </Field>
          <Button onClick={saveNewFarm} loading={saving} className="w-full" variant="lime"><Save className="w-4 h-4" /> Save Farm</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

// ====================== FARMER PRODUCE PAGE ======================
const FarmerProducePage: React.FC = () => {
  return (
    <DashboardLayout role="farmer">
      <ProducePage />
    </DashboardLayout>
  );
};

// ====================== FARMER ORDERS PAGE ======================
const ORDER_STATUSES = {
  PENDING: { label: 'New Order', color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', gradient: 'from-blue-500 to-blue-600', step: 0 },
  ACCEPTED: { label: 'Accepted', color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', gradient: 'from-amber-500 to-amber-600', step: 1 },
  PREPARING: { label: 'Preparing', color: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', gradient: 'from-orange-500 to-orange-600', step: 2 },
  READY_FOR_PICKUP: { label: 'Ready', color: 'bg-purple-500', text: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200', gradient: 'from-purple-500 to-purple-600', step: 3 },
  PICKED_UP: { label: 'Picked Up', color: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', gradient: 'from-indigo-500 to-indigo-600', step: 4 },
  IN_TRANSIT: { label: 'In Transit', color: 'bg-cyan-500', text: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', gradient: 'from-cyan-500 to-teal-500', step: 5 },
  DELIVERED: { label: 'Delivered', color: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', gradient: 'from-green-500 to-emerald-500', step: 6 },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', gradient: 'from-red-500 to-red-600', step: -1 },
};

const CROP_IMAGES: Record<string, string> = {
  Tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=200&q=80',
  Onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=200&q=80',
  Wheat: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=200&q=80',
  Pomegranate: 'https://images.unsplash.com/photo-1541344999736-4a98982f3427?auto=format&fit=crop&w=200&q=80',
  Potato: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=200&q=80',
  Soybean: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=200&q=80',
  Cotton: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=200&q=80',
  Grapes: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=200&q=80',
};

const CROP_EMOJI: Record<string, string> = { Tomato: '🍅', Onion: '🧅', Wheat: '🌾', Pomegranate: '🍎', Potato: '🥔', Soybean: '🫘', Cotton: '☁️', Grapes: '🍇' };

const MOCK_ORDERS = [
  { id: 'ORD-FN-001', buyer: { name: 'FreshMart Pune', company: 'FreshMart Retail Pvt Ltd', location: 'Pune, Maharashtra', verified: true, totalOrders: 12, totalSpent: 480000 }, items: [{ crop: 'Pomegranate', qty: 300, unitPrice: 6500, unit: 'Qtl' }], totalAmount: 19500, status: 'PENDING', paymentStatus: 'ESCROW', pickupDate: '2026-08-28', deliveryDate: '2026-08-30', orderDate: '2026-08-27', deliveryAddress: 'Shop 12, Mandai Market, Pune', instructions: 'Grade A only. Handle with care.', timeline: [{ status: 'PENDING', time: '2026-08-27T10:32:00', label: 'Order placed by FreshMart Pune' }, { status: 'PAYMENT', time: '2026-08-27T10:35:00', label: 'Payment secured in escrow' }] },
  { id: 'ORD-FN-002', buyer: { name: 'GreenBasket Mumbai', company: 'GreenBasket Foods', location: 'Mumbai, Maharashtra', verified: true, totalOrders: 28, totalSpent: 1240000 }, items: [{ crop: 'Onion', qty: 800, unitPrice: 2200, unit: 'Qtl' }], totalAmount: 33000, status: 'PENDING', paymentStatus: 'ESCROW', pickupDate: '2026-08-29', deliveryDate: '2026-08-31', orderDate: '2026-08-27', deliveryAddress: 'B-40, APMC Market, Vashi, Navi Mumbai', instructions: 'Nashik red onion preferred.', timeline: [{ status: 'PENDING', time: '2026-08-27T11:15:00', label: 'Order placed by GreenBasket Mumbai' }, { status: 'PAYMENT', time: '2026-08-27T11:18:00', label: 'Payment secured in escrow' }] },
  { id: 'ORD-FN-003', buyer: { name: 'AgroMart Nashik', company: 'AgroMart Distributors', location: 'Nashik, Maharashtra', verified: true, totalOrders: 5, totalSpent: 180000 }, items: [{ crop: 'Tomato', qty: 500, unitPrice: 2800, unit: 'Qtl' }, { crop: 'Onion', qty: 200, unitPrice: 2200, unit: 'Qtl' }], totalAmount: 18400, status: 'ACCEPTED', paymentStatus: 'ESCROW', pickupDate: '2026-08-28', deliveryDate: '2026-08-30', orderDate: '2026-08-26', deliveryAddress: 'Main Road, Sarda Market, Nashik', instructions: '', timeline: [{ status: 'PENDING', time: '2026-08-26T09:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-26T09:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-26T11:30:00', label: 'Order accepted' }] },
  { id: 'ORD-FN-004', buyer: { name: 'FarmFresh Retail', company: 'FarmFresh India', location: 'Solapur, Maharashtra', verified: true, totalOrders: 15, totalSpent: 620000 }, items: [{ crop: 'Wheat', qty: 2000, unitPrice: 2400, unit: 'Qtl' }], totalAmount: 96000, status: 'PREPARING', paymentStatus: 'ESCROW', pickupDate: '2026-08-28', deliveryDate: '2026-08-30', orderDate: '2026-08-25', deliveryAddress: 'Grain Market Yard, Solapur', instructions: 'Sharbati variety. Moisture below 12%.', timeline: [{ status: 'PENDING', time: '2026-08-25T14:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-25T14:03:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-25T16:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-26T08:00:00', label: 'Preparing produce' }] },
  { id: 'ORD-FN-005', buyer: { name: 'MahaFoods', company: 'MahaFoods Processing', location: 'Kolhapur, Maharashtra', verified: true, totalOrders: 9, totalSpent: 350000 }, items: [{ crop: 'Soybean', qty: 1500, unitPrice: 4800, unit: 'Qtl' }], totalAmount:72000, status: 'READY_FOR_PICKUP', paymentStatus: 'ESCROW', pickupDate: '2026-08-27', deliveryDate: '2026-08-29', orderDate: '2026-08-24', deliveryAddress: 'Plot 8, MIDC Shiroli, Kolhapur', instructions: 'Pickup by 2 PM tomorrow.', timeline: [{ status: 'PENDING', time: '2026-08-24T10:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-24T10:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-24T12:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-25T07:00:00', label: 'Preparing produce' }, { status: 'READY_FOR_PICKUP', time: '2026-08-26T17:00:00', label: 'Ready for pickup' }] },
  { id: 'ORD-FN-006', buyer: { name: 'FreshMart Pune', company: 'FreshMart Retail Pvt Ltd', location: 'Pune, Maharashtra', verified: true, totalOrders: 12, totalSpent: 480000 }, items: [{ crop: 'Potato', qty: 1000, unitPrice: 1800, unit: 'Qtl' }], totalAmount: 18000, status: 'IN_TRANSIT', paymentStatus: 'ESCROW', pickupDate: '2026-08-26', deliveryDate: '2026-08-28', orderDate: '2026-08-23', deliveryAddress: 'Shop 12, Mandai Market, Pune', instructions: '', timeline: [{ status: 'PENDING', time: '2026-08-23T08:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-23T08:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-23T10:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-24T07:00:00', label: 'Preparing produce' }, { status: 'READY_FOR_PICKUP', time: '2026-08-25T16:00:00', label: 'Ready for pickup' }, { status: 'PICKED_UP', time: '2026-08-26T09:00:00', label: 'Picked up by driver' }, { status: 'IN_TRANSIT', time: '2026-08-26T09:30:00', label: 'In transit to Pune' }] },
  { id: 'ORD-FN-007', buyer: { name: 'GreenBasket Mumbai', company: 'GreenBasket Foods', location: 'Mumbai, Maharashtra', verified: true, totalOrders: 28, totalSpent: 1240000 }, items: [{ crop: 'Grapes', qty: 400, unitPrice: 7500, unit: 'Qtl' }], totalAmount: 30000, status: 'DELIVERED', paymentStatus: 'PAID', pickupDate: '2026-08-22', deliveryDate: '2026-08-24', orderDate: '2026-08-21', deliveryAddress: 'B-40, APMC Market, Vashi, Navi Mumbai', instructions: 'Thomson seedless.', timeline: [{ status: 'PENDING', time: '2026-08-21T09:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-21T09:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-21T11:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-21T14:00:00', label: 'Preparing produce' }, { status: 'READY_FOR_PICKUP', time: '2026-08-22T06:00:00', label: 'Ready for pickup' }, { status: 'PICKED_UP', time: '2026-08-22T08:00:00', label: 'Picked up' }, { status: 'IN_TRANSIT', time: '2026-08-22T08:30:00', label: 'In transit' }, { status: 'DELIVERED', time: '2026-08-24T14:00:00', label: 'Delivered & confirmed' }, { status: 'PAID', time: '2026-08-24T14:30:00', label: '₹30,000 paid to you' }] },
  { id: 'ORD-FN-008', buyer: { name: 'AgroMart Nashik', company: 'AgroMart Distributors', location: 'Nashik, Maharashtra', verified: true, totalOrders: 5, totalSpent: 180000 }, items: [{ crop: 'Cotton', qty: 500, unitPrice: 6200, unit: 'Qtl' }], totalAmount: 31000, status: 'DELIVERED', paymentStatus: 'PAID', pickupDate: '2026-08-20', deliveryDate: '2026-08-22', orderDate: '2026-08-19', deliveryAddress: 'Main Road, Sarda Market, Nashik', instructions: '', timeline: [{ status: 'PENDING', time: '2026-08-19T10:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-19T10:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-19T14:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-20T07:00:00', label: 'Preparing produce' }, { status: 'READY_FOR_PICKUP', time: '2026-08-20T15:00:00', label: 'Ready for pickup' }, { status: 'PICKED_UP', time: '2026-08-20T17:00:00', label: 'Picked up' }, { status: 'IN_TRANSIT', time: '2026-08-21T08:00:00', label: 'In transit' }, { status: 'DELIVERED', time: '2026-08-22T11:00:00', label: 'Delivered' }, { status: 'PAID', time: '2026-08-22T11:30:00', label: '₹31,000 paid to you' }] },
  { id: 'ORD-FN-009', buyer: { name: 'FarmFresh Retail', company: 'FarmFresh India', location: 'Solapur, Maharashtra', verified: true, totalOrders: 15, totalSpent: 620000 }, items: [{ crop: 'Tomato', qty: 600, unitPrice: 2800, unit: 'Qtl' }], totalAmount: 16800, status: 'CANCELLED', paymentStatus: 'REFUNDED', pickupDate: '', deliveryDate: '', orderDate: '2026-08-20', deliveryAddress: 'Grain Market Yard, Solapur', instructions: '', timeline: [{ status: 'PENDING', time: '2026-08-20T08:00:00', label: 'Order placed' }, { status: 'CANCELLED', time: '2026-08-20T12:00:00', label: 'Cancelled by buyer' }, { status: 'REFUNDED', time: '2026-08-20T12:30:00', label: 'Payment refunded' }] },
  { id: 'ORD-FN-010', buyer: { name: 'MahaFoods', company: 'MahaFoods Processing', location: 'Kolhapur, Maharashtra', verified: true, totalOrders: 9, totalSpent: 350000 }, items: [{ crop: 'Onion', qty: 1200, unitPrice: 2200, unit: 'Qtl' }, { crop: 'Wheat', qty: 500, unitPrice: 2400, unit: 'Qtl' }], totalAmount: 38400, status: 'DELIVERED', paymentStatus: 'PAID', pickupDate: '2026-08-18', deliveryDate: '2026-08-20', orderDate: '2026-08-17', deliveryAddress: 'Plot 8, MIDC Shiroli, Kolhapur', instructions: '', timeline: [{ status: 'PENDING', time: '2026-08-17T09:00:00', label: 'Order placed' }, { status: 'PAYMENT', time: '2026-08-17T09:05:00', label: 'Payment secured' }, { status: 'ACCEPTED', time: '2026-08-17T11:00:00', label: 'Order accepted' }, { status: 'PREPARING', time: '2026-08-18T07:00:00', label: 'Preparing produce' }, { status: 'READY_FOR_PICKUP', time: '2026-08-18T14:00:00', label: 'Ready for pickup' }, { status: 'PICKED_UP', time: '2026-08-18T16:00:00', label: 'Picked up' }, { status: 'IN_TRANSIT', time: '2026-08-19T07:00:00', label: 'In transit' }, { status: 'DELIVERED', time: '2026-08-20T10:00:00', label: 'Delivered' }, { status: 'PAID', time: '2026-08-20T10:30:00', label: '₹38,400 paid to you' }] },
];

const FarmerOrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { setTimeout(() => setLoading(false), 600); }, []);

  const handleAction = async (id: string, action: string) => {
    setActionLoading(id);
    await new Promise((r) => setTimeout(r, 500));
    setOrders((prev) => prev.map((o) => {
      if (o.id !== id) return o;
      const statusMap: any = { accept: 'ACCEPTED', reject: 'CANCELLED', prepare: 'PREPARING', ready: 'READY_FOR_PICKUP', handover: 'PICKED_UP', deliver: 'DELIVERED' };
      const newStatus = statusMap[action] || o.status;
      const newTimeline = [...(o.timeline || []), { status: newStatus, time: new Date().toISOString(), label: `Status updated to ${ORDER_STATUSES[newStatus as keyof typeof ORDER_STATUSES]?.label || newStatus}` }];
      return { ...o, status: newStatus, timeline: newTimeline };
    }));
    setActionLoading(null);
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (search && !`${o.id} ${o.buyer.name} ${o.items.map((i) => i.crop).join(' ')}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (sort === 'newest') return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
    if (sort === 'oldest') return new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
    if (sort === 'highest') return b.totalAmount - a.totalAmount;
    return a.totalAmount - b.totalAmount;
  });

  const metrics = { total: orders.length, pending: orders.filter((o) => o.status === 'PENDING').length, active: orders.filter((o) => ['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP'].includes(o.status)).length, transit: orders.filter((o) => ['PICKED_UP', 'IN_TRANSIT'].includes(o.status)).length, delivered: orders.filter((o) => o.status === 'DELIVERED').length, cancelled: orders.filter((o) => o.status === 'CANCELLED').length, value: orders.reduce((s, o) => s + o.totalAmount, 0) };

  const StatusBadge = ({ status }: { status: string }) => { const cfg = ORDER_STATUSES[status as keyof typeof ORDER_STATUSES]; if (!cfg) return null; return <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${cfg.bg} ${cfg.text} border ${cfg.border}`}><span className={`w-1.5 h-1.5 rounded-full ${cfg.color}`} />{cfg.label}</span>; };

  if (loading) return <DashboardLayout role="farmer"><div className="space-y-4"><div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[1,2,3,4].map((i) => <div key={i} className="h-28 rounded-2xl bg-white/60 animate-pulse border border-border" />)}</div><div className="h-80 rounded-2xl bg-white/60 animate-pulse border border-border" /><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{[1,2].map((i) => <div key={i} className="h-40 rounded-2xl bg-white/60 animate-pulse border border-border" />)}</div></div></DashboardLayout>;
  if (error) return <DashboardLayout role="farmer"><div className="flex items-center justify-center min-h-[60vh]"><div className="text-center"><div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4"><AlertCircle className="w-10 h-10 text-red-400" /></div><p className="text-lg font-semibold text-foreground">{error}</p><button onClick={() => { setError(''); setLoading(true); }} className="mt-4 px-6 py-2.5 rounded-xl bg-brand-deep text-white font-semibold hover:bg-background-darkForest transition-colors">Retry</button></div></div></DashboardLayout>;

  return (
    <DashboardLayout role="farmer">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-brand-dark via-brand-deep to-background-darkForest mb-6">
        <div className="absolute inset-0 opacity-20"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80" alt="Farm landscape" className="w-full h-full object-cover" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-deep/80 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-white">
            <h1 className="font-display font-bold text-2xl sm:text-3xl">Orders</h1>
            <p className="text-white/70 text-sm mt-1">Manage your farm orders from placement to payment</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block"><div className="text-3xl font-display font-extrabold text-white">{metrics.total}</div><div className="text-white/60 text-xs">Total Orders</div></div>
            <div className="w-px h-10 bg-white/20 hidden sm:block" />
            <div className="text-right"><div className="text-2xl font-display font-extrabold text-brand-fresh">₹{(metrics.value / 1000).toFixed(0)}K</div><div className="text-white/60 text-xs">Total Value</div></div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="group rounded-2xl bg-white border border-border p-4 hover:shadow-card hover:border-brand-fresh/30 transition-all"><div className="flex items-center justify-between mb-2"><div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center"><ShoppingBag className="w-4 h-4 text-blue-600" /></div><span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-full">↑ 18%</span></div><div className="text-2xl font-display font-extrabold text-foreground">{metrics.total}</div><div className="text-[11px] text-foreground-secondary">Total Orders</div></div>
        <div className="group rounded-2xl bg-white border border-border p-4 hover:shadow-card hover:border-brand-fresh/30 transition-all"><div className="flex items-center justify-between mb-2"><div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center"><Bell className="w-4 h-4 text-amber-600" /></div><span className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">{metrics.pending} new</span></div><div className="text-2xl font-display font-extrabold text-amber-600">{metrics.pending + metrics.active}</div><div className="text-[11px] text-foreground-secondary">Need Action</div></div>
        <div className="group rounded-2xl bg-white border border-border p-4 hover:shadow-card hover:border-brand-fresh/30 transition-all"><div className="flex items-center justify-between mb-2"><div className="w-9 h-9 rounded-xl bg-cyan-50 flex items-center justify-center"><Truck className="w-4 h-4 text-cyan-600" /></div><span className="text-[10px] text-cyan-600 font-semibold bg-cyan-50 px-2 py-0.5 rounded-full">{metrics.transit} moving</span></div><div className="text-2xl font-display font-extrabold text-cyan-600">{metrics.transit}</div><div className="text-[11px] text-foreground-secondary">In Transit</div></div>
        <div className="group rounded-2xl bg-gradient-to-br from-brand-deep to-background-darkForest p-4 text-white hover:shadow-float transition-all"><div className="flex items-center justify-between mb-2"><div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><DollarSign className="w-4 h-4 text-brand-fresh" /></div><span className="text-[10px] text-brand-fresh font-semibold bg-white/10 px-2 py-0.5 rounded-full">💰 Earned</span></div><div className="text-2xl font-display font-extrabold text-white">₹{(orders.filter(o => o.status === 'DELIVERED').reduce((s, o) => s + o.totalAmount, 0) / 1000).toFixed(0)}K</div><div className="text-[11px] text-white/60">{metrics.delivered} delivered</div></div>
      </div>

      {/* Orders Requiring Action */}
      {filtered.filter((o) => o.status === 'PENDING').length > 0 && (
        <div className="mb-6">
          <h2 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />Action Required</h2>
          <div className="space-y-3">
            {filtered.filter((o) => o.status === 'PENDING').map((o) => (
              <div key={o.id} className="rounded-2xl border-2 border-blue-200 bg-gradient-to-r from-blue-50/80 to-white overflow-hidden hover:shadow-card transition-all">
                <div className="flex flex-col md:flex-row">
                  <div className="hidden md:block w-32 h-full shrink-0"><img src={CROP_IMAGES[o.items[0]?.crop] || CROP_IMAGES.Tomato} alt={o.items[0]?.crop} className="w-full h-full object-cover" /></div>
                  <div className="flex-1 p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2"><StatusBadge status={o.status} /><span className="font-mono text-sm font-bold text-brand-deep">{o.id}</span></div>
                        <div className="font-semibold text-foreground flex items-center gap-2">{o.buyer.name} {o.buyer.verified && <BadgeCheck className="w-4 h-4 text-brand-primary" />}</div>
                        <div className="text-sm text-foreground-secondary mt-1">{o.items.map((i) => `${CROP_EMOJI[i.crop] || ''} ${i.crop} · ${i.qty} KG × ₹${i.unitPrice}/Qtl`).join(' · ')}</div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-foreground-muted"><span className="flex items-center gap-1"><Truck className="w-3 h-3" /> {o.deliveryDate}</span><span className="flex items-center gap-1"><CreditCard className="w-3 h-3" /> {o.paymentStatus === 'ESCROW' ? 'Escrow Secured' : o.paymentStatus}</span></div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-2xl font-display font-extrabold text-brand-deep">₹{o.totalAmount.toLocaleString()}</div>
                        <div className="flex gap-2">
                          <button onClick={() => handleAction(o.id, 'accept')} disabled={actionLoading === o.id} className="px-5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors disabled:opacity-50 shadow-lg shadow-brand-deep/20">✓ Accept</button>
                          <button onClick={() => handleAction(o.id, 'reject')} disabled={actionLoading === o.id} className="px-5 py-2.5 rounded-xl bg-white text-red-600 text-sm font-semibold border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50">✕ Reject</button>
                        </div>
                        <button onClick={() => setSelectedOrder(o)} className="text-xs text-brand-primary font-semibold hover:underline mt-1">View Details →</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID, buyer, crop..." className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh focus:ring-2 focus:ring-brand-fresh/20 transition-all" /></div>
        <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="h-11 px-3 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh">
          <option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="highest">Highest Value</option><option value="lowest">Lowest Value</option>
        </select>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {['All', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${statusFilter === s ? 'bg-brand-deep text-white shadow-lg shadow-brand-deep/20' : 'bg-white border border-border text-foreground-secondary hover:bg-background-secondary hover:border-brand-fresh/30'}`}>
            {s === 'All' ? 'All Orders' : s === 'READY_FOR_PICKUP' ? 'Ready' : s === 'IN_TRANSIT' ? 'Transit' : ORDER_STATUSES[s as keyof typeof ORDER_STATUSES]?.label || s}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center bg-white/50">
            <div className="w-24 h-24 rounded-full bg-brand-subtle/50 flex items-center justify-center mx-auto mb-4"><Package className="w-12 h-12 text-brand-primary/40" /></div>
            <p className="text-foreground font-semibold text-lg">{statusFilter === 'All' ? 'No orders found' : `No ${ORDER_STATUSES[statusFilter as keyof typeof ORDER_STATUSES]?.label || statusFilter} orders`}</p>
            <p className="text-foreground-muted text-sm mt-1 max-w-sm mx-auto">{search ? 'Try adjusting your search or filters.' : 'Orders will appear here when buyers place them on your produce.'}</p>
            {!search && statusFilter === 'All' && <button onClick={() => navigate('/farmer/marketplace')} className="mt-5 px-6 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors">Go to Marketplace</button>}
          </div>
        ) : (
          filtered.map((o) => (
            <motion.div key={o.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={() => setSelectedOrder(o)} className="group rounded-2xl border border-border bg-white overflow-hidden hover:border-brand-fresh/40 hover:shadow-card transition-all cursor-pointer" role="button" tabIndex={0}>
              <div className="flex flex-col sm:flex-row">
                <div className="hidden sm:block w-28 h-full shrink-0 relative overflow-hidden"><img src={CROP_IMAGES[o.items[0]?.crop] || CROP_IMAGES.Tomato} alt={o.items[0]?.crop} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /><div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20" /></div>
                <div className="flex-1 p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap"><span className="font-mono text-sm font-bold text-brand-deep">{o.id}</span><StatusBadge status={o.status} /></div>
                      <div className="text-sm text-foreground font-medium mt-1 flex items-center gap-1.5">{o.buyer.name} {o.buyer.verified && <BadgeCheck className="w-3.5 h-3.5 text-brand-primary" />}</div>
                      <div className="text-xs text-foreground-secondary mt-0.5 truncate">{o.items.map((i) => `${CROP_EMOJI[i.crop] || ''} ${i.crop} ${i.qty}KG`).join(' · ')}</div>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-foreground-muted"><span className="flex items-center gap-1"><Truck className="w-3 h-3" /> {o.deliveryDate || 'TBD'}</span><span className="flex items-center gap-1"><CreditCard className="w-3 h-3" /> {o.paymentStatus === 'PAID' ? 'Paid' : o.paymentStatus === 'ESCROW' ? 'Escrow' : o.paymentStatus === 'REFUNDED' ? 'Refunded' : o.paymentStatus}</span></div>
                    </div>
                    <div className="text-right shrink-0 sm:ml-4">
                      <div className="text-xl font-display font-extrabold text-brand-deep">₹{o.totalAmount.toLocaleString()}</div>
                      <div className="text-[10px] text-foreground-muted mt-0.5">{o.orderDate}</div>
                      {(o.status === 'ACCEPTED' || o.status === 'PREPARING') && <button onClick={(e) => { e.stopPropagation(); handleAction(o.id, o.status === 'ACCEPTED' ? 'prepare' : 'ready'); }} className="mt-2 px-3 py-1.5 rounded-lg bg-brand-fresh/20 text-brand-deep text-[11px] font-bold hover:bg-brand-fresh/30 transition-colors">{o.status === 'ACCEPTED' ? 'Start Preparing' : 'Mark Ready'}</button>}
                      {o.status === 'READY_FOR_PICKUP' && <div className="mt-2 text-[10px] text-purple-600 font-semibold">⏰ Pickup: {o.pickupDate}</div>}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Recently Completed */}
      {filtered.filter((o) => o.status === 'DELIVERED').length > 0 && statusFilter === 'All' && (
        <div className="mt-8">
          <h2 className="font-display font-bold text-lg text-foreground mb-3 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Recently Completed</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.filter((o) => o.status === 'DELIVERED').slice(0, 3).map((o) => (
              <motion.div key={o.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={() => setSelectedOrder(o)} className="group rounded-2xl border border-green-200 bg-gradient-to-br from-green-50/80 to-white overflow-hidden hover:shadow-card transition-all cursor-pointer">
                <div className="h-20 overflow-hidden relative"><img src={CROP_IMAGES[o.items[0]?.crop] || CROP_IMAGES.Tomato} alt={o.items[0]?.crop} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /><div className="absolute inset-0 bg-gradient-to-t from-green-50/90 to-transparent" /><div className="absolute bottom-2 left-3 flex items-center gap-2"><StatusBadge status={o.status} /></div></div>
                <div className="p-4"><div className="font-mono text-xs font-bold text-brand-deep">{o.id}</div><div className="text-sm font-medium text-foreground mt-0.5">{o.buyer.name}</div><div className="flex items-center justify-between mt-3"><span className="text-sm font-bold text-green-600">₹{o.totalAmount.toLocaleString()}</span><span className="text-[10px] text-foreground-muted">{o.deliveryDate}</span></div></div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Order Detail Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[60] flex">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="relative ml-auto w-full max-w-lg h-full bg-background overflow-y-auto shadow-float">
              <div className="relative h-36 overflow-hidden"><img src={CROP_IMAGES[selectedOrder.items[0]?.crop] || CROP_IMAGES.Tomato} alt={selectedOrder.items[0]?.crop} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/40 to-transparent" /><button onClick={() => setSelectedOrder(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"><X className="w-4 h-4" /></button><div className="absolute bottom-4 left-5 text-white"><div className="flex items-center gap-2"><StatusBadge status={selectedOrder.status} /><span className="font-mono text-xs font-bold">{selectedOrder.id}</span></div><div className="text-2xl font-display font-extrabold mt-1">₹{selectedOrder.totalAmount.toLocaleString()}</div></div></div>
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-border p-3"><div className="text-[10px] text-foreground-secondary">Order Date</div><div className="text-sm font-semibold text-foreground mt-0.5">{selectedOrder.orderDate}</div></div>
                  <div className="rounded-xl bg-white border border-border p-3"><div className="text-[10px] text-foreground-secondary">Expected Delivery</div><div className="text-sm font-semibold text-foreground mt-0.5">{selectedOrder.deliveryDate || 'TBD'}</div></div>
                </div>
                <div className="rounded-xl bg-white border border-border p-4">
                  <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-2">Buyer</div>
                  <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center"><Users className="w-5 h-5 text-brand-deep" /></div><div className="flex-1"><div className="font-semibold text-foreground flex items-center gap-2">{selectedOrder.buyer.name} {selectedOrder.buyer.verified && <BadgeCheck className="w-4 h-4 text-brand-primary" />}</div><div className="text-xs text-foreground-secondary">{selectedOrder.buyer.company}</div></div></div>
                  <div className="flex gap-3 mt-3 text-[11px] text-foreground-muted"><span>{selectedOrder.buyer.totalOrders} orders</span><span>₹{(selectedOrder.buyer.totalSpent / 100000).toFixed(1)}L total</span></div>
                </div>
                <div className="rounded-xl bg-white border border-border p-4">
                  <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-2">Items</div>
                  {selectedOrder.items.map((i: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"><div className="w-12 h-12 rounded-lg overflow-hidden shrink-0"><img src={CROP_IMAGES[i.crop] || CROP_IMAGES.Tomato} alt={i.crop} className="w-full h-full object-cover" /></div><div className="flex-1"><div className="text-sm font-medium text-foreground">{i.crop}</div><div className="text-[11px] text-foreground-muted">{i.qty} KG × ₹{i.unitPrice}/{i.unit}</div></div><div className="text-sm font-bold text-brand-deep">₹{((i.qty / 100) * i.unitPrice).toLocaleString()}</div></div>
                  ))}
                </div>
                <div className="rounded-xl bg-white border border-border p-4">
                  <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-2">Payment</div>
                  <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg ${selectedOrder.paymentStatus === 'PAID' ? 'bg-green-50 border border-green-200' : selectedOrder.paymentStatus === 'ESCROW' ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200'}`}><CreditCard className={`w-4 h-4 ${selectedOrder.paymentStatus === 'PAID' ? 'text-green-600' : selectedOrder.paymentStatus === 'ESCROW' ? 'text-amber-600' : 'text-red-500'}`} /><span className={`text-sm font-semibold ${selectedOrder.paymentStatus === 'PAID' ? 'text-green-700' : selectedOrder.paymentStatus === 'ESCROW' ? 'text-amber-700' : 'text-red-600'}`}>{selectedOrder.paymentStatus === 'PAID' ? '✓ Payment Received' : selectedOrder.paymentStatus === 'ESCROW' ? '● Secured in Escrow' : selectedOrder.paymentStatus === 'REFUNDED' ? '↺ Refunded' : selectedOrder.paymentStatus}</span></div>
                </div>
                {selectedOrder.deliveryAddress && (
                  <div className="rounded-xl bg-white border border-border p-4">
                    <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-1">Delivery Address</div>
                    <div className="text-sm text-foreground flex items-start gap-2"><MapPin className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />{selectedOrder.deliveryAddress}</div>
                  </div>
                )}
                {selectedOrder.instructions && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4"><div className="text-[10px] text-amber-700 uppercase tracking-wider mb-1">Special Instructions</div><div className="text-sm text-amber-800">{selectedOrder.instructions}</div></div>
                )}
                {(selectedOrder.status === 'IN_TRANSIT' || selectedOrder.status === 'DELIVERED' || selectedOrder.status === 'PICKED_UP') && (
                  <div className="rounded-xl bg-white border border-border p-4">
                    <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-3">Delivery Route</div>
                    <div className="flex items-start gap-3"><div className="flex flex-col items-center pt-1"><div className="w-8 h-8 rounded-full bg-brand-subtle flex items-center justify-center"><MapPin className="w-4 h-4 text-brand-deep" /></div><div className="w-0.5 h-8 bg-gradient-to-b from-brand-fresh to-border" /><div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedOrder.status === 'IN_TRANSIT' ? 'bg-cyan-100' : 'bg-brand-subtle'}`}><Truck className={`w-4 h-4 ${selectedOrder.status === 'IN_TRANSIT' ? 'text-cyan-600 animate-pulse' : 'text-brand-deep'}`} /></div><div className="w-0.5 h-8 bg-gradient-to-b from-border to-green-300" /><div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedOrder.status === 'DELIVERED' ? 'bg-green-100' : 'bg-gray-100'}`}><Check className={`w-4 h-4 ${selectedOrder.status === 'DELIVERED' ? 'text-green-600' : 'text-gray-400'}`} /></div></div><div className="flex-1 space-y-5"><div className="text-xs"><span className="font-semibold text-foreground">Farm</span> <span className="text-foreground-muted">Nashik, MH</span></div><div className="text-xs"><span className="font-semibold text-foreground">{selectedOrder.status === 'IN_TRANSIT' ? 'In Transit' : 'Picked Up'}</span> <span className="text-foreground-muted">cold-chain logistics</span></div><div className="text-xs"><span className="font-semibold text-foreground">{selectedOrder.status === 'DELIVERED' ? 'Delivered' : 'Destination'}</span> <span className="text-foreground-muted">{selectedOrder.deliveryAddress?.split(',')[0]}</span></div></div></div>
                  </div>
                )}
                <div className="rounded-xl bg-white border border-border p-4">
                  <div className="text-[10px] text-foreground-secondary uppercase tracking-wider mb-3">Order Timeline</div>
                  <div className="space-y-0">
                    {(selectedOrder.timeline || []).map((t: any, idx: number) => {
                      const isLast = idx === (selectedOrder.timeline || []).length - 1;
                      return (<div key={idx} className="flex gap-3"><div className="flex flex-col items-center"><div className={`w-3 h-3 rounded-full border-2 ${isLast ? 'bg-brand-fresh border-brand-fresh scale-125' : 'bg-white border-brand-fresh/50'}`} />{!isLast && <div className="w-0.5 h-8 bg-brand-fresh/30" />}</div><div className="pb-3 -mt-0.5"><div className={`text-xs font-medium ${isLast ? 'text-foreground font-semibold' : 'text-foreground-secondary'}`}>{t.label}</div><div className="text-[10px] text-foreground-muted">{new Date(t.time).toLocaleDateString()} · {new Date(t.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div></div></div>);
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 pb-6">
                  {selectedOrder.status === 'PENDING' && (<><button onClick={() => { handleAction(selectedOrder.id, 'accept'); setSelectedOrder({ ...selectedOrder, status: 'ACCEPTED' }); }} className="px-5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors shadow-lg shadow-brand-deep/20">✓ Accept Order</button><button onClick={() => { handleAction(selectedOrder.id, 'reject'); setSelectedOrder(null); }} className="px-5 py-2.5 rounded-xl bg-white text-red-600 text-sm font-semibold border border-red-200 hover:bg-red-50 transition-colors">✕ Reject</button></>)}
                  {selectedOrder.status === 'ACCEPTED' && <button onClick={() => { handleAction(selectedOrder.id, 'prepare'); setSelectedOrder({ ...selectedOrder, status: 'PREPARING' }); }} className="px-5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors shadow-lg shadow-brand-deep/20">Start Preparing</button>}
                  {selectedOrder.status === 'PREPARING' && <button onClick={() => { handleAction(selectedOrder.id, 'ready'); setSelectedOrder({ ...selectedOrder, status: 'READY_FOR_PICKUP' }); }} className="px-5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors shadow-lg shadow-brand-deep/20">Mark Ready for Pickup</button>}
                  {selectedOrder.status === 'READY_FOR_PICKUP' && <button onClick={() => { handleAction(selectedOrder.id, 'handover'); setSelectedOrder({ ...selectedOrder, status: 'PICKED_UP' }); }} className="px-5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold hover:bg-background-darkForest transition-colors shadow-lg shadow-brand-deep/20">Confirm Handover</button>}
                  {selectedOrder.status === 'IN_TRANSIT' && <button className="px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-700 transition-colors shadow-lg shadow-cyan-600/20">Track Shipment</button>}
                  {selectedOrder.status === 'DELIVERED' && <button onClick={() => navigate('/farmer/payments')} className="px-5 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">View Payment</button>}
                  {selectedOrder.status === 'CANCELLED' && <span className="text-sm text-foreground-muted font-medium py-2.5">This order has been cancelled.</span>}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

// ====================== FARMER PAYMENTS PAGE ======================
const FarmerPaymentsPage: React.FC = () => {
  return (
    <DashboardLayout role="farmer">
      <PaymentsPage />
    </DashboardLayout>
  );
};

// ====================== FARMER LIVE MANDI PAGE ======================
const FarmerLiveMandiPage: React.FC = () => {
  return (
    <DashboardLayout role="farmer">
      <LiveMandiPage />
    </DashboardLayout>
  );
};

const BuyerLiveMandiPage: React.FC = () => {
  return (
    <DashboardLayout role="buyer">
      <LiveMandiPage />
    </DashboardLayout>
  );
};

const AdminLiveMandiPage: React.FC = () => {
  return (
    <DashboardLayout role="admin">
      <LiveMandiPage />
    </DashboardLayout>
  );
};

// ====================== FARMER TRACEABILITY PAGE ======================
const FarmerTraceabilityPage: React.FC = () => {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [lookupData, setLookupData] = useState<any>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError('');
    const resp = await httpTrace.getMyBatches();
    setLoading(false);
    if (!resp.success) { setError(resp.message); return; }
    setBatches(resp.data || []);
  }, []);

  useEffect(() => { loadBatches(); }, [loadBatches]);

  const doLookup = async () => {
    if (!lookupCode.trim()) return;
    setLookupLoading(true);
    setLookupError('');
    setLookupData(null);
    const resp = await httpTrace.getBatch(lookupCode.trim());
    setLookupLoading(false);
    if (!resp.success) { setLookupError(resp.message || 'Batch not found'); return; }
    setLookupData(resp.data);
  };

  return (
    <DashboardLayout role="farmer">
      <h1 className="font-display font-bold text-2xl text-foreground">Traceability</h1>
      <p className="text-foreground-secondary text-sm">Track produce from your farm to the final delivery using batch codes.</p>

      <Panel title="Lookup Batch by Code" className="mt-5">
        <div className="flex gap-2">
          <input value={lookupCode} onChange={(e) => setLookupCode(e.target.value)} placeholder="e.g. KNX-TMT-2026-01000"
            className="flex-1 h-11 px-4 rounded-full border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
            onKeyDown={(e) => e.key === 'Enter' && doLookup()} />
          <Button onClick={doLookup} loading={lookupLoading}><Search className="w-4 h-4" /> Lookup</Button>
        </div>
        {lookupError && <div className="text-red-500 text-sm mt-2">{lookupError}</div>}
        {lookupData && (
          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-brand-subtle border border-brand-fresh/30 p-4">
              <div className="text-[11px] font-mono uppercase text-brand-primary font-bold">Batch Code</div>
              <div className="font-mono text-lg text-foreground">{lookupData.batchCode}</div>
              <div className="mt-2 text-sm text-foreground-secondary">Crop: {lookupData.cropName}</div>
              <div className="text-sm text-foreground-secondary">Origin: {lookupData.origin}</div>
              <div className="text-sm text-foreground-secondary">Harvest: {lookupData.harvestDate ? new Date(lookupData.harvestDate).toLocaleDateString() : 'N/A'}</div>
              <div className="text-sm text-foreground-secondary">Quality: <span className="font-bold">Grade {lookupData.qualityGrade || 'N/A'}</span></div>
              <div className="mt-2"><StatusBadge status={lookupData.verified ? 'VERIFIED' : 'PENDING_VERIFICATION'} /></div>
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground mb-2">Journey Timeline</div>
              <div className="space-y-3">
                {lookupData.events?.length > 0 ? lookupData.events.map((e: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-2.5 h-2.5 mt-1.5 rounded-full bg-brand-fresh shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">{e.eventType}</div>
                      <div className="text-xs text-foreground-secondary">{e.description} · {e.location}</div>
                      <div className="text-[10px] text-foreground-muted">{new Date(e.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                )) : <Empty text="No events recorded for this batch." />}
              </div>
            </div>
          </div>
        )}
      </Panel>

      <Section title="My Batches" right={<Button variant="ghost" onClick={loadBatches}><RefreshCw className="w-3.5 h-3.5" /> Refresh</Button>}>
        {loading && <Loading />}
        {error && <ErrorState message={error} onRetry={loadBatches} />}
        {!loading && !error && (
          batches.length === 0 ? <Empty text="No traceability batches yet. Batches are created when you publish produce." />
           : (
            <div className="space-y-2">
              {batches.map((b: any) => (
                <div key={b.id} className="flex items-center justify-between rounded-2xl border border-border bg-white p-3">
                  <div>
                    <div className="font-mono text-sm text-brand-deep font-semibold">{b.batchCode}</div>
                    <div className="text-xs text-foreground-secondary">{b.origin} → {b.destination || 'In transit'}</div>
                  </div>
                  <Button variant="ghost" onClick={() => { setLookupCode(b.batchCode); doLookup(); }}>View</Button>
                </div>
              ))}
            </div>
          )
        )}
      </Section>
    </DashboardLayout>
  );
};

// ====================== FARMER AI INSIGHTS PAGE ======================
const FarmerAIInsightsPage: React.FC = () => {
  const [crop, setCrop] = useState('Tomato');
  const [demand, setDemand] = useState<any>(null);
  const [price, setPrice] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runAnalysis = async () => {
    setLoading(true);
    setError('');
    const [dResp, pResp] = await Promise.all([
      httpAI.demandForecast({ cropName: crop, region: 'Nashik' }),
      httpAI.pricePrediction({ cropName: crop, region: 'Nashik' }),
    ]);
    setLoading(false);
    if (!dResp.success && !pResp.success) { setError('AI service unavailable. Please try again.'); return; }
    if (dResp.success) setDemand(dResp.data);
    if (pResp.success) setPrice(pResp.data);
  };

  useEffect(() => { runAnalysis(); }, [crop]);

  return (
    <DashboardLayout role="farmer">
      <h1 className="font-display font-bold text-2xl text-foreground">AI Insights</h1>
      <p className="text-foreground-secondary text-sm">Real-time demand forecasting and price predictions powered by marketplace data.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {crops.map((c) => <button key={c} onClick={() => setCrop(c)} className={`px-4 py-2 rounded-full text-sm ${crop === c ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{c}</button>)}
      </div>

      {loading && <Loading text="Running AI analysis on marketplace data..." />}
      {error && <ErrorState message={error} onRetry={runAnalysis} />}

      {!loading && !error && (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mt-5">
            <div className="rounded-2xl bg-white border border-border p-5">
              <div className="text-[11px] text-foreground-secondary">Current Demand</div>
              <div className="text-2xl font-display font-extrabold text-brand-deep">{demand?.currentDemand ?? '--'}%</div>
            </div>
            <div className="rounded-2xl bg-white border border-border p-5">
              <div className="text-[11px] text-foreground-secondary">Predicted Demand</div>
              <div className="text-2xl font-display font-extrabold text-brand-deep">{demand?.predictedDemand ?? '--'}%</div>
            </div>
            <div className="rounded-2xl bg-white border border-border p-5">
              <div className="text-[11px] text-foreground-secondary">Expected Change</div>
              <div className={`text-2xl font-display font-extrabold ${((demand?.percentageChange ?? 0) >= 0 ? 'text-green-600' : 'text-red-500')}`}>
                {demand?.percentageChange != null ? `${demand.percentageChange >= 0 ? '+' : ''}${demand.percentageChange}%` : '--'}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5 mt-5">
            <Panel title={`Demand Forecast — ${crop}`}>
              {demand?.historyData ? (
                <div className="h-56 flex items-end gap-1.5">
                  {(demand.historyData as any[]).map((d: any, i: number) => (
                    <div key={i} className="flex-1 bg-brand-fresh/70 rounded-t" style={{ height: `${Math.max(4, (d.predicted / 100) * 100)}%` }} />
                  ))}
                </div>
              ) : (
                <Empty text="Run analysis to see forecast." />
              )}
              <div className="mt-2 text-xs text-foreground-muted">14-day forecast based on marketplace orders and historical data.</div>
            </Panel>

            <Panel title="Fair Price Prediction">
              <div className="text-sm text-foreground-secondary space-y-2">
                <div className="flex justify-between"><span>Current Market</span><span className="font-mono">₹{price?.currentPrice ?? '--'}/Qtl</span></div>
                <div className="flex justify-between"><span>Predicted Fair Price</span><span className="font-mono text-brand-deep font-bold">₹{price?.predictedPrice ?? '--'}/Qtl</span></div>
                <div className="flex justify-between"><span>Range</span><span className="font-mono">₹{price?.minPrice ?? '--'} – ₹{price?.maxPrice ?? '--'}</span></div>
                <div className="flex justify-between"><span>Confidence</span><span className="font-mono">{price?.confidence != null ? `${Math.round(price.confidence * 100)}%` : '--'}</span></div>
                <div className="flex justify-between"><span>Price Trend</span><span className={`font-bold ${price?.priceTrend === 'UP' ? 'text-green-600' : price?.priceTrend === 'DOWN' ? 'text-red-500' : 'text-foreground'}`}>{price?.priceTrend || '--'}</span></div>
              </div>
            </Panel>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

// ====================== FARMER QUALITY CHECK PAGE ======================
const FarmerQualityPage: React.FC = () => {
  const [url, setUrl] = useState('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [produceList, setProduceList] = useState<any[]>([]);
  const [selectedProduce, setSelectedProduce] = useState('');

  useEffect(() => {
    httpFarmer.getProduce({ status: 'ACTIVE' }).then((r) => { if (r.success) setProduceList(r.data.produce || []); });
  }, []);

  const runCheck = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    const resp = await httpAI.qualityCheck({ imageUrl: url, produceId: selectedProduce || undefined });
    setLoading(false);
    if (!resp.success) { setError(resp.message); return; }
    setResult(resp.data);
  };

  return (
    <DashboardLayout role="farmer">
      <h1 className="font-display font-bold text-2xl text-foreground">Quality Check</h1>
      <p className="text-foreground-secondary text-sm">Upload a crop image for AI-powered quality analysis.</p>

      <Panel title="Computer Vision Analysis" className="mt-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Field label="Link Produce (optional)">
              <select value={selectedProduce} onChange={(e) => setSelectedProduce(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                <option value="">-- No linked produce --</option>
                {produceList.map((p: any) => <option key={p.id} value={p.id}>{p.cropName} ({p.availableQuantity} KG)</option>)}
              </select>
            </Field>
            <Field label="Image URL" hint="Enter a URL to an image of your produce.">
              <input value={url} onChange={(e) => setUrl(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white text-xs" placeholder="https://..." />
            </Field>
            <Button onClick={runCheck} loading={loading} className="w-full" variant="lime">
              <Sparkles className="w-4 h-4" /> Analyze Quality
            </Button>
            {error && <div className="text-red-500 text-sm">{error}</div>}
          </div>
          <div className="rounded-2xl overflow-hidden bg-brand-light aspect-video">
            {url && <img src={url} alt="crop preview" className="w-full h-full object-cover" onError={(e) => (e.target as any).style.display = 'none'} />}
          </div>
        </div>

        {result && (
          <div className="mt-5 grid sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-brand-subtle border border-brand-fresh/30">
              <div className="text-[11px] text-foreground-secondary">Quality Score</div>
              <div className="text-2xl font-display font-extrabold text-brand-deep">{result.qualityScore}/100</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-border">
              <div className="text-[11px] text-foreground-secondary">Grade</div>
              <div className="text-2xl font-display font-extrabold text-brand-primary">{result.grade}</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-border">
              <div className="text-[11px] text-foreground-secondary">Color</div>
              <div className="font-semibold">{result.color || 'N/A'}</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-border">
              <div className="text-[11px] text-foreground-secondary">Confidence</div>
              <div className="font-mono">{result.confidence != null ? `${Math.round(result.confidence * 100)}%` : 'N/A'}</div>
            </div>
            {result.defects && <div className="col-span-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm"><span className="font-semibold">Detected:</span> {result.defects}</div>}
          </div>
        )}
      </Panel>
    </DashboardLayout>
  );
};

// ====================== FARMER PRICE PREDICTION PAGE ======================
const FarmerPricePredictionPage: React.FC = () => {
  const [crop, setCrop] = useState('Tomato');
  const [region, setRegion] = useState('Nashik');
  const [quantity, setQuantity] = useState(1000);
  const [price, setPrice] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const regions = ['Nashik', 'Pune', 'Mumbai', 'Solapur', 'Sangli', 'Kolhapur'];

  const runPrediction = async () => {
    setLoading(true);
    setError('');
    const resp = await httpAI.pricePrediction({ cropName: crop, region });
    setLoading(false);
    if (!resp.success) { setError('AI service unavailable. Please try again.'); return; }
    setPrice(resp.data);
  };

  useEffect(() => { runPrediction(); }, [crop, region]);

  const estimatedRevenue = price?.predictedPrice ? ((price.predictedPrice * quantity) / 100).toFixed(0) : '--';
  const minRevenue = price?.minPrice ? ((price.minPrice * quantity) / 100).toFixed(0) : '--';
  const maxRevenue = price?.maxPrice ? ((price.maxPrice * quantity) / 100).toFixed(0) : '--';

  return (
    <DashboardLayout role="farmer">
      <h1 className="font-display font-bold text-2xl text-foreground">Price Prediction</h1>
      <p className="text-foreground-secondary text-sm">AI-powered fair price forecasting based on real-time market data and historical trends.</p>

      <div className="mt-5 grid sm:grid-cols-3 gap-3">
        <Field label="Select Crop">
          <select value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
            {crops.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Select Region">
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Your Quantity (KG)">
          <input type="number" value={quantity} onChange={(e) => setQuantity(+e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
        </Field>
      </div>

      {loading && <Loading text="Analyzing market trends..." />}
      {error && <ErrorState message={error} onRetry={runPrediction} />}

      {!loading && !error && price && (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mt-5">
            <div className="rounded-2xl bg-gradient-to-br from-brand-deep to-brand-primary border border-brand-fresh/30 p-5 text-white">
              <div className="text-[11px] text-white/70">Predicted Fair Price</div>
              <div className="text-3xl font-display font-extrabold mt-1">₹{price.predictedPrice || '--'}</div>
              <div className="text-xs text-white/70 mt-1">per quintal</div>
            </div>
            <div className="rounded-2xl bg-white border border-border p-5">
              <div className="text-[11px] text-foreground-secondary">Price Range</div>
              <div className="text-xl font-display font-extrabold text-foreground mt-1">
                ₹{price.minPrice || '--'} – ₹{price.maxPrice || '--'}
              </div>
              <div className="text-xs text-foreground-secondary mt-1">min – max /qtl</div>
            </div>
            <div className="rounded-2xl bg-white border border-border p-5">
              <div className="text-[11px] text-foreground-secondary">Confidence Score</div>
              <div className="text-3xl font-display font-extrabold text-brand-primary mt-1">
                {price.confidence != null ? `${Math.round(price.confidence * 100)}%` : '--'}
              </div>
              <div className="text-xs text-foreground-secondary mt-1">model accuracy</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5 mt-5">
            <Panel title="Revenue Estimator">
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-brand-subtle border border-brand-fresh/30">
                  <div className="text-xs text-foreground-secondary">Estimated Revenue (at predicted price)</div>
                  <div className="text-2xl font-display font-extrabold text-brand-deep mt-1">₹{estimatedRevenue}</div>
                  <div className="text-xs text-foreground-muted mt-1">for {quantity.toLocaleString()} KG</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-border">
                    <div className="text-[10px] text-foreground-secondary">Minimum Case</div>
                    <div className="font-mono text-lg font-bold text-foreground">₹{minRevenue}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-border">
                    <div className="text-[10px] text-foreground-secondary">Maximum Case</div>
                    <div className="font-mono text-lg font-bold text-foreground">₹{maxRevenue}</div>
                  </div>
                </div>
              </div>
            </Panel>

            <Panel title="Market Intelligence">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-background-secondary/60">
                  <span className="text-sm text-foreground-secondary">Current Market Price</span>
                  <span className="font-mono font-bold text-brand-deep">₹{price.currentPrice || '--'}/Qtl</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-background-secondary/60">
                  <span className="text-sm text-foreground-secondary">Price Trend</span>
                  <span className={`font-bold px-3 py-1 rounded-full text-xs ${
                    price.priceTrend === 'UP' ? 'bg-green-100 text-green-700' :
                    price.priceTrend === 'DOWN' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {price.priceTrend === 'UP' ? '↗ Trending Up' : price.priceTrend === 'DOWN' ? '↘ Trending Down' : '→ Stable'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-background-secondary/60">
                  <span className="text-sm text-foreground-secondary">Best Time to Sell</span>
                  <span className="font-semibold text-brand-primary">
                    {price.priceTrend === 'UP' ? 'Wait 3-5 days' : price.priceTrend === 'DOWN' ? 'Sell now' : 'Monitor daily'}
                  </span>
                </div>
                {price.factors && (
                  <div className="p-3 rounded-xl bg-brand-subtle border border-brand-fresh/30">
                    <div className="text-xs font-semibold text-brand-deep mb-2">Key Factors</div>
                    <div className="text-xs text-foreground-secondary leading-relaxed">{price.factors}</div>
                  </div>
                )}
              </div>
            </Panel>
          </div>

          <Panel title="Recommendation" className="mt-5">
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-10 h-10 rounded-xl bg-brand-fresh/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-brand-deep" />
              </div>
              <div>
                <p className="text-sm text-foreground leading-relaxed">
                  Based on current market conditions and historical trends, the fair price for <span className="font-semibold">{crop}</span> in <span className="font-semibold">{region}</span> is estimated at <span className="font-bold text-brand-deep">₹{price.predictedPrice}/Qtl</span>.
                  {price.priceTrend === 'UP' && ' Market trend is upward — consider holding for better rates.'}
                  {price.priceTrend === 'DOWN' && ' Market trend is downward — consider selling sooner.'}
                  {price.priceTrend === 'STABLE' && ' Market is stable — good time to list at fair price.'}
                </p>
              </div>
            </div>
          </Panel>
        </>
      )}
    </DashboardLayout>
  );
};

// ====================== SCHEMES PAGE (shared) ======================
const schemes_filter = ['All', 'FARMER', 'FPO', 'BUYER', 'STATE', 'CROP'] as const;

const SchemesPage: React.FC<{ role: 'FARMER' | 'FPO' | 'BUYER' }> = ({ role }) => {
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<typeof schemes_filter[number]>('All');
  const [selected, setSelected] = useState<any>(null);

  const loadSchemes = useCallback(async () => {
    setLoading(true);
    setError('');
    const resp = await httpSchemes.getSchemes();
    setLoading(false);
    if (!resp.success) { setError(resp.message); return; }
    setSchemes(resp.data.schemes || []);
  }, []);

  useEffect(() => { loadSchemes(); }, [loadSchemes]);

  const filtered = schemes.filter((s: any) => filter === 'All' || s.targetRole === filter || s.targetRole === 'ALL');

  return (
    <DashboardLayout role={role.toLowerCase() as any}>
      <h1 className="font-display font-bold text-2xl text-foreground">Government Schemes</h1>
      <p className="text-foreground-secondary text-sm">Agricultural schemes you may be eligible for based on your profile.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {schemes_filter.map((s) => <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-full text-sm ${filter === s ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{s}</button>)}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={loadSchemes} />}

      {!loading && !error && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {filtered.length === 0 ? <div className="col-span-full"><Empty text="No schemes for this category." /></div>
           : filtered.map((s: any) => (
              <div key={s.id} className="rounded-2xl border border-border bg-white p-5 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <Landmark className="w-4 h-4 text-foreground-secondary" />
                  <span className="text-[11px] font-mono uppercase text-brand-primary bg-brand-fresh/15 px-2 py-0.5 rounded-full">{s.targetRole}</span>
                </div>
                <h3 className="font-display font-bold text-foreground">{s.name}</h3>
                <p className="text-xs text-foreground-secondary mt-1 flex-1">{s.description}</p>
                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-foreground-secondary">Eligibility</span><span className="font-medium text-foreground">{s.eligibility}</span></div>
                  <div className="text-foreground-secondary">{s.benefits}</div>
                  <div className="flex justify-between"><span className="text-foreground-secondary">Deadline</span><span className="font-mono text-brand-deep">{s.deadline || 'Open'}</span></div>
                </div>
                <Button variant="soft" onClick={() => setSelected(s)} className="mt-4 self-start">View Details <ArrowRight className="w-3.5 h-3.5" /></Button>
              </div>
            ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name || 'Scheme Details'} maxW="max-w-2xl">
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-foreground-secondary">{selected.description}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div><span className="text-foreground-secondary block text-xs">Eligibility</span><span>{selected.eligibility}</span></div>
              <div><span className="text-foreground-secondary block text-xs">Benefits</span><span>{selected.benefits}</span></div>
              <div><span className="text-foreground-secondary block text-xs">Deadline</span><span className="font-mono">{selected.deadline || 'Open'}</span></div>
              <div><span className="text-foreground-secondary block text-xs">Required Documents</span><span>{selected.requiredDocuments || 'N/A'}</span></div>
            </div>
            {selected.officialSource && <div className="text-xs text-foreground-muted">Source: {selected.officialSource}</div>}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

// ====================== AI ASSISTANT PAGE (shared) ======================
const AssistantPage: React.FC<{ role: 'FARMER' | 'FPO' | 'BUYER' }> = ({ role }) => {
  const [msgs, setMsgs] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [convId, setConvId] = useState<string | undefined>();

  const send = async () => {
    if (!text.trim()) return;
    const userText = text;
    setMsgs((m) => [...m, { role: 'user', text: userText }]);
    setText('');
    setBusy(true);
    const r = await httpAI.assistant(userText, convId);
    setBusy(false);
    if (r.success) {
      setConvId(r.data.conversationId);
      setMsgs((m) => [...m, { role: 'ai', text: r.data.response }]);
    } else {
      setMsgs((m) => [...m, { role: 'ai', text: `Error: ${r.message}. Make sure the backend server is running on port 3001.` }]);
    }
  };

  return (
    <DashboardLayout role={role.toLowerCase() as any}>
      <h1 className="font-display font-bold text-2xl text-foreground">AI Assistant</h1>
      <p className="text-foreground-secondary text-sm">Ask about crops, prices, orders, schemes, or any farming question.</p>

      <div className="mt-5 rounded-3xl border border-border bg-white p-5 max-w-3xl">
        <div className="space-y-3 min-h-[200px]">
          {msgs.length === 0 && (
            <div className="text-center text-foreground-secondary text-sm py-6">
              Ask anything about your produce, orders, market prices, government schemes, or general agricultural guidance.
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'gap-2'}`}>
              {m.role === 'ai' && <span className="w-7 h-7 rounded-full bg-brand-fresh/20 grid place-items-center text-brand-deep text-xs shrink-0 mt-0.5">AI</span>}
              <div className={`max-w-md text-sm rounded-2xl px-4 py-2.5 ${m.role === 'user' ? 'bg-brand-deep text-white' : 'bg-background-secondary border border-border text-foreground'}`}>{m.text}</div>
            </div>
          ))}
          {busy && <div className="text-xs text-foreground-muted flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Thinking...</div>}
        </div>
        <div className="mt-4 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask about your crops, orders, market prices, schemes..."
            className="flex-1 h-12 px-4 rounded-full border border-border bg-white focus:outline-none focus:border-brand-fresh" />
          <Button onClick={send} disabled={busy}><Send className="w-4 h-4" /></Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

// ====================== FARMER ANALYTICS PAGE ======================
const FarmerAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 400));
      setData({ totalFarmers: MOCK_FPO_FARMERS.length, totalInventory: MOCK_FPO_INVENTORY.reduce((s, i) => s + i.available + i.reserved + i.sold, 0), activeOrders: 3, totalRevenue: 458000, inventoryByCrop: MOCK_FPO_INVENTORY.map((i) => ({ cropName: i.cropName, available: i.available })) });
      setLoading(false);
    })();
  }, []);

  if (loading) return <DashboardLayout role="farmer"><Loading text="Loading analytics..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="farmer"><ErrorState message={error} /></DashboardLayout>;
  if (!data) return <DashboardLayout role="farmer"><Empty text="No analytics data available." /></DashboardLayout>;

  return (
    <DashboardLayout role="farmer">
      <h1 className="font-display font-bold text-2xl text-foreground">Analytics</h1>
      <p className="text-foreground-secondary text-sm">Aggregated insights from your farming activity.</p>
      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.activeProduce ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Active Listings</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.activeOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Active Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.revenue ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total Revenue</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.deliveredOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Completed Orders</div></div>
      </div>
    </DashboardLayout>
  );
};

// ====================== BUYER MARKETPLACE PAGE ======================
const BuyerMarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [locFilter, setLocFilter] = useState('All');
  const [qualityFilter, setQualityFilter] = useState('All');
  const [priceMin, setPriceMin] = useState(20);
  const [priceMax, setPriceMax] = useState(80);
  const [tab, setTab] = useState<'browse' | 'saved' | 'alerts'>('browse');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [qty, setQty] = useState(500);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState('');
  const [savedItems, setSavedItems] = useState<any[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<any[]>([]);
  const [alertCrop, setAlertCrop] = useState('Tomato');
  const [alertPrice, setAlertPrice] = useState(3000);
  const [alertState, setAlertState] = useState('All');

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    const data = cropFilter !== 'All' ? MOCK_MARKETPLACE_LISTINGS.filter((l) => l.cropName === cropFilter) : MOCK_MARKETPLACE_LISTINGS;
    setListings(data);
    setTotal(data.length);
    setLoading(false);
  }, [cropFilter]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const filtered = listings.filter((l: any) => {
    const q = search.trim().toLowerCase();
    const textMatch = !q ||
      l.cropName?.toLowerCase().includes(q) ||
      (l.farmerName || '').toLowerCase().includes(q) ||
      (l.location || '').toLowerCase().includes(q);
    const cropMatch = cropFilter === 'All' || l.cropName === cropFilter;
    const locMatch = locFilter === 'All' || (l.location || '').toString().toLowerCase().includes(locFilter.toLowerCase());
    const gradeMatch = qualityFilter === 'All' || (l.qualityGrade || '') === qualityFilter;
    const priceMatch = l.expectedPrice >= priceMin * 45 && l.expectedPrice <= priceMax * 45;
    return textMatch && locMatch && gradeMatch && cropMatch && priceMatch;
  });

  const toggleSaved = (item: any) => {
    setSavedItems((prev) => {
      const exists = prev.find((s) => s.id === item.id);
      if (exists) return prev.filter((s) => s.id !== item.id);
      return [...prev, item];
    });
  };

  const placeOrder = async () => {
    if (!selectedItem || qty <= 0) return;
    setOrdering(true);
    await new Promise((r) => setTimeout(r, 600));
    setOrdering(false);
    setOrderSuccess(`Order placed! Order ID: ORD-B-${Date.now()}`);
    setTimeout(() => { setSelectedItem(null); setOrderSuccess(''); }, 3000);
  };

  return (
    <DashboardLayout role="buyer">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Marketplace</h1>
          <p className="text-foreground-secondary text-sm mt-1">Discover and procure fresh produce directly from verified farmers.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="primary" onClick={() => navigate('/buyer/suppliers')}><Users className="w-4 h-4" /> Find Suppliers</Button>
          <Button variant="ghost" onClick={() => setTab('browse')}><Package className="w-4 h-4" /> Browse Produce</Button>
          <Button variant="ghost" onClick={() => setTab('alerts')}><Bell className="w-4 h-4" /> Price Alerts</Button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {[
          { label: 'Available Listings', value: String(total), icon: Package },
          { label: 'Active RFQs', value: '8', icon: FileText },
          { label: 'Avg. Market Price', value: '₹3,215/q', icon: TrendingUp },
          { label: 'Potential Savings', value: '₹0.4L', icon: DollarSign },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-border bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-foreground-secondary mb-1">{s.label}</div>
                  <div className="font-display font-bold text-xl text-foreground">{s.value}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-subtle text-brand-deep grid place-items-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 mt-6 flex-wrap">
        {([['browse', 'Browse'], ['saved', `Saved (${savedItems.length})`], ['alerts', `Price Alerts (${priceAlerts.length})`]] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {tab === 'browse' && (
        <>
      <div className="flex flex-wrap items-center gap-2.5 mt-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search crops, farmers, locations..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh" />
        </div>
        <select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', ...crops].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={locFilter} onChange={(e) => setLocFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', 'Solapur', 'Sangli', 'Nashik', 'Nagpur'].map((l) => <option key={l}>{l === 'All' ? 'All locations' : l}</option>)}
        </select>
        <select value={qualityFilter} onChange={(e) => setQualityFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
          {['All', 'A', 'B', 'C'].map((q) => <option key={q}>{q === 'All' ? 'Any grade' : `Grade ${q}`}</option>)}
        </select>
        <div className="flex items-center gap-2 px-3 h-10 rounded-xl border border-border bg-white shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-foreground-muted" />
          <span className="text-xs text-foreground-secondary whitespace-nowrap">₹{(priceMin * 45).toLocaleString()}–₹{(priceMax * 45).toLocaleString()}</span>
          <input type="range" min={10} max={100} value={priceMin} onChange={(e) => setPriceMin(+e.target.value)} className="w-20" />
          <input type="range" min={10} max={100} value={priceMax} onChange={(e) => setPriceMax(+e.target.value)} className="w-20" />
        </div>
      </div>

      {loading && <Loading text="Loading marketplace..." />}
      {error && <ErrorState message={error} onRetry={fetchListings} />}

      {!loading && !error && (
        <>
          <div className="text-xs text-foreground-muted mt-2">{total} listing{total !== 1 ? 's' : ''} available</div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {filtered.length === 0 ? <div className="col-span-full"><Empty text="No produce available matching your criteria." /></div>
             : filtered.map((l: any) => (
                <div key={l.id} className="rounded-2xl border border-border bg-white overflow-hidden">
                  <div className="aspect-[16/10] bg-brand-light relative">
                    {l.images?.[0] && <img src={l.images[0]} alt={l.cropName} className="w-full h-full object-cover" />}
                    <button onClick={(e) => { e.stopPropagation(); toggleSaved(l); }} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors shadow">
                      <Star className={`w-3.5 h-3.5 ${savedItems.find((s) => s.id === l.id) ? 'fill-amber-400 text-amber-400' : 'text-foreground-muted'}`} />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold text-foreground">{l.cropName}{l.variety ? ` (${l.variety})` : ''}</div>
                        <div className="text-xs text-foreground-secondary">{l.farmerName} · {l.farmLocation || l.location}</div>
                        <div className="flex items-center gap-1 mt-1">
                          <div className="flex items-center gap-0.5">
                            {[1,2,3,4,5].map((s) => (
                              <div key={s} className={`w-3 h-3 rounded-full ${s <= (l.rating || 4) ? 'bg-brand-fresh' : 'bg-border'}`} />
                            ))}
                          </div>
                          <span className="text-[10px] text-foreground-muted">({l.reviewCount || 0})</span>
                        </div>
                      </div>
                      {l.qualityGrade && <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[11px] font-bold">Grade {l.qualityGrade}</span>}
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-foreground-secondary">
                      <div className="flex justify-between"><span>Available:</span><span className="font-mono font-semibold">{l.availableQuantity} KG</span></div>
                      <div className="flex justify-between"><span>Price:</span><span className="font-mono text-brand-deep font-semibold">₹{l.expectedPrice}/Qtl</span></div>
                      <div className="flex justify-between"><span>Harvest:</span><span>{l.harvestDate ? new Date(l.harvestDate).toLocaleDateString() : 'N/A'}</span></div>
                    </div>
                    <Button onClick={() => { setSelectedItem(l); setQty(Math.min(500, l.availableQuantity)); }} className="mt-3 w-full" variant="lime">
                      <ShoppingBag className="w-3.5 h-3.5" /> Buy Now
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
        </>
      )}

      {tab === 'saved' && (
        <div className="mt-4">
          {savedItems.length === 0 ? (
            <Empty text="No saved items. Browse the marketplace and tap the star to save items." />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedItems.map((l: any) => (
                <div key={l.id} className="rounded-2xl border border-border bg-white overflow-hidden">
                  <div className="aspect-[16/10] bg-brand-light relative">
                    {l.images?.[0] && <img src={l.images[0]} alt={l.cropName} className="w-full h-full object-cover" />}
                    <button onClick={() => toggleSaved(l)} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    </button>
                    {l.priceDrop && <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">Price Drop!</div>}
                  </div>
                  <div className="p-4">
                    <div className="font-semibold text-foreground">{l.cropName}</div>
                    <div className="text-xs text-foreground-secondary">{l.farmerName} · Grade {l.qualityGrade || 'N/A'}</div>
                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <span className="font-mono text-brand-deep font-bold">₹{l.expectedPrice}/Qtl</span>
                        {l.originalPrice && <span className="ml-2 text-[11px] text-foreground-muted line-through">₹{l.originalPrice}</span>}
                      </div>
                    </div>
                    <Button onClick={() => { setSelectedItem(l); setQty(Math.min(500, l.availableQuantity)); }} className="mt-3 w-full" variant="lime">
                      <ShoppingBag className="w-3.5 h-3.5" /> Buy Now
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'alerts' && (
        <div className="mt-4 space-y-5">
          <Panel title="Set Price Alert">
            <div className="grid sm:grid-cols-4 gap-3">
              <Field label="Crop">
                <select value={alertCrop} onChange={(e) => setAlertCrop(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                  {crops.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Alert Price (₹/Qtl)">
                <input type="number" value={alertPrice} onChange={(e) => setAlertPrice(+e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
              </Field>
              <Field label="State">
                <select value={alertState} onChange={(e) => setAlertState(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                  <option value="All">All States</option>
                  {states.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <div className="flex items-end">
                <Button className="w-full" variant="lime" onClick={() => { setPriceAlerts((prev) => [...prev, { id: Date.now(), crop: alertCrop, price: alertPrice, state: alertState }]); }}>
                  <Bell className="w-4 h-4" /> Set Alert
                </Button>
              </div>
            </div>
          </Panel>
          <Panel title="Active Alerts">
            {priceAlerts.length === 0 ? <Empty text="No price alerts set. Create one above." />
             : (
              <div className="space-y-2">
                {priceAlerts.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-white">
                    <div>
                      <span className="font-semibold text-foreground">{a.crop}</span>
                      <span className="mx-2 text-foreground-muted">·</span>
                      <span className="font-mono text-brand-deep font-semibold">₹{a.price}/Qtl</span>
                      <span className="mx-2 text-foreground-muted">·</span>
                      <span className="text-xs text-foreground-muted">{a.state}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold">Watching</span>
                      <button onClick={() => setPriceAlerts((prev) => prev.filter((p) => p.id !== a.id))} className="text-red-400 hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}

      <Modal open={!!selectedItem} onClose={() => setSelectedItem(null)} title="Place Order" maxW="max-w-md">
        {selectedItem && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-brand-subtle border border-brand-fresh/30">
              <div className="font-semibold">{selectedItem.cropName}</div>
              <div className="text-xs text-foreground-secondary mt-1">
                {selectedItem.farmerName} · {selectedItem.farmLocation || selectedItem.location}<br />
                Available: {selectedItem.availableQuantity} KG · ₹{selectedItem.expectedPrice}/Qtl
              </div>
            </div>
            <Field label="Order Quantity (KG)">
              <input type="number" value={qty} onChange={(e) => setQty(Math.min(selectedItem.availableQuantity, +e.target.value))} min={100} max={selectedItem.availableQuantity} step={50}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <Field label="Delivery Location">
              <input value={deliveryLocation} onChange={(e) => setDeliveryLocation(e.target.value)} placeholder="e.g. Mumbai, Maharashtra"
                className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <div className="flex justify-between font-semibold text-sm">
              <span>Total Value</span>
              <span className="font-mono text-brand-deep">₹{((qty / 100) * (selectedItem.expectedPrice || 0)).toLocaleString()}</span>
            </div>
            {orderSuccess && <div className="text-green-600 text-sm font-semibold">{orderSuccess}</div>}
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <Button onClick={placeOrder} loading={ordering} className="w-full" variant="lime">
              Confirm Order
            </Button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

// ====================== BUYER ORDERS PAGE ======================
const BuyerOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    const data = statusFilter !== 'All' ? MOCK_BUYER_ORDERS.filter((o) => o.status === statusFilter) : MOCK_BUYER_ORDERS;
    setOrders(data);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleAction = async (id: string, action: string) => {
    setActionLoading(id);
    await new Promise((r) => setTimeout(r, 400));
    const statusMap: any = { cancel: 'CANCELLED', confirm: 'COMPLETED' };
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: statusMap[action] || o.status } : o));
    setActionLoading(null);
  };

  return (
    <DashboardLayout role="buyer">
      <h1 className="font-display font-bold text-2xl text-foreground">My Orders</h1>
      <p className="text-foreground-secondary text-sm">Track and manage your procurement orders.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {['All', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-2 rounded-full text-sm ${statusFilter === s ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{s}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={loadOrders} />}

      {!loading && !error && (
        <div className="space-y-3 mt-5">
          {orders.length === 0 ? <Empty text="No orders found." />
           : orders.map((o: any) => (
              <div key={o.id} className="rounded-2xl border border-border bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-semibold text-brand-deep text-sm">{o.id}
                    <span className="ml-2"><StatusBadge status={o.status} /></span>
                  </div>
                  <div className="text-sm text-foreground mt-1">
                    {o.items?.map((it: any) => `${it.quantity} KG ${it.produce?.cropName || 'Unknown'}`).join(', ')}
                  </div>
                  <div className="text-[11px] text-foreground-muted mt-0.5">
                    Seller: {o.seller?.name || 'N/A'} · {o.deliveryLocation} · ₹{o.totalAmount?.toLocaleString()}
                  </div>
                  {o.shipment && (
                    <div className="text-[11px] mt-0.5"><StatusBadge status={o.shipment.status} /> shipment</div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {o.status === 'DELIVERED' && (
                    <Button variant="lime" onClick={() => handleAction(o.id, 'confirm')} disabled={actionLoading === o.id} loading={actionLoading === o.id}>
                      <Check className="w-3.5 h-3.5" /> Confirm Delivery
                    </Button>
                  )}
                  {['PENDING', 'CONFIRMED'].includes(o.status) && (
                    <Button variant="danger" onClick={() => handleAction(o.id, 'cancel')} disabled={actionLoading === o.id}>
                      <X className="w-3.5 h-3.5" /> Cancel
                    </Button>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== BUYER SUPPLIERS PAGE ======================
const BuyerSuppliersPage: React.FC = () => {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'all' | 'top' | 'preferred'>('all');
  const [preferred, setPreferred] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setSuppliers(MOCK_SUPPLIERS);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const topSuppliers = [...suppliers].sort((a, b) => (b.avgQuality || 0) - (a.avgQuality || 0)).slice(0, 5);
  const preferredSuppliers = suppliers.filter((s: any) => preferred.includes(s.id));

  const togglePreferred = (id: string) => {
    setPreferred((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]);
  };

  return (
    <DashboardLayout role="buyer">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Suppliers</h1><p className="text-foreground-secondary text-sm">Manage supplier relationships, ratings, and preferred vendor lists.</p></div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{suppliers.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Total Suppliers</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{topSuppliers.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Top Rated</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{preferred.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Preferred Vendors</div>
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        {([['all', 'All Suppliers'], ['top', 'Top Rated'], ['preferred', 'Preferred']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          {tab === 'all' && (
            <div className="mt-5 rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                    <th className="py-3 px-4">Name</th><th className="py-3 px-4">Location</th><th className="py-3 px-4">Crops</th><th className="py-3 px-4">Quality</th><th className="py-3 px-4">Orders</th><th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {suppliers.length === 0 ? <tr><td colSpan={6} className="py-6 text-center text-foreground-secondary">No suppliers found.</td></tr>
                   : suppliers.map((s: any) => (
                      <tr key={s.id} className="hover:bg-background-secondary/30 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-medium text-foreground">{s.name}</div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <div className="flex items-center gap-0.5">
                              {[1,2,3,4,5].map((st) => (
                                <div key={st} className={`w-3 h-3 rounded-full ${st <= Math.round(s.avgQuality * 5 || 4) ? 'bg-brand-fresh' : 'bg-border'}`} />
                              ))}
                            </div>
                            <span className="text-[10px] text-foreground-muted">{s.avgQuality ? `${Math.round(s.avgQuality * 100)}%` : 'N/A'}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-foreground-secondary text-xs">{s.location || 'N/A'}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {(s.crops || []).slice(0, 3).map((c: string) => (
                              <span key={c} className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">{c}</span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {s.avgQuality ? <span className="text-brand-deep font-semibold">{Math.round(s.avgQuality * 100)}%</span> : <span className="text-foreground-muted">--</span>}
                        </td>
                        <td className="py-3 px-4 font-mono">{s.activeListings || 0}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button variant="ghost" className="text-xs py-1.5"><Eye className="w-3 h-3" /> View</Button>
                            <button onClick={() => togglePreferred(s.id)} className={`px-2 py-1 rounded-full text-xs font-semibold transition-colors ${preferred.includes(s.id) ? 'bg-brand-fresh/20 text-brand-deep' : 'bg-background-secondary text-foreground-muted hover:bg-brand-fresh/10'}`}>
                              {preferred.includes(s.id) ? '★ Preferred' : '+ Preferred'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'top' && (
            <div className="mt-5 space-y-3">
              {topSuppliers.map((s: any, i: number) => (
                <div key={s.id} className="rounded-2xl border border-border bg-white p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-background-secondary text-foreground-muted'}`}>
                    #{i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-foreground">{s.name}</div>
                    <div className="text-xs text-foreground-secondary mt-0.5">{s.location} · {(s.crops || []).slice(0, 3).join(', ')}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-display font-extrabold text-brand-deep">{s.avgQuality ? `${Math.round(s.avgQuality * 100)}%` : '--'}</div>
                    <div className="text-[10px] text-foreground-muted">Quality Score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-display font-extrabold">{s.activeListings || 0}</div>
                    <div className="text-[10px] text-foreground-muted">Listings</div>
                  </div>
                  <Button variant="lime" className="text-xs py-1.5"><ShoppingBag className="w-3 h-3" /> Order</Button>
                </div>
              ))}
            </div>
          )}

          {tab === 'preferred' && (
            <div className="mt-5">
              {preferredSuppliers.length === 0 ? (
                <Empty text="No preferred vendors set. Mark suppliers as preferred from the All Suppliers tab." />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {preferredSuppliers.map((s: any) => (
                    <div key={s.id} className="rounded-2xl border border-brand-fresh/30 bg-brand-subtle/50 p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold text-foreground">{s.name}</div>
                          <div className="text-xs text-foreground-secondary mt-0.5">{s.location}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[11px] font-bold">★ Preferred</span>
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map((st) => (
                            <div key={st} className={`w-3 h-3 rounded-full ${st <= Math.round(s.avgQuality * 5 || 4) ? 'bg-brand-fresh' : 'bg-border'}`} />
                          ))}
                        </div>
                        <span className="text-[10px] text-foreground-muted">{s.avgQuality ? `${Math.round(s.avgQuality * 100)}%` : 'N/A'}</span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button variant="lime" className="flex-1 text-xs py-2"><ShoppingBag className="w-3 h-3" /> Order</Button>
                        <Button variant="ghost" className="text-xs py-2"><Eye className="w-3 h-3" /> Profile</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

// ====================== BUYER AI RECOMMENDATIONS PAGE ======================
const BuyerAIInsightsPage: React.FC = () => {
  const [crop, setCrop] = useState('Tomato');
  const [demand, setDemand] = useState<any>(null);
  const [price, setPrice] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runAnalysis = async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 800));
    const mockDemand = { percentageChange: crop === 'Tomato' ? 12.5 : crop === 'Onion' ? -3.2 : 5.8, season: 'Kharif 2026', region: 'Maharashtra' };
    const mockPrice = { predictedPrice: crop === 'Tomato' ? 2850 : crop === 'Onion' ? 2200 : crop === 'Pomegranate' ? 6800 : 4500, confidence: 0.87, trend: 'UP' };
    setDemand(mockDemand);
    setPrice(mockPrice);
    setLoading(false);
  };

  useEffect(() => { runAnalysis(); }, [crop]);

  return (
    <DashboardLayout role="buyer">
      <h1 className="font-display font-bold text-2xl text-foreground">AI Recommendations</h1>
      <p className="text-foreground-secondary text-sm">Procurement intelligence powered by marketplace data.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {crops.map((c) => <button key={c} onClick={() => setCrop(c)} className={`px-4 py-2 rounded-full text-sm ${crop === c ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{c}</button>)}
      </div>

      {loading && <Loading text="Analyzing market data..." />}
      {error && <ErrorState message={error} onRetry={runAnalysis} />}

      {!loading && !error && (
        <div className="grid sm:grid-cols-3 gap-4 mt-5">
          <div className="rounded-2xl bg-white border border-border p-5">
            <div className="text-[11px] text-foreground-secondary">Demand Trend</div>
            <div className={`text-2xl font-display font-extrabold ${((demand?.percentageChange ?? 0) >= 0 ? 'text-green-600' : 'text-red-500')}`}>
              {demand?.percentageChange != null ? `${demand.percentageChange >= 0 ? '+' : ''}${demand.percentageChange}%` : '--'}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-border p-5">
            <div className="text-[11px] text-foreground-secondary">Predicted Price</div>
            <div className="text-2xl font-display font-extrabold text-brand-deep">₹{price?.predictedPrice ?? '--'}/Qtl</div>
          </div>
          <div className="rounded-2xl bg-white border border-border p-5">
            <div className="text-[11px] text-foreground-secondary">Confidence</div>
            <div className="text-2xl font-display font-extrabold">{price?.confidence != null ? `${Math.round(price.confidence * 100)}%` : '--'}</div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== BUYER ANALYTICS PAGE ======================
const BuyerAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 400));
      setData({ totalOrders: 47, pendingOrders: 8, completedOrders: 36, totalSpending: 1248000, avgOrderValue: 26553 });
      setLoading(false);
    })();
  }, []);

  if (loading) return <DashboardLayout role="buyer"><Loading text="Loading analytics..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="buyer"><ErrorState message={error} /></DashboardLayout>;
  if (!data) return <DashboardLayout role="buyer"><Empty text="No data available." /></DashboardLayout>;

  return (
    <DashboardLayout role="buyer">
      <h1 className="font-display font-bold text-2xl text-foreground">Analytics</h1>
      <p className="text-foreground-secondary text-sm">Your procurement insights and spending summary.</p>
      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-amber-600">{data.pendingOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">In Progress</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-green-600">{data.completedOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Completed</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalSpending ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total Spent</div></div>
      </div>
    </DashboardLayout>
  );
};

// ====================== FPO DASHBOARD PAGE ======================
const FpoDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpFpo.getAnalytics().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="fpo"><Loading text="Loading FPO dashboard..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="fpo"><ErrorState message={error} /></DashboardLayout>;
  if (!data) return <DashboardLayout role="fpo"><Empty text="No data available." /></DashboardLayout>;

  return (
    <DashboardLayout role="fpo">
      <h1 className="font-display font-bold text-2xl text-foreground">FPO Dashboard</h1>
      <p className="text-foreground-secondary text-sm">Aggregate produce from farmers and fulfil buyer orders.</p>
      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalFarmers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Member Farmers</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalInventory ?? 0} KG</div><div className="text-xs text-foreground-secondary mt-1">Total Inventory</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.activeOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Active Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalRevenue ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total Revenue</div></div>
      </div>
      {data.inventoryByCrop?.length > 0 && (
        <Panel title="Inventory by Crop" className="mt-5">
          <div className="space-y-3">
            {data.inventoryByCrop.map((i: any) => (
              <div key={i.cropName} className="flex items-center gap-3">
                <div className="w-28 text-sm text-foreground-secondary">{i.cropName}</div>
                <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-brand-fresh rounded-full" style={{ width: `${Math.min(100, (i.available / Math.max(1, data.totalInventory)) * 100)}%` }} />
                </div>
                <div className="w-20 text-right font-mono text-sm text-foreground">{i.available} KG</div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO FARMERS PAGE ======================
const FpoFarmersPage: React.FC = () => {
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addCode, setAddCode] = useState('');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setFarmers(MOCK_FPO_FARMERS);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addFarmer = async () => {
    if (!addCode.trim()) return;
    setAdding(true);
    await new Promise((r) => setTimeout(r, 400));
    setAdding(false);
    setAddCode('');
    setFarmers((prev) => [...prev, { id: `FF${Date.now()}`, user: { name: `Farmer ${addCode}`, email: `${addCode}@example.com` }, village: 'Nashik', district: 'Nashik', produce: [] }]);
  };

  const removeFarmer = async (id: string) => {
    await new Promise((r) => setTimeout(r, 200));
    setFarmers((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Farmers</h1><p className="text-foreground-secondary text-sm">Manage your member farmers.</p></div>
      </div>

      <Panel title="Add Farmer by Code" className="mt-5">
        <div className="flex gap-2">
          <input value={addCode} onChange={(e) => setAddCode(e.target.value)} placeholder="Enter farmer code (e.g. FRM-001)"
            className="flex-1 h-11 px-4 rounded-full border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh" />
          <Button onClick={addFarmer} loading={adding} variant="lime"><Plus className="w-4 h-4" /> Add</Button>
        </div>
      </Panel>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Name</th><th className="py-3 px-4">Location</th><th className="py-3 px-4">Crops</th><th className="py-3 px-4">Listings</th><th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {farmers.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-foreground-secondary">No farmers yet. Add farmers by their code.</td></tr>
               : farmers.map((f: any) => (
                  <tr key={f.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{f.user?.name || f.id}</td>
                    <td className="py-3 px-4 text-foreground-secondary text-xs">{f.village || ''}, {f.district || ''}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(f.produce || []).slice(0, 2).map((p: any) => (
                          <span key={p.id} className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">{p.cropName}</span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">{f.produce?.length || 0}</td>
                    <td className="py-3 px-4">
                      <Button variant="danger" onClick={() => removeFarmer(f.id)} className="text-xs py-1.5">
                        <Trash2 className="w-3 h-3" /> Remove
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO INVENTORY PAGE ======================
const FpoInventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setInventory(MOCK_FPO_INVENTORY);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <DashboardLayout role="fpo">
      <h1 className="font-display font-bold text-2xl text-foreground">Inventory</h1>
      <p className="text-foreground-secondary text-sm">Aggregated produce inventory from all member farmers.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Crop</th><th className="py-3 px-4">Available (KG)</th><th className="py-3 px-4">Reserved (KG)</th><th className="py-3 px-4">Sold (KG)</th><th className="py-3 px-4">Price</th><th className="py-3 px-4">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {inventory.length === 0 ? <tr><td colSpan={6} className="py-6 text-center text-foreground-secondary">No inventory. Add produce through aggregation.</td></tr>
               : inventory.map((i: any) => (
                  <tr key={i.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{i.cropName}</td>
                    <td className="py-3 px-4 font-mono text-green-600">{i.available?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-amber-600">{i.reserved?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-red-500">{i.sold?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono text-brand-deep">₹{i.pricePerKg}/kg</td>
                    <td className="py-3 px-4 font-mono font-semibold">{(i.available + i.reserved + i.sold)?.toLocaleString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO AGGREGATION PAGE ======================
const FpoAggregationPage: React.FC = () => {
  const [batches, setBatches] = useState<any[]>([]);
  const [crops, setCrops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setBatches(MOCK_FPO_BATCHES);
    setLoading(false);
  }, []);

  const loadCrops = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 200));
    setCrops([{ id: 'C001', name: 'Tomato', category: 'Vegetable' }, { id: 'C002', name: 'Onion', category: 'Vegetable' }, { id: 'C003', name: 'Pomegranate', category: 'Fruit' }, { id: 'C004', name: 'Wheat', category: 'Cereal' }, { id: 'C005', name: 'Soybean', category: 'Oilseed' }]);
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (showCreate) loadCrops(); }, [showCreate, loadCrops]);

  const createBatch = async () => {
    if (!selectedCrop) return;
    setCreating(true);
    await new Promise((r) => setTimeout(r, 400));
    setCreating(false);
    setShowCreate(false);
    setSelectedCrop(null);
    setBatches((prev) => [...prev, { id: `B${Date.now()}`, cropName: selectedCrop.name, totalQuantity: 0, status: 'PROCESSING', items: [] }]);
  };

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Stock Hub</h1><p className="text-foreground-secondary text-sm">Aggregate farmer produce and manage inventory in one place.</p></div>
        <Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> New Batch</Button>
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="space-y-3 mt-5">
          {batches.length === 0 ? <Empty text="No aggregation batches yet. Create your first batch." />
           : batches.map((b: any) => (
              <div key={b.id} className="rounded-2xl border border-border bg-white p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-foreground">{b.cropName}</div>
                    <div className="text-xs text-foreground-secondary mt-0.5">
                      Total: {b.totalQuantity} KG · {b.items?.length || 0} farmers ·{' '}
                      <StatusBadge status={b.status} />
                    </div>
                  </div>
                </div>
                {b.items?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {b.items.map((it: any) => (
                      <span key={it.id} className="px-2 py-0.5 rounded-full bg-brand-subtle text-brand-deep text-[10px]">
                        {it.quantity} KG
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => { setShowCreate(false); setSelectedCrop(null); }} title="Create Aggregation Batch">
        <div className="space-y-3">
          <Field label="Select Crop">
            <select value={selectedCrop?.id || ''} onChange={(e) => { const c = crops.find((x) => x.id === e.target.value); setSelectedCrop(c || null); }} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
              <option value="">Choose a crop...</option>
              {crops.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.category})</option>)}
            </select>
          </Field>
          <Button onClick={createBatch} loading={creating} disabled={!selectedCrop} className="w-full" variant="lime">Create Batch</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

// ====================== FPO ORDERS PAGE ======================
const FpoOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const MOCK_FPO_ORDERS = [
    { id: 'ORD-FPO-001', items: [{ produce: { cropName: 'Tomato' }, quantity: 3000 }], totalAmount: 85500, status: 'DELIVERED', buyer: { name: 'FreshRoots Retail' }, deliveryLocation: 'Mumbai, Maharashtra', createdAt: '2026-08-10', deliveredAt: '2026-08-13' },
    { id: 'ORD-FPO-002', items: [{ produce: { cropName: 'Onion' }, quantity: 2000 }], totalAmount: 44000, status: 'SHIPPED', buyer: { name: 'FoodMart India' }, deliveryLocation: 'Pune, Maharashtra', createdAt: '2026-08-18' },
    { id: 'ORD-FPO-003', items: [{ produce: { cropName: 'Tomato' }, quantity: 1500 }, { produce: { cropName: 'Pomegranate' }, quantity: 500 }], totalAmount: 78500, status: 'PENDING', buyer: { name: 'Zomato Fresh' }, deliveryLocation: 'Mumbai, Maharashtra', createdAt: '2026-08-23' },
    { id: 'ORD-FPO-004', items: [{ produce: { cropName: 'Soybean' }, quantity: 5000 }], totalAmount: 240000, status: 'CONFIRMED', buyer: { name: 'NutriFoods Corp' }, deliveryLocation: 'Surat, Gujarat', createdAt: '2026-08-22' },
  ];

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    const data = statusFilter !== 'All' ? MOCK_FPO_ORDERS.filter((o) => o.status === statusFilter) : MOCK_FPO_ORDERS;
    setOrders(data);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleAction = async (id: string, action: string) => {
    setActionLoading(id);
    await new Promise((r) => setTimeout(r, 400));
    const statusMap: any = { accept: 'CONFIRMED', reject: 'CANCELLED', ship: 'SHIPPED' };
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: statusMap[action] || o.status } : o));
    setActionLoading(null);
  };

  return (
    <DashboardLayout role="fpo">
      <h1 className="font-display font-bold text-2xl text-foreground">Orders</h1>
      <p className="text-foreground-secondary text-sm">Fulfil buyer orders by allocating from your inventory.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {['All', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-2 rounded-full text-sm ${statusFilter === s ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{s}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={loadOrders} />}

      {!loading && !error && (
        <div className="space-y-3 mt-5">
          {orders.length === 0 ? <Empty text="No orders." />
           : orders.map((o: any) => (
              <div key={o.id} className="rounded-2xl border border-border bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-semibold text-brand-deep text-sm">{o.id}<span className="ml-2"><StatusBadge status={o.status} /></span></div>
                  <div className="text-sm text-foreground mt-1">{o.items?.map((it: any) => `${it.quantity} KG ${it.produce?.cropName || 'Unknown'}`).join(', ')}</div>
                  <div className="text-[11px] text-foreground-muted mt-0.5">Buyer: {o.buyer?.name || 'N/A'} · ₹{o.totalAmount?.toLocaleString()}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {o.status === 'PENDING' && (
                    <>
                      <Button variant="lime" onClick={() => handleAction(o.id, 'accept')} disabled={actionLoading === o.id} loading={actionLoading === o.id}>
                        <Check className="w-3.5 h-3.5" /> Accept
                      </Button>
                      <Button variant="danger" onClick={() => handleAction(o.id, 'reject')} disabled={actionLoading === o.id}>
                        <X className="w-3.5 h-3.5" /> Reject
                      </Button>
                    </>
                  )}
                  {['CONFIRMED', 'PROCESSING', 'PACKED', 'READY_FOR_PICKUP'].includes(o.status) && (
                    <Button onClick={() => handleAction(o.id, 'ship')} disabled={actionLoading === o.id} loading={actionLoading === o.id}>
                      <Truck className="w-3.5 h-3.5" /> Ship
                    </Button>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO SETTLEMENTS PAGE ======================
const FpoSettlementsPage: React.FC = () => {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'payouts' | 'commission' | 'history'>('payouts');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setSettlements(MOCK_SETTLEMENTS);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalPaid = settlements.filter((s: any) => s.status === 'PAID').reduce((s, st) => s + (st.amount || 0), 0);
  const totalPending = settlements.filter((s: any) => s.status === 'PENDING').reduce((s, st) => s + (st.amount || 0), 0);
  const totalCommission = settlements.reduce((s, st) => s + (st.commission || 0), 0);

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Farmer Settlements</h1><p className="text-foreground-secondary text-sm">Track payments to farmers and FPO commission earnings.</p></div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-green-600">₹{totalPaid.toLocaleString()}</div>
          <div className="text-xs text-foreground-secondary mt-1">Total Paid</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-amber-600">₹{totalPending.toLocaleString()}</div>
          <div className="text-xs text-foreground-secondary mt-1">Pending Payouts</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">₹{totalCommission.toLocaleString()}</div>
          <div className="text-xs text-foreground-secondary mt-1">FPO Commission</div>
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        {([['payouts', 'Farmer Payouts'], ['commission', 'Commission'], ['history', 'History']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          {tab === 'payouts' && (
            <div className="mt-5 rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                    <th className="py-3 px-4">Farmer</th><th className="py-3 px-4">Crop</th><th className="py-3 px-4">Quantity (KG)</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {settlements.length === 0 ? <tr><td colSpan={6} className="py-6 text-center text-foreground-secondary">No settlements yet.</td></tr>
                   : settlements.map((s: any, i: number) => (
                      <tr key={s.farmer?.id || `s-${i}`} className="hover:bg-background-secondary/30 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">{s.farmer?.name || 'N/A'}</td>
                        <td className="py-3 px-4 text-foreground-secondary text-xs">{s.cropName || 'Mixed'}</td>
                        <td className="py-3 px-4 font-mono">{s.quantity ?? 0}</td>
                        <td className="py-3 px-4 font-mono text-brand-deep font-semibold">₹{s.amount?.toLocaleString() || 0}</td>
                        <td className="py-3 px-4"><StatusBadge status={s.status || 'PENDING'} /></td>
                        <td className="py-3 px-4 text-foreground-muted text-xs">{s.dueDate ? new Date(s.dueDate).toLocaleDateString() : '--'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'commission' && (
            <div className="mt-5 space-y-4">
              <Panel title="Commission Summary">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-border bg-white p-4 text-center">
                    <div className="text-xs text-foreground-muted uppercase tracking-wider">Total Commission</div>
                    <div className="text-2xl font-display font-extrabold text-brand-deep mt-1">₹{totalCommission.toLocaleString()}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-white p-4 text-center">
                    <div className="text-xs text-foreground-muted uppercase tracking-wider">Commission Rate</div>
                    <div className="text-2xl font-display font-extrabold text-brand-deep mt-1">5%</div>
                  </div>
                  <div className="rounded-xl border border-border bg-white p-4 text-center">
                    <div className="text-xs text-foreground-muted uppercase tracking-wider">Avg per Settlement</div>
                    <div className="text-2xl font-display font-extrabold text-brand-deep mt-1">₹{settlements.length > 0 ? Math.round(totalCommission / settlements.length).toLocaleString() : 0}</div>
                  </div>
                </div>
              </Panel>
              <Panel title="Commission by Crop">
                <div className="space-y-3">
                  {(['Tomato', 'Onion', 'Pomegranate', 'Soybean'] as const).map((c) => {
                    const cropTotal = settlements.filter((s) => s.cropName === c).reduce((s, st) => s + (st.commission || 0), 0);
                    return (
                      <div key={c} className="flex items-center gap-3">
                        <div className="w-20 text-sm text-foreground-secondary">{c}</div>
                        <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-brand-deep rounded-full" style={{ width: `${totalCommission > 0 ? (cropTotal / totalCommission) * 100 : 0}%` }} />
                        </div>
                        <div className="w-20 text-right font-mono text-sm text-foreground">₹{cropTotal.toLocaleString()}</div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            </div>
          )}

          {tab === 'history' && (
            <div className="mt-5 space-y-3">
              {settlements.filter((s) => s.status === 'PAID').map((s: any) => (
                <div key={s.id} className="rounded-2xl border border-border bg-white p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Check className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-foreground">{s.farmer?.name}</div>
                    <div className="text-xs text-foreground-secondary">{s.cropName} · {s.quantity} KG · ₹{s.amount?.toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={s.status} />
                    <div className="text-[10px] text-foreground-muted mt-0.5">{s.paidAt ? new Date(s.paidAt).toLocaleDateString() : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN DASHBOARD PAGE ======================
const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getOverview().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="admin"><Loading text="Loading overview..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="admin"><ErrorState message={error} /></DashboardLayout>;
  if (!data) return <DashboardLayout role="admin"><Empty text="No data available." /></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Admin Dashboard</h1>
      <p className="text-foreground-secondary text-sm">Platform-wide oversight and management.</p>
      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalUsers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Users</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalFarmers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Farmers</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalGMV ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total GMV</div></div>
      </div>
    </DashboardLayout>
  );
};

// ====================== ADMIN USERS PAGE ======================
const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const resp = await httpAdmin.getUsers({ role: roleFilter !== 'All' ? roleFilter : undefined });
    setLoading(false);
    if (!resp.success) { setError(resp.message); return; }
    setUsers(resp.data.users || []);
  }, [roleFilter]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await httpAdmin.updateUserStatus(id, status);
    load();
  };

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Users</h1>
      <p className="text-foreground-secondary text-sm">Manage all platform users and their roles.</p>

      <div className="flex gap-2 mt-4 flex-wrap">
        {['All', 'FARMER', 'BUYER', 'FPO', 'ADMIN'].map((r) => (
          <button key={r} onClick={() => setRoleFilter(r)} className={`px-4 py-2 rounded-full text-sm ${roleFilter === r ? 'bg-brand-deep text-white' : 'bg-white border border-border'}`}>{r}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {users.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-foreground-secondary">No users found.</td></tr>
               : users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-3 px-4 text-foreground-secondary">{u.email}</td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[11px] font-bold">{u.role}</span></td>
                    <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                    <td className="py-3 px-4">
                      {u.status === 'ACTIVE' && u.role !== 'ADMIN' ? (
                        <Button variant="danger" onClick={() => updateStatus(u.id, 'SUSPENDED')} className="text-xs py-1.5">Suspend</Button>
                      ) : u.status === 'SUSPENDED' ? (
                        <Button variant="lime" onClick={() => updateStatus(u.id, 'ACTIVE')} className="text-xs py-1.5">Activate</Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN FARMERS PAGE ======================
const AdminFarmersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 400));
      setData({ totalFarmers: MOCK_FPO_FARMERS.length, totalInventory: MOCK_FPO_INVENTORY.reduce((s, i) => s + i.available + i.reserved + i.sold, 0), activeOrders: 3, totalRevenue: 458000, inventoryByCrop: MOCK_FPO_INVENTORY.map((i) => ({ cropName: i.cropName, available: i.available })) });
      setLoading(false);
    })();
  }, []);

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Farmers</h1>
      <p className="text-foreground-secondary text-sm">All registered farmers on the platform.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {users.length === 0 ? <tr><td colSpan={4} className="py-6 text-center text-foreground-secondary">No farmers.</td></tr>
               : users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-3 px-4 text-foreground-secondary">{u.email}</td>
                    <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN ORDERS PAGE ======================
const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getOrders().then((r) => {
      setLoading(false);
      if (r.success) setOrders(r.data.orders || []);
      else setError(r.message);
    });
  }, []);

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">All Orders</h1>
      <p className="text-foreground-secondary text-sm">Platform-wide order oversight.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Order ID</th><th className="py-3 px-4">Buyer</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {orders.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-foreground-secondary">No orders.</td></tr>
               : orders.map((o: any) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-mono font-semibold text-brand-deep">{o.id}</td>
                    <td className="py-3 px-4 text-foreground">{o.buyer?.name || o.buyerId}</td>
                    <td className="py-3 px-4 font-mono text-brand-deep">₹{o.totalAmount?.toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN PAYMENTS PAGE ======================
const AdminPaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getPayments().then((r) => {
      setLoading(false);
      if (r.success) setPayments(r.data.payments || []);
      else setError(r.message);
    });
  }, []);

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Payments</h1>
      <p className="text-foreground-secondary text-sm">All payment transactions across the platform.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Txn ID</th><th className="py-3 px-4">Order</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {payments.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-foreground-secondary">No payments.</td></tr>
               : payments.map((p: any) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-mono text-xs">{p.gatewayTxnId || p.id}</td>
                    <td className="py-3 px-4 font-mono text-xs">{p.orderId}</td>
                    <td className="py-3 px-4 font-mono text-brand-deep font-bold">₹{p.amount?.toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={p.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN VERIFICATION PAGE ======================
const AdminVerificationPage: React.FC = () => {
  const [pending, setPending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const resp = await httpAdmin.getPendingVerifications();
    setLoading(false);
    if (!resp.success) { setError(resp.message); return; }
    setPending(resp.data || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleVerify = async (id: string, action: 'approve' | 'reject') => {
    await httpAdmin.verifyFarmer(id, action);
    load();
  };

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Verification Queue</h1>
      <p className="text-foreground-secondary text-sm">Pending farmer KYC and land record verification.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="space-y-3 mt-5">
          {pending.length === 0 ? <Empty text="No pending verifications." />
           : pending.map((f: any) => (
              <div key={f.id} className="rounded-2xl border border-amber-200 bg-amber-50/30 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-foreground">{f.user?.name || f.id}</div>
                    <div className="text-xs text-foreground-secondary mt-1">{f.user?.email} · {f.user?.phone}</div>
                    <div className="text-xs text-foreground-secondary">{f.village}, {f.district}, {f.state}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="lime" onClick={() => handleVerify(f.id, 'approve')}><Check className="w-3.5 h-3.5" /> Approve</Button>
                    <Button variant="danger" onClick={() => handleVerify(f.id, 'reject')}><X className="w-3.5 h-3.5" /> Reject</Button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== BUYER TRACEABILITY PAGE ======================
const BuyerTraceabilityPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const doLookup = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setData(null);
    await new Promise((r) => setTimeout(r, 600));
    const found = MOCK_TRACE_BATCHES.find((b) => b.batchCode === code.trim());
    if (!found) { setError('Batch not found. Please check the code and try again.'); setLoading(false); return; }
    setData(found);
    setLoading(false);
  };

  return (
    <DashboardLayout role="buyer">
      <h1 className="font-display font-bold text-2xl text-foreground">Traceability</h1>
      <p className="text-foreground-secondary text-sm">Scan a QR code or enter a batch ID to verify produce origin and journey.</p>

      <Panel title="Lookup Batch" className="mt-5">
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. KNX-TMT-2026-01000"
            className="flex-1 h-11 px-4 rounded-full border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
            onKeyDown={(e) => e.key === 'Enter' && doLookup()} />
          <Button onClick={doLookup} loading={loading}><Search className="w-4 h-4" /> Lookup</Button>
        </div>
        {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
        {data && (
          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-brand-subtle border border-brand-fresh/30 p-4">
              <div className="text-[11px] font-mono uppercase text-brand-primary font-bold">Batch Code</div>
              <div className="font-mono text-lg text-foreground">{data.batchCode}</div>
              <div className="mt-2 text-sm text-foreground-secondary">Crop: {data.cropName}</div>
              <div className="text-sm text-foreground-secondary">Origin: {data.origin || 'Farm'}</div>
              <div className="text-sm text-foreground-secondary">Harvest: {data.harvestDate ? new Date(data.harvestDate).toLocaleDateString() : 'N/A'}</div>
              <div className="text-sm text-foreground-secondary">Quality: <span className="font-bold">Grade {data.qualityGrade || 'N/A'}</span></div>
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground mb-2">Journey Timeline</div>
              <div className="space-y-3">
                {(data.events || []).map((e: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-2.5 h-2.5 mt-1.5 rounded-full bg-brand-fresh shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">{e.eventType}</div>
                      <div className="text-xs text-foreground-secondary">{e.description} {e.location ? `· ${e.location}` : ''}</div>
                      <div className="text-[10px] text-foreground-muted">{e.timestamp ? new Date(e.timestamp).toLocaleString() : ''}</div>
                    </div>
                  </div>
                ))}
                {(data.events || []).length === 0 && <Empty text="No events recorded for this batch." />}
              </div>
            </div>
          </div>
        )}
      </Panel>
    </DashboardLayout>
  );
};

// ====================== BUYER MARKET PRICES PAGE ======================
const BuyerMarketPricesPage: React.FC = () => {
  const [commodity, setCommodity] = useState('Tomato');
  const [state, setState] = useState('All');
  const [prices, setPrices] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [commodities, setCommodities] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    const filtered = MOCK_MANDI_PRICES.filter((m) => (commodity === 'All' || m.commodity === commodity) && (state === 'All' || m.state === state));
    setPrices(filtered);
    setStats({ avgPrice: Math.round(filtered.reduce((s, m) => s + m.modalPrice, 0) / Math.max(1, filtered.length)), trendingUp: filtered.filter((m) => m.change > 0).length, trendingDown: filtered.filter((m) => m.change < 0).length, highDemand: filtered.filter((m) => m.demand === 'high').length });
    setCommodities([...new Set(MOCK_MANDI_PRICES.map((m) => m.commodity))]);
    setStates([...new Set(MOCK_MANDI_PRICES.map((m) => m.state))]);
    setLoading(false);
  }, [commodity, state]);

  useEffect(() => { load(); }, [load]);

  return (
    <DashboardLayout role="buyer">
      <h1 className="font-display font-bold text-2xl text-foreground">Live Mandi Prices</h1>
      <p className="text-foreground-secondary text-sm">Real-time agricultural commodity prices from mandis across India.</p>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <div className="rounded-xl border border-border bg-white p-3">
            <div className="text-[11px] text-foreground-muted uppercase tracking-wider">Avg Price</div>
            <div className="text-xl font-bold font-mono text-brand-deep">₹{stats.avgPrice?.toLocaleString()}</div>
            <div className="text-[11px] text-foreground-muted">per quintal</div>
          </div>
          <div className="rounded-xl border border-border bg-white p-3">
            <div className="text-[11px] text-foreground-muted uppercase tracking-wider">Trending Up</div>
            <div className="text-xl font-bold font-mono text-green-600">{stats.trendingUp}</div>
            <div className="text-[11px] text-green-600">commodities</div>
          </div>
          <div className="rounded-xl border border-border bg-white p-3">
            <div className="text-[11px] text-foreground-muted uppercase tracking-wider">Trending Down</div>
            <div className="text-xl font-bold font-mono text-red-500">{stats.trendingDown}</div>
            <div className="text-[11px] text-red-500">commodities</div>
          </div>
          <div className="rounded-xl border border-border bg-white p-3">
            <div className="text-[11px] text-foreground-muted uppercase tracking-wider">High Demand</div>
            <div className="text-xl font-bold font-mono text-amber-600">{stats.highDemand}</div>
            <div className="text-[11px] text-amber-600">commodities</div>
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-4 flex-wrap">
        <select value={commodity} onChange={(e) => setCommodity(e.target.value)} className="h-10 px-3 rounded-full border border-border bg-white text-sm">
          <option value="All">All Commodities</option>
          {commodities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={state} onChange={(e) => setState(e.target.value)} className="h-10 px-3 rounded-full border border-border bg-white text-sm">
          <option value="All">All States</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Commodity</th>
                <th className="py-3 px-4">State / District</th>
                <th className="py-3 px-4">Market</th>
                <th className="py-3 px-4">Min</th>
                <th className="py-3 px-4">Max</th>
                <th className="py-3 px-4">Modal</th>
                <th className="py-3 px-4">Change</th>
                <th className="py-3 px-4">Demand</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {prices.length === 0 ? <tr><td colSpan={8} className="py-8 text-center text-foreground-secondary">No price data available for selected filters.</td></tr>
               : prices.map((m: any, i: number) => (
                  <tr key={i} className="hover:bg-background-secondary/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-foreground">{m.commodity}</div>
                      <div className="text-[10px] text-foreground-muted">{m.variety}</div>
                    </td>
                    <td className="py-3 px-4 text-foreground-secondary">{m.state}<br/><span className="text-[10px]">{m.district}</span></td>
                    <td className="py-3 px-4 font-medium">{m.market}</td>
                    <td className="py-3 px-4 font-mono">₹{m.minPrice?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono">₹{m.maxPrice?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-mono font-bold text-brand-deep">₹{m.modalPrice?.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${m.change >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                        {m.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {m.change >= 0 ? '+' : ''}{m.change}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${m.demand === 'high' ? 'bg-amber-50 text-amber-700' : m.demand === 'medium' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}>
                        {m.demand?.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO ANALYTICS PAGE ======================
const FpoAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpFpo.getAnalytics().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="fpo"><Loading text="Loading analytics..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="fpo"><ErrorState message={error} /></DashboardLayout>;
  if (!data) return <DashboardLayout role="fpo"><Empty text="No analytics data available." /></DashboardLayout>;

  return (
    <DashboardLayout role="fpo">
      <h1 className="font-display font-bold text-2xl text-foreground">Analytics</h1>
      <p className="text-foreground-secondary text-sm">FPO performance insights and farmer supply analytics.</p>
      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalFarmers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Member Farmers</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalInventory ?? 0} KG</div><div className="text-xs text-foreground-secondary mt-1">Total Inventory</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.activeOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Active Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalRevenue ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Revenue</div></div>
      </div>
      {data.inventoryByCrop?.length > 0 && (
        <Panel title="Inventory Distribution" className="mt-5">
          <div className="space-y-3">
            {data.inventoryByCrop.map((i: any) => (
              <div key={i.cropName} className="flex items-center gap-3">
                <div className="w-28 text-sm text-foreground-secondary">{i.cropName}</div>
                <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-brand-fresh rounded-full" style={{ width: `${Math.min(100, (i.available / Math.max(1, data.totalInventory)) * 100)}%` }} />
                </div>
                <div className="w-20 text-right font-mono text-sm text-foreground">{i.available} KG</div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO BUYERS PAGE ======================
const FpoBuyersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 400));
      setOrders(MOCK_FPO_ORDERS);
      setLoading(false);
    })();
  }, []);

  return (
    <DashboardLayout role="fpo">
      <h1 className="font-display font-bold text-2xl text-foreground">Buyers</h1>
      <p className="text-foreground-secondary text-sm">Buyer orders received and their status.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Buyer</th><th className="py-3 px-4">Order ID</th><th className="py-3 px-4">Amount</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {orders.length === 0 ? <tr><td colSpan={5} className="py-6 text-center text-foreground-secondary">No buyer orders yet.</td></tr>
               : orders.map((o: any) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{o.buyer?.name || o.buyerId}</td>
                    <td className="py-3 px-4 font-mono text-xs text-brand-deep">{o.id}</td>
                    <td className="py-3 px-4 font-mono">₹{o.totalAmount?.toLocaleString()}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO LOGISTICS PAGE ======================
const FpoLogisticsPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'active' | 'delivered' | 'partners'>('active');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    (async () => {
      await new Promise((r) => setTimeout(r, 400));
      setOrders(MOCK_FPO_ORDERS);
      setLoading(false);
    })();
  }, []);

  const activeShipments = orders.filter((o: any) => ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'PROCESSING', 'PACKED'].includes(o.status));
  const deliveredOrders = orders.filter((o: any) => ['DELIVERED', 'COMPLETED'].includes(o.status));
  const transportPartners = [
    { name: 'AgriFresh Transport', phone: '+91 98765 43210', vehicles: 12, rating: 4.7 },
    { name: 'Kisan Logistics', phone: '+91 87654 32109', vehicles: 8, rating: 4.3 },
    { name: 'FastHaul Cargo', phone: '+91 76543 21098', vehicles: 15, rating: 4.5 },
  ];

  const getETA = (order: any) => {
    const days = Math.floor(Math.random() * 3) + 1;
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString();
  };

  const getTimeline = (order: any) => [
    { step: 'Order Confirmed', done: true, time: order.createdAt },
    { step: 'Processing', done: ['PROCESSING', 'PACKED', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status), time: null },
    { step: 'Packed & Ready', done: ['PACKED', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status), time: null },
    { step: 'Shipped', done: ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status), time: null },
    { step: 'In Transit', done: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status), time: null },
    { step: 'Delivered', done: order.status === 'DELIVERED' || order.status === 'COMPLETED', time: null },
  ];

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Logistics</h1><p className="text-foreground-secondary text-sm">Active shipments, delivery tracking, and transport partner management.</p></div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{activeShipments.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Active Shipments</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{deliveredOrders.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Delivered</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{transportPartners.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Transport Partners</div>
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        {([['active', 'Active Shipments'], ['delivered', 'Delivered'], ['partners', 'Transport Partners']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}

      {!loading && !error && (
        <>
          {tab === 'active' && (
            <div className="mt-5 space-y-4">
              {activeShipments.length === 0 ? <Empty text="No active shipments." />
               : activeShipments.map((o: any) => {
                  const timeline = getTimeline(o);
                  return (
                    <div key={o.id} className="rounded-2xl border border-border bg-white p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-mono text-sm text-brand-deep font-semibold">{o.id}</div>
                          <div className="text-sm text-foreground mt-0.5">{o.items?.map((it: any) => `${it.quantity} KG ${it.produce?.cropName || ''}`).join(', ')}</div>
                          <div className="text-xs text-foreground-muted mt-0.5">{o.deliveryLocation || 'Delivery location'}</div>
                        </div>
                        <div className="text-right">
                          <StatusBadge status={o.shipment?.status || o.status} />
                          <div className="text-xs text-foreground-muted mt-1">ETA: {getETA(o)}</div>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="flex items-center gap-1">
                          {timeline.map((step, i) => (
                            <React.Fragment key={step.step}>
                              <div className={`flex flex-col items-center ${i > 0 ? 'ml-1' : ''}`}>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${step.done ? 'bg-brand-fresh text-white' : 'bg-border text-foreground-muted'}`}>
                                  {step.done ? '✓' : i + 1}
                                </div>
                                <div className="text-[9px] text-foreground-muted mt-0.5 text-center leading-tight">{step.step}</div>
                              </div>
                              {i < timeline.length - 1 && <div className={`flex-1 h-0.5 mt-[-12px] ${timeline[i + 1].done ? 'bg-brand-fresh' : 'bg-border'}`} style={{ minWidth: 8 }} />}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                      {o.shipment?.partner && (
                        <div className="mt-2 flex items-center gap-2 p-2 rounded-lg bg-background-secondary/50">
                          <Truck className="w-3.5 h-3.5 text-foreground-muted" />
                          <span className="text-xs text-foreground-secondary">{o.shipment.partner}</span>
                          <span className="text-xs text-foreground-muted ml-auto">{o.shipment.vehicleNo || 'TN 01 AB 1234'}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {tab === 'delivered' && (
            <div className="mt-5 space-y-3">
              {deliveredOrders.length === 0 ? <Empty text="No delivered orders yet." />
               : deliveredOrders.slice(0, 10).map((o: any) => (
                  <div key={o.id} className="rounded-2xl border border-border bg-white p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-mono text-sm text-brand-deep">{o.id}</div>
                      <div className="text-xs text-foreground-secondary">{o.items?.map((it: any) => `${it.quantity} KG ${it.produce?.cropName}`).join(', ')}</div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={o.status} />
                      <div className="text-[10px] text-foreground-muted mt-0.5">{o.deliveredAt ? new Date(o.deliveredAt).toLocaleDateString() : new Date(o.updatedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {tab === 'partners' && (
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {transportPartners.map((p: any) => (
                <div key={p.name} className="rounded-2xl border border-border bg-white p-4">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-full bg-brand-subtle flex items-center justify-center">
                      <Truck className="w-5 h-5 text-brand-deep" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[11px] font-semibold">Active</span>
                  </div>
                  <div className="font-semibold text-foreground mt-3">{p.name}</div>
                  <div className="text-xs text-foreground-secondary mt-0.5">{p.vehicles} vehicles</div>
                  <div className="flex items-center gap-1 mt-2">
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <div key={s} className={`w-3 h-3 rounded-full ${s <= Math.round(p.rating) ? 'bg-brand-fresh' : 'bg-border'}`} />
                      ))}
                    </div>
                    <span className="text-[10px] text-foreground-muted">{p.rating}</span>
                  </div>
                  <div className="text-xs text-foreground-muted mt-2">{p.phone}</div>
                  <Button variant="lime" className="w-full mt-3 text-xs py-2"><Phone className="w-3 h-3" /> Contact</Button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

// ====================== FPO PROCUREMENT PAGE ======================
const FpoProcurementPage: React.FC = () => {
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState<any>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [farmerCode, setFarmerCode] = useState('');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setFarmers(MOCK_FPO_FARMERS);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const addFarmer = async () => {
    if (!farmerCode.trim()) return;
    setAdding(true);
    await new Promise((r) => setTimeout(r, 400));
    setAdding(false);
    setFarmerCode('');
    setShowAdd(false);
    setFarmers((prev) => [...prev, { id: `FF${Date.now()}`, user: { name: `Farmer ${farmerCode}`, email: `${farmerCode}@example.com` }, village: 'Nashik', district: 'Nashik', produce: [] }]);
  };

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Procurement</h1><p className="text-foreground-secondary text-sm">Manage farmer relationships and coordinate produce collection.</p></div>
        <Button onClick={() => setShowAdd(true)}><Plus className="w-4 h-4" /> Add Farmer</Button>
      </div>

      <Panel title="AI Recommendations" className="mt-5">
        <Recommendation text="Tomato demand is expected to rise by 18% in Nashik region. Consider reaching out to farmers with tomato crops for early procurement." />
      </Panel>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Farmer</th><th className="py-3 px-4">Location</th><th className="py-3 px-4">Active Crops</th><th className="py-3 px-4">Listings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {farmers.length === 0 ? <tr><td colSpan={4} className="py-6 text-center text-foreground-secondary">No farmers in your network. Add farmers by their code.</td></tr>
               : farmers.map((f: any) => (
                  <tr key={f.id} className="cursor-pointer hover:bg-background-secondary/40" onClick={() => setSelectedFarmer(f)}>
                    <td className="py-3 px-4 font-medium text-foreground">{f.user?.name || f.id}</td>
                    <td className="py-3 px-4 text-foreground-secondary text-xs">{f.village || ''}, {f.district || ''}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {(f.produce || []).slice(0, 2).map((p: any) => (
                          <span key={p.id} className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">{p.cropName}</span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">{f.produce?.length || 0}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Farmer to Network">
        <div className="space-y-3">
          <p className="text-sm text-foreground-secondary">Enter the farmer's registration code to add them to your FPO network.</p>
          <Field label="Farmer Code">
            <input value={farmerCode} onChange={(e) => setFarmerCode(e.target.value)} placeholder="e.g. FRM-001"
              className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
          </Field>
          <Button onClick={addFarmer} loading={adding} className="w-full" variant="lime">Add Farmer</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

// ====================== ADMIN FPOs PAGE ======================
const AdminFposPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getUsers({ role: 'FPO' }).then((r) => {
      setLoading(false);
      if (r.success) setUsers(r.data.users || []);
      else setError(r.message);
    });
  }, []);

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">FPOs</h1>
      <p className="text-foreground-secondary text-sm">All registered FPOs on the platform.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {users.length === 0 ? <tr><td colSpan={4} className="py-6 text-center text-foreground-secondary">No FPOs registered.</td></tr>
               : users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-3 px-4 text-foreground-secondary">{u.email}</td>
                    <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN BUYERS PAGE ======================
const AdminBuyersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getUsers({ role: 'BUYER' }).then((r) => {
      setLoading(false);
      if (r.success) setUsers(r.data.users || []);
      else setError(r.message);
    });
  }, []);

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Buyers</h1>
      <p className="text-foreground-secondary text-sm">All registered buyers on the platform.</p>

      {loading && <Loading />}
      {error && <ErrorState message={error} />}
      {!loading && !error && (
        <div className="mt-5 rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                <th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Status</th><th className="py-3 px-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {users.length === 0 ? <tr><td colSpan={4} className="py-6 text-center text-foreground-secondary">No buyers registered.</td></tr>
               : users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium text-foreground">{u.name}</td>
                    <td className="py-3 px-4 text-foreground-secondary">{u.email}</td>
                    <td className="py-3 px-4"><StatusBadge status={u.status} /></td>
                    <td className="py-3 px-4 text-foreground-muted text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

// ====================== ADMIN PRODUCE PAGE ======================
const AdminProducePage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getOverview().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="admin"><Loading text="Loading..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="admin"><ErrorState message={error} /></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Produce</h1>
      <p className="text-foreground-secondary text-sm">All marketplace produce listings across the platform.</p>

      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalListings ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Listings</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-green-600">{data.activeListings ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Active</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-red-500">{data.soldOut ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Sold Out</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalQuantity ?? 0} KG</div><div className="text-xs text-foreground-secondary mt-1">Total Qty</div></div>
      </div>
    </DashboardLayout>
  );
};

// ====================== ADMIN ANALYTICS PAGE ======================
const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getOverview().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="admin"><Loading text="Loading analytics..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="admin"><ErrorState message={error} /></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Platform Analytics</h1>
      <p className="text-foreground-secondary text-sm">Aggregated insights across all platform activity.</p>

      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalUsers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Users</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalListings ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Listings</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalGMV ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total GMV</div></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-5">
        <Panel title="Users by Role">
          <div className="space-y-3">
            {[
              { label: 'Farmers', value: data.totalFarmers ?? 0, color: 'bg-green-500' },
              { label: 'Buyers', value: data.totalBuyers ?? 0, color: 'bg-blue-500' },
              { label: 'FPOs', value: data.totalFpos ?? 0, color: 'bg-purple-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-24 text-sm text-foreground-secondary">{item.label}</div>
                <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${Math.min(100, (item.value / Math.max(1, data.totalUsers)) * 100)}%` }} />
                </div>
                <div className="w-16 text-right font-mono text-sm text-foreground">{item.value}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Order Status Distribution">
          <div className="space-y-3">
            {[
              { label: 'Pending', value: data.pendingOrders ?? 0, color: 'bg-amber-500' },
              { label: 'Completed', value: data.completedOrders ?? 0, color: 'bg-green-500' },
              { label: 'Active', value: data.activeOrders ?? 0, color: 'bg-blue-500' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-24 text-sm text-foreground-secondary">{item.label}</div>
                <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${Math.min(100, (item.value / Math.max(1, data.totalOrders)) * 100)}%` }} />
                </div>
                <div className="w-16 text-right font-mono text-sm text-foreground">{item.value}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </DashboardLayout>
  );
};

// ====================== ADMIN REPORTS PAGE ======================
const AdminReportsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    httpAdmin.getOverview().then((r) => {
      setLoading(false);
      if (r.success) setData(r.data);
      else setError(r.message);
    });
  }, []);

  if (loading) return <DashboardLayout role="admin"><Loading text="Loading reports..." /></DashboardLayout>;
  if (error) return <DashboardLayout role="admin"><ErrorState message={error} /></DashboardLayout>;

  return (
    <DashboardLayout role="admin">
      <h1 className="font-display font-bold text-2xl text-foreground">Platform Reports</h1>
      <p className="text-foreground-secondary text-sm">Platform-wide operational summary.</p>

      <div className="grid sm:grid-cols-4 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalFarmers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Farmers</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalFpos ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">FPOs</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">{data.totalBuyers ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Buyers</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-2xl font-display font-extrabold text-brand-deep">₹{((data.totalGMV ?? 0) / 100000).toFixed(2)}L</div><div className="text-xs text-foreground-secondary mt-1">Total GMV</div></div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-lg font-display font-bold text-brand-deep">{data.totalOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Total Orders</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-lg font-display font-bold text-green-600">{data.completedOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Completed</div></div>
        <div className="rounded-2xl bg-white border border-border p-5"><div className="text-lg font-display font-bold text-amber-600">{data.pendingOrders ?? 0}</div><div className="text-xs text-foreground-secondary mt-1">Pending</div></div>
      </div>
    </DashboardLayout>
  );
};

// ====================== FPO PRODUCE PAGE ======================
const FpoProducePage: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'overview' | 'quality' | 'listings'>('overview');
  const [listings, setListings] = useState<any[]>([]);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [gradeForm, setGradeForm] = useState({ grade: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setInventory(MOCK_FPO_INVENTORY);
    setListings(MOCK_MARKETPLACE_LISTINGS.filter((l) => l.fpoId));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalValue = inventory.reduce((s, i) => s + ((i.available || 0) * (i.pricePerKg || 0)), 0);

  return (
    <DashboardLayout role="fpo">
      <div className="flex items-end justify-between">
        <div><h1 className="font-display font-bold text-2xl text-foreground">Produce</h1><p className="text-foreground-secondary text-sm">Manage aggregated inventory, quality grading, and marketplace listings.</p></div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{inventory.reduce((s, i) => s + (i.available || 0), 0).toLocaleString()}</div>
          <div className="text-xs text-foreground-secondary mt-1">Total Available KG</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">{inventory.length}</div>
          <div className="text-xs text-foreground-secondary mt-1">Crop Types</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-5">
          <div className="text-2xl font-display font-extrabold text-brand-deep">₹{(totalValue / 100000).toFixed(2)}L</div>
          <div className="text-xs text-foreground-secondary mt-1">Estimated Value</div>
        </div>
      </div>

      <div className="flex gap-2 mt-5">
        {([['overview', 'Inventory'], ['quality', 'Quality Grading'], ['listings', 'Listings']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          {tab === 'overview' && (
            <div className="mt-5 rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                    <th className="py-3 px-4">Crop</th><th className="py-3 px-4">Available</th><th className="py-3 px-4">Reserved</th><th className="py-3 px-4">Sold</th><th className="py-3 px-4">Avg Grade</th><th className="py-3 px-4">Value (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {inventory.length === 0 ? <tr><td colSpan={6} className="py-8 text-center text-foreground-secondary">No inventory. Aggregate produce from farmers first.</td></tr>
                   : inventory.map((i: any) => (
                      <tr key={i.id} className="hover:bg-background-secondary/30 cursor-pointer" onClick={() => { setSelectedItem(i); setShowGradeModal(true); }}>
                        <td className="py-3 px-4 font-medium text-foreground">{i.cropName}</td>
                        <td className="py-3 px-4 font-mono text-green-600 font-semibold">{i.available?.toLocaleString()}</td>
                        <td className="py-3 px-4 font-mono text-amber-600">{i.reserved || 0}</td>
                        <td className="py-3 px-4 font-mono text-red-500">{i.sold || 0}</td>
                        <td className="py-3 px-4">{i.avgGrade ? <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[11px] font-bold">Grade {i.avgGrade}</span> : <span className="text-foreground-muted text-xs">Ungraded</span>}</td>
                        <td className="py-3 px-4 font-mono">₹{((i.available || 0) * (i.pricePerKg || 0)).toLocaleString()}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'quality' && (
            <div className="mt-5 space-y-4">
              <Panel title="Quality Distribution">
                <div className="grid sm:grid-cols-3 gap-4">
                  {['A', 'B', 'C'].map((g) => {
                    const count = inventory.filter((i: any) => i.avgGrade === g).length;
                    return (
                      <div key={g} className={`rounded-2xl border p-4 ${g === 'A' ? 'border-green-300 bg-green-50/50' : g === 'B' ? 'border-blue-300 bg-blue-50/50' : 'border-amber-300 bg-amber-50/50'}`}>
                        <div className="text-3xl font-display font-extrabold text-foreground">Grade {g}</div>
                        <div className="text-sm text-foreground-secondary mt-1">{count} crop{count !== 1 ? 's' : ''}</div>
                        <div className="mt-2 h-2 bg-white/70 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${g === 'A' ? 'bg-green-500' : g === 'B' ? 'bg-blue-500' : 'bg-amber-500'}`} style={{ width: `${inventory.length > 0 ? (count / inventory.length) * 100 : 0}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
              <Panel title="Quality Check">
                <div className="space-y-3">
                  {inventory.filter((i: any) => !i.avgGrade).length === 0 ? (
                    <Empty text="All produce has been graded." />
                  ) : (
                    inventory.filter((i: any) => !i.avgGrade).map((i: any) => (
                      <div key={i.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-white">
                        <div>
                          <div className="font-semibold text-foreground">{i.cropName}</div>
                          <div className="text-xs text-foreground-secondary">{i.available} KG available</div>
                        </div>
                        <Button variant="soft" onClick={() => { setSelectedItem(i); setGradeForm({ grade: '', notes: '' }); setShowGradeModal(true); }}><Award className="w-3.5 h-3.5" /> Grade</Button>
                      </div>
                    ))
                  )}
                </div>
              </Panel>
            </div>
          )}

          {tab === 'listings' && (
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.length === 0 ? <div className="col-span-full"><Empty text="No marketplace listings. Publish inventory to create listings." /></div>
               : listings.filter((l: any) => l.fpoId).map((l: any) => (
                  <div key={l.id} className="rounded-2xl border border-border bg-white overflow-hidden">
                    <div className="aspect-[16/10] bg-brand-light flex items-center justify-center">
                      {l.produce?.images?.[0] ? <img src={l.produce.images[0]} alt={l.cropName} className="w-full h-full object-cover" /> : <Sprout className="w-8 h-8 text-brand-fresh/40" />}
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="font-semibold text-foreground">{l.cropName}</div>
                        <StatusBadge status={l.status} />
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-foreground-secondary">
                        <div className="flex justify-between"><span>Qty:</span><span className="font-mono font-semibold">{l.availableQuantity} KG</span></div>
                        <div className="flex justify-between"><span>Price:</span><span className="font-mono text-brand-deep">₹{l.expectedPrice}/Qtl</span></div>
                        <div className="flex justify-between"><span>Views:</span><span className="font-mono">{l.viewCount || 0}</span></div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </>
      )}

      <Modal open={showGradeModal} onClose={() => setShowGradeModal(false)} title={`Grade ${selectedItem?.cropName || ''}`} maxW="max-w-sm">
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-brand-subtle border border-brand-fresh/30">
            <div className="font-semibold">{selectedItem?.cropName}</div>
            <div className="text-xs text-foreground-secondary mt-1">{selectedItem?.available} KG available</div>
          </div>
          <Field label="Quality Grade">
            <select value={gradeForm.grade} onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
              <option value="">Select grade...</option>
              <option value="A">Grade A — Premium</option>
              <option value="B">Grade B — Standard</option>
              <option value="C">Grade C — Basic</option>
            </select>
          </Field>
          <Field label="Quality Notes">
            <textarea value={gradeForm.notes} onChange={(e) => setGradeForm({ ...gradeForm, notes: e.target.value })} rows={3} placeholder="Color, size, freshness details..."
              className="w-full p-3 rounded-xl border border-border bg-white text-sm" />
          </Field>
          <Button onClick={() => { setShowGradeModal(false); }} className="w-full" variant="lime" disabled={!gradeForm.grade}>Save Grade</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

// ====================== BUYER PROCUREMENT HUB PAGE ======================
// Merged: BuyerBulkProcurementPage + BuyerRecurringOrdersPage
const BuyerProcurementPage: React.FC = () => {
  const [tab, setTab] = useState<'rfq' | 'subscriptions' | 'compare' | 'history'>('rfq');
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<Record<string, any>>({});
  const [rfqForm, setRfqForm] = useState({ crop: 'Tomato', qty: 5000, delivery: '', notes: '' });
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [showCreateSub, setShowCreateSub] = useState(false);
  const [subForm, setSubForm] = useState({ crop: 'Tomato', qty: 500, frequency: 'weekly', startDate: '', endDate: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    setRequests(MOCK_MARKETPLACE_LISTINGS);
    setSubscriptions([
      { id: 'SUB001', cropName: 'Tomato', quantity: 500, frequency: 'weekly', pricePerQtl: 2850, status: 'ACTIVE', nextDelivery: '2026-09-02', deliveryLocation: 'Pune, Maharashtra' },
      { id: 'SUB002', cropName: 'Onion', quantity: 800, frequency: 'biweekly', pricePerQtl: 2200, status: 'ACTIVE', nextDelivery: '2026-09-05', deliveryLocation: 'Pune, Maharashtra' },
      { id: 'SUB003', cropName: 'Pomegranate', quantity: 200, frequency: 'monthly', pricePerQtl: 6700, status: 'ACTIVE', nextDelivery: '2026-09-15', deliveryLocation: 'Mumbai, Maharashtra' },
    ]);
    setOrders(MOCK_BUYER_ORDERS.map((o) => ({ ...o, isRecurring: o.id === 'ORD-B-004' })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const highVolume = requests.filter((r: any) => (r.availableQuantity || r.requiredQuantity || 0) >= 1000);
  const activeSubscriptions = subscriptions.filter((s: any) => s.status === 'ACTIVE');
  const upcomingDeliveries = subscriptions.filter((s: any) => s.nextDelivery).slice(0, 3);

  const totalProcurementValue = highVolume.reduce((s, r) => s + ((r.expectedPrice || 0) * (r.availableQuantity || r.requiredQuantity || 0) / 100), 0)
    + subscriptions.reduce((s, sub) => s + ((sub.quantity || 0) / 100) * (sub.pricePerQtl || 0), 0);

  const handleSubmitRFQ = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const handleCreateSub = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    const newSub = { id: `SUB${Date.now()}`, cropName: subForm.crop, quantity: subForm.qty, frequency: subForm.frequency, pricePerQtl: 2800, status: 'ACTIVE', nextDelivery: '2026-09-10', deliveryLocation: subForm.delivery || 'Pune, Maharashtra' };
    setSubscriptions((prev) => [...prev, newSub]);
    setSubmitting(false);
    setShowCreateSub(false);
  };

  return (
    <DashboardLayout role="buyer">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">Procurement Hub</h1>
          <p className="text-foreground-secondary text-sm mt-1">One platform for spot orders, RFQs, and recurring subscriptions.</p>
        </div>
        <Button onClick={() => setShowCreateSub(true)}><Plus className="w-4 h-4" /> New Subscription</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
        <div className="rounded-2xl bg-white border border-border p-4">
          <div className="text-xs text-foreground-secondary mb-1">RFQ Suppliers</div>
          <div className="text-2xl font-display font-extrabold text-brand-deep">{highVolume.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-4">
          <div className="text-xs text-foreground-secondary mb-1">Active Subscriptions</div>
          <div className="text-2xl font-display font-extrabold text-brand-deep">{activeSubscriptions.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-4">
          <div className="text-xs text-foreground-secondary mb-1">Upcoming Deliveries</div>
          <div className="text-2xl font-display font-extrabold text-green-600">{upcomingDeliveries.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-border p-4">
          <div className="text-xs text-foreground-secondary mb-1">Total Pipeline Value</div>
          <div className="text-2xl font-display font-extrabold text-brand-deep">₹{(totalProcurementValue / 100000).toFixed(2)}L</div>
        </div>
      </div>

      {upcomingDeliveries.length > 0 && (
        <div className="mt-4 grid sm:grid-cols-3 gap-3">
          {upcomingDeliveries.map((s: any) => (
            <div key={s.id} className="rounded-xl border border-brand-fresh/30 bg-brand-subtle/50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-foreground">{s.cropName}</div>
                  <div className="text-xs text-foreground-secondary mt-0.5">{s.quantity} KG · {s.frequency}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-brand-primary">{s.nextDelivery ? new Date(s.nextDelivery).toLocaleDateString() : 'TBD'}</div>
                  <div className="text-[10px] text-foreground-muted">{s.deliveryLocation?.split(',')[0]}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-5">
        {([
          ['rfq', 'Request Quote'],
          ['subscriptions', 'Subscriptions'],
          ['compare', 'Compare Vendors'],
          ['history', 'History'],
        ] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === t ? 'bg-brand-deep text-white' : 'bg-white border border-border text-foreground hover:bg-background-secondary'}`}>{label}</button>
        ))}
      </div>

      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && (
        <>
          {tab === 'rfq' && (
            <div className="grid lg:grid-cols-2 gap-5 mt-5">
              <Panel title="Request for Quote">
                <div className="space-y-4">
                  <Field label="Crop / Commodity">
                    <select value={rfqForm.crop} onChange={(e) => setRfqForm({ ...rfqForm, crop: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                      {crops.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Quantity (KG)">
                      <input type="number" value={rfqForm.qty} onChange={(e) => setRfqForm({ ...rfqForm, qty: +e.target.value })} min={1000} step={500}
                        className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
                    </Field>
                    <Field label="Delivery Location">
                      <input value={rfqForm.delivery} onChange={(e) => setRfqForm({ ...rfqForm, delivery: e.target.value })} placeholder="e.g. Mumbai"
                        className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
                    </Field>
                  </div>
                  <Field label="Additional Notes">
                    <textarea value={rfqForm.notes} onChange={(e) => setRfqForm({ ...rfqForm, notes: e.target.value })} rows={3} placeholder="Quality requirements, delivery timeline..."
                      className="w-full p-3 rounded-xl border border-border bg-white text-sm" />
                  </Field>
                  {submitted && <div className="text-green-600 text-sm font-semibold p-3 rounded-xl bg-green-50 border border-green-200">RFQ submitted! Vendors will respond within 24 hours.</div>}
                  <Button onClick={handleSubmitRFQ} loading={submitting} className="w-full" variant="lime">
                    <Send className="w-4 h-4" /> Submit RFQ
                  </Button>
                </div>
              </Panel>

              <Panel title="Bulk Suppliers">
                <div className="space-y-3">
                  {highVolume.length === 0 ? <Empty text="No bulk suppliers found." />
                   : highVolume.slice(0, 6).map((r: any) => (
                      <div key={r.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-white">
                        <div>
                          <div className="font-semibold text-foreground">{r.cropName}{r.variety ? ` (${r.variety})` : ''}</div>
                          <div className="text-xs text-foreground-secondary mt-0.5">{r.farmerName || 'FPO Supplier'} · {(r.availableQuantity || 0).toLocaleString()} KG</div>
                          <div className="flex gap-2 mt-1">
                            {r.qualityGrade && <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[10px] font-bold">Grade {r.qualityGrade}</span>}
                            <span className="text-[10px] text-foreground-muted">MOQ: 1000 KG</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-brand-deep font-bold">₹{r.expectedPrice}/Qtl</div>
                          <Button variant="ghost" className="text-xs py-1 mt-1" onClick={() => setSelectedItems((prev) => ({ ...prev, [r.id]: r }))}>
                            <Plus className="w-3 h-3" /> Compare
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              </Panel>
            </div>
          )}

          {tab === 'subscriptions' && (
            <div className="mt-5 space-y-3">
              {activeSubscriptions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                  <RefreshCw className="w-8 h-8 mx-auto mb-3 text-foreground-secondary opacity-30" />
                  <p className="text-foreground-secondary font-medium">No active subscriptions yet.</p>
                  <Button onClick={() => setShowCreateSub(true)} variant="lime" className="mt-4"><Plus className="w-4 h-4" /> Create Subscription</Button>
                </div>
              ) : (
                activeSubscriptions.map((s: any) => (
                  <div key={s.id} className="rounded-2xl border border-border bg-white p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-brand-subtle flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5 text-brand-deep" />
                        </div>
                        <div>
                          <div className="font-semibold text-foreground text-base">{s.cropName}</div>
                          <div className="text-xs text-foreground-secondary mt-0.5">
                            {s.quantity} KG · Every {s.frequency === 'weekly' ? 'week' : s.frequency === 'biweekly' ? '2 weeks' : 'month'}
                            <span className="mx-1">·</span>₹{s.pricePerQtl}/Qtl
                          </div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <StatusBadge status={s.status} />
                            <span className="text-[10px] text-foreground-muted">{s.deliveryLocation}</span>
                            <span className="text-[10px] text-brand-primary font-semibold">Next: {new Date(s.nextDelivery).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 sm:ml-auto">
                        <Button variant="ghost" className="text-xs py-1.5"><Edit3 className="w-3 h-3" /> Edit</Button>
                        <Button variant="danger" className="text-xs py-1.5"><X className="w-3 h-3" /> Pause</Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'compare' && (
            <Panel title="Vendor Comparison" className="mt-5">
              {Object.keys(selectedItems).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-3 text-foreground-secondary opacity-30" />
                  <p className="text-foreground-secondary font-medium">No vendors selected for comparison.</p>
                  <p className="text-foreground-muted text-xs mt-1">Go to "Request Quote" tab and click "Compare" on suppliers.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-foreground-muted border-b border-border bg-background-secondary/40">
                        <th className="py-3 px-4">Vendor</th><th className="py-3 px-4">Crop</th><th className="py-3 px-4">Available</th><th className="py-3 px-4">Grade</th><th className="py-3 px-4">Price/Qtl</th><th className="py-3 px-4">Total Value</th><th className="py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {Object.values(selectedItems).map((r: any) => (
                        <tr key={r.id}>
                          <td className="py-3 px-4 font-medium text-foreground">{r.farmerName || 'FPO Supplier'}</td>
                          <td className="py-3 px-4">{r.cropName}</td>
                          <td className="py-3 px-4 font-mono">{(r.availableQuantity || 0).toLocaleString()} KG</td>
                          <td className="py-3 px-4">{r.qualityGrade ? <span className="px-2 py-0.5 rounded-full bg-brand-fresh/15 text-brand-primary text-[11px] font-bold">Grade {r.qualityGrade}</span> : '--'}</td>
                          <td className="py-3 px-4 font-mono font-bold text-brand-deep">₹{r.expectedPrice}</td>
                          <td className="py-3 px-4 font-mono">₹{(((r.availableQuantity || 0) / 100) * (r.expectedPrice || 0)).toLocaleString()}</td>
                          <td className="py-3 px-4"><Button variant="lime" className="text-xs py-1.5"><ShoppingBag className="w-3 h-3" /> Order</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          )}

          {tab === 'history' && (
            <div className="mt-5 space-y-4">
              <Panel title="RFQ History">
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-foreground-secondary text-sm">
                  No RFQs submitted yet. Submit a quote request to see history here.
                </div>
              </Panel>
              <Panel title="Subscription History">
                <div className="space-y-3">
                  {orders.filter((o: any) => o.isRecurring).length === 0 ? <Empty text="No recurring order history yet." />
                   : orders.filter((o: any) => o.isRecurring).map((o: any) => (
                      <div key={o.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-white">
                        <div>
                          <div className="font-mono text-sm text-brand-deep">{o.id}<span className="ml-2"><StatusBadge status={o.status} /></span></div>
                          <div className="text-xs text-foreground-secondary mt-0.5">{o.items?.map((it: any) => `${it.quantity} KG ${it.produce?.cropName}`).join(', ')}</div>
                          <div className="text-[11px] text-foreground-muted mt-0.5">₹{o.totalAmount?.toLocaleString()} · {new Date(o.createdAt).toLocaleDateString()}</div>
                        </div>
                        <Button variant="ghost" className="text-xs py-1.5"><RefreshCw className="w-3 h-3" /> Reorder</Button>
                      </div>
                    ))}
                </div>
              </Panel>
            </div>
          )}
        </>
      )}

      <Modal open={showCreateSub} onClose={() => setShowCreateSub(false)} title="Create Recurring Subscription">
        <div className="space-y-4">
          <Field label="Crop">
            <select value={subForm.crop} onChange={(e) => setSubForm({ ...subForm, crop: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
              {crops.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantity per Delivery (KG)">
              <input type="number" value={subForm.qty} onChange={(e) => setSubForm({ ...subForm, qty: +e.target.value })} min={100}
                className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <Field label="Frequency">
              <select value={subForm.frequency} onChange={(e) => setSubForm({ ...subForm, frequency: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white">
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <input type="date" value={subForm.startDate} onChange={(e) => setSubForm({ ...subForm, startDate: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
            <Field label="End Date (optional)">
              <input type="date" value={subForm.endDate} onChange={(e) => setSubForm({ ...subForm, endDate: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-border bg-white" />
            </Field>
          </div>
          <Button onClick={handleCreateSub} loading={submitting} className="w-full" variant="lime"><RefreshCw className="w-4 h-4" /> Create Subscription</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

// ====================== PLACEHOLDER PAGE ======================
const Placeholder: React.FC<{ role: string; title: string }> = ({ role, title }) => (
  <DashboardLayout role={role}>
    <h1 className="font-display font-bold text-2xl text-foreground">{title}</h1>
    <p className="text-foreground-secondary text-sm">This section is connected to the backend. Implement custom features here.</p>
    <div className="mt-6"><Empty text="No data yet — features coming soon." /></div>
  </DashboardLayout>
);

// ====================== EXPORTS ======================
export const FarmerPages = {
  Farm: FarmerFarmPage,
  Produce: FarmerProducePage,
  Orders: FarmerOrdersPage,
  Payments: FarmerPaymentsPage,
  Traceability: FarmerTraceabilityPage,
  Marketplace: FarmerMarketplacePage,
  AIInsights: FarmerAIInsightsPage,
  Demand: FarmerAIInsightsPage,
  Price: FarmerLiveMandiPage,
  Quality: CropQualityPage,
  Schemes: () => <SchemesPage role="FARMER" />,
  Assistant: () => <AssistantPage role="FARMER" />,
  Analytics: FarmerAnalyticsPage,
  Profile: FarmerFarmPage,
  Settings: () => <Placeholder role="farmer" title="Settings" />,
  Blockchain: BlockchainVerifyPage,
};

export const FpoPages = {
  Dashboard: FpoDashboardPage,
  Farmers: () => <DashboardLayout role="fpo"><FpoFarmersPageNew /></DashboardLayout>,
  Produce: () => <DashboardLayout role="fpo"><FpoProducePageNew /></DashboardLayout>,
  Aggregation: () => <DashboardLayout role="fpo"><FpoStockHubPageNew /></DashboardLayout>,
  Inventory: FpoInventoryPage,
  Orders: FpoOrdersPage,
  Buyers: FpoBuyersPage,
  Procurement: FpoProcurementPage,
  Logistics: FpoLogisticsPage,
  Settlements: FpoSettlementsPage,
  Analytics: FpoAnalyticsPage,
  Schemes: () => <SchemesPage role="FPO" />,
  Assistant: () => <AssistantPage role="FPO" />,
  Blockchain: BlockchainVerifyPage,
};

export const BuyerPages = {
  Marketplace: BuyerMarketplacePage,
  Suppliers: BuyerSuppliersPage,
  Orders: BuyerOrdersPage,
  Procurement: BuyerProcurementPage,
  Traceability: BuyerTraceabilityPage,
  AI: BuyerAIInsightsPage,
  Schemes: () => <SchemesPage role="BUYER" />,
  Assistant: () => <AssistantPage role="BUYER" />,
  Analytics: BuyerAnalyticsPage,
  MarketPrices: BuyerLiveMandiPage,
  Blockchain: BlockchainVerifyPage,
};

export const AdminPages = {
  Dashboard: AdminDashboardPage,
  Users: AdminUsersPage,
  Farmers: AdminFarmersPage,
  Fpos: AdminFposPage,
  Buyers: AdminBuyersPage,
  Produce: AdminProducePage,
  Orders: AdminOrdersPage,
  Payments: AdminPaymentsPage,
  Verification: AdminVerificationPage,
  Reports: AdminReportsPage,
  Schemes: () => <SchemesPage role="FARMER" />,
  Analytics: AdminAnalyticsPage,
  MarketPrices: AdminLiveMandiPage,
  Blockchain: BlockchainVerifyPage,
};

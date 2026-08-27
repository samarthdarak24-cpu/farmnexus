import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Warehouse, Award, TrendingUp, Plus, Search, RefreshCw,
  ChevronRight, X, CheckCircle, AlertTriangle, Loader2, BarChart3,
  Thermometer, Clock, Eye, Leaf, Star, Shield, ArrowUpRight,
  Boxes, DollarSign, Layers,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { httpFpo } from '../../system/http';
import { INVENTORY, AGGREGATION_DATA, FPO_PROFILE, QUALITY_SCANS, AI_INSIGHTS } from './fpoData';

// ─── helpers ─────────────────────────────────────────────────────────────────
const storageColor: Record<string, string> = {
  Cold: 'bg-sky-100 text-sky-700',
  Silo: 'bg-amber-100 text-amber-700',
  Ambient: 'bg-green-100 text-green-700',
};

const statusColor: Record<string, string> = {
  'In Stock': 'bg-emerald-100 text-emerald-700',
  'Low Stock': 'bg-amber-100 text-amber-700',
  Reserved: 'bg-blue-100 text-blue-700',
  'In Transit': 'bg-indigo-100 text-indigo-700',
};

const qualityGradient: Record<string, string> = {
  'A+': 'from-emerald-500 to-green-400',
  A: 'from-green-500 to-teal-400',
  B: 'from-blue-500 to-blue-400',
  C: 'from-amber-500 to-yellow-400',
};

const CROP_EMOJI: Record<string, string> = {
  Wheat: '🌾', Tomato: '🍅', Onion: '🧅', Pomegranate: '🍎',
  Grapes: '🍇', Soybean: '🫘', Potato: '🥔',
};

const CROP_IMAGES: Record<string, string> = {
  Wheat: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
  Tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
  Onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80',
  Pomegranate: 'https://images.unsplash.com/photo-1541344999736-4a98982f3427?auto=format&fit=crop&w=400&q=80',
  Grapes: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=400&q=80',
  Potato: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80',
  Soybean: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=400&q=80',
};

// days until date
const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
};

// ─── shared components ───────────────────────────────────────────────────────
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-background-secondary rounded-2xl ${className}`} />
);

// ─── inventory card ──────────────────────────────────────────────────────────
const InventoryCard: React.FC<{
  item: any;
  onGrade: (item: any) => void;
  onClick: (item: any) => void;
}> = ({ item, onGrade, onClick }) => {
  const usagePct = item.totalStock > 0 ? Math.round(((item.available + item.reserved) / item.totalStock) * 100) : 0;
  const days = item.expiryDate ? daysUntil(item.expiryDate) : null;
  const isExpiringSoon = days !== null && days <= 14;
  const img = CROP_IMAGES[item.crop] || CROP_IMAGES[item.cropName];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white rounded-2xl border border-border hover:border-brand-fresh/40 hover:shadow-card transition-all overflow-hidden cursor-pointer"
      onClick={() => onClick(item)}
    >
      {/* image header */}
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-brand-subtle to-brand-fresh/10">
        {img && (
          <img src={img} alt={item.crop || item.cropName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        {/* badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          {item.quality && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-foreground backdrop-blur-sm">
              <span className="text-xs">{CROP_EMOJI[item.crop || item.cropName] || '🌿'}</span>
              Grade {item.quality}
            </span>
          )}
        </div>
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-sm ${statusColor[item.status] || 'bg-gray-100 text-gray-600'}`}>
            {item.status}
          </span>
        </div>

        {/* expiry warning */}
        {isExpiringSoon && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/90 text-white text-[10px] font-bold backdrop-blur-sm">
            <AlertTriangle className="w-3 h-3" /> {days}d left
          </div>
        )}

        {/* crop name overlay */}
        <div className="absolute bottom-2 right-2">
          <div className="text-sm font-bold text-white drop-shadow">{item.crop || item.cropName}</div>
        </div>
      </div>

      <div className="p-4">
        {/* variety + batch */}
        {item.variety && (
          <div className="text-[11px] text-foreground-secondary mb-2">{item.variety} · {item.batchNo}</div>
        )}

        {/* storage */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${storageColor[item.storageType] || 'bg-gray-100 text-gray-600'}`}>
            <Warehouse className="w-3 h-3 inline mr-1" />{item.storageType}
          </span>
          {item.storageLocation && (
            <span className="text-[10px] text-foreground-muted">{item.storageLocation}</span>
          )}
        </div>

        {/* stock bars */}
        <div className="space-y-2 mb-3">
          <div>
            <div className="flex justify-between text-[10px] text-foreground-secondary mb-1">
              <span>Available</span>
              <span className="font-mono font-semibold text-green-600">{item.available?.toLocaleString()} KG</span>
            </div>
            <div className="h-1.5 bg-background-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: `${item.totalStock ? (item.available / item.totalStock) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-foreground-secondary mb-1">
              <span>Reserved</span>
              <span className="font-mono font-semibold text-amber-600">{item.reserved?.toLocaleString()} KG</span>
            </div>
            <div className="h-1.5 bg-background-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${item.totalStock ? (item.reserved / item.totalStock) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div>
            <div className="text-[10px] text-foreground-secondary">Total Stock</div>
            <div className="text-sm font-display font-bold text-foreground">{item.totalStock?.toLocaleString()} KG</div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onGrade(item); }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-subtle text-brand-deep text-[11px] font-semibold hover:bg-brand-fresh/20 transition-colors"
          >
            <Award className="w-3 h-3" /> Grade
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ─── item detail drawer ──────────────────────────────────────────────────────
const ItemDrawer: React.FC<{ item: any | null; qScans: any[]; onClose: () => void }> = ({ item, qScans, onClose }) => {
  if (!item) return null;
  const crop = item.crop || item.cropName;
  const scan = qScans.find((s) => s.batchNo === item.batchNo);

  return (
    <div className="fixed inset-0 z-[60] flex">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="relative ml-auto w-full max-w-md h-full bg-background overflow-y-auto shadow-2xl"
      >
        {/* hero */}
        <div className="relative h-40 overflow-hidden">
          <img
            src={CROP_IMAGES[crop] || 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80'}
            alt={crop}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-5">
            <div className="text-xl font-bold text-white">{crop}</div>
            <div className="text-white/70 text-xs">{item.variety} · {item.batchNo}</div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* status + grade */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColor[item.status] || 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
            {item.quality && (
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-brand-subtle text-brand-deep border border-brand-fresh/30">Grade {item.quality}</span>
            )}
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${storageColor[item.storageType] || 'bg-gray-100 text-gray-600'}`}>
              {item.storageType} Storage
            </span>
          </div>

          {/* stock breakdown */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Available', value: item.available, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Reserved', value: item.reserved, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Total', value: item.totalStock, color: 'text-foreground', bg: 'bg-background-secondary' },
            ].map((s) => (
              <div key={s.label} className={`${s.bg} rounded-xl p-3 text-center`}>
                <div className={`text-lg font-display font-extrabold ${s.color}`}>{s.value?.toLocaleString()}</div>
                <div className="text-[10px] text-foreground-secondary mt-0.5">{s.label} KG</div>
              </div>
            ))}
          </div>

          {/* storage details */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Storage Location', value: item.storageLocation },
              { label: 'Intake Date', value: item.intakeDate },
              { label: 'Expiry Date', value: item.expiryDate },
              { label: 'Days Remaining', value: item.expiryDate ? `${daysUntil(item.expiryDate)} days` : '-' },
            ].map((d) => (
              <div key={d.label} className="p-3 rounded-xl bg-background-secondary/60">
                <div className="text-[10px] text-foreground-secondary mb-0.5">{d.label}</div>
                <div className={`text-sm font-semibold ${d.label === 'Days Remaining' && daysUntil(item.expiryDate || '') <= 14 ? 'text-red-600' : 'text-foreground'}`}>{d.value || '-'}</div>
              </div>
            ))}
          </div>

          {/* quality scan if available */}
          {scan && (
            <div>
              <div className="text-xs font-semibold text-foreground-secondary mb-2 uppercase tracking-wider">Quality Scan</div>
              <div className={`p-4 rounded-xl border ${scan.status === 'Verified' ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-foreground">{scan.grade} · {scan.score}/100</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${scan.status === 'Verified' ? 'bg-green-200 text-green-800' : 'bg-amber-200 text-amber-800'}`}>
                    {scan.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-foreground-secondary">
                  <span>Moisture: <span className="font-semibold text-foreground">{scan.moisture}%</span></span>
                  <span>Defects: <span className="font-semibold text-foreground">{scan.defects}</span></span>
                  <span>Color: <span className="font-semibold text-foreground">{scan.color}</span></span>
                  <span>Size: <span className="font-semibold text-foreground">{scan.size}</span></span>
                </div>
                {scan.certificateNo && (
                  <div className="mt-2 text-[10px] text-foreground-muted">Cert: {scan.certificateNo}</div>
                )}
              </div>
            </div>
          )}

          {/* AI warning if expiry soon */}
          {item.expiryDate && daysUntil(item.expiryDate) <= 14 && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-200">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-red-700">Expiry Alert</div>
                <div className="text-xs text-red-600 mt-0.5">
                  This batch expires in {daysUntil(item.expiryDate)} days. Prioritize dispatch or renegotiate cold storage.
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// ─── grade modal ──────────────────────────────────────────────────────────────
const GradeModal: React.FC<{
  item: any | null;
  onClose: () => void;
  onSave: (id: string, grade: string, notes: string) => void;
}> = ({ item, onClose, onSave }) => {
  const [grade, setGrade] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) { setGrade(item.quality || ''); setNotes(''); }
  }, [item]);

  if (!item) return null;

  const handleSave = async () => {
    if (!grade) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    onSave(item.id, grade, notes);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-20 bg-gradient-to-r from-brand-dark to-[#1c3024] flex items-center justify-between px-5">
          <div>
            <div className="text-white font-bold">{item.crop || item.cropName}</div>
            <div className="text-white/60 text-xs">{item.batchNo} · {item.totalStock?.toLocaleString()} KG</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-foreground-secondary block mb-2">Select Quality Grade</label>
            <div className="grid grid-cols-4 gap-2">
              {['A+', 'A', 'B', 'C'].map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                    grade === g
                      ? 'border-brand-deep bg-brand-deep text-white'
                      : 'border-border text-foreground hover:border-brand-fresh'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2 text-center">
              {['Premium', 'Standard', 'Good', 'Basic'].map((l) => (
                <div key={l} className="text-[9px] text-foreground-muted">{l}</div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground-secondary block mb-1.5">Quality Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Color, size, moisture, freshness details…"
              className="w-full p-3 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh resize-none"
            />
          </div>

          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!grade || saving}
              className="flex-1 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1c2e24] transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Save Grade
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─── main page ────────────────────────────────────────────────────────────────
const FpoProducePage: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [tab, setTab] = useState<'inventory' | 'quality' | 'analytics'>('inventory');
  const [search, setSearch] = useState('');
  const [storageFilter, setStorageFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [gradeItem, setGradeItem] = useState<any | null>(null);
  const [detailItem, setDetailItem] = useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await httpFpo.getInventory();
      if (res.success && res.data?.inventory?.length) {
        setInventory(res.data.inventory.map((i: any) => ({
          id: i.id,
          crop: i.cropName,
          cropName: i.cropName,
          variety: i.variety || '',
          batchNo: i.batchNo || '',
          totalStock: (i.available || 0) + (i.reserved || 0),
          available: i.available || 0,
          reserved: i.reserved || 0,
          quality: i.avgGrade || '',
          storageLocation: i.storageLocation || '',
          storageType: i.storageType || 'Ambient',
          intakeDate: i.intakeDate || '',
          expiryDate: i.expiryDate || '',
          status: i.status || 'In Stock',
        })));
        setApiError(false);
      } else throw new Error('empty');
    } catch {
      setInventory(INVENTORY.map((i) => ({ ...i, cropName: i.crop })));
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleGradeSave = (id: string, grade: string, notes: string) => {
    setInventory((prev) => prev.map((i) => i.id === id ? { ...i, quality: grade } : i));
  };

  // derived
  const filtered = inventory.filter((i) => {
    const matchSearch = !search.trim() || (i.crop || i.cropName || '').toLowerCase().includes(search.toLowerCase());
    const matchStorage = storageFilter === 'All' || i.storageType === storageFilter;
    const matchStatus = statusFilter === 'All' || i.status === statusFilter;
    return matchSearch && matchStorage && matchStatus;
  });

  const totalAvailable = inventory.reduce((s, i) => s + (i.available || 0), 0);
  const totalReserved = inventory.reduce((s, i) => s + (i.reserved || 0), 0);
  const totalStock = inventory.reduce((s, i) => s + (i.totalStock || 0), 0);
  const lowStockCount = inventory.filter((i) => i.status === 'Low Stock').length;
  const expiringSoon = inventory.filter((i) => i.expiryDate && daysUntil(i.expiryDate) <= 14).length;

  // distribution for pie chart
  const pieData = AGGREGATION_DATA.cropBreakdown.map((c) => ({
    name: c.crop,
    value: c.quantity,
    color: c.color,
  }));

  return (
    <div className="space-y-6">

      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden min-h-[160px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1595475207225-428b62bda831?auto=format&fit=crop&w=1400&q=80"
          alt="Produce warehouse"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1a10]/90 via-[#0d1a10]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1a10]/80 via-transparent to-transparent" />

        <div className="absolute top-5 left-6 flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-fresh/20 border border-brand-fresh/40 text-brand-fresh text-[11px] font-bold backdrop-blur-sm">
            <Warehouse className="w-3 h-3" /> {inventory.length} Crop Types
          </span>
          {apiError && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-semibold backdrop-blur-sm">
              Demo Data
            </span>
          )}
          {expiringSoon > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-[10px] font-semibold backdrop-blur-sm">
              <AlertTriangle className="w-3 h-3" /> {expiringSoon} expiring soon
            </span>
          )}
        </div>

        <div className="relative z-10 p-6 w-full">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Produce Management</h1>
              <p className="text-white/60 text-sm mt-1">Inventory · Quality · Analytics · {FPO_PROFILE.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={load}
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── KPI STRIP ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Available', value: `${(totalAvailable / 1000).toFixed(1)} T`, icon: <Package className="w-4 h-4 text-green-600" />, bg: 'bg-green-50', color: 'text-green-700', delay: 0 },
          { label: 'Reserved', value: `${(totalReserved / 1000).toFixed(1)} T`, icon: <Layers className="w-4 h-4 text-amber-600" />, bg: 'bg-amber-50', color: 'text-amber-700', delay: 0.05 },
          { label: 'Low Stock', value: lowStockCount, icon: <AlertTriangle className="w-4 h-4 text-red-500" />, bg: 'bg-red-50', color: 'text-red-600', delay: 0.1 },
          { label: 'Total Stock', value: `${(totalStock / 1000).toFixed(0)} T`, icon: <Boxes className="w-4 h-4 text-brand-primary" />, bg: 'bg-brand-subtle', color: 'text-brand-deep', delay: 0.15 },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: s.delay }}
            className="bg-white rounded-2xl border border-border p-4 flex items-center gap-3 hover:shadow-card transition-shadow"
          >
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>{s.icon}</div>
            <div>
              <div className={`text-xl font-display font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-[11px] text-foreground-secondary">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── TABS ────────────────────────────────────────────────────────── */}
      <div className="flex gap-2 border-b border-border pb-0">
        {(
          [
            { key: 'inventory', label: 'Inventory', icon: <Warehouse className="w-4 h-4" /> },
            { key: 'quality', label: 'Quality Grading', icon: <Award className="w-4 h-4" /> },
            { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all border-b-2 -mb-px ${
              tab === t.key
                ? 'border-brand-deep text-brand-deep'
                : 'border-transparent text-foreground-secondary hover:text-foreground'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── INVENTORY TAB ────────────────────────────────────────────────── */}
      {tab === 'inventory' && (
        <>
          {/* filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search crop…"
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
              />
            </div>
            <select value={storageFilter} onChange={(e) => setStorageFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
              <option value="All">All Storage</option>
              <option value="Cold">Cold</option>
              <option value="Silo">Silo</option>
              <option value="Ambient">Ambient</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 px-3 rounded-xl border border-border bg-white text-sm">
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Reserved">Reserved</option>
            </select>
            <span className="text-xs text-foreground-muted">{filtered.length} items</span>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-72" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Warehouse className="w-12 h-12 mx-auto mb-4 text-foreground-muted opacity-30" />
              <p className="font-semibold text-foreground">No inventory found</p>
              <p className="text-sm text-foreground-secondary mt-1">Aggregate produce from farmers first.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <InventoryCard
                  key={item.id}
                  item={item}
                  onGrade={setGradeItem}
                  onClick={setDetailItem}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── QUALITY TAB ─────────────────────────────────────────────────── */}
      {tab === 'quality' && (
        <div className="space-y-5">
          {/* grade distribution */}
          <div className="grid sm:grid-cols-4 gap-4">
            {['A+', 'A', 'B', 'C'].map((g) => {
              const count = inventory.filter((i) => i.quality === g).length;
              const gradients: Record<string, string> = {
                'A+': 'from-emerald-500 to-green-400',
                A: 'from-green-500 to-teal-400',
                B: 'from-blue-500 to-blue-400',
                C: 'from-amber-500 to-yellow-400',
              };
              return (
                <motion.div
                  key={g}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl p-5 text-white bg-gradient-to-br ${gradients[g]} shadow-card`}
                >
                  <div className="text-4xl font-display font-extrabold">{g}</div>
                  <div className="text-white/80 text-sm mt-1">{count} crop{count !== 1 ? 's' : ''}</div>
                  <div className="mt-3 h-1.5 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: `${inventory.length ? (count / inventory.length) * 100 : 0}%` }} />
                  </div>
                  <div className="text-white/70 text-xs mt-1">{inventory.length ? Math.round((count / inventory.length) * 100) : 0}%</div>
                </motion.div>
              );
            })}
          </div>

          {/* quality scans */}
          <div className="rounded-2xl border border-border bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-background-secondary/40">
              <h3 className="font-display font-bold text-base text-foreground">Quality Scan Records</h3>
              <p className="text-xs text-foreground-secondary">AI-verified batch quality certificates</p>
            </div>
            <div className="divide-y divide-border/60">
              {QUALITY_SCANS.map((scan) => (
                <div key={scan.id} className="flex items-center gap-4 p-4 hover:bg-background-secondary/40 transition-colors">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${qualityGradient[scan.grade] || 'from-gray-400 to-gray-500'} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                    {scan.grade}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-foreground">{scan.crop}</span>
                      <span className="text-[10px] font-mono text-foreground-muted">{scan.batchNo}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-foreground-secondary mt-0.5">
                      <span>Score: <span className="font-semibold text-foreground">{scan.score}/100</span></span>
                      <span>Moisture: <span className="font-semibold">{scan.moisture}%</span></span>
                      <span>Defects: <span className="font-semibold">{scan.defects}</span></span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${scan.status === 'Verified' ? 'bg-green-100 text-green-700' : scan.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                      {scan.status}
                    </span>
                    {scan.certificateNo && (
                      <div className="text-[10px] text-foreground-muted mt-1">{scan.certificateNo}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* items needing grading */}
          {inventory.filter((i) => !i.quality).length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 overflow-hidden">
              <div className="px-5 py-4 border-b border-amber-200">
                <h3 className="font-bold text-base text-amber-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Pending Grading
                </h3>
              </div>
              <div className="divide-y divide-amber-100">
                {inventory.filter((i) => !i.quality).map((i) => (
                  <div key={i.id} className="flex items-center justify-between p-4">
                    <div>
                      <div className="font-semibold text-foreground">{i.crop || i.cropName}</div>
                      <div className="text-xs text-foreground-secondary">{i.totalStock?.toLocaleString()} KG · {i.batchNo}</div>
                    </div>
                    <button
                      onClick={() => setGradeItem(i)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-deep text-white text-xs font-semibold hover:bg-[#1c2e24] transition-colors"
                    >
                      <Award className="w-3.5 h-3.5" /> Grade Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── ANALYTICS TAB ────────────────────────────────────────────────── */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid lg:grid-cols-2 gap-5">
            {/* crop distribution pie */}
            <div className="rounded-2xl border border-border bg-white p-5">
              <h3 className="font-display font-bold text-base text-foreground mb-4">Crop Distribution</h3>
              <div className="flex items-center gap-6">
                <div className="w-40 h-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={36} outerRadius={58} paddingAngle={2} dataKey="value">
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 8, fontSize: 11 }}
                        formatter={(v: number) => [`${v} T`, 'Collected']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2">
                  {pieData.map((c) => (
                    <div key={c.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="text-sm text-foreground-secondary">{c.name}</span>
                      </div>
                      <span className="text-sm font-bold text-foreground">{c.value} T</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* monthly trend */}
            <div className="rounded-2xl border border-border bg-white p-5">
              <h3 className="font-display font-bold text-base text-foreground mb-1">Monthly Collection Trend</h3>
              <p className="text-[11px] text-foreground-secondary mb-4">Tonnes aggregated per month</p>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={AGGREGATION_DATA.monthlyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="collectGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9CCB45" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#9CCB45" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 8, fontSize: 11 }}
                      formatter={(v: number) => [`${v} T`, 'Collected']}
                    />
                    <Area type="monotone" dataKey="quantity" stroke="#3F6B3F" strokeWidth={2.5} fill="url(#collectGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* AI insights */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AI_INSIGHTS.filter((a) => a.type === 'inventory' || a.type === 'wastage' || a.type === 'timing').map((insight) => (
              <div
                key={insight.id}
                className={`rounded-2xl p-4 border ${
                  insight.priority === 'high' ? 'bg-red-50 border-red-200' :
                  insight.priority === 'medium' ? 'bg-amber-50 border-amber-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    insight.priority === 'high' ? 'bg-red-100 text-red-700' :
                    insight.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>{insight.priority.toUpperCase()}</span>
                  <span className="text-xs font-semibold text-foreground">{insight.title}</span>
                </div>
                <p className="text-xs text-foreground-secondary leading-relaxed">{insight.message}</p>
                {insight.action && (
                  <button className="mt-2 text-[11px] font-semibold text-brand-deep flex items-center gap-1 hover:underline">
                    {insight.action} <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MODALS ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {gradeItem && (
          <GradeModal item={gradeItem} onClose={() => setGradeItem(null)} onSave={handleGradeSave} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailItem && (
          <ItemDrawer item={detailItem} qScans={QUALITY_SCANS} onClose={() => setDetailItem(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default FpoProducePage;

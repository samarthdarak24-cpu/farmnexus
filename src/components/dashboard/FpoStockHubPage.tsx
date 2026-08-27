import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitMerge, Plus, Package, Layers, Boxes, CheckCircle, Clock,
  AlertTriangle, Loader2, X, ChevronRight, RefreshCw, Search,
  Users, BarChart3, Warehouse, ArrowUpRight, TrendingUp, Zap,
  Check, Lock, Unlock, Truck, FileText, Award, DollarSign,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import { httpFpo } from '../../system/http';
import {
  MEMBER_FARMERS, INVENTORY, AGGREGATION_DATA,
  FPO_PROFILE, INVENTORY_MOVEMENT_DATA, AI_INSIGHTS,
} from './fpoData';

// ─── types ────────────────────────────────────────────────────────────────────
interface Batch {
  id: string;
  cropName: string;
  cropId?: string;
  totalQuantity: number;
  status: string;
  qualityGrade?: string;
  items: BatchItem[];
  createdAt?: string;
}

interface BatchItem {
  id: string;
  farmerId: string;
  farmerName?: string;
  quantity: number;
  qualityGrade?: string;
  pricePerKg?: number;
}

// ─── helpers ──────────────────────────────────────────────────────────────────
const batchStatusConfig: Record<string, { color: string; bg: string; label: string; icon: React.ReactNode }> = {
  OPEN: { color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', label: 'Open', icon: <Unlock className="w-3 h-3" /> },
  PROCESSING: { color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', label: 'Processing', icon: <Clock className="w-3 h-3" /> },
  GRADED: { color: 'text-violet-700', bg: 'bg-violet-50 border-violet-200', label: 'Graded', icon: <Award className="w-3 h-3" /> },
  READY_FOR_SALE: { color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', label: 'Ready', icon: <CheckCircle className="w-3 h-3" /> },
  CLOSED: { color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200', label: 'Closed', icon: <Lock className="w-3 h-3" /> },
};

const CROP_EMOJI: Record<string, string> = {
  Wheat: '🌾', Tomato: '🍅', Onion: '🧅', Pomegranate: '🍎',
  Grapes: '🍇', Soybean: '🫘', Potato: '🥔',
};

const ALL_CROPS = [
  { id: 'C001', name: 'Tomato', category: 'Vegetable' },
  { id: 'C002', name: 'Onion', category: 'Vegetable' },
  { id: 'C003', name: 'Pomegranate', category: 'Fruit' },
  { id: 'C004', name: 'Wheat', category: 'Cereal' },
  { id: 'C005', name: 'Soybean', category: 'Oilseed' },
  { id: 'C006', name: 'Grapes', category: 'Fruit' },
  { id: 'C007', name: 'Potato', category: 'Vegetable' },
];

// ─── mock batches ─────────────────────────────────────────────────────────────
const MOCK_BATCHES: Batch[] = [
  {
    id: 'BATCH-NK-110', cropName: 'Wheat', totalQuantity: 14400, status: 'READY_FOR_SALE', qualityGrade: 'A',
    createdAt: '2026-07-15',
    items: [
      { id: 'BI001', farmerId: 'F001', farmerName: 'Suresh Patil', quantity: 5200, qualityGrade: 'A', pricePerKg: 24 },
      { id: 'BI002', farmerId: 'F004', farmerName: 'Dilip Joshi', quantity: 5600, qualityGrade: 'A', pricePerKg: 24 },
      { id: 'BI003', farmerId: 'F008', farmerName: 'Laxman Navale', quantity: 3600, qualityGrade: 'B', pricePerKg: 22 },
    ],
  },
  {
    id: 'BATCH-NK-111', cropName: 'Tomato', totalQuantity: 9600, status: 'READY_FOR_SALE', qualityGrade: 'A+',
    createdAt: '2026-08-10',
    items: [
      { id: 'BI004', farmerId: 'F001', farmerName: 'Suresh Patil', quantity: 4000, qualityGrade: 'A+', pricePerKg: 28 },
      { id: 'BI005', farmerId: 'F007', farmerName: 'Kisan Thombare', quantity: 3200, qualityGrade: 'A+', pricePerKg: 28 },
      { id: 'BI006', farmerId: 'F003', farmerName: 'Anil Deshmukh', quantity: 2400, qualityGrade: 'A', pricePerKg: 26 },
    ],
  },
  {
    id: 'BATCH-NK-112', cropName: 'Onion', totalQuantity: 7200, status: 'PROCESSING', qualityGrade: 'A',
    createdAt: '2026-08-05',
    items: [
      { id: 'BI007', farmerId: 'F002', farmerName: 'Ramesh Kale', quantity: 3500, qualityGrade: 'A', pricePerKg: 22 },
      { id: 'BI008', farmerId: 'F006', farmerName: 'Hanumant Gaikwad', quantity: 2200, qualityGrade: 'A', pricePerKg: 22 },
      { id: 'BI009', farmerId: 'F011', farmerName: 'Prakash Pawar', quantity: 1500, qualityGrade: 'B', pricePerKg: 20 },
    ],
  },
  {
    id: 'BATCH-NK-114', cropName: 'Grapes', totalQuantity: 4800, status: 'OPEN',
    createdAt: '2026-08-18',
    items: [
      { id: 'BI010', farmerId: 'F003', farmerName: 'Anil Deshmukh', quantity: 2800, qualityGrade: 'A+', pricePerKg: 42 },
      { id: 'BI011', farmerId: 'F005', farmerName: 'Ganesh Wagh', quantity: 2000, qualityGrade: 'A+', pricePerKg: 42 },
    ],
  },
];

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-background-secondary rounded-2xl ${className}`} />
);

// ─── batch card ───────────────────────────────────────────────────────────────
const BatchCard: React.FC<{
  batch: Batch;
  onSelect: (b: Batch) => void;
  onUpdateStatus: (id: string, status: string) => void;
  updating: boolean;
}> = ({ batch, onSelect, onUpdateStatus, updating }) => {
  const cfg = batchStatusConfig[batch.status] || batchStatusConfig.OPEN;
  const totalValue = batch.items.reduce((s, i) => s + i.quantity * (i.pricePerKg || 25), 0);
  const farmerCount = new Set(batch.items.map((i) => i.farmerId)).size;

  const nextStatus: Record<string, string> = {
    OPEN: 'PROCESSING',
    PROCESSING: 'GRADED',
    GRADED: 'READY_FOR_SALE',
    READY_FOR_SALE: 'CLOSED',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-border hover:border-brand-fresh/40 hover:shadow-card transition-all overflow-hidden"
    >
      {/* status accent */}
      <div className={`h-1.5 w-full ${
        batch.status === 'READY_FOR_SALE' ? 'bg-gradient-to-r from-emerald-500 to-teal-400' :
        batch.status === 'PROCESSING' ? 'bg-gradient-to-r from-amber-400 to-yellow-400' :
        batch.status === 'OPEN' ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
        batch.status === 'GRADED' ? 'bg-gradient-to-r from-violet-500 to-purple-400' :
        'bg-gray-300'
      }`} />

      <div className="p-4">
        {/* header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-subtle flex items-center justify-center text-2xl shrink-0">
              {CROP_EMOJI[batch.cropName] || '🌿'}
            </div>
            <div>
              <div className="font-display font-bold text-base text-foreground">{batch.cropName}</div>
              <div className="text-[11px] font-mono text-foreground-secondary">{batch.id}</div>
            </div>
          </div>
          <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${cfg.bg} ${cfg.color}`}>
            {cfg.icon} {cfg.label}
          </span>
        </div>

        {/* metrics */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="text-center p-2 rounded-lg bg-background-secondary/50">
            <div className="text-sm font-bold text-foreground">{(batch.totalQuantity / 1000).toFixed(1)} T</div>
            <div className="text-[9px] text-foreground-muted">Quantity</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-background-secondary/50">
            <div className="text-sm font-bold text-foreground">{farmerCount}</div>
            <div className="text-[9px] text-foreground-muted">Farmers</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-background-secondary/50">
            <div className="text-sm font-bold text-brand-deep">₹{(totalValue / 1000).toFixed(0)}K</div>
            <div className="text-[9px] text-foreground-muted">Value</div>
          </div>
        </div>

        {/* grade + farmer chips */}
        <div className="flex flex-wrap gap-1 mb-3">
          {batch.qualityGrade && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-subtle text-brand-deep text-[10px] font-bold">
              <Award className="w-3 h-3" /> Grade {batch.qualityGrade}
            </span>
          )}
          {batch.items.slice(0, 2).map((item) => item.farmerName && (
            <span key={item.id} className="px-2 py-0.5 rounded-full bg-background-secondary text-foreground-secondary text-[10px]">
              {item.farmerName.split(' ')[0]}
            </span>
          ))}
          {batch.items.length > 2 && (
            <span className="px-2 py-0.5 rounded-full bg-background-secondary text-foreground-secondary text-[10px]">
              +{batch.items.length - 2} more
            </span>
          )}
        </div>

        {/* action row */}
        <div className="flex items-center gap-2 pt-2 border-t border-border/60">
          <button
            onClick={() => onSelect(batch)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border text-xs font-semibold text-foreground hover:border-brand-fresh hover:bg-brand-subtle/40 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> View Details
          </button>
          {nextStatus[batch.status] && (
            <button
              onClick={() => onUpdateStatus(batch.id, nextStatus[batch.status])}
              disabled={updating}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-brand-deep text-white text-xs font-semibold hover:bg-[#1c2e24] transition-colors disabled:opacity-50"
            >
              {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : <ChevronRight className="w-3.5 h-3.5" />}
              {nextStatus[batch.status] === 'PROCESSING' ? 'Start Processing' :
               nextStatus[batch.status] === 'GRADED' ? 'Mark Graded' :
               nextStatus[batch.status] === 'READY_FOR_SALE' ? 'Mark Ready' :
               'Close Batch'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ─── batch detail drawer ──────────────────────────────────────────────────────
const BatchDrawer: React.FC<{
  batch: Batch | null;
  farmers: any[];
  onClose: () => void;
  onAddItem: (batchId: string, item: { farmerId: string; quantity: number; qualityGrade: string; pricePerKg: number }) => Promise<void>;
}> = ({ batch, farmers, onClose, onAddItem }) => {
  const [addMode, setAddMode] = useState(false);
  const [form, setForm] = useState({ farmerId: '', quantity: 500, qualityGrade: 'A', pricePerKg: 25 });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  if (!batch) return null;

  const cfg = batchStatusConfig[batch.status] || batchStatusConfig.OPEN;
  const totalValue = batch.items.reduce((s, i) => s + i.quantity * (i.pricePerKg || 25), 0);

  const handleAddItem = async () => {
    if (!form.farmerId) return;
    setSaving(true);
    try {
      await onAddItem(batch.id, form);
      setSuccess('Item added successfully!');
      setForm({ farmerId: '', quantity: 500, qualityGrade: 'A', pricePerKg: 25 });
      setTimeout(() => { setSuccess(''); setAddMode(false); }, 2000);
    } catch (e) {
      // error handled upstream
    } finally {
      setSaving(false);
    }
  };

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
        className="relative ml-auto w-full max-w-lg h-full bg-background overflow-y-auto shadow-2xl"
      >
        {/* header */}
        <div className="relative h-36 bg-gradient-to-br from-brand-dark to-[#1c3024] overflow-hidden">
          <div className="absolute inset-0 opacity-20 text-9xl flex items-center justify-center select-none">
            {CROP_EMOJI[batch.cropName] || '🌿'}
          </div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-5">
            <div className="flex items-center gap-2 mb-1">
              <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${cfg.bg} ${cfg.color}`}>
                {cfg.icon} {cfg.label}
              </span>
              {batch.qualityGrade && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/30">
                  Grade {batch.qualityGrade}
                </span>
              )}
            </div>
            <div className="font-bold text-white text-xl">{batch.cropName}</div>
            <div className="text-white/60 text-xs font-mono">{batch.id}</div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Quantity', value: `${(batch.totalQuantity / 1000).toFixed(1)} T`, icon: <Package className="w-4 h-4 text-brand-primary" /> },
              { label: 'Farmer Count', value: new Set(batch.items.map((i) => i.farmerId)).size, icon: <Users className="w-4 h-4 text-blue-600" /> },
              { label: 'Batch Value', value: `₹${(totalValue / 1000).toFixed(0)}K`, icon: <DollarSign className="w-4 h-4 text-emerald-600" /> },
            ].map((s) => (
              <div key={s.label} className="p-3 rounded-xl bg-background-secondary/60 text-center">
                <div className="flex justify-center mb-1">{s.icon}</div>
                <div className="font-bold text-foreground">{s.value}</div>
                <div className="text-[10px] text-foreground-secondary">{s.label}</div>
              </div>
            ))}
          </div>

          {/* items list */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-base text-foreground">Farmer Contributions</h3>
              {batch.status === 'OPEN' && (
                <button
                  onClick={() => setAddMode((v) => !v)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-deep text-white text-xs font-semibold hover:bg-[#1c2e24] transition-colors"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              )}
            </div>

            {/* add item form */}
            <AnimatePresence>
              {addMode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-3"
                >
                  <div className="p-4 rounded-xl border border-brand-fresh/30 bg-brand-subtle/50 space-y-3">
                    <div className="text-xs font-semibold text-foreground-secondary uppercase tracking-wider">Add Farmer Contribution</div>

                    <div>
                      <label className="text-xs text-foreground-secondary">Select Farmer</label>
                      <select
                        value={form.farmerId}
                        onChange={(e) => setForm((p) => ({ ...p, farmerId: e.target.value }))}
                        className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
                      >
                        <option value="">Choose farmer...</option>
                        {farmers.map((f) => (
                          <option key={f.id} value={f.id}>{f.user?.name || f.name || f.id}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-xs text-foreground-secondary">Qty (KG)</label>
                        <input
                          type="number"
                          value={form.quantity}
                          onChange={(e) => setForm((p) => ({ ...p, quantity: +e.target.value }))}
                          className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-foreground-secondary">Grade</label>
                        <select
                          value={form.qualityGrade}
                          onChange={(e) => setForm((p) => ({ ...p, qualityGrade: e.target.value }))}
                          className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
                        >
                          <option value="A+">A+</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-foreground-secondary">₹/KG</label>
                        <input
                          type="number"
                          value={form.pricePerKg}
                          onChange={(e) => setForm((p) => ({ ...p, pricePerKg: +e.target.value }))}
                          className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
                        />
                      </div>
                    </div>

                    {success && (
                      <div className="flex items-center gap-2 text-green-700 text-xs bg-green-50 rounded-lg px-3 py-2">
                        <CheckCircle className="w-4 h-4" /> {success}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button onClick={() => setAddMode(false)} className="flex-1 py-2 rounded-lg border border-border text-xs font-semibold text-foreground">Cancel</button>
                      <button
                        onClick={handleAddItem}
                        disabled={saving || !form.farmerId}
                        className="flex-1 py-2 rounded-lg bg-brand-deep text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        Confirm
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* items */}
            <div className="space-y-2">
              {batch.items.map((item, i) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white hover:bg-background-secondary/40 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-brand-subtle flex items-center justify-center text-sm font-bold text-brand-deep shrink-0">
                    {(item.farmerName || 'F').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground">{item.farmerName || item.farmerId}</div>
                    <div className="flex items-center gap-2 text-[11px] text-foreground-secondary mt-0.5">
                      <span>{item.quantity.toLocaleString()} KG</span>
                      {item.pricePerKg && <span>@ ₹{item.pricePerKg}/KG</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {item.qualityGrade && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-subtle text-brand-deep">
                        {item.qualityGrade}
                      </span>
                    )}
                    {item.pricePerKg && (
                      <div className="text-xs font-mono font-bold text-foreground mt-1">
                        ₹{(item.quantity * item.pricePerKg / 1000).toFixed(0)}K
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {batch.items.length === 0 && (
                <div className="text-center py-6 text-foreground-secondary text-sm border border-dashed border-border rounded-xl">
                  No items in this batch yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─── create batch modal ───────────────────────────────────────────────────────
const CreateBatchModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onCreate: (cropId: string, cropName: string) => Promise<void>;
}> = ({ open, onClose, onCreate }) => {
  const [selectedCrop, setSelectedCrop] = useState('');
  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState('');

  const handleCreate = async () => {
    const crop = ALL_CROPS.find((c) => c.id === selectedCrop);
    if (!crop) return;
    setCreating(true);
    try {
      await onCreate(crop.id, crop.name);
      setSuccess(`Batch created for ${crop.name}!`);
      setTimeout(() => { setSuccess(''); onClose(); setSelectedCrop(''); }, 1800);
    } finally {
      setCreating(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="bg-gradient-to-r from-brand-dark to-[#1c3024] p-5 flex items-center justify-between">
          <div>
            <div className="font-display font-bold text-white">New Aggregation Batch</div>
            <div className="text-white/60 text-xs mt-0.5">Select a crop to start collecting</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-foreground-secondary block mb-2">Select Crop</label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_CROPS.map((crop) => (
                <button
                  key={crop.id}
                  onClick={() => setSelectedCrop(crop.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all text-left ${
                    selectedCrop === crop.id
                      ? 'border-brand-deep bg-brand-subtle'
                      : 'border-border hover:border-brand-fresh'
                  }`}
                >
                  <span className="text-xl">{CROP_EMOJI[crop.name] || '🌿'}</span>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{crop.name}</div>
                    <div className="text-[10px] text-foreground-muted">{crop.category}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 text-green-700 text-sm bg-green-50 border border-green-200 rounded-xl px-4 py-3">
              <CheckCircle className="w-4 h-4" /> {success}
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={!selectedCrop || creating}
            className="w-full py-3 rounded-xl bg-brand-fresh text-brand-dark font-bold flex items-center justify-center gap-2 hover:bg-[#8cba36] transition-colors disabled:opacity-50"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitMerge className="w-4 h-4" />}
            Create Batch
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ─── main page ────────────────────────────────────────────────────────────────
const FpoStockHubPage: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // ── load ──────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [batchRes, farmerRes] = await Promise.all([
        httpFpo.getAggregation(),
        httpFpo.getFarmers(),
      ]);

      const gotBatches = batchRes.success && batchRes.data?.batches?.length > 0;

      if (gotBatches) {
        setBatches(batchRes.data.batches.map((b: any) => ({
          id: b.id,
          cropName: b.cropName,
          cropId: b.cropId,
          totalQuantity: b.totalQuantity || 0,
          status: b.status || 'OPEN',
          qualityGrade: b.qualityGrade,
          createdAt: b.createdAt,
          items: (b.items || []).map((i: any) => ({
            id: i.id,
            farmerId: i.farmerId,
            farmerName: i.produce?.cropName ? undefined : i.farmerName,
            quantity: i.quantity,
            qualityGrade: i.qualityGrade,
            pricePerKg: i.pricePerKg,
          })),
        })));
        setApiError(false);
      } else throw new Error('no data');

      if (farmerRes.success) {
        setFarmers(farmerRes.data?.farmers || []);
      }
    } catch {
      setBatches(MOCK_BATCHES);
      setFarmers(
        MEMBER_FARMERS.slice(0, 8).map((f) => ({
          id: f.id,
          user: { name: f.name },
          village: f.village,
        }))
      );
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── create batch ───────────────────────────────────────────────────────────
  const handleCreate = async (cropId: string, cropName: string) => {
    try {
      const res = await httpFpo.createBatch({ cropId, cropName });
      if (res.success) {
        setBatches((prev) => [{ id: res.data.id, cropName, totalQuantity: 0, status: 'OPEN', items: [] }, ...prev]);
      } else throw new Error();
    } catch {
      // demo fallback
      setBatches((prev) => [{
        id: `BATCH-NK-${Date.now().toString().slice(-3)}`,
        cropName,
        totalQuantity: 0,
        status: 'OPEN',
        items: [],
        createdAt: new Date().toISOString().slice(0, 10),
      }, ...prev]);
    }
    setShowCreate(false);
  };

  // ── add item ───────────────────────────────────────────────────────────────
  const handleAddItem = async (batchId: string, itemData: any) => {
    const farmer = farmers.find((f) => f.id === itemData.farmerId);
    try {
      const res = await httpFpo.addBatchItem(batchId, itemData);
      if (!res.success) throw new Error();
    } catch { /* demo */ }

    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== batchId) return b;
        const newItem = {
          id: `BI-${Date.now()}`,
          farmerId: itemData.farmerId,
          farmerName: farmer?.user?.name || itemData.farmerId,
          quantity: itemData.quantity,
          qualityGrade: itemData.qualityGrade,
          pricePerKg: itemData.pricePerKg,
        };
        return {
          ...b,
          items: [...b.items, newItem],
          totalQuantity: b.totalQuantity + itemData.quantity,
        };
      })
    );

    // also update selectedBatch in drawer
    setSelectedBatch((prev) => {
      if (!prev || prev.id !== batchId) return prev;
      const newItem = {
        id: `BI-${Date.now()}`,
        farmerId: itemData.farmerId,
        farmerName: farmer?.user?.name || itemData.farmerId,
        quantity: itemData.quantity,
        qualityGrade: itemData.qualityGrade,
        pricePerKg: itemData.pricePerKg,
      };
      return { ...prev, items: [...prev.items, newItem], totalQuantity: prev.totalQuantity + itemData.quantity };
    });
  };

  // ── update status ──────────────────────────────────────────────────────────
  const handleUpdateStatus = async (batchId: string, newStatus: string) => {
    setUpdatingId(batchId);
    try {
      await httpFpo.updateBatchStatus(batchId, { status: newStatus });
    } catch { /* demo */ }
    setBatches((prev) => prev.map((b) => b.id === batchId ? { ...b, status: newStatus } : b));
    setUpdatingId(null);
  };

  // ── derived ───────────────────────────────────────────────────────────────
  const filtered = batches.filter((b) => {
    const matchSearch = !search.trim() || b.cropName.toLowerCase().includes(search.toLowerCase()) || b.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalQty = batches.reduce((s, b) => s + b.totalQuantity, 0);
  const openCount = batches.filter((b) => b.status === 'OPEN').length;
  const readyCount = batches.filter((b) => b.status === 'READY_FOR_SALE').length;

  return (
    <div className="space-y-6">

      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden min-h-[180px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1400&q=80"
          alt="Aggregation center"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1a10]/92 via-[#0d1a10]/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1a10]/80 via-transparent to-transparent" />

        <div className="absolute top-5 left-6 flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-fresh/20 border border-brand-fresh/40 text-brand-fresh text-[11px] font-bold backdrop-blur-sm">
            <GitMerge className="w-3 h-3" /> {batches.length} Batches Active
          </span>
          {apiError && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-semibold backdrop-blur-sm">
              Demo Data
            </span>
          )}
        </div>

        <div className="relative z-10 p-6 w-full">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Stock Hub</h1>
              <p className="text-white/60 text-sm mt-1">Aggregate farmer produce into saleable batches · {FPO_PROFILE.name}</p>

              {/* mini stats */}
              <div className="flex items-center gap-3 mt-3 flex-wrap">
                {[
                  { label: 'Total Aggregated', val: `${(totalQty / 1000).toFixed(0)} T` },
                  { label: 'Open Batches', val: openCount },
                  { label: 'Ready to Sell', val: readyCount },
                ].map((s) => (
                  <div key={s.label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-3 py-1.5">
                    <div className="text-base font-display font-extrabold text-white leading-none">{s.val}</div>
                    <div className="text-[10px] text-white/50">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={load}
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-fresh text-brand-dark font-bold text-sm hover:bg-[#8cba36] transition-colors shadow-lg"
              >
                <Plus className="w-4 h-4" /> New Batch
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS STRIP ──────────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { icon: <Plus className="w-3.5 h-3.5" />, label: '1. Create Batch', color: 'bg-blue-50 text-blue-600' },
            { icon: <Users className="w-3.5 h-3.5" />, label: '2. Add Farmers', color: 'bg-brand-subtle text-brand-deep' },
            { icon: <Award className="w-3.5 h-3.5" />, label: '3. Grade & QC', color: 'bg-violet-50 text-violet-600' },
            { icon: <CheckCircle className="w-3.5 h-3.5" />, label: '4. Mark Ready', color: 'bg-emerald-50 text-emerald-600' },
            { icon: <Truck className="w-3.5 h-3.5" />, label: '5. Fulfil Orders', color: 'bg-amber-50 text-amber-600' },
          ].map((step, i) => (
            <React.Fragment key={step.label}>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${step.color}`}>
                {step.icon} {step.label}
              </div>
              {i < 4 && <ChevronRight className="w-3.5 h-3.5 text-foreground-muted shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── FILTERS ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batch or crop…"
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {(['All', 'OPEN', 'PROCESSING', 'GRADED', 'READY_FOR_SALE', 'CLOSED'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === s
                  ? 'bg-brand-deep text-white'
                  : 'bg-white border border-border text-foreground-secondary hover:bg-background-secondary'
              }`}
            >
              {s === 'All' ? 'All' : batchStatusConfig[s]?.label || s}
              {s !== 'All' && ` (${batches.filter((b) => b.status === s).length})`}
            </button>
          ))}
        </div>
        <span className="text-xs text-foreground-muted">{filtered.length} batches</span>
      </div>

      {/* ── BATCH GRID ──────────────────────────────────────────────────── */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-brand-subtle/50 flex items-center justify-center mx-auto mb-4">
            <GitMerge className="w-8 h-8 text-brand-primary/40" />
          </div>
          <p className="font-semibold text-foreground">No batches found</p>
          <p className="text-sm text-foreground-secondary mt-1">Create your first aggregation batch to get started.</p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-4 px-5 py-2.5 rounded-xl bg-brand-deep text-white font-semibold text-sm hover:bg-[#1c2e24] transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-1" /> Create First Batch
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((b) => (
              <BatchCard
                key={b.id}
                batch={b}
                onSelect={setSelectedBatch}
                onUpdateStatus={handleUpdateStatus}
                updating={updatingId === b.id}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── INVENTORY MOVEMENT CHART ─────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-foreground">Stock Movement (Last 10 Days)</h3>
            <p className="text-[11px] text-foreground-secondary">Incoming vs outgoing (KG)</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-foreground-muted">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#3F6B3F] inline-block" /> Incoming</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#9CCB45] inline-block" /> Outgoing</span>
          </div>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={INVENTORY_MOVEMENT_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}T`} />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid rgba(30,50,30,0.12)', borderRadius: 8, fontSize: 11 }}
                formatter={(v: number, name: string) => [`${v} KG`, name === 'incoming' ? 'Incoming' : 'Outgoing']}
              />
              <Bar dataKey="incoming" fill="#3F6B3F" radius={[3, 3, 0, 0]} />
              <Bar dataKey="outgoing" fill="#9CCB45" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── MODALS / DRAWERS ─────────────────────────────────────────────── */}
      <CreateBatchModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreate}
      />

      <AnimatePresence>
        {selectedBatch && (
          <BatchDrawer
            batch={selectedBatch}
            farmers={farmers}
            onClose={() => setSelectedBatch(null)}
            onAddItem={handleAddItem}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default FpoStockHubPage;

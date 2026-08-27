import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Plus, Search, Trash2, Phone, MapPin, Leaf, Award,
  ChevronRight, RefreshCw, X, CheckCircle, Clock, AlertCircle,
  Loader2, UserCheck, BarChart3, Calendar, TrendingUp, Eye,
  UserPlus, BadgeCheck, Filter,
} from 'lucide-react';
import { httpFpo } from '../../system/http';
import { MEMBER_FARMERS, FPO_PROFILE } from './fpoData';

// ─── helpers ────────────────────────────────────────────────────────────────
const qualityColor: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  A: 'bg-green-100 text-green-700 border-green-200',
  B: 'bg-blue-100 text-blue-700 border-blue-200',
  C: 'bg-amber-100 text-amber-700 border-amber-200',
};

const statusDot: Record<string, string> = {
  Active: 'bg-green-500',
  Inactive: 'bg-gray-400',
  Pending: 'bg-amber-500',
};

const CROP_EMOJI: Record<string, string> = {
  Tomato: '🍅', Onion: '🧅', Wheat: '🌾', Pomegranate: '🍎',
  Grapes: '🍇', Soybean: '🫘', Potato: '🥔', Cotton: '☁️',
};

// ─── shared UI atoms ─────────────────────────────────────────────────────────
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-background-secondary rounded-xl ${className}`} />
);

const Empty: React.FC<{ text: string; sub?: string; action?: React.ReactNode }> = ({ text, sub, action }) => (
  <div className="text-center py-16">
    <div className="w-16 h-16 rounded-2xl bg-brand-subtle/50 flex items-center justify-center mx-auto mb-4">
      <Users className="w-8 h-8 text-brand-primary/40" />
    </div>
    <p className="font-semibold text-foreground">{text}</p>
    {sub && <p className="text-sm text-foreground-secondary mt-1">{sub}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// ─── farmer card ─────────────────────────────────────────────────────────────
const FarmerCard: React.FC<{
  farmer: any;
  rank?: number;
  onRemove: (id: string) => void;
  removing: boolean;
  onClick: () => void;
}> = ({ farmer, rank, onRemove, removing, onClick }) => {
  const name = farmer.user?.name || farmer.name || farmer.id;
  const crops = farmer.produce
    ? farmer.produce.slice(0, 3).map((p: any) => p.cropName)
    : farmer.crops || [];
  const quality = farmer.quality || '';
  const status = farmer.status || 'Active';
  const village = farmer.village || '';
  const district = farmer.district || '';
  const phone = farmer.user?.phone || farmer.phone || '';
  const landArea = farmer.landArea || '';
  const totalQty = farmer.totalQuantity || 0;
  const lastCollection = farmer.lastCollection || farmer.joinedAt || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="group bg-white rounded-2xl border border-border hover:border-brand-fresh/40 hover:shadow-card transition-all overflow-hidden cursor-pointer"
      onClick={onClick}
    >
      {/* top accent bar */}
      <div className={`h-1 w-full ${status === 'Active' ? 'bg-gradient-to-r from-brand-fresh to-emerald-400' : status === 'Pending' ? 'bg-amber-400' : 'bg-gray-300'}`} />

      <div className="p-4">
        {/* header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* avatar */}
            <div className="relative">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-subtle to-brand-fresh/20 border-2 border-brand-fresh/30 flex items-center justify-center text-brand-deep font-bold text-base shrink-0">
                {name.charAt(0)}
              </div>
              {rank && rank <= 3 && (
                <span className="absolute -top-1 -right-1 text-xs">
                  {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-foreground">{name}</span>
                {status === 'Active' && <BadgeCheck className="w-3.5 h-3.5 text-brand-fresh" />}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-foreground-secondary mt-0.5">
                <MapPin className="w-3 h-3" />
                {village}{district ? `, ${district}` : ''}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {quality && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${qualityColor[quality] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                {quality}
              </span>
            )}
            <span className={`flex items-center gap-1 text-[10px] font-semibold ${
              status === 'Active' ? 'text-green-600' : status === 'Pending' ? 'text-amber-600' : 'text-gray-500'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusDot[status] || 'bg-gray-400'}`} />
              {status}
            </span>
          </div>
        </div>

        {/* crops */}
        {crops.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {crops.map((c: string) => (
              <span key={c} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-subtle/60 text-brand-deep text-[10px] font-semibold">
                <span>{CROP_EMOJI[c] || '🌱'}</span> {c}
              </span>
            ))}
          </div>
        )}

        {/* stats row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {landArea && (
            <div className="text-center p-2 rounded-lg bg-background-secondary/50">
              <div className="text-xs font-bold text-foreground">{landArea}</div>
              <div className="text-[9px] text-foreground-muted mt-0.5">Land</div>
            </div>
          )}
          {totalQty > 0 && (
            <div className="text-center p-2 rounded-lg bg-background-secondary/50">
              <div className="text-xs font-bold text-foreground">{(totalQty / 1000).toFixed(1)}T</div>
              <div className="text-[9px] text-foreground-muted mt-0.5">Supplied</div>
            </div>
          )}
          {(farmer.produce?.length > 0) && (
            <div className="text-center p-2 rounded-lg bg-background-secondary/50">
              <div className="text-xs font-bold text-foreground">{farmer.produce?.length || crops.length}</div>
              <div className="text-[9px] text-foreground-muted mt-0.5">Listings</div>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          {phone ? (
            <span className="flex items-center gap-1 text-[10px] text-foreground-muted">
              <Phone className="w-3 h-3" /> {phone}
            </span>
          ) : lastCollection ? (
            <span className="flex items-center gap-1 text-[10px] text-foreground-muted">
              <Calendar className="w-3 h-3" /> {lastCollection}
            </span>
          ) : <span />}

          <button
            onClick={(e) => { e.stopPropagation(); onRemove(farmer.id); }}
            disabled={removing}
            className="flex items-center gap-1 text-[10px] font-semibold text-red-400 hover:text-red-600 transition-colors disabled:opacity-50"
          >
            {removing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
            Remove
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ─── farmer detail drawer ─────────────────────────────────────────────────────
const FarmerDrawer: React.FC<{ farmer: any | null; onClose: () => void }> = ({ farmer, onClose }) => {
  if (!farmer) return null;
  const name = farmer.user?.name || farmer.name || farmer.id;
  const crops = farmer.produce
    ? farmer.produce.map((p: any) => p.cropName)
    : farmer.crops || [];

  return (
    <AnimatePresence>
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
          {/* header image */}
          <div className="relative h-32 bg-gradient-to-br from-brand-dark to-[#1c3024] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
              alt="Farm"
              className="w-full h-full object-cover opacity-30"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-4 left-5 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-brand-fresh border-2 border-white flex items-center justify-center text-white font-bold text-lg">
                {name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-white">{name}</div>
                <div className="text-white/70 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {farmer.village}{farmer.district ? `, ${farmer.district}` : ''}
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* status + quality */}
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                farmer.status === 'Active' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusDot[farmer.status || 'Active']}`} />
                {farmer.status || 'Active'}
              </span>
              {farmer.quality && (
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${qualityColor[farmer.quality] || ''}`}>
                  Grade {farmer.quality}
                </span>
              )}
            </div>

            {/* info grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Land Area', value: farmer.landArea || '-', icon: <Leaf className="w-3.5 h-3.5" /> },
                { label: 'Supplied', value: farmer.totalQuantity ? `${(farmer.totalQuantity / 1000).toFixed(1)} T` : '-', icon: <TrendingUp className="w-3.5 h-3.5" /> },
                { label: 'Phone', value: farmer.user?.phone || farmer.phone || '-', icon: <Phone className="w-3.5 h-3.5" /> },
                { label: 'Joined', value: farmer.joinDate || farmer.joinedAt?.slice(0, 10) || '-', icon: <Calendar className="w-3.5 h-3.5" /> },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-background-secondary/60">
                  <div className="flex items-center gap-1.5 text-[10px] text-foreground-secondary mb-1">
                    <span className="text-brand-primary">{item.icon}</span>
                    {item.label}
                  </div>
                  <div className="text-sm font-semibold text-foreground">{item.value}</div>
                </div>
              ))}
            </div>

            {/* crops */}
            {crops.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-foreground-secondary mb-2 uppercase tracking-wider">Crops</div>
                <div className="flex flex-wrap gap-2">
                  {crops.map((c: string) => (
                    <span key={c} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-subtle text-brand-deep text-xs font-semibold">
                      <span className="text-sm">{CROP_EMOJI[c] || '🌱'}</span> {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* active produce listings */}
            {farmer.produce && farmer.produce.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-foreground-secondary mb-2 uppercase tracking-wider">Active Produce</div>
                <div className="space-y-2">
                  {farmer.produce.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-white">
                      <div>
                        <div className="text-sm font-semibold text-foreground">{p.cropName}</div>
                        {p.availableQuantity && (
                          <div className="text-xs text-foreground-secondary">{p.availableQuantity.toLocaleString()} KG available</div>
                        )}
                      </div>
                      {p.qualityGrade && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${qualityColor[p.qualityGrade] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                          {p.qualityGrade}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* last collection */}
            {farmer.lastCollection && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-brand-subtle/40 border border-brand-fresh/20">
                <CheckCircle className="w-4 h-4 text-brand-primary shrink-0" />
                <span className="text-xs text-foreground-secondary">Last collection: <span className="font-semibold text-foreground">{farmer.lastCollection}</span></span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

// ─── main page ────────────────────────────────────────────────────────────────
const FpoFarmersPage: React.FC = () => {
  const [farmers, setFarmers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addCode, setAddCode] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<any | null>(null);

  // ── load ──────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await httpFpo.getFarmers();
      if (res.success && res.data?.farmers) {
        setFarmers(res.data.farmers);
        setApiError(false);
      } else throw new Error('API failed');
    } catch {
      setFarmers(
        MEMBER_FARMERS.map((f) => ({
          id: f.id,
          user: { name: f.name, phone: f.phone },
          village: f.village,
          district: FPO_PROFILE.district,
          quality: f.quality,
          status: f.status,
          totalQuantity: f.totalQuantity,
          landArea: f.landArea,
          lastCollection: f.lastCollection,
          joinDate: f.joinDate,
          crops: f.crops,
          produce: f.crops.map((c, i) => ({ id: `${f.id}-${i}`, cropName: c })),
        }))
      );
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── add ───────────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!addCode.trim()) return;
    setAdding(true);
    setAddError('');
    setAddSuccess('');
    try {
      const res = await httpFpo.addFarmer(addCode.trim());
      if (res.success) {
        setAddSuccess(`Farmer added successfully!`);
        setAddCode('');
        setTimeout(() => setAddSuccess(''), 3000);
        load();
      } else {
        setAddError(res.message || 'Farmer not found');
      }
    } catch {
      // demo fallback
      setFarmers((prev) => [
        {
          id: `FF${Date.now()}`,
          user: { name: `Farmer (${addCode})`, phone: '' },
          village: 'Nashik',
          district: FPO_PROFILE.district,
          status: 'Pending',
          quality: 'B',
          totalQuantity: 0,
          produce: [],
          crops: [],
        },
        ...prev,
      ]);
      setAddSuccess('Farmer added (demo mode).');
      setAddCode('');
      setTimeout(() => setAddSuccess(''), 3000);
    } finally {
      setAdding(false);
    }
  };

  // ── remove ────────────────────────────────────────────────────────────────
  const handleRemove = async (id: string) => {
    setRemoving(id);
    try {
      await httpFpo.removeFarmer(id);
    } catch { /* ignore */ }
    setFarmers((prev) => prev.filter((f) => f.id !== id));
    setRemoving(null);
  };

  // ── derived ───────────────────────────────────────────────────────────────
  const allCrops = Array.from(
    new Set(
      farmers.flatMap((f) =>
        f.produce ? f.produce.map((p: any) => p.cropName) : f.crops || []
      )
    )
  );

  const filtered = farmers.filter((f) => {
    const name = (f.user?.name || f.name || '').toLowerCase();
    const village = (f.village || '').toLowerCase();
    const crops = f.produce
      ? f.produce.map((p: any) => p.cropName.toLowerCase())
      : (f.crops || []).map((c: string) => c.toLowerCase());

    const matchSearch =
      !search.trim() ||
      name.includes(search.toLowerCase()) ||
      village.includes(search.toLowerCase()) ||
      crops.some((c: string) => c.includes(search.toLowerCase()));

    const matchCrop =
      cropFilter === 'All' || crops.includes(cropFilter.toLowerCase());

    const matchStatus =
      statusFilter === 'All' || (f.status || 'Active') === statusFilter;

    return matchSearch && matchCrop && matchStatus;
  });

  const sorted = [...filtered].sort((a, b) => (b.totalQuantity || 0) - (a.totalQuantity || 0));

  // stats
  const activeCount = farmers.filter((f) => (f.status || 'Active') === 'Active').length;
  const pendingCount = farmers.filter((f) => f.status === 'Pending').length;
  const totalSupplied = farmers.reduce((s, f) => s + (f.totalQuantity || 0), 0);

  return (
    <div className="space-y-6">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden min-h-[160px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1400&q=80"
          alt="Farmers"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1a10]/90 via-[#0d1a10]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1a10]/80 via-transparent to-transparent" />

        <div className="absolute top-5 left-6 flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-fresh/20 border border-brand-fresh/40 text-brand-fresh text-[11px] font-bold backdrop-blur-sm">
            <Users className="w-3 h-3" /> {farmers.length} Members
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
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Member Farmers</h1>
              <p className="text-white/60 text-sm mt-1">Manage your FPO farmer network · {FPO_PROFILE.name}</p>
            </div>
            <button
              onClick={() => setShowAddPanel((v) => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-fresh text-brand-dark font-bold text-sm hover:bg-[#8cba36] transition-colors shadow-lg"
            >
              <UserPlus className="w-4 h-4" /> Add Farmer
            </button>
          </div>
        </div>
      </div>

      {/* ── ADD PANEL ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showAddPanel && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-brand-fresh/30 bg-gradient-to-br from-brand-subtle/60 to-white p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-display font-bold text-base text-foreground">Add Farmer by Code</h3>
                  <p className="text-xs text-foreground-secondary mt-0.5">Enter the unique farmer registration code to add them to your FPO.</p>
                </div>
                <button onClick={() => setShowAddPanel(false)} className="w-8 h-8 rounded-full bg-background-secondary flex items-center justify-center text-foreground-muted hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-3">
                <input
                  value={addCode}
                  onChange={(e) => setAddCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  placeholder="e.g. FRM-NSK-2026-00847"
                  className="flex-1 h-11 px-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh focus:ring-2 focus:ring-brand-fresh/20 transition-all"
                />
                <button
                  onClick={handleAdd}
                  disabled={adding || !addCode.trim()}
                  className="h-11 px-5 rounded-xl bg-brand-deep text-white font-semibold text-sm flex items-center gap-2 hover:bg-[#1c2e24] transition-colors disabled:opacity-50"
                >
                  {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add Member
                </button>
              </div>
              {addError && (
                <div className="mt-3 flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {addError}
                </div>
              )}
              {addSuccess && (
                <div className="mt-3 flex items-center gap-2 text-green-700 text-sm bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
                  <CheckCircle className="w-4 h-4 shrink-0" /> {addSuccess}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STATS ROW ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Farmers', value: farmers.length, icon: <Users className="w-4 h-4 text-blue-600" />, bg: 'bg-blue-50', val_color: 'text-blue-700' },
          { label: 'Active', value: activeCount, icon: <UserCheck className="w-4 h-4 text-green-600" />, bg: 'bg-green-50', val_color: 'text-green-700' },
          { label: 'Pending', value: pendingCount, icon: <Clock className="w-4 h-4 text-amber-600" />, bg: 'bg-amber-50', val_color: 'text-amber-700' },
          { label: 'Total Supplied', value: `${(totalSupplied / 1000).toFixed(0)}T`, icon: <BarChart3 className="w-4 h-4 text-brand-primary" />, bg: 'bg-brand-subtle', val_color: 'text-brand-deep' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-border p-4 flex items-center gap-3 hover:shadow-card transition-shadow"
          >
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>{s.icon}</div>
            <div>
              <div className={`text-xl font-display font-extrabold ${s.val_color}`}>{s.value}</div>
              <div className="text-[11px] text-foreground-secondary">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── FILTERS ──────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, village, crop…"
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
          />
        </div>
        <select
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value)}
          className="h-10 px-3 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
        >
          <option value="All">All Crops</option>
          {allCrops.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-brand-fresh"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button
          onClick={load}
          className="h-10 w-10 rounded-xl border border-border bg-white flex items-center justify-center text-foreground-muted hover:text-brand-deep hover:border-brand-fresh transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <span className="text-xs text-foreground-muted">{sorted.length} of {farmers.length} farmers</span>
      </div>

      {/* ── CONTENT ──────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-52" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <Empty
          text={farmers.length === 0 ? 'No farmers yet' : 'No farmers match your filters'}
          sub={farmers.length === 0 ? 'Add your first farmer using a registration code.' : 'Try adjusting the search or filters.'}
          action={farmers.length === 0 ? (
            <button
              onClick={() => setShowAddPanel(true)}
              className="px-5 py-2.5 rounded-xl bg-brand-deep text-white font-semibold text-sm hover:bg-[#1c2e24] transition-colors"
            >
              <Plus className="w-4 h-4 inline mr-1" /> Add First Farmer
            </button>
          ) : undefined}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {sorted.map((f, i) => (
              <FarmerCard
                key={f.id}
                farmer={f}
                rank={i + 1}
                onRemove={handleRemove}
                removing={removing === f.id}
                onClick={() => setSelectedFarmer(f)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── FARMER DETAIL DRAWER ─────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedFarmer && (
          <FarmerDrawer farmer={selectedFarmer} onClose={() => setSelectedFarmer(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default FpoFarmersPage;

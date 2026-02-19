import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    Users, Building, DollarSign, LogOut, Plus, ArrowRight,
    Wrench, FileText, Home, AlertTriangle, TrendingUp,
    ChevronRight, Bell, Search, BarChart3,
    ArrowUpRight, ArrowDownRight, CircleDot, Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateTenantModal } from '../../components/modals/CreateTenantModal';
import { CreateBuildingModal } from '../../components/modals/CreateBuildingModal';
import { CreateLeaseModal } from '../../components/modals/CreateLeaseModal';
import { CreateInvoiceModal } from '../../components/modals/CreateInvoiceModal';

const AdminDashboard = () => {
    const { logout, user } = useAuth();
    const [stats, setStats] = useState({ tenants: 0, properties: 0, units: 0, revenue: 0, unpaid: 0, overdueCount: 0, occupancy: 0 });
    const [tenants, setTenants] = useState([]);
    const [leases, setLeases] = useState([]);
    const [recentInvoices, setRecentInvoices] = useState([]);
    const [maintenanceRequests, setMaintenanceRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeNav, setActiveNav] = useState('dashboard');

    // Modal states
    const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
    const [isBuildingModalOpen, setIsBuildingModalOpen] = useState(false);
    const [isLeaseModalOpen, setIsLeaseModalOpen] = useState(false);
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

    const fetchData = async () => {
        try {
            const [tenantsRes, buildingsRes, invoicesRes, unitsRes, maintRes, leasesRes] = await Promise.all([
                api.get('tenants/'),
                api.get('buildings/'),
                api.get('invoices/'),
                api.get('units/'),
                api.get('maintenance/'),
                api.get('leases/')
            ]);

            setTenants(tenantsRes.data);
            setLeases(leasesRes.data);
            setRecentInvoices(invoicesRes.data.slice(0, 5));

            const openMaint = maintRes.data.filter(m => m.status !== 'RESOLVED' && m.status !== 'CANCELLED');
            setMaintenanceRequests(openMaint.slice(0, 4));

            const totalRevenue = invoicesRes.data
                .filter(i => i.status === 'PAID')
                .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

            const totalUnpaid = invoicesRes.data
                .filter(i => i.status === 'UNPAID' || i.status === 'OVERDUE')
                .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

            const overdueCount = invoicesRes.data
                .filter(i => i.status === 'OVERDUE' || (i.status === 'UNPAID' && new Date(i.due_date) < new Date()))
                .length;

            // occupancy = units with active leases / total units
            const totalUnits = unitsRes.data.length;
            const occupiedUnits = unitsRes.data.filter(u => u.is_occupied).length;
            const occupancy = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

            setStats({
                tenants: tenantsRes.data.length,
                properties: buildingsRes.data.length,
                units: totalUnits,
                revenue: totalRevenue,
                unpaid: totalUnpaid,
                overdueCount,
                occupancy
            });

        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // Avatar color from name
    const getAvatarColor = (name) => {
        const colors = [
            'from-violet-500 to-purple-600',
            'from-blue-500 to-cyan-600',
            'from-emerald-500 to-teal-600',
            'from-orange-500 to-amber-600',
            'from-rose-500 to-pink-600',
            'from-indigo-500 to-blue-600',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    const getInitials = (first, last) => {
        return `${(first || '?')[0]}${(last || '?')[0]}`.toUpperCase();
    };

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                </div>
                <p className="text-slate-400 text-sm animate-pulse">Se încarcă dashboard-ul...</p>
            </div>
        </div>
    );

    const totalIncome = stats.revenue + stats.unpaid;
    const collectionRate = totalIncome > 0 ? Math.round((stats.revenue / totalIncome) * 100) : 100;

    return (
        <div className="min-h-screen bg-[#0a0a1a] text-slate-200">

            {/* ═══════════════ HEADER ═══════════════ */}
            <header className="border-b border-white/5 bg-[#0e0e24]/80 backdrop-blur-xl sticky top-0 z-30">
                <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-2 rounded-xl shadow-lg shadow-indigo-500/25">
                                <Home className="w-5 h-5 text-white" />
                            </div>
                            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0e0e24]"></div>
                        </div>
                        <span className="text-lg font-bold text-white tracking-tight">
                            Rent<span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Manager</span>
                        </span>
                    </div>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center bg-white/5 p-1 rounded-xl border border-white/5">
                        <Link to="/admin" className="px-4 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-500/20 to-violet-500/20 rounded-lg border border-indigo-500/20">
                            Dashboard
                        </Link>
                        <Link to="/admin/properties" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Proprietăți
                        </Link>
                        <Link to="/admin/maintenance" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors flex items-center gap-2">
                            Mentenanță
                            {maintenanceRequests.length > 0 && (
                                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-[10px] text-white font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                                    {maintenanceRequests.length}
                                </span>
                            )}
                        </Link>
                    </nav>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                            A
                        </div>
                        <button onClick={logout} className="p-2 hover:bg-white/5 rounded-lg transition-colors" title="Deconectare">
                            <LogOut className="w-4 h-4 text-slate-500 hover:text-white transition-colors" />
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-8">

                {/* ═══════════════ WELCOME + ACTIONS ═══════════════ */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <p className="text-sm text-slate-500 mb-1">Bun venit înapoi 👋</p>
                        <h1 className="text-3xl font-bold text-white">
                            Dashboard <span className="text-slate-600 font-normal text-lg">/ Prezentare generală</span>
                        </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setIsBuildingModalOpen(true)}
                            className="flex items-center px-3.5 py-2 text-sm bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-all border border-white/5 hover:border-white/10"
                        >
                            <Plus className="w-4 h-4 mr-1.5 text-slate-500" /> Clădire
                        </button>
                        <button
                            onClick={() => setIsTenantModalOpen(true)}
                            className="flex items-center px-3.5 py-2 text-sm bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-all border border-white/5 hover:border-white/10"
                        >
                            <Plus className="w-4 h-4 mr-1.5 text-slate-500" /> Chiriaș
                        </button>
                        <button
                            onClick={() => setIsLeaseModalOpen(true)}
                            className="flex items-center px-3.5 py-2 text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30"
                        >
                            <Plus className="w-4 h-4 mr-1.5" /> Contract
                        </button>
                        <button
                            onClick={() => setIsInvoiceModalOpen(true)}
                            className="flex items-center px-3.5 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
                        >
                            <Plus className="w-4 h-4 mr-1.5" /> Factură
                        </button>
                    </div>
                </div>

                {/* ═══════════════ STAT CARDS ═══════════════ */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

                    {/* Card: Chiriași */}
                    <div className="group relative overflow-hidden bg-gradient-to-br from-[#12122e] to-[#0e0e24] rounded-2xl border border-white/5 p-5 hover:border-indigo-500/30 transition-all duration-300">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/10 transition-colors"></div>
                        <div className="relative">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                                    <Users className="w-4 h-4 text-indigo-400" />
                                </div>
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Chiriași</span>
                            </div>
                            <p className="text-4xl font-bold text-white mb-1">{stats.tenants}</p>
                            <p className="text-xs text-slate-500">persoane active</p>
                        </div>
                    </div>

                    {/* Card: Proprietăți */}
                    <Link to="/admin/properties">
                        <div className="group relative overflow-hidden bg-gradient-to-br from-[#12122e] to-[#0e0e24] rounded-2xl border border-white/5 p-5 hover:border-emerald-500/30 transition-all duration-300 cursor-pointer h-full">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/10 transition-colors"></div>
                            <div className="relative">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                                        <Building className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Proprietăți</span>
                                </div>
                                <p className="text-4xl font-bold text-white mb-1">{stats.properties}</p>
                                <p className="text-xs text-slate-500">{stats.units} unități · {stats.occupancy}% ocupate</p>
                            </div>
                            <ArrowUpRight className="absolute bottom-4 right-4 w-4 h-4 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                        </div>
                    </Link>

                    {/* Card: Venituri */}
                    <div className="group relative overflow-hidden bg-gradient-to-br from-[#12122e] to-[#0e0e24] rounded-2xl border border-white/5 p-5 hover:border-emerald-400/30 transition-all duration-300">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-400/10 transition-colors"></div>
                        <div className="relative">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                                </div>
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Încasat</span>
                            </div>
                            <p className="text-3xl font-bold text-emerald-400 mb-1">
                                {stats.revenue.toLocaleString('ro-RO')} <span className="text-base font-normal text-emerald-400/60">RON</span>
                            </p>
                            {/* Collection rate bar */}
                            <div className="flex items-center gap-2 mt-2">
                                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000"
                                        style={{ width: `${collectionRate}%` }}
                                    ></div>
                                </div>
                                <span className="text-xs text-slate-500">{collectionRate}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Card: Restanțe */}
                    <div className={`group relative overflow-hidden bg-gradient-to-br from-[#12122e] to-[#0e0e24] rounded-2xl border p-5 transition-all duration-300 ${stats.overdueCount > 0 ? 'border-rose-500/20 hover:border-rose-500/40' : 'border-white/5 hover:border-white/10'}`}>
                        <div className={`absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-1/2 translate-x-1/2 transition-colors ${stats.overdueCount > 0 ? 'bg-rose-500/5 group-hover:bg-rose-500/10' : 'bg-white/5'}`}></div>
                        <div className="relative">
                            <div className="flex items-center gap-2 mb-3">
                                <div className={`p-1.5 rounded-lg ${stats.overdueCount > 0 ? 'bg-rose-500/10' : 'bg-white/5'}`}>
                                    <DollarSign className={`w-4 h-4 ${stats.overdueCount > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
                                </div>
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Neîncasat</span>
                            </div>
                            <p className={`text-3xl font-bold mb-1 ${stats.unpaid > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
                                {stats.unpaid.toLocaleString('ro-RO')} <span className="text-base font-normal opacity-60">RON</span>
                            </p>
                            {stats.overdueCount > 0 && (
                                <div className="flex items-center gap-1.5 mt-1">
                                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></div>
                                    <span className="text-xs text-rose-400 font-medium">{stats.overdueCount} facturi restante</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ═══════════════ MAIN GRID ═══════════════ */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                    {/* ──── LEFT: Chiriași (8 cols) ──── */}
                    <div className="lg:col-span-8 space-y-6">

                        {/* Section Header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 rounded-xl">
                                    <Users className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">Chiriași</h2>
                                    <p className="text-xs text-slate-500">{stats.tenants} persoane înregistrate</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsTenantModalOpen(true)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition-colors"
                            >
                                <Plus className="w-3 h-3" /> Adaugă chiriaș
                            </button>
                        </div>

                        {/* Tenants List */}
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 overflow-hidden">
                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-white/[0.02] border-b border-white/5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                                <div className="col-span-5">Chiriaș</div>
                                <div className="col-span-3">Contact</div>
                                <div className="col-span-2">Status</div>
                                <div className="col-span-2 text-right">Acțiuni</div>
                            </div>

                            {/* Table Body */}
                            {tenants.length > 0 ? tenants.map((tenant, idx) => (
                                <div key={tenant.id} className={`grid grid-cols-12 gap-4 items-center px-5 py-4 hover:bg-white/[0.02] transition-colors ${idx < tenants.length - 1 ? 'border-b border-white/5' : ''}`}>
                                    <div className="col-span-5 flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getAvatarColor(tenant.user.first_name || 'A')} flex items-center justify-center text-white text-sm font-bold shadow-lg`}>
                                            {getInitials(tenant.user.first_name, tenant.user.last_name)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-white">{tenant.user.first_name} {tenant.user.last_name}</p>
                                            <p className="text-xs text-slate-500">@{tenant.user.username}</p>
                                        </div>
                                    </div>
                                    <div className="col-span-3">
                                        <p className="text-sm text-slate-300">{tenant.phone_number || '—'}</p>
                                        <p className="text-xs text-slate-500 truncate">{tenant.user.email || '—'}</p>
                                    </div>
                                    <div className="col-span-2">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-400 bg-emerald-500/10 rounded-full">
                                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                                            Activ
                                        </span>
                                    </div>
                                    <div className="col-span-2 text-right">
                                        <Link to={`/admin/tenants/${tenant.id}`} className="text-xs text-slate-500 hover:text-indigo-400 transition-colors font-medium">
                                            Detalii <ChevronRight className="w-3 h-3 inline" />
                                        </Link>
                                    </div>
                                </div>
                            )) : (
                                <div className="px-5 py-12 text-center">
                                    <Users className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                                    <p className="text-sm text-slate-500">Niciun chiriaș adăugat.</p>
                                    <button
                                        onClick={() => setIsTenantModalOpen(true)}
                                        className="mt-3 text-xs text-indigo-400 hover:text-indigo-300"
                                    >
                                        Adaugă primul chiriaș →
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* ──── CONTRACTS SECTION ──── */}
                        <div className="mt-6">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-violet-500/10 rounded-xl">
                                        <FileText className="w-4 h-4 text-violet-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-white">Contracte</h3>
                                        <p className="text-xs text-slate-500">{leases.length} contracte · {leases.filter(l => l.is_active).length} active</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsLeaseModalOpen(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-violet-400 bg-violet-500/10 hover:bg-violet-500/20 rounded-lg transition-colors"
                                >
                                    <Plus className="w-3 h-3" /> Adaugă contract
                                </button>
                            </div>

                            <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 overflow-hidden">
                                <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-white/[0.02] border-b border-white/5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                                    <div className="col-span-3">Chiriaș</div>
                                    <div className="col-span-3">Unitate</div>
                                    <div className="col-span-2">Chirie</div>
                                    <div className="col-span-2">Perioadă</div>
                                    <div className="col-span-2 text-right">Status</div>
                                </div>

                                {leases.length > 0 ? leases.map((lease, idx) => (
                                    <div key={lease.id} className={`grid grid-cols-12 gap-4 items-center px-5 py-3.5 hover:bg-white/[0.02] transition-colors ${idx < leases.length - 1 ? 'border-b border-white/5' : ''}`}>
                                        <div className="col-span-3 text-sm font-medium text-white truncate">
                                            {lease.tenant_name || `Chiriaș #${lease.tenant?.id || lease.tenant}`}
                                        </div>
                                        <div className="col-span-3 text-sm text-slate-400 truncate">
                                            {lease.unit?.building_name ? `${lease.unit.building_name} - Ap. ${lease.unit.number}` : `Unitate #${lease.unit?.id || lease.unit}`}
                                        </div>
                                        <div className="col-span-2 text-sm font-semibold text-white">
                                            {parseFloat(lease.monthly_rent).toLocaleString('ro-RO')} <span className="text-xs text-slate-500 font-normal">RON</span>
                                        </div>
                                        <div className="col-span-2 text-xs text-slate-500">
                                            {new Date(lease.start_date).toLocaleDateString('ro-RO', { month: 'short', year: 'numeric' })} — {lease.end_date ? new Date(lease.end_date).toLocaleDateString('ro-RO', { month: 'short', year: 'numeric' }) : '∞'}
                                        </div>
                                        <div className="col-span-2 text-right">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${lease.is_active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500 bg-white/5'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${lease.is_active ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                                                {lease.is_active ? 'Activ' : 'Expirat'}
                                            </span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="px-5 py-10 text-center">
                                        <FileText className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                                        <p className="text-sm text-slate-500">Niciun contract adăugat.</p>
                                        <button onClick={() => setIsLeaseModalOpen(true)} className="mt-2 text-xs text-violet-400 hover:text-violet-300">Adaugă primul contract →</button>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* ──── RIGHT SIDEBAR (4 cols) ──── */}
                    <div className="lg:col-span-4 space-y-6">

                        {/* Facturi recente */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="p-2 bg-emerald-500/10 rounded-xl">
                                    <FileText className="w-4 h-4 text-emerald-400" />
                                </div>
                                <h3 className="text-sm font-bold text-white">Facturi recente</h3>
                            </div>

                            <div className="space-y-2">
                                {recentInvoices.length > 0 ? recentInvoices.map(inv => (
                                    <div key={inv.id} className="flex items-center gap-3 p-3 bg-[#12122e]/50 rounded-xl border border-white/5 hover:border-white/10 transition-colors group">
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${inv.status === 'PAID' ? 'bg-emerald-500/10' : inv.status === 'OVERDUE' ? 'bg-rose-500/10' : 'bg-amber-500/10'
                                            }`}>
                                            <DollarSign className={`w-4 h-4 ${inv.status === 'PAID' ? 'text-emerald-400' : inv.status === 'OVERDUE' ? 'text-rose-400' : 'text-amber-400'
                                                }`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-200 truncate">{inv.tenant_name || 'N/A'}</p>
                                            <p className="text-xs text-slate-500">{new Date(inv.date_issued).toLocaleDateString('ro-RO')}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-sm font-bold text-white">{parseFloat(inv.amount).toLocaleString('ro-RO')} <span className="text-xs font-normal text-slate-500">RON</span></p>
                                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${inv.status === 'PAID' ? 'text-emerald-400 bg-emerald-500/10' : inv.status === 'OVERDUE' ? 'text-rose-400 bg-rose-500/10' : 'text-amber-400 bg-amber-500/10'
                                                }`}>
                                                {inv.status_display}
                                            </span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-6 bg-[#12122e]/50 rounded-xl border border-white/5 text-center">
                                        <FileText className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                                        <p className="text-xs text-slate-500">Nicio factură emisă.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mentenanță */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-amber-500/10 rounded-xl">
                                        <Wrench className="w-4 h-4 text-amber-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white">Tichete deschise</h3>
                                </div>
                                {maintenanceRequests.length > 0 && (
                                    <span className="text-[10px] font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                                        {maintenanceRequests.length}
                                    </span>
                                )}
                            </div>

                            <div className="space-y-2">
                                {maintenanceRequests.length > 0 ? maintenanceRequests.map(req => (
                                    <div key={req.id} className="flex items-start gap-3 p-3 bg-[#12122e]/50 rounded-xl border border-white/5 hover:border-amber-500/20 transition-colors">
                                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${req.priority === 'EMERGENCY' ? 'bg-rose-500 animate-pulse' :
                                            req.priority === 'HIGH' ? 'bg-orange-500' :
                                                req.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-slate-500'
                                            }`}></div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-200 truncate">{req.title}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {req.tenant_name} · <Clock className="w-3 h-3 inline" /> {new Date(req.date_reported).toLocaleDateString('ro-RO')}
                                            </p>
                                        </div>
                                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded flex-shrink-0 ${req.status === 'IN_PROGRESS' ? 'text-indigo-400 bg-indigo-500/10' : 'text-amber-400 bg-amber-500/10'
                                            }`}>
                                            {req.status_display || req.status}
                                        </span>
                                    </div>
                                )) : (
                                    <div className="p-6 bg-[#12122e]/50 rounded-xl border border-white/5 text-center">
                                        <Wrench className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                                        <p className="text-xs text-slate-500">Niciun tichet activ.</p>
                                    </div>
                                )}
                            </div>

                            {/* View all link */}
                            <Link to="/admin/maintenance" className="flex items-center justify-center gap-2 mt-3 py-2.5 text-xs font-medium text-slate-400 hover:text-amber-400 bg-white/[0.02] hover:bg-amber-500/5 rounded-xl border border-white/5 hover:border-amber-500/20 transition-all">
                                Vezi toate tichetele <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>

                        {/* Quick Links */}
                        <div className="space-y-2">
                            <Link to="/admin/properties" className="flex items-center gap-3 p-4 bg-gradient-to-r from-indigo-500/5 to-violet-500/5 rounded-xl border border-indigo-500/10 hover:border-indigo-500/30 transition-all group">
                                <div className="p-2 bg-indigo-500/10 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
                                    <Building className="w-4 h-4 text-indigo-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white">Proprietăți</p>
                                    <p className="text-xs text-slate-500">{stats.properties} clădiri · {stats.units} unități</p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                            </Link>
                        </div>

                    </div>
                </div>

            </main>

            {/* Modals */}
            <CreateTenantModal isOpen={isTenantModalOpen} onClose={() => setIsTenantModalOpen(false)} onSuccess={fetchData} />
            <CreateBuildingModal isOpen={isBuildingModalOpen} onClose={() => setIsBuildingModalOpen(false)} onSuccess={fetchData} />
            <CreateLeaseModal isOpen={isLeaseModalOpen} onClose={() => setIsLeaseModalOpen(false)} onSuccess={fetchData} />
            <CreateInvoiceModal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} onSuccess={fetchData} />
        </div>
    );
};

export default AdminDashboard;

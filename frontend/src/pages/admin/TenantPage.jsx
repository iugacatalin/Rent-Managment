import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../lib/api';
import {
    ArrowLeft, User, Phone, Mail, Home, FileText, CreditCard, Calendar,
    Clock, Plus, Flame, Zap, Droplets, Package, DollarSign, TrendingUp
} from 'lucide-react';

const TenantPage = () => {
    const { id } = useParams();
    const [tenant, setTenant] = useState(null);
    const [leases, setLeases] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    // Utility form
    const [showUtilityForm, setShowUtilityForm] = useState(false);
    const [utilityForm, setUtilityForm] = useState({
        type: 'GAS',
        amount: '',
        due_date: '',
        description: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');

    // Filter
    const [filterType, setFilterType] = useState('ALL');

    const fetchData = async () => {
        try {
            const [tenantRes, leasesRes, invoicesRes] = await Promise.all([
                api.get(`tenants/${id}/`),
                api.get('leases/'),
                api.get('invoices/')
            ]);
            setTenant(tenantRes.data);

            const tenantLeases = leasesRes.data.filter(l => l.tenant?.id === parseInt(id));
            setLeases(tenantLeases);

            // Get invoices for this tenant's leases
            const leaseIds = tenantLeases.map(l => l.id);
            const tenantInvoices = invoicesRes.data.filter(i => leaseIds.includes(i.lease));
            setInvoices(tenantInvoices.sort((a, b) => new Date(b.date_issued) - new Date(a.date_issued)));
        } catch (err) {
            console.error("Failed to fetch tenant data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [id]);

    const activeLease = leases.find(l => l.is_active);

    const handleSubmitUtility = async (e) => {
        e.preventDefault();
        if (!activeLease) return setFormError('Chirișul nu are un contract activ.');
        setSubmitting(true);
        setFormError('');
        try {
            await api.post('invoices/', {
                lease: activeLease.id,
                type: utilityForm.type,
                amount: utilityForm.amount,
                due_date: utilityForm.due_date,
                description: utilityForm.description,
                status: 'UNPAID'
            });
            setUtilityForm({ type: 'GAS', amount: '', due_date: '', description: '' });
            setShowUtilityForm(false);
            fetchData();
        } catch (err) {
            setFormError(err.response?.data?.detail || 'Eroare la adăugarea facturii.');
        } finally {
            setSubmitting(false);
        }
    };

    const getTypeConfig = (type) => {
        const configs = {
            'GAS': { icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10', label: 'Gaz' },
            'ELECTRICITY': { icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Curent' },
            'WATER': { icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Apă' },
            'RENT': { icon: Home, color: 'text-indigo-400', bg: 'bg-indigo-500/10', label: 'Chirie' },
            'UTILITIES': { icon: Package, color: 'text-teal-400', bg: 'bg-teal-500/10', label: 'Utilități' },
            'MAINTENANCE': { icon: Package, color: 'text-slate-400', bg: 'bg-slate-500/10', label: 'Mentenanță' },
            'OTHER': { icon: FileText, color: 'text-slate-400', bg: 'bg-slate-500/10', label: 'Altele' },
        };
        return configs[type] || configs['OTHER'];
    };

    const filteredInvoices = filterType === 'ALL'
        ? invoices
        : invoices.filter(i => i.type === filterType);

    // Stats
    const totalDue = invoices.filter(i => i.status !== 'PAID').reduce((s, i) => s + parseFloat(i.amount), 0);
    const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + parseFloat(i.amount), 0);
    const utilityTotal = invoices.filter(i => ['GAS', 'ELECTRICITY', 'WATER', 'UTILITIES'].includes(i.type) && i.status !== 'PAID')
        .reduce((s, i) => s + parseFloat(i.amount), 0);

    // Grouping by Month
    const groupedByMonth = filteredInvoices.reduce((groups, inv) => {
        const date = new Date(inv.date_issued);
        const monthYear = date.toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' });
        if (!groups[monthYear]) {
            groups[monthYear] = {
                label: monthYear,
                invoices: [],
                total: 0
            };
        }
        groups[monthYear].invoices.push(inv);
        groups[monthYear].total += parseFloat(inv.amount);
        return groups;
    }, {});

    const monthEntries = Object.values(groupedByMonth);

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
        </div>
    );

    if (!tenant) return (
        <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
            <p className="text-slate-500">Chiriaș negăsit.</p>
        </div>
    );

    const fullName = `${tenant.user.first_name} ${tenant.user.last_name}`.trim() || tenant.user.username;
    const initials = `${(tenant.user.first_name || '?')[0]}${(tenant.user.last_name || '?')[0]}`.toUpperCase();

    return (
        <div className="min-h-screen bg-[#0a0a1a] text-slate-200">

            {/* Header */}
            <header className="border-b border-white/5 bg-[#0e0e24]/80 backdrop-blur-xl sticky top-0 z-30">
                <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-indigo-500/25">
                                {initials}
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">{fullName}</h1>
                                <p className="text-xs text-slate-500">@{tenant.user.username}</p>
                            </div>
                        </div>
                    </div>
                    <nav className="hidden md:flex items-center bg-white/5 p-1 rounded-xl border border-white/5">
                        <Link to="/" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Dashboard
                        </Link>
                        <Link to="/admin/properties" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Proprietăți
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-8">

                {/* Profile + Stats Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

                    {/* Profile Card (4 cols) */}
                    <div className="lg:col-span-4 bg-[#12122e]/50 rounded-2xl border border-white/5 p-6">
                        <div className="flex items-center gap-4 mb-5">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-500/25">
                                {initials}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">{fullName}</h2>
                                <p className="text-sm text-slate-500">@{tenant.user.username}</p>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                <Phone className="w-4 h-4 text-indigo-400" />
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase">Telefon</p>
                                    <p className="text-sm text-white font-medium">{tenant.phone_number || '—'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                <Mail className="w-4 h-4 text-indigo-400" />
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase">Email</p>
                                    <p className="text-sm text-white font-medium">{tenant.user.email || '—'}</p>
                                </div>
                            </div>
                            {activeLease && (
                                <div className="flex items-center gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                    <Home className="w-4 h-4 text-emerald-400" />
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase">Apartament</p>
                                        <p className="text-sm text-white font-medium">{activeLease.unit?.building_name} - Ap. {activeLease.unit?.number}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats (8 cols) */}
                    <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-indigo-500/10 rounded-lg"><CreditCard className="w-4 h-4 text-indigo-400" /></div>
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Chirie/lună</span>
                            </div>
                            <p className="text-2xl font-bold text-white">{activeLease ? parseFloat(activeLease.monthly_rent).toLocaleString('ro-RO') : '—'} <span className="text-xs text-slate-500 font-normal">RON</span></p>
                        </div>
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-emerald-500/10 rounded-lg"><TrendingUp className="w-4 h-4 text-emerald-400" /></div>
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Încasat</span>
                            </div>
                            <p className="text-2xl font-bold text-emerald-400">{totalPaid.toLocaleString('ro-RO')} <span className="text-xs text-emerald-400/60 font-normal">RON</span></p>
                        </div>
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-rose-500/10 rounded-lg"><DollarSign className="w-4 h-4 text-rose-400" /></div>
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">De plată</span>
                            </div>
                            <p className={`text-2xl font-bold ${totalDue > 0 ? 'text-rose-400' : 'text-slate-400'}`}>{totalDue.toLocaleString('ro-RO')} <span className="text-xs font-normal opacity-60">RON</span></p>
                        </div>
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-amber-500/10 rounded-lg"><Flame className="w-4 h-4 text-amber-400" /></div>
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Utilități</span>
                            </div>
                            <p className={`text-2xl font-bold ${utilityTotal > 0 ? 'text-amber-400' : 'text-slate-400'}`}>{utilityTotal.toLocaleString('ro-RO')} <span className="text-xs font-normal opacity-60">RON</span></p>
                        </div>
                    </div>
                </div>

                {/* Utility Bills Section */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-500/10 rounded-xl">
                            <Flame className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Facturi & Utilități</h2>
                            <p className="text-xs text-slate-500">{invoices.length} facturi emise</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Filters */}
                        <div className="flex items-center bg-white/5 p-0.5 rounded-lg border border-white/5 text-xs">
                            {[
                                { key: 'ALL', label: 'Toate' },
                                { key: 'RENT', label: 'Chirie' },
                                { key: 'GAS', label: 'Gaz' },
                                { key: 'ELECTRICITY', label: 'Curent' },
                                { key: 'WATER', label: 'Apă' },
                            ].map(f => (
                                <button
                                    key={f.key}
                                    onClick={() => setFilterType(f.key)}
                                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${filterType === f.key ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'
                                        }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowUtilityForm(!showUtilityForm)}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl font-medium text-xs shadow-lg shadow-amber-500/20 transition-all"
                        >
                            <Plus className="w-3.5 h-3.5" /> Adaugă Utilitate
                        </button>
                    </div>
                </div>

                {/* Add Utility Form */}
                {showUtilityForm && (
                    <div className="bg-[#12122e]/50 rounded-2xl border border-amber-500/20 p-5 mb-6">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Flame className="w-4 h-4 text-amber-400" /> Factură utilitate nouă
                        </h3>
                        {formError && <div className="mb-3 p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs">{formError}</div>}
                        <form onSubmit={handleSubmitUtility} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                            <div>
                                <label className="block text-[10px] text-slate-500 uppercase mb-1">Tip</label>
                                <select
                                    value={utilityForm.type}
                                    onChange={(e) => setUtilityForm({ ...utilityForm, type: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500/50 appearance-none"
                                >
                                    <option value="GAS">🔥 Gaz</option>
                                    <option value="ELECTRICITY">⚡ Curent Electric</option>
                                    <option value="WATER">💧 Apă</option>
                                    <option value="UTILITIES">📦 Alte Utilități</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-slate-500 uppercase mb-1">Sumă (RON)</label>
                                <input
                                    type="number" step="0.01" required value={utilityForm.amount}
                                    onChange={(e) => setUtilityForm({ ...utilityForm, amount: e.target.value })}
                                    placeholder="ex: 150.00"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] text-slate-500 uppercase mb-1">Scadență</label>
                                <input
                                    type="date" required value={utilityForm.due_date}
                                    onChange={(e) => setUtilityForm({ ...utilityForm, due_date: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] text-slate-500 uppercase mb-1">Descriere</label>
                                <input
                                    type="text" value={utilityForm.description}
                                    onChange={(e) => setUtilityForm({ ...utilityForm, description: e.target.value })}
                                    placeholder="ex: Luna Februarie"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500/50"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setShowUtilityForm(false)}
                                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 rounded-xl text-xs font-medium transition-colors">
                                    Anulează
                                </button>
                                <button type="submit" disabled={submitting}
                                    className="flex-1 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl text-xs font-medium shadow-lg disabled:opacity-50 transition-all">
                                    {submitting ? '...' : 'Salvează'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Invoices List grouped by Month */}
                <div className="space-y-8">
                    {monthEntries.length > 0 ? monthEntries.map((group) => (
                        <div key={group.label}>
                            <div className="flex items-center justify-between mb-3 px-2">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Calendar className="w-3.5 h-3.5" /> {group.label}
                                </h3>
                                <div className="text-xs text-slate-500 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                                    Total: <span className="text-white font-bold">{group.total.toLocaleString('ro-RO')} RON</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                {group.invoices.map(inv => {
                                    const typeConfig = getTypeConfig(inv.type);
                                    const TypeIcon = typeConfig.icon;
                                    return (
                                        <div key={inv.id} className="flex items-center gap-4 p-4 bg-[#12122e]/50 rounded-2xl border border-white/5 hover:border-white/10 transition-all group/item">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeConfig.bg} group-hover/item:scale-105 transition-transform`}>
                                                <TypeIcon className={`w-5 h-5 ${typeConfig.color}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight ${typeConfig.bg} ${typeConfig.color}`}>
                                                        {typeConfig.label}
                                                    </span>
                                                    {inv.description && <span className="text-xs text-slate-400 truncate">— {inv.description}</span>}
                                                </div>
                                                <div className="flex items-center gap-3 text-[10px] text-slate-500 uppercase tracking-wider">
                                                    <span className="flex items-center gap-1">Emis: {new Date(inv.date_issued).toLocaleDateString('ro-RO')}</span>
                                                    <span className="flex items-center gap-1 text-rose-500/70 border-l border-white/5 pl-3">Scadent: {new Date(inv.due_date).toLocaleDateString('ro-RO')}</span>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-lg font-bold text-white tracking-tight">{parseFloat(inv.amount).toLocaleString('ro-RO')} <span className="text-xs text-slate-500 font-normal">RON</span></p>
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-tighter ${inv.status === 'PAID' ? 'text-emerald-400 bg-emerald-500/10' :
                                                    inv.status === 'OVERDUE' ? 'text-rose-400 bg-rose-500/10' :
                                                        'text-amber-400 bg-amber-500/10'
                                                    }`}>
                                                    {inv.status_display}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-16 bg-[#12122e]/30 rounded-3xl border border-dashed border-white/10">
                            <FileText className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Nicio factură găsită</p>
                            <p className="text-xs text-slate-600 mt-2">
                                {filterType !== 'ALL' ? 'Nu există facturi de acest tip pentru perioada curentă.' : 'Începe prin a adăuga prima factură chiriașului.'}
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default TenantPage;

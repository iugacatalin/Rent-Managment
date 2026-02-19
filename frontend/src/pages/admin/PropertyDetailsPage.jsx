import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../lib/api';
import {
    ArrowLeft, Home, FileText, User, Calendar,
    Clock, CreditCard, Layers, MapPin, ChevronRight
} from 'lucide-react';

const PropertyDetailsPage = () => {
    const { id } = useParams();
    const [unit, setUnit] = useState(null);
    const [leases, setLeases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [unitRes, leaseRes] = await Promise.all([
                    api.get(`units/${id}/`),
                    api.get('leases/')
                ]);
                setUnit(unitRes.data);
                const unitLeases = leaseRes.data.filter(l => l.unit.id === parseInt(id));
                setLeases(unitLeases.sort((a, b) => new Date(b.start_date) - new Date(a.start_date)));
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0a1a] text-slate-200">
            {/* Header */}
            <header className="border-b border-white/5 bg-[#0e0e24]/80 backdrop-blur-xl sticky top-0 z-30">
                <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/admin/properties" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-2 rounded-xl shadow-lg shadow-indigo-500/25">
                                <Home className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">
                                    {unit?.building_name} • Ap. {unit?.number}
                                </h1>
                                <p className="text-xs text-slate-500">Istoric și Detalii Unitate</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Side: Unit Specs */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-[#12122e]/50 rounded-2xl border border-white/5 p-6 shadow-xl">
                            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <Layers className="w-5 h-5 text-indigo-400" /> Detalii Unitate
                            </h2>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                                            <MapPin className="w-4 h-4 text-indigo-400" />
                                        </div>
                                        <span className="text-sm text-slate-400">Clădire</span>
                                    </div>
                                    <span className="text-sm font-semibold text-white">{unit?.building_name}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                                            <Layers className="w-4 h-4 text-indigo-400" />
                                        </div>
                                        <span className="text-sm text-slate-400">Etaj</span>
                                    </div>
                                    <span className="text-sm font-semibold text-white">{unit?.floor}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                                            <Home className="w-4 h-4 text-indigo-400" />
                                        </div>
                                        <span className="text-sm text-slate-400">Camere</span>
                                    </div>
                                    <span className="text-sm font-semibold text-white">{unit?.rooms}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                                            <div className="text-[10px] font-bold text-indigo-400">m²</div>
                                        </div>
                                        <span className="text-sm text-slate-400">Suprafață</span>
                                    </div>
                                    <span className="text-sm font-semibold text-white">{unit?.surface_area} m²</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: History */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <FileText className="w-5 h-5 text-indigo-400" /> Istoric Contracte
                            </h2>
                            <span className="text-xs text-slate-500">{leases.length} înregistrări</span>
                        </div>

                        <div className="space-y-4">
                            {leases.length > 0 ? leases.map(lease => (
                                <div key={lease.id} className="bg-[#12122e]/50 rounded-2xl border border-white/5 overflow-hidden group hover:border-white/10 transition-all shadow-lg">
                                    <div className="p-6">
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-white/10 group-hover:from-indigo-500 group-hover:to-violet-600 transition-all duration-500 overflow-hidden">
                                                    <User className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-white uppercase tracking-tight">
                                                        {lease.tenant_name || `Chiriaș #${lease.tenant}`}
                                                    </h3>
                                                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {new Date(lease.start_date).toLocaleDateString('ro-RO')}
                                                            {lease.end_date ? ` — ${new Date(lease.end_date).toLocaleDateString('ro-RO')}` : ' — Prezent'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${lease.is_active
                                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5'
                                                    : 'bg-white/5 text-slate-500 border border-white/5'
                                                }`}>
                                                {lease.is_active ? 'Activ' : 'Expirat'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
                                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1 flex items-center gap-1">
                                                    <CreditCard className="w-3 h-3" /> Chirie Lunară
                                                </p>
                                                <p className="text-xl font-bold text-white">
                                                    {parseFloat(lease.monthly_rent).toLocaleString('ro-RO')} <span className="text-xs text-slate-500 font-normal">RON</span>
                                                </p>
                                            </div>
                                            <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
                                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> Depozit Garanție
                                                </p>
                                                <p className="text-xl font-bold text-indigo-400">
                                                    {parseFloat(lease.security_deposit || 0).toLocaleString('ro-RO')} <span className="text-xs text-indigo-400/50 font-normal">RON</span>
                                                </p>
                                            </div>
                                            <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                                                <Link
                                                    to={`/admin/tenants/${lease.tenant?.id || lease.tenant}`}
                                                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-indigo-500 text-slate-300 hover:text-white rounded-lg text-xs font-bold transition-all group/btn"
                                                >
                                                    Vezi Chiriaș <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-12 text-center bg-[#12122e]/30 rounded-2xl border border-dashed border-white/10">
                                    <FileText className="w-10 h-10 text-slate-800 mx-auto mb-4" />
                                    <p className="text-slate-500 font-medium">Niciun contract înregistrat pentru această unitate.</p>
                                    <p className="text-xs text-slate-600 mt-1 text-balance">Istoricul contractelor va apărea aici odată ce sunt create.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PropertyDetailsPage;

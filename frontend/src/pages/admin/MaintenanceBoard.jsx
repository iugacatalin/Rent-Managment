import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    AlertTriangle, CheckCircle, Clock, XCircle, ArrowLeft,
    Wrench, Home, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const MaintenanceBoard = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('ALL');

    const fetchRequests = async () => {
        try {
            const res = await api.get('maintenance/');
            setRequests(res.data);
        } catch (error) {
            console.error("Failed to fetch maintenance requests", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const updateStatus = async (id, newStatus) => {
        try {
            await api.patch(`maintenance/${id}/`, { status: newStatus });
            setRequests(prev => prev.map(req =>
                req.id === id ? { ...req, status: newStatus, status_display: formatStatus(newStatus) } : req
            ));
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Eroare la actualizarea statusului.");
        }
    };

    const formatStatus = (status) => {
        const map = {
            'PENDING': 'În așteptare',
            'IN_PROGRESS': 'În lucru',
            'RESOLVED': 'Rezolvat',
            'CANCELLED': 'Anulat'
        };
        return map[status] || status;
    };

    const filteredRequests = filterStatus === 'ALL'
        ? requests
        : requests.filter(req => req.status === filterStatus);

    const getPriorityConfig = (priority) => {
        switch (priority) {
            case 'EMERGENCY': return { color: 'text-rose-400', bg: 'bg-rose-500/10', dot: 'bg-rose-500 animate-pulse', label: 'Urgență' };
            case 'HIGH': return { color: 'text-orange-400', bg: 'bg-orange-500/10', dot: 'bg-orange-500', label: 'Ridicată' };
            case 'MEDIUM': return { color: 'text-amber-400', bg: 'bg-amber-500/10', dot: 'bg-amber-500', label: 'Medie' };
            default: return { color: 'text-slate-400', bg: 'bg-slate-500/10', dot: 'bg-slate-500', label: 'Scăzută' };
        }
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'RESOLVED': return { variant: 'success', icon: CheckCircle };
            case 'IN_PROGRESS': return { variant: 'warning', icon: Clock };
            case 'CANCELLED': return { variant: 'outline', icon: XCircle };
            default: return { variant: 'danger', icon: AlertTriangle };
        }
    };

    const statusCounts = {
        ALL: requests.length,
        PENDING: requests.filter(r => r.status === 'PENDING').length,
        IN_PROGRESS: requests.filter(r => r.status === 'IN_PROGRESS').length,
        RESOLVED: requests.filter(r => r.status === 'RESOLVED').length,
    };

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0a1a] text-slate-200">

            {/* Header */}
            <header className="border-b border-white/5 bg-[#0e0e24]/80 backdrop-blur-xl sticky top-0 z-30">
                <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors" title="Înapoi la Dashboard">
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-2 rounded-xl shadow-lg shadow-amber-500/25">
                                <Wrench className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">Mentenanță</h1>
                                <p className="text-xs text-slate-500">Gestionează tichetele de reparații</p>
                            </div>
                        </div>
                    </div>

                    {/* Nav */}
                    <nav className="hidden md:flex items-center bg-white/5 p-1 rounded-xl border border-white/5">
                        <Link to="/" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Dashboard
                        </Link>
                        <Link to="/admin/properties" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Proprietăți
                        </Link>
                        <span className="px-4 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-lg border border-amber-500/20">
                            Mentenanță
                        </span>
                    </nav>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-8">

                {/* Stats Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    {[
                        { key: 'ALL', label: 'Total', count: statusCounts.ALL, color: 'from-slate-500 to-slate-600' },
                        { key: 'PENDING', label: 'În așteptare', count: statusCounts.PENDING, color: 'from-amber-500 to-orange-500' },
                        { key: 'IN_PROGRESS', label: 'În lucru', count: statusCounts.IN_PROGRESS, color: 'from-indigo-500 to-violet-500' },
                        { key: 'RESOLVED', label: 'Rezolvate', count: statusCounts.RESOLVED, color: 'from-emerald-500 to-teal-500' },
                    ].map(item => (
                        <button
                            key={item.key}
                            onClick={() => setFilterStatus(item.key)}
                            className={`relative p-4 rounded-2xl border transition-all duration-200 text-left ${filterStatus === item.key
                                    ? 'border-white/10 bg-white/[0.03] shadow-lg'
                                    : 'border-white/5 bg-[#12122e]/50 hover:border-white/10'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{item.label}</span>
                                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${item.color} ${filterStatus === item.key ? 'ring-4 ring-white/5' : ''}`}></div>
                            </div>
                            <p className="text-2xl font-bold text-white">{item.count}</p>
                        </button>
                    ))}
                </div>

                {/* Requests List */}
                <div className="space-y-3">
                    {filteredRequests.length > 0 ? filteredRequests.map((req) => {
                        const priority = getPriorityConfig(req.priority);
                        const statusCfg = getStatusConfig(req.status);
                        const StatusIcon = statusCfg.icon;

                        return (
                            <div key={req.id} className="bg-[#12122e]/50 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-200 overflow-hidden">
                                <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">

                                    {/* Priority dot + Info */}
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${priority.dot}`}></div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-base font-semibold text-white truncate">{req.title}</h3>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priority.bg} ${priority.color}`}>
                                                    {priority.label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-400 line-clamp-1 mb-2">{req.description}</p>
                                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-[10px] text-white font-bold">
                                                        {(req.tenant_name || '?')[0]}
                                                    </span>
                                                    {req.tenant_name}
                                                </span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <Home className="w-3 h-3" /> {req.unit_name}
                                                </span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> {new Date(req.date_reported).toLocaleDateString('ro-RO')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status + Actions */}
                                    <div className="flex items-center gap-3 flex-shrink-0 ml-7 md:ml-0">
                                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${req.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400' :
                                                req.status === 'IN_PROGRESS' ? 'bg-indigo-500/10 text-indigo-400' :
                                                    req.status === 'CANCELLED' ? 'bg-slate-500/10 text-slate-400' :
                                                        'bg-amber-500/10 text-amber-400'
                                            }`}>
                                            <StatusIcon className="w-3.5 h-3.5" />
                                            {req.status_display || formatStatus(req.status)}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-1.5">
                                            {req.status === 'PENDING' && (
                                                <button
                                                    onClick={() => updateStatus(req.id, 'IN_PROGRESS')}
                                                    className="p-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl transition-colors"
                                                    title="Marchează: În lucru"
                                                >
                                                    <Clock className="w-4 h-4" />
                                                </button>
                                            )}
                                            {req.status !== 'RESOLVED' && req.status !== 'CANCELLED' && (
                                                <button
                                                    onClick={() => updateStatus(req.id, 'RESOLVED')}
                                                    className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl transition-colors"
                                                    title="Marchează: Rezolvat"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </button>
                                            )}
                                            {req.status !== 'RESOLVED' && req.status !== 'CANCELLED' && (
                                                <button
                                                    onClick={() => updateStatus(req.id, 'CANCELLED')}
                                                    className="p-2 bg-white/5 hover:bg-white/10 text-slate-500 rounded-xl transition-colors"
                                                    title="Anulează"
                                                >
                                                    <XCircle className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    }) : (
                        <div className="text-center py-16 bg-[#12122e]/30 rounded-2xl border border-white/5">
                            <Wrench className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                            <p className="text-slate-500 font-medium">Niciun tichet găsit</p>
                            <p className="text-xs text-slate-600 mt-1">
                                {filterStatus !== 'ALL' ? 'Încearcă alt filtru.' : 'Chiriașii nu au raportat probleme.'}
                            </p>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
};

export default MaintenanceBoard;

import { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, User, Phone, Mail, Home, FileText, CreditCard, Calendar, Clock } from 'lucide-react';
import { Badge } from '../ui/Badge';
import api from '../../lib/api';

export function TenantDetailsModal({ isOpen, onClose, tenant }) {
    const [leases, setLeases] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && tenant) {
            setLoading(true);
            Promise.all([
                api.get('leases/'),
                api.get('invoices/')
            ]).then(([leasesRes, invoicesRes]) => {
                // Filter leases and invoices for this tenant
                const tenantLeases = leasesRes.data.filter(l => l.tenant === tenant.id);
                const tenantInvoices = invoicesRes.data.filter(i => i.lease && tenantLeases.some(l => l.id === i.lease));
                setLeases(tenantLeases);
                setInvoices(tenantInvoices);
            }).catch(err => {
                console.error("Failed to fetch tenant details", err);
            }).finally(() => {
                setLoading(false);
            });
        }
    }, [isOpen, tenant]);

    if (!tenant) return null;

    const fullName = `${tenant.user.first_name} ${tenant.user.last_name}`.trim() || tenant.user.username;
    const initials = `${(tenant.user.first_name || '?')[0]}${(tenant.user.last_name || '?')[0]}`.toUpperCase();

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100"
                    leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-[#12122e] border border-white/10 shadow-2xl transition-all">

                                {/* Header */}
                                <div className="relative bg-gradient-to-r from-indigo-600/20 to-violet-600/20 p-6 border-b border-white/5">
                                    <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>

                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-indigo-500/25">
                                            {initials}
                                        </div>
                                        <div>
                                            <Dialog.Title as="h3" className="text-xl font-bold text-white">
                                                {fullName}
                                            </Dialog.Title>
                                            <p className="text-sm text-slate-400">@{tenant.user.username}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6 space-y-6">

                                    {/* Contact Info */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex items-center gap-2.5 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                            <Phone className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Telefon</p>
                                                <p className="text-sm text-white font-medium">{tenant.phone_number || '—'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2.5 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                            <Mail className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Email</p>
                                                <p className="text-sm text-white font-medium truncate">{tenant.user.email || '—'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Active Leases */}
                                    <div>
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                                            <Home className="w-4 h-4 text-emerald-400" /> Contracte
                                        </h4>
                                        {loading ? (
                                            <div className="py-4 text-center text-slate-500 text-sm">Se încarcă...</div>
                                        ) : leases.length > 0 ? (
                                            <div className="space-y-2">
                                                {leases.map(lease => (
                                                    <div key={lease.id} className="p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-sm font-semibold text-white">{lease.unit_name || `Unit #${lease.unit}`}</span>
                                                            <Badge variant={lease.is_active ? 'success' : 'outline'}>
                                                                {lease.is_active ? 'Activ' : 'Expirat'}
                                                            </Badge>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                                            <span className="flex items-center gap-1">
                                                                <CreditCard className="w-3 h-3" />
                                                                {parseFloat(lease.monthly_rent || 0).toLocaleString('ro-RO')} RON/lună
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="w-3 h-3" />
                                                                {lease.start_date} → {lease.end_date}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-500 italic py-2">Niciun contract găsit.</p>
                                        )}
                                    </div>

                                    {/* Invoices */}
                                    <div>
                                        <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                                            <FileText className="w-4 h-4 text-amber-400" /> Facturi
                                        </h4>
                                        {loading ? (
                                            <div className="py-4 text-center text-slate-500 text-sm">Se încarcă...</div>
                                        ) : invoices.length > 0 ? (
                                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                                {invoices.map(inv => (
                                                    <div key={inv.id} className="flex items-center justify-between p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                                        <div>
                                                            <p className="text-sm font-medium text-white">{inv.type_display}</p>
                                                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                                                <Clock className="w-3 h-3" />
                                                                {new Date(inv.date_issued).toLocaleDateString('ro-RO')}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-sm font-bold text-white">{parseFloat(inv.amount).toLocaleString('ro-RO')} RON</p>
                                                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${inv.status === 'PAID' ? 'text-emerald-400 bg-emerald-500/10' :
                                                                    inv.status === 'OVERDUE' ? 'text-rose-400 bg-rose-500/10' :
                                                                        'text-amber-400 bg-amber-500/10'
                                                                }`}>
                                                                {inv.status_display}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-500 italic py-2">Nicio factură găsită.</p>
                                        )}
                                    </div>

                                </div>

                                {/* Footer */}
                                <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5">
                                    <button
                                        onClick={onClose}
                                        className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-medium transition-colors text-sm"
                                    >
                                        Închide
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}

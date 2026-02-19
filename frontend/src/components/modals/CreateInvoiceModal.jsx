import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Modal } from '../../components/ui/Modal';
import { Loader2 } from 'lucide-react';

export function CreateInvoiceModal({ isOpen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        lease: '',
        type: 'RENT',
        amount: '',
        date_issued: new Date().toISOString().split('T')[0],
        due_date: ''
    });

    // Leases Data
    const [leases, setLeases] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            const fetchLeases = async () => {
                setDataLoading(true);
                try {
                    // Fetch all active leases to select from
                    // Ideally filtered by logic or search, but listing all active is fine for MVP.
                    const res = await api.get('leases/');
                    // Filter for active only? Or let admin invoice old leases? Active is safer.
                    const activeLeases = res.data.filter(l => l.is_active);
                    setLeases(activeLeases);
                } catch (err) {
                    console.error("Failed to load leases", err);
                    setError("Failed to load leases.");
                } finally {
                    setDataLoading(false);
                }
            };
            fetchLeases();
        }
    }, [isOpen]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLeaseChange = (e) => {
        const leaseId = e.target.value;
        const selectedLease = leases.find(l => l.id === parseInt(leaseId));

        // Auto-fill amount if Rent type
        let newAmount = formData.amount;
        if (selectedLease && formData.type === 'RENT') {
            newAmount = selectedLease.monthly_rent;
        }

        setFormData({
            ...formData,
            lease: leaseId,
            amount: newAmount
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('invoices/', {
                ...formData,
                status: 'UNPAID'
            });
            setFormData({
                lease: '',
                type: 'RENT',
                amount: '',
                date_issued: new Date().toISOString().split('T')[0],
                due_date: ''
            });
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError('Failed to create invoice.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Issue New Invoice">
            {dataLoading ? (
                <div className="p-8 flex justify-center text-indigo-500">
                    <Loader2 className="animate-spin w-8 h-8" />
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Lease Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Select Active Lease</label>
                        <select
                            name="lease"
                            required
                            value={formData.lease}
                            onChange={handleLeaseChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                        >
                            <option value="">Select Tenant/Unit...</option>
                            {leases.map(l => (
                                <option key={l.id} value={l.id}>
                                    {l.tenant_name} — {l.apartment.building_name} Ap. {l.apartment.number}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Invoice Details */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Type</label>
                            <select
                                name="type"
                                required
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                            >
                                <option value="RENT">Rent</option>
                                <option value="UTILITIES">Utilities</option>
                                <option value="MAINTENANCE">Maintenance</option>
                                <option value="DAMAGE">Damage</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-slate-500">RON</span>
                                <input
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.amount}
                                    onChange={handleChange}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Date Issued</label>
                            <input
                                name="date_issued"
                                type="date"
                                required
                                value={formData.date_issued}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Due Date</label>
                            <input
                                name="due_date"
                                type="date"
                                required
                                value={formData.due_date}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-400 text-sm">{error}</p>}

                    <div className="flex justify-end pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="mr-3 px-4 py-2 text-slate-400 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {loading && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
                            Issue Invoice
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
}

import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Modal } from '../../components/ui/Modal';
import { Loader2 } from 'lucide-react';

export function CreateLeaseModal({ isOpen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        tenant_id: '',
        unit_id: '',
        start_date: '',
        end_date: '',
        monthly_rent: '',
        security_deposit: ''
    });

    // Selection Data
    const [tenants, setTenants] = useState([]);
    const [buildings, setBuildings] = useState([]);
    const [units, setUnits] = useState([]);
    const [selectedBuilding, setSelectedBuilding] = useState('');

    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            const fetchData = async () => {
                setDataLoading(true);
                try {
                    const [tRes, bRes, uRes] = await Promise.all([
                        api.get('tenants/'),
                        api.get('buildings/'),
                        api.get('units/')
                    ]);
                    setTenants(tRes.data);
                    setBuildings(bRes.data);
                    setUnits(uRes.data);
                } catch (err) {
                    console.error("Failed to load lease options", err);
                    setError("Failed to load selection data.");
                } finally {
                    setDataLoading(false);
                }
            };
            fetchData();
        }
    }, [isOpen]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBuildingChange = (e) => {
        setSelectedBuilding(e.target.value);
        setFormData({ ...formData, unit_id: '' }); // Reset unit when building changes
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('leases/', formData);
            setFormData({
                tenant_id: '',
                unit_id: '',
                start_date: '',
                end_date: '',
                monthly_rent: '',
                security_deposit: ''
            });
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError('Failed to create lease. Check if unit is already occupied.');
        } finally {
            setLoading(false);
        }
    };

    // Filter units by selected building
    const availableUnits = units.filter(u => u.building === parseInt(selectedBuilding));

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Create New Lease">
            {dataLoading ? (
                <div className="p-8 flex justify-center text-indigo-500">
                    <Loader2 className="animate-spin w-8 h-8" />
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Tenant Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Tenant</label>
                        <select
                            name="tenant_id"
                            required
                            value={formData.tenant_id}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                        >
                            <option value="">Select Tenant...</option>
                            {tenants.map(t => (
                                <option key={t.id} value={t.id}>
                                    {t.user.first_name} {t.user.last_name} ({t.user.username})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Property Selection */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Building</label>
                            <select
                                value={selectedBuilding}
                                onChange={handleBuildingChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                            >
                                <option value="">Select Building...</option>
                                {buildings.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Unit</label>
                            <select
                                name="unit_id"
                                required
                                value={formData.unit_id}
                                onChange={handleChange}
                                disabled={!selectedBuilding}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none disabled:opacity-50"
                            >
                                <option value="">Select Unit...</option>
                                {availableUnits.map(u => (
                                    <option key={u.id} value={u.id}>Ap. {u.number} (Floor {u.floor})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Start Date</label>
                            <input
                                name="start_date"
                                type="date"
                                required
                                value={formData.start_date}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">End Date</label>
                            <input
                                name="end_date"
                                type="date"
                                value={formData.end_date}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* Financials */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Monthly Rent</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-slate-500">RON</span>
                                <input
                                    name="monthly_rent"
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.monthly_rent}
                                    onChange={handleChange}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Deposit</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-slate-500">RON</span>
                                <input
                                    name="security_deposit"
                                    type="number"
                                    step="0.01"
                                    value={formData.security_deposit}
                                    onChange={handleChange}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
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
                            className="flex items-center px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {loading && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
                            Create Lease
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
}

// Invoice Modal (simplified, can be separate file but combining for speed in this tool call context is risky, I will do separate file)

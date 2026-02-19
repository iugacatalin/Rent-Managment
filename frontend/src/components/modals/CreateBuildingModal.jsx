import { useState } from 'react';
import api from '../../lib/api';
import { Modal } from '../../components/ui/Modal';
import { Loader2 } from 'lucide-react';

export function CreateBuildingModal({ isOpen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: 'Cluj-Napoca'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('buildings/', formData);
            setFormData({ name: '', address: '', city: 'Cluj-Napoca' });
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError('Failed to create building.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Building">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Building Name</label>
                    <input
                        name="name"
                        placeholder="e.g. Green Residence"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Address</label>
                    <textarea
                        name="address"
                        placeholder="Street, Number, etc."
                        required
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px]"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">City</label>
                    <input
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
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
                        Create Building
                    </button>
                </div>
            </form>
        </Modal>
    );
}

import { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Home } from 'lucide-react';
import api from '../../lib/api';

export function CreateUnitModal({ isOpen, onClose, onSuccess, buildingId, buildingName }) {
    const [formData, setFormData] = useState({ number: '', floor: '0', rooms: '2', surface_area: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api.post('units/', {
                building: buildingId,
                number: formData.number,
                floor: parseInt(formData.floor),
                rooms: parseInt(formData.rooms),
                surface_area: formData.surface_area || null
            });
            setFormData({ number: '', floor: '0', rooms: '2', surface_area: '' });
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.detail || 'Eroare la adăugarea unității.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child as={Fragment}
                    enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100"
                    leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Transition.Child as={Fragment}
                            enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-[#12122e] border border-white/10 p-6 shadow-2xl transition-all">
                                <div className="flex items-center justify-between mb-5">
                                    <Dialog.Title className="text-lg font-bold text-white flex items-center gap-2">
                                        <Home className="w-5 h-5 text-emerald-400" /> Adaugă Unitate
                                    </Dialog.Title>
                                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
                                </div>

                                {buildingName && (
                                    <p className="text-xs text-slate-500 mb-4">Clădire: <span className="text-slate-300 font-medium">{buildingName}</span></p>
                                )}

                                {error && <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">{error}</div>}

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1.5">Nr. Apartament *</label>
                                            <input name="number" value={formData.number} onChange={handleChange} required
                                                placeholder="ex: 101"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1.5">Etaj</label>
                                            <input name="floor" type="number" value={formData.floor} onChange={handleChange}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1.5">Camere</label>
                                            <input name="rooms" type="number" value={formData.rooms} onChange={handleChange}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-slate-400 mb-1.5">Suprafață (m²)</label>
                                            <input name="surface_area" type="number" step="0.01" value={formData.surface_area} onChange={handleChange}
                                                placeholder="ex: 55.00"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-3 flex gap-3">
                                        <button type="button" onClick={onClose}
                                            className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-colors text-sm font-medium">
                                            Anulează
                                        </button>
                                        <button type="submit" disabled={loading}
                                            className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-medium text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all">
                                            {loading ? 'Se salvează...' : 'Adaugă Unitate'}
                                        </button>
                                    </div>
                                </form>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}

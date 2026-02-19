import { useEffect, useState } from 'react';
import api from '../../lib/api';
import {
    Building, Home, Plus, ArrowLeft, Trash2, Edit3,
    ChevronDown, ChevronRight, MapPin, Layers, Users, ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateBuildingModal } from '../../components/modals/CreateBuildingModal';
import { CreateUnitModal } from '../../components/modals/CreateUnitModal';

const PropertiesPage = () => {
    const [buildings, setBuildings] = useState([]);
    const [units, setUnits] = useState([]);
    const [leases, setLeases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedBuilding, setExpandedBuilding] = useState(null);

    // Modals
    const [isBuildingModalOpen, setIsBuildingModalOpen] = useState(false);
    const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
    const [selectedBuildingForUnit, setSelectedBuildingForUnit] = useState(null);

    const fetchData = async () => {
        try {
            const [bRes, uRes, lRes] = await Promise.all([
                api.get('buildings/'),
                api.get('units/'),
                api.get('leases/')
            ]);
            setBuildings(bRes.data);
            setUnits(uRes.data);
            setLeases(lRes.data);
            // Auto-expand first building
            if (bRes.data.length > 0 && expandedBuilding === null) {
                setExpandedBuilding(bRes.data[0].id);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleDeleteBuilding = async (id) => {
        if (!confirm('Ești sigur că vrei să ștergi această clădire? Toate unitățile și contractele asociate vor fi șterse.')) return;
        try {
            await api.delete(`buildings/${id}/`);
            fetchData();
        } catch (err) {
            alert('Eroare la ștergerea clădirii.');
        }
    };

    const handleDeleteUnit = async (id) => {
        if (!confirm('Ești sigur că vrei să ștergi această unitate?')) return;
        try {
            await api.delete(`units/${id}/`);
            fetchData();
        } catch (err) {
            alert('Eroare la ștergerea unității.');
        }
    };

    const openAddUnit = (building) => {
        setSelectedBuildingForUnit(building);
        setIsUnitModalOpen(true);
    };

    const getUnitOccupant = (unitId) => {
        const activeLease = leases.find(l => l.unit?.id === unitId && l.is_active);
        return activeLease ? activeLease.tenant_name : null;
    };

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
                        <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                            <ArrowLeft className="w-5 h-5 text-slate-400" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2 rounded-xl shadow-lg shadow-emerald-500/25">
                                <Building className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-white">Proprietăți</h1>
                                <p className="text-xs text-slate-500">{buildings.length} clădiri · {units.length} unități</p>
                            </div>
                        </div>
                    </div>

                    {/* Nav */}
                    <nav className="hidden md:flex items-center bg-white/5 p-1 rounded-xl border border-white/5">
                        <Link to="/" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Dashboard
                        </Link>
                        <span className="px-4 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-lg border border-emerald-500/20">
                            Proprietăți
                        </span>
                        <Link to="/admin/maintenance" className="px-4 py-1.5 text-sm font-medium text-slate-400 hover:text-white rounded-lg transition-colors">
                            Mentenanță
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-8">

                {/* Top bar */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Clădiri și Unități</h2>
                        <p className="text-sm text-slate-500 mt-1">Gestionează proprietățile, apartamentele și ocuparea lor.</p>
                    </div>
                    <button
                        onClick={() => setIsBuildingModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-medium text-sm shadow-lg shadow-emerald-500/20 transition-all"
                    >
                        <Plus className="w-4 h-4" /> Adaugă Clădire
                    </button>
                </div>

                {/* Buildings Grid */}
                {buildings.length > 0 ? (
                    <div className="space-y-4">
                        {buildings.map(building => {
                            const buildingUnits = units.filter(u => u.building === building.id);
                            const occupiedCount = buildingUnits.filter(u => getUnitOccupant(u.id)).length;
                            const isExpanded = expandedBuilding === building.id;

                            return (
                                <div key={building.id} className="bg-[#12122e]/50 rounded-2xl border border-white/5 overflow-hidden">
                                    {/* Building Header */}
                                    <div
                                        className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] transition-colors"
                                        onClick={() => setExpandedBuilding(isExpanded ? null : building.id)}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center border border-indigo-500/10">
                                                <Building className="w-6 h-6 text-indigo-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">{building.name}</h3>
                                                <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                                                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {building.address}</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1"><Layers className="w-3 h-3" /> {buildingUnits.length} unități</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {occupiedCount} ocupate</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {/* Occupancy indicator */}
                                            <div className="hidden sm:flex items-center gap-2 mr-4">
                                                <div className="w-20 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                                        style={{ width: `${buildingUnits.length > 0 ? (occupiedCount / buildingUnits.length * 100) : 0}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs text-slate-500">{buildingUnits.length > 0 ? Math.round(occupiedCount / buildingUnits.length * 100) : 0}%</span>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDeleteBuilding(building.id); }}
                                                className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                                title="Șterge clădire"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-500" /> : <ChevronRight className="w-5 h-5 text-slate-500" />}
                                        </div>
                                    </div>

                                    {/* Units (expanded) */}
                                    {isExpanded && (
                                        <div className="border-t border-white/5">
                                            {/* Units table header */}
                                            <div className="grid grid-cols-12 gap-4 px-5 py-2.5 bg-white/[0.02] text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                                                <div className="col-span-3">Unitate</div>
                                                <div className="col-span-2">Etaj · Camere</div>
                                                <div className="col-span-2">Suprafață</div>
                                                <div className="col-span-3">Chiriaș</div>
                                                <div className="col-span-2 text-right">Acțiuni</div>
                                            </div>

                                            {buildingUnits.length > 0 ? buildingUnits.map(unit => {
                                                const occupant = getUnitOccupant(unit.id);
                                                return (
                                                    <div key={unit.id} className="grid grid-cols-12 gap-4 items-center px-5 py-3.5 border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                                                        <div className="col-span-3 flex items-center gap-2">
                                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${occupant ? 'bg-emerald-500/10' : 'bg-white/5'}`}>
                                                                <Home className={`w-4 h-4 ${occupant ? 'text-emerald-400' : 'text-slate-600'}`} />
                                                            </div>
                                                            <span className="text-sm font-semibold text-white">Ap. {unit.number}</span>
                                                        </div>
                                                        <div className="col-span-2 text-sm text-slate-400">
                                                            Etaj {unit.floor} · {unit.rooms} cam.
                                                        </div>
                                                        <div className="col-span-2 text-sm text-slate-400">
                                                            {unit.surface_area ? `${unit.surface_area} m²` : '—'}
                                                        </div>
                                                        <div className="col-span-3">
                                                            {occupant ? (
                                                                <span className="inline-flex items-center gap-1.5 text-sm">
                                                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                                                                    <span className="text-emerald-400 font-medium">{occupant}</span>
                                                                </span>
                                                            ) : (
                                                                <span className="text-xs text-slate-600 italic">Disponibil</span>
                                                            )}
                                                        </div>
                                                        <div className="col-span-2 flex items-center justify-end gap-1.5">
                                                            <Link
                                                                to={`/admin/properties/${unit.id}`}
                                                                className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                                                                title="Istoric"
                                                            >
                                                                <ArrowRight className="w-4 h-4" />
                                                            </Link>
                                                            <button
                                                                onClick={() => handleDeleteUnit(unit.id)}
                                                                className="p-1.5 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                                                title="Șterge"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            }) : (
                                                <div className="px-5 py-8 text-center">
                                                    <Home className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                                                    <p className="text-xs text-slate-500">Nicio unitate adăugată.</p>
                                                </div>
                                            )}

                                            {/* Add unit button */}
                                            <div className="px-5 py-3 border-t border-white/5 bg-white/[0.01]">
                                                <button
                                                    onClick={() => openAddUnit(building)}
                                                    className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                                                >
                                                    <Plus className="w-3.5 h-3.5" /> Adaugă unitate în {building.name}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-[#12122e]/30 rounded-2xl border border-white/5">
                        <Building className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-400 font-medium">Nicio proprietate adăugată</p>
                        <p className="text-xs text-slate-600 mt-1">Adaugă prima clădire pentru a începe.</p>
                        <button
                            onClick={() => setIsBuildingModalOpen(true)}
                            className="mt-4 px-4 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-medium shadow-lg"
                        >
                            <Plus className="w-4 h-4 inline mr-1" /> Adaugă Clădire
                        </button>
                    </div>
                )}
            </main>

            {/* Modals */}
            <CreateBuildingModal isOpen={isBuildingModalOpen} onClose={() => setIsBuildingModalOpen(false)} onSuccess={fetchData} />
            {selectedBuildingForUnit && (
                <CreateUnitModal
                    isOpen={isUnitModalOpen}
                    onClose={() => { setIsUnitModalOpen(false); setSelectedBuildingForUnit(null); }}
                    onSuccess={fetchData}
                    buildingId={selectedBuildingForUnit.id}
                    buildingName={selectedBuildingForUnit.name}
                />
            )}
        </div>
    );
};

export default PropertiesPage;

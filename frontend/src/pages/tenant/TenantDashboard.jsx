import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Home, CreditCard, Calendar, FileText, Loader2, LogOut, AlertTriangle } from 'lucide-react';
import { CreateMaintenanceModal } from '../../components/modals/CreateMaintenanceModal';

const TenantDashboard = () => {
    const { logout, user } = useAuth();
    const [lease, setLease] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [requests, setRequests] = useState([]); // Maintenance requests
    const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Get Current Lease
                const leaseRes = await api.get('leases/current/');
                setLease(leaseRes.data);

                // Get Invoices
                const invRes = await api.get('invoices/');
                setInvoices(invRes.data);

                // Get Maintenance Requests
                const maintRes = await api.get('maintenance/');
                setRequests(maintRes.data);
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const refreshRequests = async () => {
        try {
            const maintRes = await api.get('maintenance/');
            setRequests(maintRes.data);
        } catch (error) {
            console.error("Failed to refresh requests", error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-500 w-8 h-8" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200">
            {/* Topbar */}
            <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="bg-indigo-600 p-2 rounded-lg">
                            <Home className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white tracking-tight">Bentley<span className="text-indigo-400 font-light">Rent</span></span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-slate-400 hidden sm:block">Welcome, {lease?.tenant_name || user?.username}</span>
                        <button onClick={logout} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                            <LogOut className="w-5 h-5 text-slate-400 hover:text-white" />
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

                    {/* Balance Card */}
                    <Card className="border-t-4 border-t-indigo-500">
                        <CardContent className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400">Current Balance</p>
                                <p className={`text-3xl font-bold mt-1 ${parseFloat(lease?.balance) > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {parseFloat(lease?.balance || 0).toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}
                                </p>
                            </div>
                            <div className="bg-slate-800 p-3 rounded-xl">
                                <CreditCard className="w-6 h-6 text-indigo-400" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Lease Info */}
                    <Card>
                        <CardContent className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400">Monthly Rent</p>
                                <p className="text-2xl font-bold mt-1 text-white">
                                    {parseFloat(lease?.monthly_rent || 0).toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}
                                </p>
                                <p className="text-xs text-slate-500 mt-1">Due usually on 15th</p>
                            </div>
                            <div className="bg-slate-800 p-3 rounded-xl">
                                <Calendar className="w-6 h-6 text-emerald-400" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Unit Info */}
                    <Card>
                        <CardContent className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-400">Your Apartment</p>
                                <p className="text-xl font-bold mt-1 text-white truncate max-w-[200px]">
                                    {lease?.unit?.building_name}
                                </p>
                                <p className="text-sm text-slate-500">Ap. {lease?.unit?.number}</p>
                            </div>
                            <div className="bg-slate-800 p-3 rounded-xl">
                                <Home className="w-6 h-6 text-amber-400" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Invoices List */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-xl font-bold text-white flex items-center">
                            <FileText className="w-5 h-5 mr-2 text-indigo-400" /> Invoice History
                        </h2>

                        <div className="space-y-4">
                            {invoices.length > 0 ? invoices.map((invoice) => (
                                <Card key={invoice.id} className="hover:border-indigo-500/30 transition-colors group">
                                    <div className="p-5 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className="bg-slate-800 p-2.5 rounded-lg group-hover:bg-indigo-500/10 transition-colors">
                                                <FileText className="w-5 h-5 text-slate-400 group-hover:text-indigo-400" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{invoice.type_display}</p>
                                                <p className="text-sm text-slate-500">Issued: {new Date(invoice.date_issued).toLocaleDateString()}</p>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-bold text-slate-200">
                                                {parseFloat(invoice.amount).toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}
                                            </p>
                                            <Badge variant={invoice.status === 'PAID' ? 'success' : invoice.status === 'UNPAID' ? 'danger' : 'warning'} className="mt-1">
                                                {invoice.status_display}
                                            </Badge>
                                        </div>
                                    </div>
                                </Card>
                            )) : (
                                <div className="text-center py-10 bg-slate-900/50 rounded-xl border border-dashed border-slate-800">
                                    <p className="text-slate-500">No invoices found.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions (Sidebar) */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-white">Quick Actions</h2>
                        <Card>
                            <CardContent className="space-y-4">
                                <button className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors">
                                    Pay Online
                                </button>
                                <button
                                    onClick={() => setIsMaintenanceModalOpen(true)}
                                    className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                                >
                                    <AlertTriangle className="w-4 h-4" />
                                    Report Issue
                                </button>
                                <button className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors">
                                    View Contract
                                </button>
                            </CardContent>
                        </Card>

                        {/* Recent Maintenance Requests */}
                        <div className="pt-4">
                            <h3 className="text-lg font-bold text-white mb-4">Your Reports</h3>
                            <div className="space-y-3">
                                {requests.length > 0 ? requests.map(req => (
                                    <div key={req.id} className="p-3 bg-slate-900/50 rounded-lg border border-slate-800">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="font-medium text-slate-200 text-sm">{req.title}</p>
                                            <Badge variant={req.status === 'RESOLVED' ? 'success' : req.status === 'IN_PROGRESS' ? 'warning' : 'outline'}>
                                                {req.status_display}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-slate-500 line-clamp-2">{req.description}</p>
                                        <div className="flex justify-between items-center mt-2 text-xs text-slate-500">
                                            <span>{new Date(req.date_reported).toLocaleDateString()}</span>
                                            <span className={req.priority === 'EMERGENCY' ? 'text-rose-500 font-bold' : ''}>{req.priority_display}</span>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-500 italic">No issues reported.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

            </main>

            {/* Debug Footer - Remove in Production */}
            <footer className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 p-2 text-xs text-center text-slate-500">
                Debug: User ID is {user?.user_id} (Username: {user?.username}). If you are admin, please logout and login as admin.
            </footer>

            <CreateMaintenanceModal
                isOpen={isMaintenanceModalOpen}
                onClose={() => setIsMaintenanceModalOpen(false)}
                onSuccess={refreshRequests}
            />
        </div>
    );
};

export default TenantDashboard;

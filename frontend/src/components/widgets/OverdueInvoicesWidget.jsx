import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export function OverdueInvoicesWidget() {
    const [overdue, setOverdue] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOverdue = async () => {
            try {
                const res = await api.get('invoices/');
                // Filter locally for now, ideally backend handles this
                const today = new Date();
                const overdueInvoices = res.data.filter(inv =>
                    inv.status === 'UNPAID' && new Date(inv.due_date) < today
                );
                setOverdue(overdueInvoices);
            } catch (err) {
                console.error("Failed to fetch overdue invoices", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOverdue();
    }, []);

    if (loading) return null;
    if (overdue.length === 0) return null; // Don't show if empty

    return (
        <Card className="border-rose-500/20 bg-rose-500/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-rose-400 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Restanțieri (Overdue)
                </CardTitle>
                <Badge variant="danger">{overdue.length}</Badge>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {overdue.slice(0, 5).map(inv => (
                        <div key={inv.id} className="flex items-center justify-between border-b border-rose-500/10 last:border-0 pb-3 last:pb-0">
                            <div>
                                <p className="text-sm font-medium text-white">
                                    {inv.tenant_name || `Contract #${inv.lease}`}
                                </p>
                                <p className="text-xs text-rose-300">
                                    {inv.unit_name} • Due: {new Date(inv.due_date).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-rose-400">
                                    {parseFloat(inv.amount).toLocaleString('ro-RO', { style: 'currency', currency: 'RON' })}
                                </p>
                            </div>
                        </div>
                    ))}
                    {overdue.length > 5 && (
                        <button className="w-full text-xs text-rose-400 hover:text-rose-300 flex items-center justify-center mt-2">
                            View All <ArrowRight className="h-3 w-3 ml-1" />
                        </button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

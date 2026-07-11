import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import StatsOverviewCard from '../components/StatsOverviewCard';
import ReusableDataTable from '../components/ReusableDataTable';
import StatusBadge from '../components/StatusBadge';
import './DashboardOverview.css';

// date ko Indian format mein convert karo
function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN');
}

// Dashboard page - saara overview yahan dikhta hai
export default function DashboardOverview() {
    const [stats, setStats] = useState(null);
    const [recentTxns, setRecentTxns] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        loadDashboard();
    }, []);

    // stats aur recent transactions dono ek saath load karo
    async function loadDashboard() {
        try {
            setLoading(true);
            const [statsData, txnData] = await Promise.all([
                apiService('/api/dashboard/stats'),
                apiService('/api/dashboard/recent-transactions')
            ]);
            setStats(statsData);
            setRecentTxns(txnData);
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    }

    // jab tak data load ho raha hai tab spinner dikhao
    if (loading || !stats) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner" />
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="page-title">Dashboard</h1>

            <div className="stats-grid">
                <StatsOverviewCard label="Total Books" value={stats.total_books} color="blue" />
                <StatsOverviewCard label="Total Copies" value={stats.total_copies} color="blue" />
                <StatsOverviewCard label="Active Members" value={stats.active_members} color="green" />
                <StatsOverviewCard label="Active Issues" value={stats.active_issues} color="orange" />
                <StatsOverviewCard label="Overdue" value={stats.overdue_books} color="red" />
                <StatsOverviewCard label="Pending Fines (₹)" value={stats.pending_fines} color="orange" />
                <StatsOverviewCard label="Categories" value={stats.total_categories} color="purple" />
                <StatsOverviewCard label="Authors" value={stats.total_authors} color="green" />
            </div>

            <div className="dashboard-section-header">
                <h3>Recent Transactions</h3>
            </div>

            <ReusableDataTable
                columns={['ID', 'Book', 'Member', 'Issued', 'Due', 'Status']}
                data={recentTxns}
                emptyMessage="No transactions yet"
                renderRow={(t) => (
                    <tr key={t.transaction_id}>
                        <td>{t.transaction_id}</td>
                        <td>{t.book_title}</td>
                        <td>{t.member_name}</td>
                        <td>{formatDate(t.issue_date)}</td>
                        <td>{formatDate(t.due_date)}</td>
                        <td><StatusBadge value={t.status} /></td>
                    </tr>
                )}
            />
        </div>
    );
}
import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import StatusBadge from '../components/StatusBadge';
import FormModal from '../components/FormModal';

function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN');
}

// Transactions page - book issue aur return yahan hota hai
export default function TransactionTracker() {
    const [transactions, setTransactions] = useState([]);
    const [issueModalOpen, setIssueModalOpen] = useState(false);
    const [returnModalOpen, setReturnModalOpen] = useState(false);
    const [availableBooks, setAvailableBooks] = useState([]);
    const [activeMembers, setActiveMembers] = useState([]);
    const [activeTransactions, setActiveTransactions] = useState([]);
    const { showToast } = useToast();

    const [issueForm, setIssueForm] = useState({ book_id: '', member_id: '', due_days: 14 });
    const [returnForm, setReturnForm] = useState({ transaction_id: '', fine_per_day: 2 });

    useEffect(() => { loadTransactions(); }, []);

    async function loadTransactions() {
        try {
            const data = await apiService('/api/transactions');
            setTransactions(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // issue modal kholte waqt available books aur active members fetch karo
    async function openIssueModal() {
        try {
            const [books, members] = await Promise.all([
                apiService('/api/books'),
                apiService('/api/members')
            ]);
            setAvailableBooks(books.filter(b => b.available_copies > 0));
            setActiveMembers(members.filter(m => m.status === 'active'));
            setIssueForm({ book_id: '', member_id: '', due_days: 14 });
            setIssueModalOpen(true);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // return modal kholte waqt active transactions fetch karo
    async function openReturnModal() {
        try {
            const active = await apiService('/api/transactions/active');
            setActiveTransactions(active);
            setReturnForm({ transaction_id: '', fine_per_day: 2 });
            setReturnModalOpen(true);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // book issue karo member ko
    async function handleIssue(e) {
        e.preventDefault();
        try {
            const result = await apiService('/api/transactions/issue', 'POST', issueForm);
            showToast(result.message, 'success');
            setIssueModalOpen(false);
            loadTransactions();
        } catch (err) { showToast(err.message, 'error'); }
    }

    // book return karo - agar late hai toh fine bhi dikhega
    async function handleReturn(e) {
        e.preventDefault();
        try {
            const result = await apiService('/api/transactions/return', 'POST', returnForm);
            let msg = result.message;
            if (result.fine_amount > 0) msg += ` | Fine: ₹${result.fine_amount} (${result.days_overdue} days overdue)`;
            showToast(msg, 'success');
            setReturnModalOpen(false);
            loadTransactions();
        } catch (err) { showToast(err.message, 'error'); }
    }

    // saari overdue transactions ka status update karo ek click mein
    async function handleUpdateOverdue() {
        try {
            const result = await apiService('/api/transactions/update-overdue', 'POST');
            showToast(`${result.updated_count} transactions marked overdue`, 'success');
            loadTransactions();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Transactions</h1>

            <div className="search-bar">
                <button className="btn btn-success" onClick={openIssueModal}>Issue Book</button>
                <button className="btn btn-warning" onClick={openReturnModal}>Return Book</button>
                <button className="btn btn-primary" onClick={handleUpdateOverdue}>Update Overdue</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'Book', 'Member', 'Staff', 'Issued', 'Due', 'Returned', 'Fine', 'Status']}
                data={transactions}
                emptyMessage="No transactions yet"
                renderRow={(t) => (
                    <tr key={t.transaction_id}>
                        <td>{t.transaction_id}</td>
                        <td>{t.book_title}</td>
                        <td>{t.member_name}</td>
                        <td>{t.staff_name || '—'}</td>
                        <td>{formatDate(t.issue_date)}</td>
                        <td>{formatDate(t.due_date)}</td>
                        <td>{formatDate(t.return_date)}</td>
                        <td>₹{parseFloat(t.fine_amount || 0).toFixed(2)}</td>
                        <td><StatusBadge value={t.status} /></td>
                    </tr>
                )}
            />

            {/* Book Issue Modal */}
            <FormModal isOpen={issueModalOpen} onClose={() => setIssueModalOpen(false)} title="Issue Book">
                <form onSubmit={handleIssue}>
                    <div className="form-group">
                        <label>Book</label>
                        <select required value={issueForm.book_id} onChange={e => setIssueForm({...issueForm, book_id: e.target.value})}>
                            <option value="">-- Select Book --</option>
                            {availableBooks.map(b => (
                                <option key={b.book_id} value={b.book_id}>{b.title} ({b.available_copies} avail)</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Member</label>
                        <select required value={issueForm.member_id} onChange={e => setIssueForm({...issueForm, member_id: e.target.value})}>
                            <option value="">-- Select Member --</option>
                            {activeMembers.map(m => (
                                <option key={m.member_id} value={m.member_id}>{m.first_name} {m.last_name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Due in (days)</label>
                        <input type="number" value={issueForm.due_days} min="1" max="90"
                            onChange={e => setIssueForm({...issueForm, due_days: e.target.value})} />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setIssueModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-success">Issue</button>
                    </div>
                </form>
            </FormModal>

            {/* Book Return Modal */}
            <FormModal isOpen={returnModalOpen} onClose={() => setReturnModalOpen(false)} title="Return Book">
                <form onSubmit={handleReturn}>
                    <div className="form-group">
                        <label>Transaction (Active Issues)</label>
                        <select required value={returnForm.transaction_id} onChange={e => setReturnForm({...returnForm, transaction_id: e.target.value})}>
                            <option value="">-- Select --</option>
                            {activeTransactions.map(t => (
                                <option key={t.transaction_id} value={t.transaction_id}>
                                    #{t.transaction_id} - {t.book_title} → {t.member_name} (Due: {formatDate(t.due_date)})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Fine per day (₹)</label>
                        <input type="number" value={returnForm.fine_per_day} min="0" step="0.5"
                            onChange={e => setReturnForm({...returnForm, fine_per_day: e.target.value})} />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setReturnModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-warning">Return</button>
                    </div>
                </form>
            </FormModal>
        </div>
    );
}

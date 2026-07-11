import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN');
}

// Fines page - pending fines pay ya waive karo yahan se
export default function FineManager() {
    const [fines, setFines] = useState([]);
    const [payId, setPayId] = useState(null);
    const [waiveId, setWaiveId] = useState(null);
    const { showToast } = useToast();

    useEffect(() => { loadFines(); }, []);

    async function loadFines() {
        try {
            const data = await apiService('/api/fines');
            setFines(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // fine pay karo
    async function handlePay() {
        try {
            await apiService(`/api/fines/pay/${payId}`, 'PUT');
            showToast('Fine paid', 'success');
            setPayId(null);
            loadFines();
        } catch (err) { showToast(err.message, 'error'); }
    }

    // fine maaf karo
    async function handleWaive() {
        try {
            await apiService(`/api/fines/waive/${waiveId}`, 'PUT');
            showToast('Fine waived', 'success');
            setWaiveId(null);
            loadFines();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Fines</h1>

            <ReusableDataTable
                columns={['ID', 'Member', 'Book', 'Amount', 'Date', 'Status', 'Actions']}
                data={fines}
                emptyMessage="No fines recorded"
                renderRow={(f) => (
                    <tr key={f.fine_id}>
                        <td>{f.fine_id}</td>
                        <td>{f.member_name}</td>
                        <td>{f.book_title}</td>
                        <td>₹{parseFloat(f.fine_amount).toFixed(2)}</td>
                        <td>{formatDate(f.fine_date)}</td>
                        <td><StatusBadge value={f.payment_status} /></td>
                        <td>
                            {f.payment_status === 'pending' ? (
                                <div className="btn-group">
                                    <button className="btn btn-success btn-sm" onClick={() => setPayId(f.fine_id)}>Pay</button>
                                    <button className="btn btn-warning btn-sm" onClick={() => setWaiveId(f.fine_id)}>Waive</button>
                                </div>
                            ) : '—'}
                        </td>
                    </tr>
                )}
            />

            <ConfirmDialog isOpen={payId !== null} message="Mark this fine as paid?" onConfirm={handlePay} onCancel={() => setPayId(null)} />
            <ConfirmDialog isOpen={waiveId !== null} message="Waive this fine?" onConfirm={handleWaive} onCancel={() => setWaiveId(null)} />
        </div>
    );
}

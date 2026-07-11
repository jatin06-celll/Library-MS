import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import FormModal from '../components/FormModal';
import ConfirmDialog from '../components/ConfirmDialog';

// Publishers page - saare publishers manage karo
export default function PublisherDirectory() {
    const [publishers, setPublishers] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editPublisher, setEditPublisher] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        name: '', email: '', phone: '', address: '', website: ''
    });

    useEffect(() => { loadPublishers(); }, []);

    async function loadPublishers() {
        try {
            const data = await apiService('/api/publishers');
            setPublishers(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    function openModal(pub = null) {
        if (pub) {
            setEditPublisher(pub);
            setForm({
                name: pub.name || '', email: pub.email || '', phone: pub.phone || '',
                address: pub.address || '', website: pub.website || ''
            });
        } else {
            setEditPublisher(null);
            setForm({ name: '', email: '', phone: '', address: '', website: '' });
        }
        setModalOpen(true);
    }

    async function handleSave(e) {
        e.preventDefault();
        const body = {
            name: form.name, email: form.email || null, phone: form.phone || null,
            address: form.address || null, website: form.website || null
        };
        try {
            if (editPublisher) {
                await apiService(`/api/publishers/${editPublisher.publisher_id}`, 'PUT', body);
                showToast('Publisher updated', 'success');
            } else {
                await apiService('/api/publishers', 'POST', body);
                showToast('Publisher added', 'success');
            }
            setModalOpen(false);
            loadPublishers();
        } catch (err) { showToast(err.message, 'error'); }
    }

    async function handleDelete() {
        try {
            await apiService(`/api/publishers/${deleteId}`, 'DELETE');
            showToast('Publisher deleted', 'success');
            setDeleteId(null);
            loadPublishers();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Publishers</h1>

            <div className="search-bar">
                <button className="btn btn-success" onClick={() => openModal()}>+ Add Publisher</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'Name', 'Email', 'Phone', 'Website', 'Actions']}
                data={publishers}
                emptyMessage="No publishers found"
                renderRow={(p) => (
                    <tr key={p.publisher_id}>
                        <td>{p.publisher_id}</td>
                        <td>{p.name}</td>
                        <td>{p.email || '—'}</td>
                        <td>{p.phone || '—'}</td>
                        <td>{p.website || '—'}</td>
                        <td>
                            <div className="btn-group">
                                <button className="btn btn-primary btn-sm" onClick={() => openModal(p)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(p.publisher_id)}>Del</button>
                            </div>
                        </td>
                    </tr>
                )}
            />

            <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editPublisher ? 'Edit Publisher' : 'Add Publisher'}>
                <form onSubmit={handleSave}>
                    <div className="form-group">
                        <label>Name *</label>
                        <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Address</label>
                        <textarea rows="2" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Website</label>
                        <input type="text" value={form.website} onChange={e => setForm({...form, website: e.target.value})} />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </FormModal>

            <ConfirmDialog isOpen={deleteId !== null} message="Delete this publisher?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
        </div>
    );
}

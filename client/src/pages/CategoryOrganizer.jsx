import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import FormModal from '../components/FormModal';
import ConfirmDialog from '../components/ConfirmDialog';

// Categories page - book categories manage karo yahan
export default function CategoryOrganizer() {
    const [categories, setCategories] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editCategory, setEditCategory] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const { showToast } = useToast();

    const [form, setForm] = useState({ name: '', description: '' });

    useEffect(() => { loadCategories(); }, []);

    async function loadCategories() {
        try {
            const data = await apiService('/api/categories');
            setCategories(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    function openModal(cat = null) {
        if (cat) {
            setEditCategory(cat);
            setForm({ name: cat.name || '', description: cat.description || '' });
        } else {
            setEditCategory(null);
            setForm({ name: '', description: '' });
        }
        setModalOpen(true);
    }

    async function handleSave(e) {
        e.preventDefault();
        const body = { name: form.name, description: form.description || null };
        try {
            if (editCategory) {
                await apiService(`/api/categories/${editCategory.category_id}`, 'PUT', body);
                showToast('Category updated', 'success');
            } else {
                await apiService('/api/categories', 'POST', body);
                showToast('Category added', 'success');
            }
            setModalOpen(false);
            loadCategories();
        } catch (err) { showToast(err.message, 'error'); }
    }

    async function handleDelete() {
        try {
            await apiService(`/api/categories/${deleteId}`, 'DELETE');
            showToast('Category deleted', 'success');
            setDeleteId(null);
            loadCategories();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Categories</h1>

            <div className="search-bar">
                <button className="btn btn-success" onClick={() => openModal()}>+ Add Category</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'Name', 'Description', 'Actions']}
                data={categories}
                emptyMessage="No categories found"
                renderRow={(c) => (
                    <tr key={c.category_id}>
                        <td>{c.category_id}</td>
                        <td>{c.name}</td>
                        <td>{c.description || '—'}</td>
                        <td>
                            <div className="btn-group">
                                <button className="btn btn-primary btn-sm" onClick={() => openModal(c)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(c.category_id)}>Del</button>
                            </div>
                        </td>
                    </tr>
                )}
            />

            <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editCategory ? 'Edit Category' : 'Add Category'}>
                <form onSubmit={handleSave}>
                    <div className="form-group">
                        <label>Name *</label>
                        <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea rows="2" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </FormModal>

            <ConfirmDialog isOpen={deleteId !== null} message="Delete this category?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
        </div>
    );
}

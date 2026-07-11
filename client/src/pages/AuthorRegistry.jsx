import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import FormModal from '../components/FormModal';
import ConfirmDialog from '../components/ConfirmDialog';

// Authors page - saare authors yahan add, edit, delete hote hain
export default function AuthorRegistry() {
    const [authors, setAuthors] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editAuthor, setEditAuthor] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        first_name: '', last_name: '', nationality: '', birth_year: '', bio: ''
    });

    useEffect(() => { loadAuthors(); }, []);

    async function loadAuthors() {
        try {
            const data = await apiService('/api/authors');
            setAuthors(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    function openModal(author = null) {
        if (author) {
            setEditAuthor(author);
            setForm({
                first_name: author.first_name || '', last_name: author.last_name || '',
                nationality: author.nationality || '', birth_year: author.birth_year || '',
                bio: author.bio || ''
            });
        } else {
            setEditAuthor(null);
            setForm({ first_name: '', last_name: '', nationality: '', birth_year: '', bio: '' });
        }
        setModalOpen(true);
    }

    async function handleEditClick(id) {
        try {
            const author = await apiService(`/api/authors/${id}`);
            openModal(author);
        } catch (err) { showToast(err.message, 'error'); }
    }

    async function handleSave(e) {
        e.preventDefault();
        const body = {
            first_name: form.first_name, last_name: form.last_name,
            nationality: form.nationality || null, birth_year: form.birth_year || null,
            bio: form.bio || null
        };
        try {
            if (editAuthor) {
                await apiService(`/api/authors/${editAuthor.author_id}`, 'PUT', body);
                showToast('Author updated', 'success');
            } else {
                await apiService('/api/authors', 'POST', body);
                showToast('Author added', 'success');
            }
            setModalOpen(false);
            loadAuthors();
        } catch (err) { showToast(err.message, 'error'); }
    }

    async function handleDelete() {
        try {
            await apiService(`/api/authors/${deleteId}`, 'DELETE');
            showToast('Author deleted', 'success');
            setDeleteId(null);
            loadAuthors();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Authors</h1>

            <div className="search-bar">
                <button className="btn btn-success" onClick={() => openModal()}>+ Add Author</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'Name', 'Nationality', 'Birth Year', 'Bio', 'Actions']}
                data={authors}
                emptyMessage="No authors found"
                renderRow={(a) => (
                    <tr key={a.author_id}>
                        <td>{a.author_id}</td>
                        <td>{a.first_name} {a.last_name}</td>
                        <td>{a.nationality || '—'}</td>
                        <td>{a.birth_year || '—'}</td>
                        <td>{a.bio || '—'}</td>
                        <td>
                            <div className="btn-group">
                                <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(a.author_id)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(a.author_id)}>Del</button>
                            </div>
                        </td>
                    </tr>
                )}
            />

            <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editAuthor ? 'Edit Author' : 'Add Author'}>
                <form onSubmit={handleSave}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>First Name *</label>
                            <input type="text" required value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Last Name *</label>
                            <input type="text" required value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Nationality</label>
                            <input type="text" value={form.nationality} onChange={e => setForm({...form, nationality: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Birth Year</label>
                            <input type="number" value={form.birth_year} onChange={e => setForm({...form, birth_year: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Bio</label>
                        <textarea rows="2" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </FormModal>

            <ConfirmDialog isOpen={deleteId !== null} message="Delete this author?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
        </div>
    );
}

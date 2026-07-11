import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import StatusBadge from '../components/StatusBadge';
import FormModal from '../components/FormModal';
import ConfirmDialog from '../components/ConfirmDialog';

// Books page - saari books yahan manage hoti hain (add, edit, delete, search)
export default function BookManagement() {
    const [books, setBooks] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editBook, setEditBook] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [authors, setAuthors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        isbn: '', title: '', author_id: '', category_id: '', publisher_id: '',
        published_year: '', edition: '', pages: '', total_copies: 1, shelf_location: ''
    });

    useEffect(() => { loadBooks(); }, []);

    // saari books load karo API se
    async function loadBooks() {
        try {
            const data = await apiService('/api/books');
            setBooks(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // search karo books mein
    async function handleSearch() {
        if (!searchQuery.trim()) return loadBooks();
        try {
            const results = await apiService(`/api/books/search/${encodeURIComponent(searchQuery)}`);
            setBooks(results);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // enter press kare toh search ho jaye, field khali kare toh saari books aa jayen
    function handleSearchKeyUp(e) {
        if (e.key === 'Enter') handleSearch();
        if (!e.target.value.trim()) loadBooks();
    }

    // modal kholte waqt authors, categories, publishers bhi fetch karo dropdown ke liye
    async function openModal(book = null) {
        try {
            const [a, c, p] = await Promise.all([
                apiService('/api/authors'),
                apiService('/api/categories'),
                apiService('/api/publishers')
            ]);
            setAuthors(a);
            setCategories(c);
            setPublishers(p);
        } catch (err) { console.error(err); }

        if (book) {
            setEditBook(book);
            setForm({
                isbn: book.isbn || '', title: book.title || '',
                author_id: book.author_id || '', category_id: book.category_id || '',
                publisher_id: book.publisher_id || '', published_year: book.published_year || '',
                edition: book.edition || '', pages: book.pages || '',
                total_copies: book.total_copies || 1, shelf_location: book.shelf_location || ''
            });
        } else {
            setEditBook(null);
            setForm({ isbn: '', title: '', author_id: '', category_id: '', publisher_id: '',
                published_year: '', edition: '', pages: '', total_copies: 1, shelf_location: '' });
        }
        setModalOpen(true);
    }

    // edit button pe pehle book ki details fetch karo phir modal kholo
    async function handleEditClick(id) {
        try {
            const book = await apiService(`/api/books/${id}`);
            openModal(book);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // book save karo - agar edit mode hai toh PUT nahi toh POST
    async function handleSave(e) {
        e.preventDefault();
        const body = {
            isbn: form.isbn, title: form.title,
            author_id: form.author_id || null, category_id: form.category_id || null,
            publisher_id: form.publisher_id || null, published_year: form.published_year || null,
            edition: form.edition || null, pages: form.pages || null,
            total_copies: form.total_copies || 1, available_copies: form.total_copies || 1,
            shelf_location: form.shelf_location || null, language: 'English', status: 'available'
        };
        try {
            if (editBook) {
                await apiService(`/api/books/${editBook.book_id}`, 'PUT', body);
                showToast('Book updated', 'success');
            } else {
                await apiService('/api/books', 'POST', body);
                showToast('Book added', 'success');
            }
            setModalOpen(false);
            loadBooks();
        } catch (err) { showToast(err.message, 'error'); }
    }

    // book delete karo confirm ke baad
    async function handleDelete() {
        try {
            await apiService(`/api/books/${deleteId}`, 'DELETE');
            showToast('Book deleted', 'success');
            setDeleteId(null);
            loadBooks();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Books</h1>

            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search by title, ISBN, author, category..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyUp={handleSearchKeyUp}
                />
                <button className="btn btn-primary" onClick={handleSearch}>Search</button>
                <button className="btn btn-success" onClick={() => openModal()}>+ Add Book</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'ISBN', 'Title', 'Author', 'Category', 'Copies', 'Available', 'Shelf', 'Status', 'Actions']}
                data={books}
                emptyMessage="No books found"
                renderRow={(b) => (
                    <tr key={b.book_id}>
                        <td>{b.book_id}</td>
                        <td>{b.isbn}</td>
                        <td>{b.title}</td>
                        <td>{b.author_name || '—'}</td>
                        <td>{b.category_name || '—'}</td>
                        <td>{b.total_copies}</td>
                        <td>{b.available_copies}</td>
                        <td>{b.shelf_location || '—'}</td>
                        <td><StatusBadge value={b.status} /></td>
                        <td>
                            <div className="btn-group">
                                <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(b.book_id)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(b.book_id)}>Del</button>
                            </div>
                        </td>
                    </tr>
                )}
            />

            <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editBook ? 'Edit Book' : 'Add Book'}>
                <form onSubmit={handleSave}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>ISBN *</label>
                            <input type="text" required value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Title *</label>
                            <input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Author</label>
                            <select value={form.author_id} onChange={e => setForm({...form, author_id: e.target.value})}>
                                <option value="">-- Select --</option>
                                {authors.map(a => <option key={a.author_id} value={a.author_id}>{a.first_name} {a.last_name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                                <option value="">-- Select --</option>
                                {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Publisher</label>
                            <select value={form.publisher_id} onChange={e => setForm({...form, publisher_id: e.target.value})}>
                                <option value="">-- Select --</option>
                                {publishers.map(p => <option key={p.publisher_id} value={p.publisher_id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Published Year</label>
                            <input type="number" value={form.published_year} onChange={e => setForm({...form, published_year: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Edition</label>
                            <input type="text" value={form.edition} onChange={e => setForm({...form, edition: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Pages</label>
                            <input type="number" value={form.pages} onChange={e => setForm({...form, pages: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Total Copies</label>
                            <input type="number" value={form.total_copies} min="1" onChange={e => setForm({...form, total_copies: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Shelf Location</label>
                            <input type="text" value={form.shelf_location} onChange={e => setForm({...form, shelf_location: e.target.value})} />
                        </div>
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </FormModal>

            <ConfirmDialog
                isOpen={deleteId !== null}
                message="Are you sure you want to delete this book?"
                onConfirm={handleDelete}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
}

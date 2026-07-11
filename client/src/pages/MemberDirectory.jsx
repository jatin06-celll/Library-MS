import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { useToast } from '../context/ToastContext';
import ReusableDataTable from '../components/ReusableDataTable';
import StatusBadge from '../components/StatusBadge';
import FormModal from '../components/FormModal';
import ConfirmDialog from '../components/ConfirmDialog';

// date ko Indian format mein dikhao
function formatDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN');
}

// Members page - library ke saare members yahan manage hote hain
export default function MemberDirectory() {
    const [members, setMembers] = useState([]);
    const [allMembers, setAllMembers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editMember, setEditMember] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        first_name: '', last_name: '', email: '', phone: '', address: '', membership_type: 'standard'
    });

    useEffect(() => { loadMembers(); }, []);

    // saare members load karo
    async function loadMembers() {
        try {
            const data = await apiService('/api/members');
            setMembers(data);
            setAllMembers(data);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // client side filter - name ya email se search karo
    function handleFilter() {
        const q = searchQuery.toLowerCase();
        const filtered = allMembers.filter(m =>
            `${m.first_name} ${m.last_name} ${m.email}`.toLowerCase().includes(q)
        );
        setMembers(filtered);
    }

    function handleSearchKeyUp(e) {
        if (e.key === 'Enter') handleFilter();
        if (!e.target.value.trim()) setMembers(allMembers);
    }

    // modal kholo - agar member pass kiya toh edit mode mein khulega
    function openModal(member = null) {
        if (member) {
            setEditMember(member);
            setForm({
                first_name: member.first_name || '', last_name: member.last_name || '',
                email: member.email || '', phone: member.phone || '',
                address: member.address || '', membership_type: member.membership_type || 'standard'
            });
        } else {
            setEditMember(null);
            setForm({ first_name: '', last_name: '', email: '', phone: '', address: '', membership_type: 'standard' });
        }
        setModalOpen(true);
    }

    // edit button pe member ki details fetch karke modal kholo
    async function handleEditClick(id) {
        try {
            const member = await apiService(`/api/members/${id}`);
            openModal(member);
        } catch (err) { showToast(err.message, 'error'); }
    }

    // member save karo - add ya update
    async function handleSave(e) {
        e.preventDefault();
        const body = { ...form, phone: form.phone || null, address: form.address || null, status: 'active' };
        try {
            if (editMember) {
                await apiService(`/api/members/${editMember.member_id}`, 'PUT', body);
                showToast('Member updated', 'success');
            } else {
                await apiService('/api/members', 'POST', body);
                showToast('Member added', 'success');
            }
            setModalOpen(false);
            loadMembers();
        } catch (err) { showToast(err.message, 'error'); }
    }

    // member delete karo
    async function handleDelete() {
        try {
            await apiService(`/api/members/${deleteId}`, 'DELETE');
            showToast('Member deleted', 'success');
            setDeleteId(null);
            loadMembers();
        } catch (err) { showToast(err.message, 'error'); }
    }

    return (
        <div>
            <h1 className="page-title">Members</h1>

            <div className="search-bar">
                <input
                    type="text" placeholder="Search members..."
                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    onKeyUp={handleSearchKeyUp}
                />
                <button className="btn btn-primary" onClick={handleFilter}>Search</button>
                <button className="btn btn-success" onClick={() => openModal()}>+ Add Member</button>
            </div>

            <ReusableDataTable
                columns={['ID', 'Name', 'Email', 'Phone', 'Type', 'Joined', 'Expiry', 'Status', 'Actions']}
                data={members}
                emptyMessage="No members found"
                renderRow={(m) => (
                    <tr key={m.member_id}>
                        <td>{m.member_id}</td>
                        <td>{m.first_name} {m.last_name}</td>
                        <td>{m.email}</td>
                        <td>{m.phone || '—'}</td>
                        <td><StatusBadge value={m.membership_type} /></td>
                        <td>{formatDate(m.membership_date)}</td>
                        <td>{formatDate(m.expiry_date)}</td>
                        <td><StatusBadge value={m.status} /></td>
                        <td>
                            <div className="btn-group">
                                <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(m.member_id)}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(m.member_id)}>Del</button>
                            </div>
                        </td>
                    </tr>
                )}
            />

            <FormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMember ? 'Edit Member' : 'Add Member'}>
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
                            <label>Email *</label>
                            <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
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
                        <label>Membership Type</label>
                        <select value={form.membership_type} onChange={e => setForm({...form, membership_type: e.target.value})}>
                            <option value="standard">Standard</option>
                            <option value="premium">Premium</option>
                            <option value="student">Student</option>
                        </select>
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </FormModal>

            <ConfirmDialog
                isOpen={deleteId !== null}
                message="Are you sure you want to delete this member?"
                onConfirm={handleDelete}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
}

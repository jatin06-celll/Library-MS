import './StatusBadge.css';

// har status ka alag color hai - yeh mapping hai
const badgeColors = {
    issued: 'badge--blue',
    returned: 'badge--green',
    overdue: 'badge--red',
    lost: 'badge--purple',
    available: 'badge--green',
    unavailable: 'badge--red',
    active: 'badge--green',
    inactive: 'badge--gray',
    suspended: 'badge--red',
    standard: 'badge--blue',
    premium: 'badge--amber',
    student: 'badge--indigo',
    pending: 'badge--amber',
    paid: 'badge--green',
    waived: 'badge--gray',
};

// chhota sa badge component - status dikhane ke liye use hota hai tables mein
export default function StatusBadge({ value }) {
    const key = (value || '').toLowerCase();
    const colorClass = badgeColors[key] || 'badge--gray';

    return (
        <span className={`status-badge ${colorClass}`}>
            {value || 'N/A'}
        </span>
    );
}

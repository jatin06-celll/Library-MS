import './ConfirmDialog.css';

// confirm dialog - delete ya koi important action se pehle user se poochta hai
export default function ConfirmDialog({ isOpen, onConfirm, onCancel, message }) {
    if (!isOpen) return null;

    return (
        <div className="confirm-overlay" onClick={onCancel}>
            <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
                <div className="confirm-icon">⚠️</div>
                <p className="confirm-message">{message || 'Are you sure?'}</p>
                <div className="confirm-actions">
                    <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
                    <button className="btn btn-danger" onClick={onConfirm}>Confirm</button>
                </div>
            </div>
        </div>
    );
}

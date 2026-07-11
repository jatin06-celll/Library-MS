import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

// Toast provider - success ya error messages dikhane ke liye globally use hota hai
export function ToastProvider({ children }) {
    const [toast, setToast] = useState({ message: '', type: '', visible: false });

    // toast dikhao aur 3 sec baad automatically gayab ho jaye
    const showToast = useCallback((message, type = '') => {
        setToast({ message, type, visible: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, visible: false }));
        }, 3000);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className={`toast ${toast.visible ? 'show' : ''} ${toast.type}`}>
                {toast.message}
            </div>
        </ToastContext.Provider>
    );
}

// custom hook - kisi bhi component mein toast use karne ke liye
export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within a ToastProvider');
    return context;
}

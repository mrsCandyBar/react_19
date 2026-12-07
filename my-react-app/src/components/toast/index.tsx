import { useState } from "react";
import type { Toast } from "./provider.tsx";
import { useToastState, useToastDispatch } from "./provider.tsx";

export function ToastContainer() {
    const { toasts } = useToastState();
    const { removeToast } = useToastDispatch();

    if (toasts.length === 0) return null;
    return (
        <div className="toast-container max-w-sm rounded overflow-hidden shadow-lg ">
            {toasts.map((toast:Toast) => (
                <div key={toast.id} className="toast-block px-6 py-4 bg-red-500 animate-bounce">
                    <p className="text-gray-700 text-base">{toast.message}</p>
                    <button className="mt-2 mb-5 text-white bg-red-700 hover:bg-red-800 px-3 py-1 rounded" onClick={() => toast.id && removeToast(toast.id)}>Dismiss</button>
                </div>
            ))}
        </div>
    )
}

export function DemoTrigger() {
    const { addToast } = useToastDispatch();
    const [message, setMessage] = useState('This is a demo toast');

    return (
        <div>
            <input type="text" placeholder="Enter toast message" value={message} onChange={(e) => setMessage(e.target.value)} className="border border-gray-300 rounded px-3 py-1 mr-2" />
            <button onClick={() => addToast({ message: message, type: 'info', duration: 3000 })} className="mt-2 mb-5 text-white bg-red-700 hover:bg-red-800 px-3 py-1 rounded">
                Show Toast
            </button>
        </div>
    );
}
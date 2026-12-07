import { useEffect, useReducer, createContext, useContext, useCallback, useRef } from "react";
import { ToastContainer } from "./index.tsx";

export type ToastType = 'info' | 'success' | 'error'
export type Toast = {
    id?: string
    message?: string
    type?: ToastType
    duration?: number 
}

const ToastStateContext = createContext<{ toasts: Toast[] } | null>(null);
const ToastDistatchContext = createContext<{ addToast: (toast: { message?: string, type?: ToastType, duration?: number }) => void, removeToast: (toastId: string) => void } | null>(null);

function toastReducer(state:{ toasts: Toast[] }, action:{ type: string, payload: Toast }) {
    switch (action.type) {
        case 'ADD_TOAST':
            return { ...state, toasts: [ ...state.toasts, action.payload ]};
        case 'REMOVE_TOAST':
            return { ...state, toasts: [ ...state.toasts.filter((toast:Toast) => toast.id !== action.payload.id)]};
        default:
            return { ...state};
    }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(toastReducer, { toasts: [] });
    const timerId = useRef<{ [key: string]: ReturnType<typeof setTimeout> | null }>({}); 

    useEffect(() => {
        const timers = timerId.current;
        return () => {
            Object.values(timers).forEach(timer => {
                timer && clearTimeout(timer);
            });
        }
    }, [])

    const removeToast = useCallback((toastId : string) => {
        dispatch({ type: 'REMOVE_TOAST', payload: { id: toastId }});
        if (timerId.current && timerId.current[toastId]) {
            clearTimeout(timerId.current[toastId]);
        }
    }, []);

    const addToast = useCallback(({ message = '', type = 'info', duration = 3000 } : { message?:string, type?: ToastType, duration?: number}) => {
        const uuid: string = crypto.randomUUID();
        dispatch({ type: 'ADD_TOAST', payload: { id: uuid, message, type, duration }});

        timerId.current[uuid] = setTimeout(() => {
            removeToast(uuid);
        }, duration);
    }, [removeToast])

    // Memoize the action values to prevent unnecessary re-renders
    const toastActions = { addToast, removeToast };

    return (
        <ToastStateContext value={state}>
            <ToastDistatchContext value={toastActions}>
                {children}
                <ToastContainer />
            </ToastDistatchContext>
        </ToastStateContext>
    )
}

export function useToastState() {
    const context = useContext(ToastStateContext);
    if (context === null) throw new Error('useToastState must be used within the ToastProvider');
    return context;
}

export function useToastDispatch() {
    const context = useContext(ToastDistatchContext);
    if (context === null) throw new Error('useToastDispatch must be used within the ToastProvider');
    return context;
}
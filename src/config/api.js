const backend = import.meta.env.VITE_BACKEND_API_URL;
const contact = import.meta.env.VITE_CONTACT_API_URL;

export const API_URL = backend || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');
export const CONTACT_URL = contact || (import.meta.env.DEV ? 'http://localhost:3002/api/contact' : '/api/contact');

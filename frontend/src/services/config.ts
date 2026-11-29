export const phoneHref = (phone?: string) => phone ? `tel:${phone.replace(/\s/g, '')}` : '';

export const siteConfig = {
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'hello@imboni.school',
  contactPhone: import.meta.env.VITE_CONTACT_PHONE,
  contactAddress: import.meta.env.VITE_CONTACT_ADDRESS,
  showContact: !!(import.meta.env.VITE_CONTACT_PHONE && import.meta.env.VITE_CONTACT_ADDRESS),
};
export function getApiBaseUrl(): string {
  return 'http://localhost:4000/api';
}
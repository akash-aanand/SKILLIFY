import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { certStatusMeta } from './selectors';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Calculate status of certification based on expiry date (single source of truth in selectors.js)
export function calculateCertStatus(expiryDate) {
  return certStatusMeta({ expiryDate });
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function getDaysRemainingText(days) {
  if (days < 0) return `Expired ${Math.abs(days)} days ago`;
  if (days === 0) return 'Expires today';
  return `${days} days remaining`;
}

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Calculate status of certification based on issue and expiry dates
export function calculateCertStatus(expiryDate) {
  if (!expiryDate) return { status: 'Active', label: 'Active', color: 'success', daysRemaining: 999 };

  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry - today;
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) {
    return { status: 'Expired', label: 'Expired', color: 'danger', daysRemaining };
  } else if (daysRemaining <= 90) {
    return { status: 'Expiring Soon', label: `Expiring (${daysRemaining}d)`, color: 'warning', daysRemaining };
  } else {
    return { status: 'Active', label: 'Active', color: 'success', daysRemaining };
  }
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function getDaysRemainingText(days) {
  if (days < 0) return `Expired ${Math.abs(days)} days ago`;
  if (days === 0) return `Expires today`;
  return `${days} days remaining`;
}

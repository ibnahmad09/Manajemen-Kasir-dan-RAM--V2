import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatKg(weight: number): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(weight) + ' kg';
}

export function parseNumber(value: string | number): number {
  if (typeof value === 'number') return value;
  const parsed = parseFloat(value.replace(/[^0-9.-]+/g, ''));
  return isNaN(parsed) ? 0 : parsed;
}

export function generateNotaNumber(date: Date, sequence: number): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const seq = String(sequence).padStart(3, '0');
  return `NOTA-${yyyy}${mm}${dd}-${seq}`;
}

export function generateRevisionNotaNumber(originalNotaNumber: string, revisionNumber: number): string {
  // Remove existing revision suffix if any
  const base = originalNotaNumber.split('-R')[0];
  return `${base}-R${revisionNumber}`;
}

export function applyRounding(amount: number, roundingMode: string): number {
  switch (roundingMode) {
    case 'nearest_100':
      return Math.round(amount / 100) * 100;
    case 'nearest_500':
      return Math.round(amount / 500) * 500;
    case 'nearest_1000':
      return Math.round(amount / 1000) * 1000;
    default:
      return amount;
  }
}

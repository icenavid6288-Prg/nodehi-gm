const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)] || digit);
}

export function formatPrice(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') return '۰';
  const num = Number(amount);
  if (isNaN(num)) return '۰';
  const formatted = Math.round(num).toLocaleString('en-US');
  return toPersianDigits(formatted);
}

export function formatNumber(num: number | string | null | undefined): string {
  if (num === null || num === undefined || num === '') return '۰';
  const n = Number(num);
  if (isNaN(n)) return '۰';
  return toPersianDigits(n.toLocaleString('en-US'));
}

export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return '۱۴۰۴/۰۱/۱۵';
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return toPersianDigits(String(dateInput));
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  } catch {
    return toPersianDigits(String(dateInput));
  }
}

export function estimateReadTimeMinutes(text?: string | null, fallbackMinutes = 1): number {
  if (!text || typeof text !== 'string') return Math.max(1, Math.round(fallbackMinutes));
  const plain = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>\-\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return Math.max(1, Math.round(fallbackMinutes));
  const words = plain.split(' ').filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function estimatePersianReadTime(text?: string | null, fallbackMinutes = 1): string {
  const minutes = estimateReadTimeMinutes(text, fallbackMinutes);
  return `${toPersianDigits(minutes)} دقیقه مطالعه`;
}

export function getOrderStatusLabel(status?: string): { label: string; color: string } {
  switch ((status || '').toUpperCase()) {
    case 'PENDING':
      return { label: 'در انتظار پرداخت', color: 'bg-amber-100 text-amber-800' };
    case 'PROCESSING':
      return { label: 'در حال پردازش و آماده‌سازی', color: 'bg-blue-100 text-blue-800' };
    case 'SHIPPED':
      return { label: 'تحویل به باربری / ارسال‌شده', color: 'bg-purple-100 text-purple-800' };
    case 'DELIVERED':
      return { label: 'تحویل‌شده به مشتری', color: 'bg-emerald-100 text-emerald-800' };
    case 'CANCELLED':
      return { label: 'لغوشده', color: 'bg-rose-100 text-rose-800' };
    default:
      return { label: status || 'در حال بررسی', color: 'bg-slate-100 text-slate-700' };
  }
}

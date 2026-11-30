/**
 * Utility functions for Indian currency, dates, and balance displays.
 */

export function formatRupee(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null) return '₹0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₹0';

  // Indian numbering format (e.g., ₹1,50,000)
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });

  return formatter.format(num);
}

export function formatDateIndian(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '-';
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return '-';

    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isTomorrow =
      d.getDate() === tomorrow.getDate() &&
      d.getMonth() === tomorrow.getMonth() &&
      d.getFullYear() === tomorrow.getFullYear();

    if (isToday) return 'आज (Today)';
    if (isYesterday) return 'कल (Yesterday)';
    if (isTomorrow) return 'कल (Tomorrow)';

    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(dateInput);
  }
}

export function formatTimeIndian(dateInput: string | Date | undefined | null): string {
  if (!dateInput) return '';
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
}

export interface BalanceChipInfo {
  label: string;
  sublabel: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  status: 'owes' | 'clear' | 'advance';
}

export function getBalanceChipInfo(balance: number): BalanceChipInfo {
  if (balance > 0) {
    return {
      label: `${formatRupee(balance)} बाकी`,
      sublabel: 'उधार (Owes)',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      status: 'owes',
    };
  } else if (balance === 0) {
    return {
      label: 'हिसाब बराबर',
      sublabel: 'Clear (₹0)',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      status: 'clear',
    };
  } else {
    const advance = Math.abs(balance);
    return {
      label: `${formatRupee(advance)} जमा`,
      sublabel: 'जमा (Advance)',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      status: 'advance',
    };
  }
}

export function getDueStatus(dueDateStr?: string): {
  isOverdue: boolean;
  daysRemaining: number;
  label: string;
  colorClass: string;
} {
  if (!dueDateStr) {
    return { isOverdue: false, daysRemaining: 0, label: 'कोई तारीख नहीं', colorClass: 'text-slate-500' };
  }

  const due = new Date(dueDateStr);
  const now = new Date();
  // Normalize to midnight
  due.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      isOverdue: true,
      daysRemaining: diffDays,
      label: `${overdueDays} दिन लेट (Overdue)`,
      colorClass: 'text-red-600 font-semibold',
    };
  } else if (diffDays === 0) {
    return {
      isOverdue: false,
      daysRemaining: 0,
      label: 'आज देना है (Due Today)',
      colorClass: 'text-amber-600 font-semibold',
    };
  } else if (diffDays === 1) {
    return {
      isOverdue: false,
      daysRemaining: 1,
      label: 'कल देना है (Due Tomorrow)',
      colorClass: 'text-emerald-700',
    };
  } else {
    return {
      isOverdue: false,
      daysRemaining: diffDays,
      label: `${diffDays} दिन में (In ${diffDays} days)`,
      colorClass: 'text-emerald-700',
    };
  }
}

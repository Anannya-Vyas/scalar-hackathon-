import { describe, it, expect } from 'vitest';
import { formatRupee, getBalanceChipInfo, getDueStatus } from './formatters';

describe('formatRupee', () => {
  it('formats positive numbers with ₹ and Indian locale commas', () => {
    expect(formatRupee(0)).toBe('₹0');
    expect(formatRupee(200)).toBe('₹200');
    // Indian numbering format check
    const formattedLakh = formatRupee(150000).replace(/\s/g, '');
    expect(formattedLakh).toContain('₹1,50,000');
  });

  it('handles string input safely', () => {
    expect(formatRupee('500')).toBe('₹500');
  });

  it('handles null and undefined gracefully', () => {
    expect(formatRupee(null)).toBe('₹0');
    expect(formatRupee(undefined)).toBe('₹0');
  });
});

describe('getBalanceChipInfo', () => {
  it('identifies debtor when balance > 0', () => {
    const chip = getBalanceChipInfo(1450);
    expect(chip.status).toBe('owes');
    expect(chip.textColor).toContain('red');
    expect(chip.label).toContain('बाकी');
  });

  it('identifies cleared account when balance is 0', () => {
    const chip = getBalanceChipInfo(0);
    expect(chip.status).toBe('clear');
    expect(chip.textColor).toContain('emerald');
    expect(chip.label).toContain('हिसाब बराबर');
  });

  it('identifies advance deposit when balance < 0', () => {
    const chip = getBalanceChipInfo(-200);
    expect(chip.status).toBe('advance');
    expect(chip.textColor).toContain('blue');
    expect(chip.label).toContain('जमा');
  });
});

describe('getDueStatus', () => {
  it('returns appropriate status for empty dates', () => {
    const res = getDueStatus(undefined);
    expect(res.isOverdue).toBe(false);
  });

  it('detects overdue past dates', () => {
    const res = getDueStatus('2020-01-01');
    expect(res.isOverdue).toBe(true);
    expect(res.colorClass).toContain('red');
  });
});

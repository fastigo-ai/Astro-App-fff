export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function normalizePhoneNumber(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.slice(-10);
}

export function parseDobInfo(dob?: string): {
  birth_month?: number;
  birth_month_name?: string;
  age?: number;
} {
  if (!dob || typeof dob !== 'string') return {};
  const trimmed = dob.trim();
  let month = 0;
  let year = 0;
  let day = 0;

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length === 3) {
      const p0 = parseInt(parts[0], 10);
      const p1 = parseInt(parts[1], 10);
      const p2 = parseInt(parts[2], 10);
      if (p0 > 12 && p1 >= 1 && p1 <= 12) {
        day = p0;
        month = p1;
        year = p2;
      } else if (p1 > 12 && p0 >= 1 && p0 <= 12) {
        month = p0;
        day = p1;
        year = p2;
      } else if (p0 >= 1 && p0 <= 12) {
        month = p0;
        day = p1;
        year = p2;
      }
    }
  } else if (trimmed.includes('-')) {
    const parts = trimmed.split('-');
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        year = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10);
        day = parseInt(parts[2], 10);
      } else {
        day = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10);
        year = parseInt(parts[2], 10);
      }
    }
  }

  if (month >= 1 && month <= 12) {
    const birth_month_name = MONTH_NAMES[month - 1];
    let age: number | undefined;
    const currentYear = new Date().getFullYear();
    if (year > 1900 && year <= currentYear) {
      age = currentYear - year;
    }
    return { birth_month: month, birth_month_name, age };
  }

  return {};
}

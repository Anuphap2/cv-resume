const MONTH_NAMES = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
};

const getPresentLabel = (language = 'en') => (language === 'th' ? 'ปัจจุบัน' : 'Present');

export function formatMonthYear(value, language = 'en') {
  if (value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value))) {
    return '';
  }

  const text = String(value).trim();
  if (!text) return '';

  const lang = language === 'th' ? 'th' : 'en';
  if (/^(present|current|now|ปัจจุบัน)$/i.test(text)) {
    return getPresentLabel(lang);
  }

  if (/^\d{4}$/.test(text)) {
    return text;
  }

  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?$/);
  const slashMatch = text.match(/^(\d{1,2})[-/](\d{4})$/);
  const year = isoMatch ? isoMatch[1] : slashMatch ? slashMatch[2] : '';
  const month = isoMatch ? Number(isoMatch[2]) : slashMatch ? Number(slashMatch[1]) : 0;

  if (year && Number.isInteger(month) && month >= 1 && month <= 12) {
    return `${MONTH_NAMES[lang][month - 1]} ${year}`;
  }

  return text;
}

export function formatDateRange(startDate, endDate, current = false, language = 'en') {
  const lang = language === 'th' ? 'th' : 'en';
  const start = formatMonthYear(startDate, lang);
  const end = current ? getPresentLabel(lang) : formatMonthYear(endDate, lang);
  return [start, end].filter(Boolean).join(' – ');
}

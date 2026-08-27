const bengaliMonths: Record<string, string> = {
  january: 'জানুয়ারি',
  february: 'ফেব্রুয়ারি',
  march: 'মার্চ',
  april: 'এপ্রিল',
  may: 'মে',
  june: 'জুন',
  july: 'জুলাই',
  august: 'আগস্ট',
  september: 'সেপ্টেম্বর',
  october: 'অক্টোবর',
  november: 'নভেম্বর',
  december: 'ডিসেম্বর',
  jan: 'জানুয়ারি',
  feb: 'ফেব্রুয়ারি',
  mar: 'মার্চ',
  apr: 'এপ্রিল',
  jun: 'জুন',
  jul: 'জুলাই',
  aug: 'আগস্ট',
  sep: 'সেপ্টেম্বর',
  oct: 'অক্টোবর',
  nov: 'নভেম্বর',
  dec: 'ডিসেম্বর',
};

const englishMonths = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const toBengaliNumerals = (str: string | number): string => {
  const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(str).replace(/[0-9]/g, (digit) => bengaliDigits[parseInt(digit, 10)]);
};

export const formatJoinedDate = (
  joinedDate?: string,
  createdAt?: string | number | Date,
  language: 'bn' | 'en' = 'bn'
): string => {
  let targetDate: Date | null = null;

  // Check if createdAt exists and is valid
  if (createdAt) {
    const d = new Date(createdAt);
    if (!isNaN(d.getTime())) {
      targetDate = d;
    }
  }

  // If joinedDate is given and is NOT a relative string like 'just now'
  if (joinedDate && typeof joinedDate === 'string') {
    const clean = joinedDate.trim().toLowerCase();
    if (clean !== 'just now' && clean !== 'just_now' && clean !== 'এইমাত্র' && clean !== 'সাম্প্রতিক' && clean !== '') {
      // Try parsing as ISO date or string date
      const parsed = new Date(joinedDate);
      if (!isNaN(parsed.getTime())) {
        targetDate = parsed;
      } else {
        // Might be in format "Month Year" like "August 2026"
        const parts = joinedDate.trim().split(/\s+/);
        if (parts.length >= 2) {
          const monthKey = parts[0].toLowerCase();
          const yearStr = parts[1];
          if (language === 'bn') {
            const bnMonth = bengaliMonths[monthKey] || parts[0];
            const bnYear = toBengaliNumerals(yearStr);
            return `${bnMonth} ${bnYear}`;
          }
          return `${parts[0]} ${yearStr}`;
        }
      }
    }
  }

  // Fallback to targetDate or current date
  if (!targetDate) {
    targetDate = new Date();
  }

  const monthIdx = targetDate.getMonth();
  const year = targetDate.getFullYear();
  const engMonth = englishMonths[monthIdx] || 'August';

  if (language === 'bn') {
    const bnMonth = bengaliMonths[engMonth.toLowerCase()] || engMonth;
    const bnYear = toBengaliNumerals(year);
    return `${bnMonth} ${bnYear}`;
  }

  return `${engMonth} ${year}`;
};

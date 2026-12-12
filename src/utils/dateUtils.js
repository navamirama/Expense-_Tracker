/**
 * Date utility functions to determine start and end times for queries.
 * Standardizes to midnight for start dates and 23:59:59.999 for end dates.
 */

const getStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getEndOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

export const getDateRange = (rangeType) => {
  const now = new Date();
  
  switch (rangeType) {
    case "last_7_days": {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      return {
        start: getStartOfDay(start),
        end: getEndOfDay(now),
      };
    }
    case "last_30_days": {
      const start = new Date(now);
      start.setDate(now.getDate() - 29);
      return {
        start: getStartOfDay(start),
        end: getEndOfDay(now),
      };
    }
    case "today": {
      return {
        start: getStartOfDay(now),
        end: getEndOfDay(now)
      };
    }
    case "yesterday": {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        start: getStartOfDay(yesterday),
        end: getEndOfDay(yesterday)
      };
    }
    case "this_week": {
      // Assuming week starts on Sunday
      const dayOfWeek = now.getDay();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - dayOfWeek);
      return {
        start: getStartOfDay(startOfWeek),
        end: getEndOfDay(now)
      };
    }
    case "last_week": {
      const dayOfWeek = now.getDay();
      const startOfLastWeek = new Date(now);
      startOfLastWeek.setDate(now.getDate() - dayOfWeek - 7);
      
      const endOfLastWeek = new Date(startOfLastWeek);
      endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
      
      return {
        start: getStartOfDay(startOfLastWeek),
        end: getEndOfDay(endOfLastWeek)
      };
    }
    case "this_month": {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return {
        start: getStartOfDay(startOfMonth),
        end: getEndOfDay(now)
      };
    }
    case "last_month": {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0); // Last day of previous month
      return {
        start: getStartOfDay(startOfLastMonth),
        end: getEndOfDay(endOfLastMonth)
      };
    }
    case "this_year": {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      return {
        start: getStartOfDay(startOfYear),
        end: getEndOfDay(now)
      };
    }
    default:
      // "all" or unknown defaults to null dates meaning no filter
      return { start: null, end: null };
  }
};

/**
 * Calendar-date helpers. Always use these instead of toISOString(), which
 * converts to UTC and can return the previous or next day.
 *
 * Transaction dates are saved at midday local time (T12:00:00), not midnight,
 * so a timezone difference is unlikely to move them to another day.
 */

// Date -> "YYYY-MM-DD" in local time, as used by <input type="date">
export const toDateKey = (date) => {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Today's local date as "YYYY-MM-DD"
export const todayKey = () => toDateKey(new Date());

// "YYYY-MM" -> first day of that month in local time
export const monthKeyToDate = (monthKey) => new Date(`${monthKey}-01T00:00:00`);

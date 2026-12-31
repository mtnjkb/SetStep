(function (root) {
  function getCalendarDayNumber(date) {
    if (typeof date !== "string") {
      return null;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [
      31,
      isLeapYear ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ];

    if (
      year < 1 ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > daysInMonth[month - 1]
    ) {
      return null;
    }

    const daysBeforeYear =
      (year - 1) * 365 +
      Math.floor((year - 1) / 4) -
      Math.floor((year - 1) / 100) +
      Math.floor((year - 1) / 400);
    const daysBeforeMonth = daysInMonth
      .slice(0, month - 1)
      .reduce((total, days) => total + days, 0);

    return daysBeforeYear + daysBeforeMonth + day;
  }

  const calendarDate = { getCalendarDayNumber };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = calendarDate;
  } else {
    root.SetStepCalendarDate = calendarDate;
  }
})(globalThis);

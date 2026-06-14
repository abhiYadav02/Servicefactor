/**
 * Utility functions for date manipulation and formatting.
 * @returns Current date in "MM/DD/YYYY" format.
 * @returns Future date in "MM/DD/YYYY" format based on the number of days provided.
 */
export async function getCurrentDate(): Promise<string> {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    return `${month}/${day}/${year}`;
}

/**
 * Utility function to get a future date based on the number of days provided.
 * @param days Number of days to add to the current date.
 * @returns Future date in "MM/DD/YYYY" format.
 */
export async function getFutureDate(days: number): Promise<string> {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() + days);
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    return `${month}/${day}/${year}`;
}

/**
 * Utility function to get a past date based on the number of days provided.
 * @param days Number of days to subtract from the current date.
 * @returns Past date in "MM/DD/YYYY" format.
 */
export async function getPastDate(days: number): Promise<string> {
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - days);
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    return `${month}/${day}/${year}`;
}

/**
 * Utility function to get the current day of the month.
 * @returns Current day of the month as a string.
 */
export async  function getCurrentDayOfMonth(): Promise<string> {
    const currentDate = new Date();
    const day = String(currentDate.getDate());
    return day;
}

/**
 * Utility function to get the current month.
 * @returns Current month as a string.
 */
export async function getCurrentMonth(): Promise<string> {
    const currentDate = new Date();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    return month;
}

/**
 * Utility function to get the current year.
 * @returns Current year as a string.
 */
export async function getCurrentYear(): Promise<string> {
    const currentDate = new Date();
    return String(currentDate.getFullYear());
}

export async function getFutureYear(years: number): Promise<string> {
    const currentDate = new Date();
    currentDate.setFullYear(currentDate.getFullYear() + years);
    return String(currentDate.getFullYear());
}

/**
 * Utility function to get the name of the current month.
 * @returns Name of the current month as a string.
 */
export async function getNameOfCurrentMonth(): Promise<string> {
    const currentDate = new Date();
    const monthNames = [
        "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
        "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
    ];
    return monthNames[currentDate.getMonth()];
}
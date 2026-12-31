/** What a mobile number field keeps: digits, never more than ten (owner, 30 Dec 2026). A number pasted with +91, 91 or
 *  a leading 0 becomes its ten digits: cutting it at ten would keep the 91 and lose the end. */
export const tenDigits = (value: string): string =>
  value.replace(/\D/g, "").replace(/^(?:91|0)(?=[6-9]\d{9}$)/, "").slice(0, 10);

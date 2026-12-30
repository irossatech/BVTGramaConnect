// Prices and subscriber discounts of products and services (29 Dec 2026). Whole rupees. The app (state/service_catalog.dart)
// and the server round the same way: half a rupee up.
import type { Area } from "./types";

export const MAX_PRICE = 100000;

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

/** What points are worth: 45 points at 10 for ₹1 is "₹4.50". Never rounded up. */
export function pointsWorth(points: number, perRupee: number | "" | null | undefined): string {
  const paise = Math.floor((points * 100) / (Number(perRupee) || 10)), whole = paise % 100 === 0;
  return '₹' + (paise / 100).toLocaleString('en-IN', {minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2});
}

/** Under the Distributor's multiplier in Settings: what it comes to with the numbers typed now. */
export function distributorReward(reward: number | "" | null, multiplier: number | "" | null): string {
  const each = (Number(reward) || 0) * (Number(multiplier) || 0);
  return (each ? 'Now ' + each.toLocaleString('en-IN') + ' points for each new citizen. ' : '') + '1–10.';
}

/** What a subscribed citizen pays: the price less `percent` percent, to the nearest rupee. */
export function subscriberPrice(price: number, percent: number): number {
  return Math.floor((price * (100 - percent) + 50) / 100);
}

/** "₹100 · subscribers ₹90 (10% off)"; a service has no price: "10% off for subscribers"; '' for neither. */
export function offerText(price: number | null | undefined, percent: number | null | undefined): string {
  const off = Number(percent) || 0;
  if (!price) return off ? off + '% off for subscribers' : '';
  return rupees(price) + (off ? ' · subscribers ' + rupees(subscriberPrice(price, off)) + ' (' + off + '% off)' : '');
}

/** "Tenali mandal", for a chip or a row; no areas is every village. */
export const areaText = (a: Pick<Area, 'level' | 'name'>) => a.level === 'STATE' ? 'Every village' : a.name + ' ' + a.level.toLowerCase();
export const areasText = (areas: readonly Pick<Area, 'level' | 'name'>[] | null | undefined) => areas?.length ? areas.map(areaText).join(', ') : 'Every village';

/** The form's price box: whole rupees, 1 to MAX_PRICE. */
export function priceError(typed: string): string {
  const n = Number(typed);
  return /^\d+$/.test(typed) && n >= 1 && n <= MAX_PRICE ? '' : 'Enter a price from ₹1 to ' + rupees(MAX_PRICE) + '.';
}

/** The discount box: empty is no discount; a whole number from 0 to 100. */
export function discountError(typed: string): string {
  return typed === '' || (/^\d+$/.test(typed) && Number(typed) <= 100) ? '' : 'Enter a number from 0 to 100.';
}

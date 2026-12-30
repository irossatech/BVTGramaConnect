// Reports › Wallet, Referrals by area, Top referrers and Banners (BVTGC-243): the cards' rows and words, without React
// or the API (quality-checks/reports-more.test.mjs). Loading and the buttons: logic/reportsMore.ts.
import type { ReportBanner, ReportRefDistrict, ReportTopReferrer, ReportWallet } from "./types";

export type TopType = 'official' | 'citizen';

/** undefined: loading; null: not on the server yet. */
export interface RepMore {
  wallet?: ReportWallet | null;
  areas?: ReportRefDistrict[] | null;
  top: Partial<Record<TopType, ReportTopReferrer[] | null>>;
  topType: TopType;
  banners?: ReportBanner[] | null;
  /** No permission (403): wallet, areas, top, banners. */
  hidden: string[];
}

/** 404: the server does not have the report yet, or (wallet, areas, top) the wallet is switched off. */
export const SOON = 'Not available yet: the wallet is off, or the server does not have this report.';

/** [roleLabel]: a group key (VILLAGE_ADMIN) in words; [kindLabel]: a wallet entry kind (REFERRAL_REWARD) in words. */
export function repMoreRows(m: RepMore, days: number, roleLabel: (key: string) => string, kindLabel: (kind: string) => string) {
  const num = (n: number) => n.toLocaleString('en-IN');
  const w = m.wallet;
  const empty = (x: unknown[] | null | undefined, none: string) => x === undefined ? 'Loading…' : x === null ? SOON : x.length ? '' : none;
  const top = m.top[m.topType];
  // The server lists every district; only those with something in the period are shown.
  const areas = m.areas && m.areas.filter((d) => d.referrals || d.new_accounts || d.points);
  const noneIn = 'Nothing in the last ' + days + ' days.';
  return {
    rmWalletShow: !m.hidden.includes('wallet'),
    rmWalletEmpty: w === undefined ? 'Loading…' : w === null ? SOON : '',
    rmWalletTiles: w ? [
      {label: 'New accounts', value: num(w.accounts.new), color: '#0A2550'},
      {label: 'Open accounts', value: num(w.accounts.total), color: '#0D3B7A'},
      {label: 'Deleted', value: num(w.accounts.deleted), color: '#647182'},
      {label: 'Referrals confirmed', value: num(w.referrals.confirmed), color: '#1F8A3B'},
      {label: 'Not counted', value: num(w.referrals.rejected), color: '#647182'},
      {label: 'By officials · by citizens', value: num(w.referrals.by_officials) + ' · ' + num(w.referrals.by_citizens), color: '#0A2550'},
    ] : [],
    rmPoints: w ? [
      ...Object.entries(w.points_given).map(([k, p]) => ({label: 'Points given · ' + kindLabel(k), value: (p > 0 ? '+' : '') + num(p), color: p < 0 ? '#b3261e' : '#1d7a33'})),
      {label: 'Points in all wallets now', value: num(w.points_balance), color: '#0A2550'},
    ] : [],
    rmAreasShow: !m.hidden.includes('areas'),
    rmAreasEmpty: empty(areas, noneIn),
    rmAreas: (areas || []).flatMap((d) => [
      {name: d.district.name, indent: '0px', weight: 700, refs: num(d.referrals), accounts: num(d.new_accounts), points: num(d.points)},
      ...d.mandals.map((x) => ({name: x.mandal.name, indent: '20px', weight: 500, refs: num(x.referrals), accounts: num(x.new_accounts), points: num(x.points)})),
    ]),
    rmTopShow: !m.hidden.includes('top'),
    rmTopEmpty: empty(top, noneIn),
    rmTop: (top || []).map((r, i) => ({rank: i + 1, name: r.name, who: (r.role === 'CITIZEN' ? 'Citizen' : roleLabel(r.role)) + (r.area ? ' · ' + r.area.name : ''), code: r.referral_code || '—', refs: num(r.referrals), points: num(r.points)})),
    rmBannersShow: !m.hidden.includes('banners'),
    rmBannersEmpty: empty(m.banners, 'No banners ran in the last ' + days + ' days.'),
    rmBanners: (m.banners || []).map((b) => ({title: b.title, where: (b.area ? b.area.name : 'Everyone') + ' · ' + (b.kind === 'video' ? 'Video' : 'Picture'), views: num(b.views), citizens: num(b.citizen_views), officials: num(b.official_views), taps: num(b.clicks ?? 0)})),
    rmCanExport: {wallet: !!w, areas: !!m.areas, top: !!top, banners: !!m.banners},
  };
}

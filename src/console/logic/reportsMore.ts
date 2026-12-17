// Reports › Wallet, Referrals by area, Top referrers and Banners (BVTGC-243), from the server's reports of BVTGC-233
// (c:\Mohit\BVT\BACKEND-CHANGES.md item 2), for the page's 7 / 30 / 90 days. Each loads on its own: until the server
// has it (404, or the wallet is switched off) the card says it is coming; without the permission (403) it is left out.
// The app's Reports has the same four sections (state/reports_more.dart).
import type { Paged, ReportBanner, ReportRefDistrict, ReportTopReferrer, ReportWallet } from "../types";
import { RK, ROLE } from "../model";
import { ApiError } from "../api";
import { entryKind } from "../walletText";
import { repMoreRows, type RepMore, type TopType } from "../reportsMoreText";
import type { ConsoleHost } from "./host";
import { exportReport } from "./reports";


function get<T>(h: ConsoleHost, key: string, path: string, q: Record<string, string | number>, done: (d: T | null) => void) {
  const days = h.state.repDays;
  h.api.get<T>(path, {days, ...q}).then((d) => done(d), (e: unknown) => {
    if (e instanceof ApiError && e.status === 403) h.setState((s) => ({repMore: {...s.repMore, hidden: [...s.repMore.hidden, key]}}));
    done(null); // 404, or any other failure: the post reports above already tell a broken connection
  });
}

export function loadMoreReports(h: ConsoleHost) {
  const latest = h.ticket('repMore');
  const topType = h.state.repMore.topType;
  const put = (p: Partial<RepMore>) => latest() && h.setState((s) => ({repMore: {...s.repMore, ...p}}));
  h.setState({repMore: {top: {}, topType, hidden: []}});
  get<ReportWallet>(h, 'wallet', '/admin/reports/wallet/', {}, (wallet) => put({wallet}));
  get<ReportRefDistrict[]>(h, 'areas', '/admin/reports/referrals-by-area/', {}, (areas) => put({areas}));
  loadTop(h, topType, latest);
  get<Paged<ReportBanner>>(h, 'banners', '/admin/reports/banners/', {page_size: 20}, (d) => put({banners: d ? d.results : null}));
}

function loadTop(h: ConsoleHost, type: TopType, latest: () => boolean) {
  get<Paged<ReportTopReferrer>>(h, 'top', '/admin/reports/top-referrers/', {type, page_size: 10}, (d) => latest() && h.setState((s) => ({repMore: {...s.repMore, top: {...s.repMore.top, [type]: d ? d.results : null}}})));
}

function setTop(h: ConsoleHost, type: TopType) {
  const m = h.state.repMore;
  if (m.topType === type) return;
  h.setState({repMore: {...m, topType: type}});
  // Not a new ticket (that would drop the other cards' answers still on their way); only the same period may write.
  const days = h.state.repDays;
  if (!(type in m.top)) loadTop(h, type, () => h.state.repDays === days);
}

/** The page's renderVals() values (screens/ReportsMore.tsx). */
export function repMoreView(h: ConsoleHost) {
  const m = h.state.repMore;
  return {
    ...repMoreRows(m, h.state.repDays, (key) => (ROLE[RK[key]] || ROLE.village).label, entryKind),
    rmTopTabs: ([['official', 'Officials'], ['citizen', 'Citizens']] as const).map(([id, label]) => ({label, on: m.topType === id, go: () => setTop(h, id)})),
    rmExportWallet: () => exportReport(h, 'wallet'), rmExportAreas: () => exportReport(h, 'referrals-by-area'),
    rmExportTop: () => exportReport(h, 'top-referrers', {type: m.topType}), rmExportBanners: () => exportReport(h, 'banners'),
  };
}

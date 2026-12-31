// Public website, ported from the approved prototype "Public Website.dc.html".
// render() is the prototype's template as JSX; data enters only through state and renderVals().
// Texts live in locales/te.json and locales/en.json (i18n.ts), page addresses in routes.ts.
import React from "react";
import type { ChangeEvent, MouseEvent } from "react";
import { I } from "../shared/dc";
import config from "../shared/config";
import { tenDigits } from "../shared/mobile";
import GCApi, { type SiteApiError } from "./api";
import LOCALES, { FAQS, FAQ_POINTS, type Lang, type Strings } from "./i18n";
import { istDayMonth } from "./dates";
import { isPage, pageFromSlug, pathOf, type Page } from "./routes";
import { DELETE_PATH, copyText, friendCode, loginOk } from "./wallet";
import { CAT, blue, cream, greenText, orangeText, ink, radius, ui } from "./ui/theme";
import Header from "./sections/Header";
import Home from "./sections/Home";
import HowItWorks from "./sections/HowItWorks";
import Officials from "./sections/Officials";
import Faq from "./sections/Faq";
import Contact from "./sections/Contact";
import Legal from "./sections/Legal";
import NotFound from "./sections/NotFound";
import DeleteAccount from "./sections/DeleteAccount";
import Footer from "./sections/Footer";

type Category = Exclude<keyof typeof CAT, "location">;

/** A post in GET /public/showcase/. */
interface ShowcasePost {
  /** null once its category was deleted. */
  category: string | null;
  title: string;
  /** The post's own language, and its title in the other language once translated. */
  language?: string;
  translation?: { language: string; title: string } | null;
  published_at: string;
  area?: { name: string } | null;
}

interface Showcase {
  featured: ShowcasePost | null;
  items?: ShowcasePost[];
}

/** "Delete my wallet account" (BVTGC-142): the step, what is typed, and the last refusal in the server's words. */
interface DeleteForm {
  step: 1 | 2 | 3;
  login: string;
  code: string;
  /** "I understand" is ticked. */
  ok: boolean;
  busy: boolean;
  err: string;
  /** The code is too old, used or out of tries: "Send a new code" shows under the message. */
  expired: boolean;
}
const EMPTY_DEL: DeleteForm = { step: 1, login: "", code: "", ok: false, busy: false, err: "", expired: false };

/** Too many calls at once, refused by the web server before the API (429 without the API's own code and words). */
const isBusy = (err: SiteApiError) => err.code === "http_429";

/** The Android download is no use on these. */
const isIPhone = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);

/** A refused deletion call, in words: the server's own (it answers in the page's language), or the page's for a
 *  switched-off wallet (404), a server error or no network. */
function delMessage(err: SiteApiError, t: Strings): string {
  if (err.status === 404) return t.delOff;
  if (isBusy(err)) return t.toastBusy;
  if (err.status === 0 || err.status >= 500) return t.toastFail;
  return err.message || t.toastFail;
}

/** The citizen wallet as the Super Admin has it now (GET /app-config/), for the points texts. */
interface WalletInfo {
  on: boolean;
  /** Only some mandals have it so far. */
  pilot: boolean;
  you: number;
  friend: number;
  /** For a citizen's approved post (0: none), and how many points count as ₹1: 10 and 10 until the server sends them. */
  post: number;
  perRupee: number;
}

interface AppConfig {
  languages?: { en?: boolean };
  wallet_enabled?: boolean;
  wallet_pilot_mandals?: number[];
  referral_reward_points?: number;
  welcome_bonus_points?: number;
  citizen_post_points?: number;
  points_per_rupee?: number;
}

interface ContactForm {
  name: string;
  mobile: string;
  village: string;
  message: string;
}

/** A line in the hero ticker. */
interface FeedItem {
  /** Its category, for the icon. */
  cat: Category;
  chip: string;
  title: string;
  meta: string;
  /** Set when the title is not in the page's language (no translation yet), for screen readers. */
  lang?: string;
}

interface Props {
  page: Page;
  /** Each page's document title, so in-page navigation keeps the tab title right. */
  titles: Record<Page, string>;
  /** The 404 page (src/pages/404.tsx): shows "page not found" until the visitor goes to a real page. */
  notFound?: boolean;
  /** The 404 page's document title. */
  notFoundTitle?: string;
}

interface State {
  page: Page;
  /** The address names no page (404): the header and footer show, with the not-found message between them. */
  missing: boolean;
  showcase: Partial<Record<Lang, Showcase>>;
  /** Names of categories added after this page was built (key → name per language), from GET /categories/. */
  catNames: Partial<Record<Lang, Record<string, string>>>;
  lang: Lang;
  menuOpen: boolean;
  faqOpen: number;
  form: ContactForm;
  sent: boolean;
  formError: boolean;
  /** Contact form fields that failed the check on Send; each clears as it is edited. */
  errs: Partial<Record<keyof ContactForm, boolean>>;
  toast: string | null;
  sending: boolean;
  scrolled: boolean;
  /** The Super Admin switched English off (GET /app-config/): Telugu only, no language switch. */
  enOff: boolean;
  /** Null until the server has answered: the points section then shows without amounts. */
  wallet: WalletInfo | null;
  /** A friend's referral code from an invite link (?ref=, BVTGC-141), shown in the download panel; null for none. */
  friend: string | null;
  del: DeleteForm;
}

const CATEGORIES: readonly Category[] = ["announce", "schemes", "news", "updates"];
const isCategory = (x: string | null): x is Category => (CATEGORIES as readonly (string | null)[]).includes(x);
const EMPTY_FORM: ContactForm = { name: "", mobile: "", village: "", message: "" };
const isFormField = (x: string): x is keyof ContactForm => x in EMPTY_FORM;
/** Every contact field is required; the mobile is an Indian 10-digit number (starts 6-9). */
const formErrs = (f: ContactForm): Partial<Record<keyof ContactForm, boolean>> => {
  const bad = { name: !f.name.trim(), mobile: !/^[6-9]\d{9}$/.test(f.mobile), village: !f.village.trim(), message: !f.message.trim() };
  return Object.fromEntries(Object.entries(bad).filter(([, b]) => b));
};
/** The form fields a 400 answer names (`error.fields`, API names: village_text is the village field). */
const API_FIELD: Readonly<Record<string, keyof ContactForm>> = { name: "name", mobile: "mobile", village_text: "village", message: "message" };
const serverFieldErrs = (err: SiteApiError): Partial<Record<keyof ContactForm, boolean>> =>
  Object.fromEntries(Object.keys(err.fields || {}).flatMap((k) => (API_FIELD[k] ? [[API_FIELD[k], true]] : [])));

/** Whether the address names a page at all (the 404 page is served for any other address). */
function knownUrl(): boolean {
  const l = window.location;
  const seg = l.pathname.replace(/^\/+|\/+$/g, "");
  return seg === "" || pageFromSlug(seg) !== null;
}

// The visitor's last language choice, kept on their own device only (no cookie, nothing sent to the server).
// The exported pages are Telugu; a saved "en" switches to English once the page starts (audit WEB-I18N-001).
const LANG_KEY = "gc-lang";
function savedLang(): Lang | null {
  try {
    const x = window.localStorage.getItem(LANG_KEY);
    return x === "te" || x === "en" ? x : null;
  } catch {
    return null; // storage blocked (private window, site data off): Telugu, as before
  }
}
function saveLang(l: Lang) {
  try {
    window.localStorage.setItem(LANG_KEY, l);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
}

// A new page opens at its top at once. The stylesheet's smooth scrolling is for links inside a page only.
const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

/** The page the address names: /faq/ style, or an old #faq style link. */
function pageFromUrl(): Page {
  const l = window.location;
  const hash = (l.hash || "").replace(/^#/, "");
  return pageFromSlug(l.pathname.replace(/^\/+|\/+$/g, "")) ?? (isPage(hash) ? hash : "home");
}

/** "14 అక్టో" / "14 Oct" in India time; "" for a bad date. */
function day(iso: string, L: Lang): string {
  const dm = istDayMonth(iso);
  return dm ? dm[0] + " " + LOCALES[L].months[dm[1]] : "";
}

/** Everything the sections render: texts, lists and handlers (Site.renderVals()). */
export type View = ReturnType<Site["renderVals"]>;

export default class Site extends React.Component<Props, State> {
  state: State = {
    page: this.props.page,
    missing: !!this.props.notFound,
    showcase: {},
    catNames: {},
    lang: "te",
    menuOpen: false,
    faqOpen: 0,
    form: EMPTY_FORM,
    sent: false,
    formError: false,
    errs: {},
    toast: null,
    sending: false,
    scrolled: false,
    enOff: false,
    wallet: null,
    friend: null,
    del: EMPTY_DEL,
  };

  private el: HTMLDivElement | null = null;
  private raf = 0;
  private tt = 0;
  private startMotion: ((root: HTMLElement) => () => void) | null = null;
  private stopMotion: (() => void) | null = null;
  private motionRaf = 0;
  private dropMotionWait: () => void = () => {};
  private dead = false;
  /** Set when the visitor changes page (a link, Back or Forward): the next update moves focus to the new page's h1. */
  private focusPage = false;
  private readonly onNav = () => this.syncPage();
  // The layout follows the width in CSS (ui/theme.ts rsp()). Only the open phone menu needs the script: it closes when
  // the window gets wide enough for the page links (SitePage CSS: .gc-nav-phone). The width itself is not kept in the
  // state: storing it drew the whole page a second time on every phone (28 Dec 2026).
  private wide: MediaQueryList | null = null;
  private readonly onWide = () => {
    if (this.state.menuOpen) this.setState({ menuOpen: false });
  };
  // The header floats once the page has scrolled (rAF-throttled).
  private readonly onScroll = () => {
    if (!this.raf)
      this.raf = requestAnimationFrame(() => {
        this.raf = 0;
        this.scrollFx();
      });
  };

  componentDidMount() {
    // The address decides the page; an old #faq link moves to /faq/. The 404 page stays itself.
    const p = this.props.notFound ? this.state.page : pageFromUrl();
    if (!this.props.notFound && isPage((window.location.hash || "").slice(1))) {
      try {
        window.history.replaceState(null, "", pathOf(p) + window.location.search);
      } catch {
        /* history not available */
      }
    }
    if (p !== this.state.page) this.setState({ page: p });
    const L = savedLang() ?? this.state.lang;
    if (L !== this.state.lang) this.setState({ lang: L });
    document.documentElement.lang = L;
    this.loadSite();
    this.loadShowcase(L);
    // An invite link (/app/?ref=CODE lands on /?ref=CODE#get-app): the friend's code in the download panel, checked by
    // its shape only; the server is never asked whether it exists (BVTGC-141).
    const code = friendCode(window.location.search);
    if (code) this.setState({ friend: code });
    // In a task of its own after React's start-up: measuring every section lays the whole page out, which made the
    // start-up one long block on a slow phone (audit WEB-PERF-102, 2026-11-23). Until "gc-ready" nothing is hidden.
    window.setTimeout(() => {
      if (this.dead) return;
      document.documentElement.classList.add("gc-ready");
      this.scrollFx();
      this.loadMotion();
    }, 0);
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("hashchange", this.onNav);
    window.addEventListener("popstate", this.onNav);
    this.wide = window.matchMedia("(min-width: 1200px)");
    this.wide.addEventListener("change", this.onWide);
  }

  // After each update: keep the animations and the tab title in step with the page.
  componentDidUpdate(_: Props, prev: State) {
    // What moves has changed: another page or language, or the points section came or went.
    if (prev.page !== this.state.page || prev.lang !== this.state.lang || prev.missing !== this.state.missing || prev.wallet !== this.state.wallet) this.playMotion();
    if (prev.page !== this.state.page || prev.lang !== this.state.lang) this.loadShowcase(this.state.lang);
    if (prev.page !== this.state.page || prev.missing !== this.state.missing)
      document.title = this.state.missing ? (this.props.notFoundTitle ?? "") : this.props.titles[this.state.page];
    // The content changes without a new page load, so screen readers would say nothing and keyboard focus would stay
    // on the menu link. Focus the new page's heading instead, so it is read out and Tab continues from it
    // (audit WEB-A11Y-005). Not on the first load: the browser starts at the top as usual.
    if (this.focusPage && (prev.page !== this.state.page || prev.missing !== this.state.missing)) {
      this.focusPage = false;
      const h = this.el?.querySelector<HTMLElement>("main h1");
      if (h) {
        h.setAttribute("tabindex", "-1");
        h.focus({ preventScroll: true });
      }
    }
  }

  componentWillUnmount() {
    this.dead = true;
    this.dropMotionWait();
    this.stopMotion?.();
    cancelAnimationFrame(this.motionRaf);
    cancelAnimationFrame(this.raf);
    this.wide?.removeEventListener("change", this.onWide);
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("hashchange", this.onNav);
    window.removeEventListener("popstate", this.onNav);
    clearTimeout(this.tt);
  }

  // The scroll animations (motion.ts) are an extra: a download of their own at the visitor's first scroll, touch, key or
  // mouse move, so opening the page costs nothing on a budget phone, and none on a slow or metered connection. The page is complete without them, so a failed download needs no message.
  private loadMotion() {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) return;
    const signs = ["scroll", "touchstart", "pointermove", "keydown"] as const;
    const load = () => {
      this.dropMotionWait();
      import("./motion")
        .then((m) => {
          this.startMotion = m.startMotion;
          this.playMotion();
        })
        .catch(() => {});
    };
    this.dropMotionWait = () => signs.forEach((x) => window.removeEventListener(x, load));
    signs.forEach((x) => window.addEventListener(x, load, { passive: true }));
  }

  // In the next frame: a page change has scrolled to the top by then, so each position is measured where it will be.
  private playMotion() {
    if (!this.startMotion) return;
    this.stopMotion?.();
    this.stopMotion = null;
    cancelAnimationFrame(this.motionRaf);
    this.motionRaf = requestAnimationFrame(() => {
      if (!this.dead && this.el && this.startMotion) this.stopMotion = this.startMotion(this.el);
    });
  }

  private scrollFx() {
    const scrolled = window.scrollY > 8;
    if (scrolled !== this.state.scrolled) this.setState({ scrolled });
  }

  // The office details and store links are part of the website (locales/*.json, GC_*_STORE_URL), not fetched.
  private loadSite() {
    // No answer (not on the server yet) keeps both languages.
    GCApi.get<AppConfig | null>("/app-config/")
      .then((c) => {
        if (this.dead || !c) return;
        this.setState({ wallet: { on: c.wallet_enabled !== false, pilot: !!c.wallet_pilot_mandals?.length, you: c.referral_reward_points ?? 0, friend: c.welcome_bonus_points ?? 0, post: c.citizen_post_points ?? 10, perRupee: c.points_per_rupee || 10 } });
        if (c.languages?.en !== false) return;
        this.setState({ enOff: true });
        if (this.state.lang === "en") {
          this.setState({ lang: "te" });
          document.documentElement.lang = "te";
          this.loadShowcase("te");
        }
      })
      .catch(() => {});
  }

  // The newest posts, for the home page's ticker only: other pages skip the download and the re-render it causes on a
  // slow phone (audit WEB-PERF-102, 2026-11-23); opening the home page later loads them (componentDidUpdate).
  // Asked once per language at a time: a failed answer may be asked again.
  private showcaseAsked = new Set<Lang>();
  private loadShowcase(L: Lang) {
    if (this.state.page !== "home" || this.state.missing || this.state.showcase[L] || this.showcaseAsked.has(L)) return;
    this.showcaseAsked.add(L);
    GCApi.get<Showcase | null>("/public/showcase/", { lang: L })
      .then((d) => {
        if (this.dead || !d?.featured) return;
        this.setState((st) => ({ showcase: { ...st.showcase, [L]: d } }));
        // A post in a category the Super Admin added later (say "Health"): its name from the server, asked only
        // then, so the usual page makes no extra request (Jira BVTGC-49).
        if ([d.featured, ...(d.items || [])].some((p) => p.category && !isCategory(p.category))) this.loadCatNames(L);
      })
      .catch(() => this.showcaseAsked.delete(L));
  }

  private loadCatNames(L: Lang) {
    if (this.state.catNames[L]) return;
    GCApi.get<{ key: string; name: string }[]>("/categories/", { lang: L })
      .then((cs) => {
        if (!this.dead && cs) this.setState((st) => ({ catNames: { ...st.catNames, [L]: Object.fromEntries(cs.map((c) => [c.key, c.name])) } }));
      })
      .catch(() => {});
  }

  // Back/Forward, or a typed #link.
  private syncPage() {
    const p = pageFromUrl();
    // Back to the mistyped address the 404 page was opened at: the not-found message again.
    const missing = !!this.props.notFound && !knownUrl();
    if (p !== this.state.page || missing !== this.state.missing) {
      this.focusPage = true;
      this.setState({ page: p, missing, menuOpen: false });
      toTop();
    }
  }

  // "Get the app" (header, and the Citizens card on Home): the Play Store when the app is there, else the Android APK
  // download on Android and computers, else a short message (iPhone, or no APK yet). It never scrolls the page.
  private getApp(t: Strings) {
    const iPhone = isIPhone();
    if (config.playStoreUrl && !iPhone) window.open(config.playStoreUrl, "_blank", "noopener");
    else if (config.appStoreUrl && iPhone) window.open(config.appStoreUrl, "_blank", "noopener");
    else if (config.androidApkUrl && !iPhone) {
      const a = document.createElement("a");
      a.href = config.androidApkUrl;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
      this.toast(t.toastApk);
    } else this.toast(t.toastStore);
  }

  private send(f: ContactForm, L: Lang, t: Strings) {
    if (this.state.sending) return;
    const honeypot = this.el?.querySelector<HTMLInputElement>("input[name=website]");
    this.setState({ sending: true });
    GCApi.post(
      "/public/contact-messages/",
      { name: f.name.trim(), mobile: f.mobile, village_text: f.village.trim(), message: f.message.trim(), language: L, website: honeypot?.value ?? "" },
      { lang: L },
    )
      .then(() => {
        if (!this.dead) this.setState({ sent: true, formError: false, sending: false });
      })
      .catch((err: SiteApiError) => {
        if (this.dead) return;
        this.setState({ sending: false });
        if (err.status !== 400) {
          // The API has no limit on contact messages (removed 2026-11-20), so every failure is "try again".
          this.toast(isBusy(err) ? t.toastBusy : t.toastFail);
          return;
        }
        // The server names the fields it refused: mark those (the page's own messages) and go to the first one.
        const errs = serverFieldErrs(err);
        const first = Object.keys(errs)[0];
        if (!first) {
          this.setState({ formError: true });
          return;
        }
        this.setState({ errs, formError: false });
        this.el?.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      });
  }

  // ---- Delete my wallet account (BVTGC-142): POST /citizen/auth/delete/code/ then /citizen/auth/delete/ ----

  private setDel(x: Partial<DeleteForm>) {
    this.setState((st) => ({ del: { ...st.del, ...x } }));
  }

  // Step 1, and "Send a new code": the same answer whether or not the login is registered.
  private delSend(L: Lang, t: Strings) {
    const d = this.state.del;
    if (d.busy) return;
    const login = d.login.trim();
    if (!loginOk(login)) {
      this.setDel({ err: t.delLoginErr, expired: false });
      return;
    }
    this.setDel({ busy: true, err: "", expired: false });
    GCApi.post("/citizen/auth/delete/code/", { login }, { lang: L })
      .then(() => {
        if (!this.dead) this.setDel({ busy: false, step: 2, code: "", ok: false });
      })
      .catch((err: SiteApiError) => {
        if (!this.dead) this.setDel({ busy: false, err: delMessage(err, t) });
      });
  }

  // Step 2: the emailed code deletes the account at once.
  private delConfirm(L: Lang, t: Strings) {
    const d = this.state.del;
    if (d.busy || !d.ok || d.code.length !== 6) return;
    this.setDel({ busy: true, err: "", expired: false });
    GCApi.post("/citizen/auth/delete/", { login: d.login.trim(), code: d.code }, { lang: L })
      .then(() => {
        if (!this.dead) this.setDel({ busy: false, step: 3, code: "" });
      })
      .catch((err: SiteApiError) => {
        if (!this.dead) this.setDel({ busy: false, err: delMessage(err, t), expired: err.code === "code_expired" });
      });
  }

  // A real link (search engines follow it, Ctrl-click opens a tab) that a plain click handles in the page.
  private link(p: Page) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      this.go(p);
    };
  }

  private go(p: Page) {
    if (p !== this.state.page || this.state.missing) {
      try {
        window.history.pushState(null, "", pathOf(p) + window.location.search);
      } catch {
        /* history not available */
      }
    }
    this.focusPage = true;
    this.setState({ page: p, missing: false, menuOpen: false });
    this.el?.closest('[style*="overflow"]')?.scrollTo({ top: 0, behavior: "instant" });
    toTop();
  }

  // Longer messages stay longer: about 70 ms a letter, 3 s at least.
  private toast(text: string) {
    const ms = Math.max(3000, text.length * 70);
    this.setState({ toast: text });
    clearTimeout(this.tt);
    this.tt = window.setTimeout(() => this.setState({ toast: null }), ms);
  }

  renderVals() {
    const s = this.state,
      L = s.lang,
      loc = LOCALES[L],
      t = loc.ui;
    // Texts looked up by a built key ("f1" + "d").
    const tx: Readonly<Record<string, string>> = t;
    const pg: Partial<Record<Page, true>> = s.missing ? {} : { [s.page]: true };
    // The home page's header lies on the opening photo, in white, until the page scrolls or the menu opens.
    const over = s.page === "home" && !s.missing && !s.scrolled && !s.menuOpen;
    const navItems = (
      [
        ["home", "nav_home"],
        ["how", "nav_how"],
        ["officials", "nav_officials"],
        ["faq", "nav_faq"],
        ["contact", "nav_contact"],
      ] as const
    ).map(([k, lk]) => {
      const on = !s.missing && s.page === k;
      return { label: t[lk], on, bg: !on ? "transparent" : over ? "rgba(255,255,255,.18)" : "#c9dff9", color: over ? "#fff" : on ? blue : "#17212e", href: pathOf(k), link: this.link(k) };
    });
    const features = (
      [
        ["announce", "f1"],
        ["schemes", "f2"],
        ["news", "f3"],
        ["updates", "f4"],
      ] as const
    ).map(([cat, k]) => ({ cat, title: t[k], desc: tx[k + "d"] }));
    // In the order the news goes. No `href`: the button downloads the app.
    const forOfficials = { href: pathOf("officials"), link: this.link("officials") };
    const audiences = [
      { k: "a2", ...forOfficials },
      { k: "a3", ...forOfficials },
      { k: "a1", href: undefined, link: undefined },
    ].map(({ k, ...a }) => ({ ...a, kicker: tx[k + "k"], title: tx[k + "t"], desc: tx[k + "d"], cta: tx[k + "c"] }));
    const levels = (
      [
        // [key, colour]: also small text on cream, so the teal and green are the shades that reach WCAG AA's
        // 4.5:1 there (audit WEB-A11Y-101, 2026-11-23).
        ["l1", ink],
        ["l2", blue],
        ["l3", CAT.location.color],
        ["l4", greenText],
        ["l5", orangeText],
        ["l6", ink],
      ] as const
    ).map(([k, color]) => ({ role: tx[k + "r"], place: tx[k + "p"], work: ["a", "b", "c"].map((w) => tx[k + w]).filter(Boolean), color }));
    // How it works: a post's path. Contact: the topics to pick from.
    const howDetails = [1, 2, 3, 4, 5].map((n) => ({ title: tx["hw" + n], desc: tx["hw" + n + "d"] }));
    const contactHelp = [1, 2, 3, 4, 5].map((n) => ({ title: tx["ct" + n], desc: tx["ct" + n + "d"] }));
    // The wallet's words go while the Super Admin has it switched off.
    const walletOn = s.wallet?.on !== false;
    const offCards = (
      [
        ["o1", "abcd"],
        ["o2", "abc"],
        ["o4", walletOn ? "abdc" : "abd"],
        ["o3", "abc"],
      ] as const
    ).map(([k, items]) => ({ title: t[k], items: [...items].map((x) => ({ text: tx[k + x] })) }));
    const postPoints = s.wallet?.post ?? 10, rate = t.ptRate.replace("{n}", String(s.wallet?.perRupee ?? 10));
    const points = walletOn
      ? {
          pilot: !!s.wallet?.pilot,
          amounts: [
            { n: s.wallet?.you ?? 0, label: t.ptYou, note: "" },
            { n: s.wallet?.friend ?? 0, label: t.ptFriend, note: "" },
            { n: postPoints, label: t.ptPost, note: t.ptPostHow },
          ].filter((a) => a.n > 0),
          rate,
          steps: [1, 2, 3].map((n) => ({ title: tx["pt" + n], desc: tx["pt" + n + "d"] })),
        }
      : null;
    // Newer mobile-app features (citizen side), shown in "A day in the village".
    const appFeatures = (
      [
        ["x1", "description"],
        ["x2", "call"],
        ["x3", "play_circle"],
        ["x4", "volume_up"],
        ["x6", "bookmark"],
        ["x7", "photo_camera"],
      ] as const
    ).map(([k, icon]) => ({ title: t[k], icon }));
    const faqs = FAQS.filter((n) => walletOn || n !== FAQ_POINTS).map((n, i) => {
      const open = s.faqOpen === i;
      return {
        q: tx["q" + n],
        a: n === FAQ_POINTS ? [tx.ans10, rate, t.ptRateOn].join(" ") : tx["ans" + n],
        open,
        rot: open ? "rotate(45deg)" : "none",
        toggle: () => this.setState({ faqOpen: open ? -1 : i }),
      };
    });
    // Hero ticker: the newest published posts (showcase API); until they arrive, or without any, what the app brings
    // (the feature lines below it). Never made-up notices: this strip is read as news.
    const card = (p: ShowcasePost): FeedItem => {
      const k = isCategory(p.category) ? p.category : "updates";
      // On the English page a Telugu post shows its English title when there is one.
      const tr = p.language && p.language !== L && p.translation?.language === L ? p.translation.title : "";
      const lang = !tr && p.language && p.language !== L ? p.language : undefined;
      // An added category keeps the Updates look, under its own name from the server.
      const chip = isCategory(p.category) ? loc.categories[k] : s.catNames[L]?.[p.category || ""] || loc.categories[k];
      return { cat: k, chip, title: tr || p.title, lang, meta: [day(p.published_at, L), p.area?.name].filter(Boolean).join(" · ") };
    };
    const sc = s.showcase[L];
    const feed = (sc?.featured ? [sc.featured, ...(sc.items || [])].slice(0, 3).map(card) : features.map((x): FeedItem => ({ cat: x.cat, chip: x.title, title: x.desc, meta: "" })));
    const f = s.form;
    const addr = loc.office.address.split("\n");
    const contact = {
      addr1: addr[0] || "",
      addr2: addr.slice(1).join(" "),
      phone: loc.office.phone,
      // The phone and email as tap-to-call and tap-to-mail links.
      tel: "tel:" + loc.office.phone.replace(/[^\d+]/g, ""),
      mailto: "mailto:" + loc.office.email,
      hours: t.hours,
      email: loc.office.email,
    };
    // Hero: the words that take turns every few seconds (Hero.tsx), each in its category's colour.
    const words = CATEGORIES.map((cat) => ({ cat, text: loc.words[cat] }));
    const legalPage = !s.missing && (s.page === "privacy" || s.page === "terms") ? s.page : null;
    const fill = (x: string) => x.replace("{email}", contact.email).replace("{phone}", contact.phone).replace("{delete}", (config.siteUrl || "") + DELETE_PATH);
    const stores = [
      { icon: "play" as const, href: config.playStoreUrl, pre: t.playPre, name: t.playName },
      { icon: "apple" as const, href: config.appStoreUrl, pre: t.appPre, name: t.appName },
    ];
    const soon = stores.filter((x) => !x.href).map((x) => x.name).join(" & ");
    const submitForm = () => {
      const errs = formErrs(f);
      const wrong = Object.keys(errs);
      if (wrong.length) {
        this.setState({ errs, formError: false });
        this.el?.querySelector<HTMLElement>(wrong.map((n) => `[name=${n}]`).join())?.focus(); // the first one on the page
        return;
      }
      this.send(f, L, t);
    };
    return {
      page: s.page,
      te: L === "te",
      // One day in the village, each moment tied to a feature (index into appFeatures).
      day: {
        title: loc.day.title,
        items: loc.day.moments.map(({ feature, time, story }) => ({ ...appFeatures[feature], time, story })),
      },
      words,
      scrolled: s.scrolled,
      photos: loc.photos,
      story: loc.story,
      over,
      // "Latest news" only while the ticker shows posts; without any it lists what the app brings.
      tickerLabel: sc?.featured ? t.tickerLabel : t.tickerApp,
      rootRef: (el: HTMLDivElement | null) => {
        this.el = el;
      },
      headLh: L === "te" ? "1.4" : "1.15",
      menuOpen: s.menuOpen,
      t,
      pg,
      navItems,
      privacyHref: pathOf("privacy"),
      termsHref: pathOf("terms"),
      privacyLink: this.link("privacy"),
      termsLink: this.link("terms"),
      langLabel: t.langOther,
      enOff: s.enOff,
      // The 404 page: its message and the link back home.
      missing: s.missing,
      homeHref: pathOf("home"),
      homeLink: this.link("home"),
      // …and the site's other main pages, each with what it is for (How it works, For officials, FAQ, Contact).
      nfLinks: navItems.slice(1).map((x, i) => ({ ...x, desc: [t.nfHow, t.nfOfficials, t.nfFaq, t.nfContact][i] })),
      // "Skip to main content", the first thing Tab reaches: focus goes to the page's content, past the header.
      skipToMain: (e: MouseEvent<HTMLAnchorElement>) => {
        const main = this.el?.querySelector<HTMLElement>("main");
        if (!main) return;
        e.preventDefault(); // no #main in the address (and no hashchange)
        main.focus();
      },
      toggleLang: (e?: MouseEvent<HTMLButtonElement>) => {
        // A tap made before the scripts started is tapped again by scripts/boot.js once React is ready (a synthetic
        // click: isTrusted false). It was made on the exported page, which is always Telugu, so it means "English",
        // even when the saved language (savedLang) has already switched to English by then. A real tap toggles.
        const nl: Lang = e && !e.isTrusted ? "en" : L === "te" ? "en" : "te";
        saveLang(nl);
        this.setState({ lang: nl });
        document.documentElement.lang = nl;
        this.loadShowcase(nl);
      },
      toggleMenu: () => this.setState((st) => ({ menuOpen: !st.menuOpen })),
      howHref: pathOf("how"),
      howLink: this.link("how"),
      contactHref: pathOf("contact"),
      contactLink: this.link("contact"),
      getAppClick: () => {
        this.setState({ menuOpen: false });
        this.getApp(t);
      },
      legalWords: loc.legal.words,
      legal: legalPage
        ? {
            title: loc.legal[legalPage].title,
            updated: loc.legal[legalPage].updated,
            intro: loc.legal[legalPage].intro,
            note: loc.legal.note,
            short: loc.legal[legalPage].short,
            sections: loc.legal[legalPage].sections.map((x) => ({
              h: x.h,
              body: x.body.map((b) => (Array.isArray(b) ? { list: b.map(fill), text: undefined } : { list: undefined, text: fill(b) })),
            })),
          }
        : null,
      // Delete my wallet account (BVTGC-142).
      del: {
        ...s.del,
        stepLabel: t.delStep.replace("{n}", String(s.del.step)),
        step1: s.del.step === 1,
        step2: s.del.step === 2,
        step3: s.del.step === 3,
        canSend: !!s.del.login.trim() && !s.del.busy,
        canDelete: s.del.ok && s.del.code.length === 6 && !s.del.busy,
      },
      onDelLogin: (e: ChangeEvent<HTMLInputElement>) => this.setDel({ login: e.target.value, err: "", expired: false }),
      onDelLoginKey: (e: { key: string }) => {
        if (e.key === "Enter") this.delSend(L, t);
      },
      onDelCode: (e: ChangeEvent<HTMLInputElement>) => this.setDel({ code: e.target.value.replace(/\D/g, "").slice(0, 6), err: "", expired: false }),
      toggleDelOk: () => this.setDel({ ok: !this.state.del.ok }),
      delSend: () => this.delSend(L, t),
      delResend: () => this.delSend(L, t),
      delConfirm: () => this.delConfirm(L, t),
      delBack: () => this.setDel({ step: 1, code: "", ok: false, err: "", expired: false }),
      // The friend's referral code (BVTGC-141) and its Copy button.
      friendCode: s.friend,
      copyCode: () => {
        const code = s.friend;
        if (!code) return;
        // On an http address (qa) the browser gives no clipboard: copyText() falls back to the older way, and when
        // nothing works the visitor is told to copy the code by hand, never left with no answer (BVTGC-163).
        void copyText(code, navigator, document).then((ok) => this.toast(ok ? t.refCopied : t.refCopyManual));
      },
      // Getting the app (ui/parts.tsx StoreButtons): the Android download is the main button until Google Play has the
      // app; a store gets its button once it has a link, and is named under "Coming soon" until then.
      apkUrl: config.androidApkUrl,
      apkMain: !!config.androidApkUrl && !config.playStoreUrl,
      apkClick: (e: MouseEvent<HTMLAnchorElement>) => {
        const iPhone = isIPhone();
        if (iPhone) e.preventDefault();
        this.toast(iPhone ? t.toastStore : t.toastApk);
      },
      stores: stores.filter((x) => x.href),
      storesSoon: soon ? t.comingSoon + ": " + soon : "",
      contact,
      features,
      audiences,
      levels,
      offCards,
      points,
      howDetails,
      contactHelp,
      faqs,
      feed,
      form: f,
      onField: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (!isFormField(name)) return;
        this.setState((st) => ({ form: { ...st.form, [name]: name === "mobile" ? tenDigits(value) : value }, formError: false, errs: { ...st.errs, [name]: false } }));
      },
      submitForm,
      // Enter (the keyboard's Go key) in a one-line field sends, as in any form.
      onFieldKey: (e: { key: string }) => {
        if (e.key === "Enter") submitForm();
      },
      resetForm: () => this.setState({ sent: false, form: EMPTY_FORM, errs: {} }),
      sent: s.sent,
      notSent: !s.sent,
      formError: s.formError,
      // While the message is on its way, Send is greyed out and says "Please wait…" (the delete page's word).
      sending: s.sending,
      errs: s.errs,
      toast: { show: !!s.toast, text: s.toast || "" },
    };
  }

  render() {
    const v = this.renderVals();
    const { fs } = ui(v);
    return (
      <div ref={v.rootRef} className="gc-site" data-screen-label={v.page} style={{width: "100%", maxWidth: "100%", margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflowX: "clip", background: cream, color: "#17212e", fontFamily: "'Nunito Sans','Telugu UI','Telugu UI Local',sans-serif"}}>
        <a className="gc-skip" href="#main" onClick={v.skipToMain}>{I(v.t?.skipLink)}</a>
        <Header v={v} />
        <main id="main" tabIndex={-1} style={{flex: "1", display: "flex", flexDirection: "column"}}>
          {v.pg?.home ? <Home v={v} /> : null}
          {v.pg?.how ? <HowItWorks v={v} /> : null}
          {v.pg?.officials ? <Officials v={v} /> : null}
          {v.pg?.faq ? <Faq v={v} /> : null}
          {v.pg?.contact ? <Contact v={v} /> : null}
          {v.legal ? <Legal v={v} legal={v.legal} /> : null}
          {v.pg?.delete ? <DeleteAccount v={v} /> : null}
          {v.missing ? <NotFound v={v} /> : null}
        </main>
        <Footer v={v} />
        {v.toast?.show ? <div role="status" style={{position: "fixed", left: "50%", bottom: "calc(24px + env(safe-area-inset-bottom))", transform: "translateX(-50%)", background: ink, color: "#fff", padding: "14px 20px", borderRadius: radius.md, width: "max-content", boxSizing: "border-box", fontSize: fs.base, lineHeight: "1.45", fontWeight: "700", boxShadow: "0 8px 24px rgba(0,64,126,.3)", zIndex: "50", animation: "mk-fade .2s ease-out", maxWidth: "calc(100vw - 32px)", textAlign: "center"}}>{I(v.toast?.text)}</div> : null}
      </div>
    );
  }
}


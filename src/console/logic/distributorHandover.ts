// A Distributor leaving a village (role removed, user blocked, moved to another village) hands their citizens to
// another active Distributor of that village (owner, 17 Dec 2026). With none there, the Super Admin gives the role to
// an official of the village, adds a new Distributor, or goes on and the citizens wait for the next one. The server
// moves the citizens (c:\Mohit\BVT\BACKEND-CHANGES.md, item 5); a server without it ignores `move_citizens_to`.
import type { Paged, RoleAssignment, User } from "../types";
import type { AdminUser } from "../model";
import type { ConsoleHost } from "./host";

/** Who takes the citizens of one village: sent as `move_citizens_to`. */
export interface CitizenMove { area_id: number; user: string }

const isDist = (r: RoleAssignment) => r.role === 'DISTRIBUTOR' && r.is_active !== false && !!r.area;
const later = (f: () => void) => setTimeout(f, 0);
let loading = false; // the officials of the village are on their way: a second click waits for the first

/** The villages [u] stops serving when [ras] go (only their Distributor roles count), each asked in turn; then
 *  [go] with the picks. Nothing to hand over: [go]([]) at once. [go] answers whether the action went through; when
 *  it did not, a Distributor role given on the way ("Give the role to an official") is taken back. */
export function handOver(h: ConsoleHost, u: AdminUser, ras: RoleAssignment[], verb: string, go: (moves: CitizenMove[]) => Promise<boolean>) {
  const list = ras.filter(isDist);
  if (!list.length) return void go([]);
  if (loading) return;
  let linked = new Map<string, number | null | undefined>();
  const given: {user: string; ra: string}[] = [];
  const step = (i: number, moves: CitizenMove[]): void => {
    if (i >= list.length) {
      loading = false;
      void go(moves).then((ok) => {
        if (!ok) given.forEach((g) => h.api.del('/users/' + g.user + '/role-assignments/' + g.ra + '/').catch(() => undefined));
      });
      return;
    }
    const a = list[i].area!;
    const next = (to?: string): void => step(i + 1, to ? [...moves, {area_id: a.id, user: to}] : moves);
    const n = linked.get(list[i].id);
    if (n === 0) return next(); // no citizens there: nothing to hand over, nothing to ask
    const give = (to: string, ra: string) => given.push({user: to, ra});
    const count = (body: string) => typeof n === 'number' ? body + ' ' + n + (n === 1 ? ' citizen is' : ' citizens are') + ' linked to them there.' : body;
    h.api.get<Paged<User>>('/users/', {level: a.level, area_id: a.id, status: 'ACTIVE', contact: '0', page_size: 100}).then((d) => { // ponytail: first 100 officials of the village; page on if a village ever has more
      const people = d.results.filter((x) => String(x.id) !== String(u.id));
      const dists = people.filter((x) => (x.role_assignments || []).some((r) => isDist(r) && r.area!.level === a.level && r.area!.id === a.id));
      if (dists.length) {
        later(() => h.ask({title: 'Move ' + u.name + "'s citizens", body: count(u.name + ' is the Distributor of ' + a.name + '. The citizens who recharge with them move to the Distributor you choose.'), hasSelect: true, selectLabel: 'Move their citizens to', options: dists.map((x) => ({id: String(x.id), label: x.name})), confirmLabel: 'Move citizens and ' + verb, bg: '#0D3B7A', onConfirm: (_t, sel) => next(sel || String(dists[0].id))}));
        return;
      }
      noneLeft(h, u, a.name, a.level, a.id, people, verb, next, count, give);
    }).catch((e: unknown) => h.fail(e)).finally(() => { loading = false; });
  };
  // How many citizens each role has comes only with the full user (`citizens`; null on an older server).
  loading = true;
  h.api.get<User>('/users/' + u.id + '/').then((full) => {
    linked = new Map((full.role_assignments || []).map((r) => [r.id, r.citizens]));
    step(0, []);
  }).catch((e: unknown) => { loading = false; h.fail(e); });
}

function noneLeft(h: ConsoleHost, u: AdminUser, place: string, level: string, areaId: number, people: User[], verb: string, next: (to?: string) => void, count: (body: string) => string, give: (to: string, ra: string) => void) {
  const opts = [
    ...(people.length ? [{id: 'give', label: 'Give the Distributor role to an official of ' + place}] : []),
    {id: 'new', label: 'Add a new Distributor for ' + place},
    {id: 'wait', label: verb[0].toUpperCase() + verb.slice(1) + ' now: citizens wait for the next Distributor'},
  ];
  later(() => h.ask({title: 'No other Distributor in ' + place, body: count(u.name + ' is the only Distributor of ' + place + '. Their citizens need another Distributor there to keep recharging.'), hasSelect: true, selectLabel: 'What to do', options: opts, confirmLabel: 'Next', bg: '#0D3B7A', onConfirm: (_t, sel) => {
    const pick = sel || opts[0].id;
    if (pick === 'wait') return next();
    if (pick === 'new') return addNew(h, u, areaId, verb);
    later(() => h.ask({title: 'New Distributor for ' + place, body: 'They get the Distributor role for ' + place + ', and ' + u.name + "'s citizens move to them.", hasSelect: true, selectLabel: 'Official', options: people.map((x) => ({id: String(x.id), label: x.name})), confirmLabel: 'Give role and ' + verb, bg: '#0D3B7A', onConfirm: (_t2, who) => {
      const to = who || String(people[0].id);
      h.api.post<RoleAssignment | null>('/users/' + to + '/role-assignments/', {role: 'DISTRIBUTOR', area: {level, id: areaId}}).then((ra) => {
        if (ra && ra.id) give(to, String(ra.id));
        h.toast('Distributor role given · ' + place);
        next(to);
      }).catch((e: unknown) => h.fail(e));
    }}));
  }}));
}

// Add user, already on Distributor and this village; the Super Admin comes back to finish once it is saved.
function addNew(h: ConsoleHost, u: AdminUser, villageId: number, verb: string) {
  const open = () => {
    const d = h.state.geo.find((x) => x.mandals.some((m) => m.villages.some((v) => v.id === villageId)));
    const m = d && d.mandals.find((x) => x.villages.some((v) => v.id === villageId));
    h.setState({drawerOpen: true, nu: {id: null, name: '', te: '', email: '', username: '', mobile: '', password: '', role: 'distributor', nuD: d ? String(d.id) : '', nuM: m ? String(m.id) : '', area: m ? String(villageId) : '', errs: {}}});
    h.toast('Add the new Distributor, then ' + verb + ' ' + u.name + ' again to move their citizens.', '#E9791E');
  };
  if (h.state.geoAll) open();
  else void h.loadAllVillages().then(open);
}

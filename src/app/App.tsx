import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { DESTINATIONS, GROUPS, GROUP_INFO, destination, type Group } from './destinations.ts';
import { href, useRoute } from './router.ts';
import { applyTheme, saveSettings, useSettings } from './settings.ts';
import { records } from '../records/store.ts';
import { Button } from '../ui/index.tsx';
import { applyUpdate, useAppUpdate } from './pwa.ts';

/** Shown only when a new version of the Academy has been downloaded and is waiting. */
function UpdateButton() {
  const { waiting } = useAppUpdate();
  if (!waiting) return null;
  return <Button small onClick={applyUpdate} title="A new version has been downloaded. Your records are kept.">Update ready</Button>;
}

class Boundary extends Component<{ children: ReactNode; name: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidUpdate(prev: { name: string }) { if (prev.name !== this.props.name && this.state.error) this.setState({ error: null }); }
  render() {
    if (this.state.error) {
      return (
        <div className="page"><div className="empty">
          <h4>This room failed to open</h4>
          <p className="small mono">{this.state.error.message}</p>
          <p className="small">Your records are untouched. Reload, or return to the <a href="#academy">Academy</a>.</p>
        </div></div>
      );
    }
    return this.props.children;
  }
}

function Loading() {
  return <div className="page"><p className="kicker">Opening…</p></div>;
}

/** The room last visited in each part, so that a tab returns to where one was. */
const lastIn = (g: Group) => { try { return sessionStorage.getItem(`nav:${g}`); } catch { return null; } };
const tabTarget = (g: Group, current: Group) => (g === current ? GROUP_INFO[g].home : lastIn(g) ?? GROUP_INFO[g].home);

export function App() {
  const route = useRoute();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const dest = destination(route.name) ?? destination('academy')!;
  const Page = dest.page;

  useEffect(() => { applyTheme(settings.theme); }, [settings.theme]);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [route.name]);
  useEffect(() => { document.title = `${dest.label} — The Hockey Academy`; }, [dest.label]);
  useEffect(() => { try { sessionStorage.setItem(`nav:${dest.group}`, dest.id); } catch { /* private mode */ } }, [dest.id, dest.group]);
  const siblings = DESTINATIONS.filter((d) => d.group === dest.group && !d.chromeless);

  if (dest.chromeless) {
    return <Boundary name={dest.id}><Suspense fallback={<Loading />}><Page /></Suspense></Boundary>;
  }
  const kind = records().store.kind;
  const nextTheme = settings.theme === 'system' ? 'light' : settings.theme === 'light' ? 'dark' : 'system';
  return (
    <div className="shell">
      <div className="topbar">
        <a href="#academy">The Hockey Academy</a>
        <UpdateButton />
        <Button variant="ghost" small aria-expanded={open} aria-controls="rail" onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Rooms'}</Button>
      </div>
      <nav className="rail" id="rail" data-open={open} aria-label="Destinations">
        <a className="wordmark" href="#academy">
          <b>The Hockey<br />Academy</b>
          <i aria-hidden="true" />
          <span>Institute for the Study<br />of Ice Hockey</span>
        </a>
        {GROUPS.map((group) => (
          <div className="nav-group" key={group} data-current={group === dest.group || undefined}>
            <span className="nav-group-head"><b>{group}</b><span>{GROUP_INFO[group].blurb}</span></span>
            {DESTINATIONS.filter((d) => d.group === group).map((d) => (
              <a key={d.id} className="nav-link" href={href(d.id)} aria-current={d.id === dest.id ? 'page' : undefined}>
                <span className="mono">{d.code}</span>{d.label}
              </a>
            ))}
          </div>
        ))}
        <div className="rail-foot">
          <UpdateButton />
          <Button variant="ghost" small onClick={() => saveSettings({ theme: nextTheme })} title="Switch between system, light and dark">
            Theme · {settings.theme}
          </Button>
          <span className="store-state" data-kind={kind} title={kind === 'disk' ? 'Records are stored as files by the Academy server.' : 'Records are kept on this device only. Export them now and then under Records & Settings.'}>
            {kind === 'disk' ? 'Records on disk' : kind === 'browser' ? 'Records on this device only' : 'Records in memory'}
          </span>
        </div>
      </nav>
      <main className="main">
        {siblings.length > 1 ? (
          <nav className="subnav" aria-label={`${dest.group}: rooms`}>
            {siblings.map((d) => <a key={d.id} href={href(d.id)} aria-current={d.id === dest.id ? 'page' : undefined}>{d.label}</a>)}
          </nav>
        ) : null}
        <Boundary name={dest.id}>
          <Suspense fallback={<Loading />}>
            <Page />
          </Suspense>
        </Boundary>
      </main>
      <nav className="tabbar" aria-label="Parts of the Academy">
        {GROUPS.map((g) => <a key={g} href={href(tabTarget(g, dest.group))} aria-current={g === dest.group ? 'true' : undefined}><i data-g={g} aria-hidden="true" />{g}</a>)}
      </nav>
    </div>
  );
}

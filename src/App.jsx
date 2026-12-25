import {
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import ProjectModal from './components/ProjectModal';
import Pricing from './components/Pricing';
import Process from './components/Process';
import Questions from './components/Questions';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { DEFAULT_DESIGN } from './lib/design';
import { startScenes } from './lib/use3D';
import { ALL_PACKAGE_OPTIONS, NOT_SURE } from './data/pricing';

// A plain visit gets the first section at once and the rest a moment later, so a slow
// phone can answer taps in between. With a #section in the address, after a reload or
// with Back, the page has to be complete from the start.
const [visit] = performance.getEntriesByType('navigation');
const inOneGo = Boolean(window.location.hash) || visit?.type !== 'navigate';

// The enquiry outlives a reload, and a phone that threw the page away in the background.
const EMPTY = { name: '', package: NOT_SURE, budget: '', brief: '', notes: {} };
const savedEnquiry = () => {
  try {
    const saved = { ...EMPTY, ...JSON.parse(sessionStorage.getItem('enquiry')) };
    // The price list may have changed since.
    return ALL_PACKAGE_OPTIONS.includes(saved.package) ? saved : { ...saved, package: NOT_SURE };
  } catch {
    return EMPTY;
  }
};

// Adds a note to the brief without touching anything the visitor has typed. A
// newer note from the same place (the design tool, extras, a project) replaces
// the older one.
function withNote(enquiry, source, note) {
  const previous = enquiry.notes[source];
  let { brief } = enquiry;
  if (previous && brief.includes(previous)) brief = brief.replace(previous, () => note);
  else if (note) brief = brief.trim() ? `${brief.trimEnd()}\n${note}` : note;
  return { ...enquiry, brief, notes: { ...enquiry.notes, [source]: note } };
}

// Lets Back return to this very place. With a #section still in the address, Chrome
// would go to the top of that section.
function markPlace() {
  const { history, location } = window;
  history.replaceState(history.state, '', location.pathname + location.search);
}

// Makes the next jump inside the page a glide. Not switched on for good: Back, a
// reload and the link that brings a visitor here should go straight to their place.
function glide(again = false) {
  // Chrome ignores a link that is clicked while the page is still gliding to another
  // place, so end that first. Not for the same link again: the page would stop halfway.
  if (!again) window.scrollTo({ top: window.scrollY, behavior: 'instant' });
  const { classList } = document.documentElement;
  classList.add('glide');
  setTimeout(() => classList.remove('glide'), 300);
}

export default function App() {
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [project, setProject] = useState(null);
  const [enquiry, setEnquiry] = useState(savedEnquiry);
  const [complete, setComplete] = useState(inOneGo);

  // Typing in the hero should stay instant while the wall below catches up.
  const wallDesign = useDeferredValue(design);

  useEffect(() => {
    const timer = setTimeout(() => startTransition(() => setComplete(true)));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (complete) startScenes();
  }, [complete]);

  // A link may have been tapped before its section was there.
  const late = useRef(!inOneGo);
  useLayoutEffect(() => {
    if (!complete || !late.current) return;
    late.current = false;
    const { hash } = window.location;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [complete]);

  useEffect(() => {
    try {
      sessionStorage.setItem('enquiry', JSON.stringify(enquiry));
    } catch {
      // Storage is switched off or full.
    }
  }, [enquiry]);

  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (link) glide(link.hash === window.location.hash);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // A reload or Forward can bring back the step of a project that is no longer open.
  useEffect(() => {
    const forget = () => {
      if (window.history.state === 'project') window.history.replaceState(null, '');
    };
    forget();
    window.addEventListener('popstate', forget);
    return () => window.removeEventListener('popstate', forget);
  }, []);

  // Back closes an open project instead of leaving the site.
  useEffect(() => {
    if (!project) return undefined;
    const { history } = window;
    const close = () => setProject(null);
    markPlace();
    history.pushState('project', '');
    window.addEventListener('popstate', close);
    return () => {
      window.removeEventListener('popstate', close);
      if (history.state === 'project') history.back();
    };
  }, [project]);

  const startEnquiry = useCallback(({ source, note, ...details }) => {
    setEnquiry((current) => ({ ...withNote(current, source, note), ...details }));
    // A step of its own, so Back returns to where the visitor was.
    const { history } = window;
    if (history.state === 'project') {
      history.replaceState(null, '', '#contact');
    } else {
      markPlace();
      history.pushState(null, '', '#contact');
    }
    glide();
    // The second tap of a double tap would press whatever glides past.
    document.body.style.pointerEvents = 'none';
    setTimeout(() => {
      document.body.style.pointerEvents = '';
    }, 500);
    document.getElementById('enquiry-form')?.scrollIntoView();
    document.getElementById('enquiry-name')?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <a
        href="#main"
        className="btn btn-black sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:!px-6"
      >
        Skip to content
      </a>
      <Navbar />
      {/* As tall as FirstScreen.jsx, or somebody who has scrolled already lands at the top. */}
      <main id="main" className="min-h-[120svh]">
        <Hero design={design} onChange={setDesign} onEnquire={startEnquiry} />
        {complete && (
          <>
            <Services design={wallDesign} />
            <Portfolio onSelectProject={setProject} />
            <Pricing onEnquire={startEnquiry} />
            <Process />
            <Questions />
            <Contact enquiry={enquiry} onChange={setEnquiry} />
          </>
        )}
      </main>
      {complete && <Footer />}
      <ProjectModal
        project={project}
        onClose={() => setProject(null)}
        onEnquire={startEnquiry}
      />
    </>
  );
}

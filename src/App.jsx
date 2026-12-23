import { useCallback, useDeferredValue, useEffect, useState } from 'react';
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
import { NOT_SURE } from './data/pricing';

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
function glide() {
  // Chrome ignores a link that is clicked while the page is still gliding to
  // another place, so end that first.
  window.scrollTo({ top: window.scrollY, behavior: 'instant' });
  const { classList } = document.documentElement;
  classList.add('glide');
  setTimeout(() => classList.remove('glide'), 300);
}

export default function App() {
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [project, setProject] = useState(null);
  const [enquiry, setEnquiry] = useState({
    name: '',
    package: NOT_SURE,
    budget: '',
    brief: '',
    notes: {},
  });

  // Typing in the hero should stay instant while the wall below catches up.
  const wallDesign = useDeferredValue(design);

  useEffect(() => {
    const onClick = (event) => event.target.closest('a[href^="#"]') && glide();
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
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
      <main id="main">
        <Hero design={design} onChange={setDesign} onEnquire={startEnquiry} />
        <Services design={wallDesign} />
        <Portfolio onSelectProject={setProject} />
        <Pricing onEnquire={startEnquiry} />
        <Process />
        <Questions />
        <Contact enquiry={enquiry} onChange={setEnquiry} />
      </main>
      <Footer />
      <ProjectModal
        project={project}
        onClose={() => setProject(null)}
        onEnquire={startEnquiry}
      />
    </>
  );
}

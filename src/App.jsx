import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import ProjectModal from './components/ProjectModal';
import Pricing from './components/Pricing';
import Process from './components/Process';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState('');

  const handleChoosePlan = (packageLabel) => {
    setSelectedPackage(packageLabel);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#0A0A0A] flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Hero />
          <Services />
          <Portfolio onSelectProject={setSelectedProject} />
          <Pricing onChoosePlan={handleChoosePlan} />
          <Process />
          <Contact selectedPackage={selectedPackage} />
        </main>
        <Footer />
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}

import HeroWords from './HeroWords';
import Navbar from './Navbar';
import { whatsappUrl } from '../data/studio';

// What a visitor sees until the script has arrived, which takes seconds on a slow phone.
// vite.config.js builds it into index.html, and React then puts the whole page in its
// place. The form isn't there yet, so the button opens WhatsApp.
export default function FirstScreen() {
  return (
    <>
      <Navbar />
      <div className="on-dark min-h-[120svh] bg-red text-white">
        <div className="shell pt-11 lg:grid lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-x-16 lg:pt-[21svh]">
          <div className="first-words">
            <HeroWords contact={whatsappUrl()} />
          </div>
        </div>
      </div>
    </>
  );
}

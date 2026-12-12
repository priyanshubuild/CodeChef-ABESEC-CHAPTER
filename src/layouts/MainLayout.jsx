import { Outlet } from 'react-router-dom';
import ChapterNav from '../components/ChapterNav';
import Footer from '../components/Footer';
import useCursorAura from '../hooks/useCursorAura';

export default function MainLayout() {
  useCursorAura();
  return (
    <>
      <a className="keyboard-skip" href="#main-content">Skip to content</a>
      <ChapterNav />
      <div id="main-content">
        <div id="cursor-aura" className="cursor-aura" aria-hidden="true" />
        <Outlet />
        <Footer />
      </div>
    </>
  );
}

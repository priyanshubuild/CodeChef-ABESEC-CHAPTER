import { Outlet } from 'react-router-dom';
import ChapterNav from '../components/ChapterNav';
import Footer from '../components/Footer';

export default function MainLayout() {
  return (
    <>
      <a className="keyboard-skip" href="#main-content">Skip to content</a>
      <ChapterNav />
      <div id="main-content">
        <Outlet />
        <Footer />
      </div>
    </>
  );
}

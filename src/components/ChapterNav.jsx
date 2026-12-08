import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logo_svg.svg';

const links = [['Home', '/'], ['Events', '/events'], ['Team', '/team'], ['Achievements', '/achievements'], ['Contact', '/contact']];
export default function ChapterNav() {
  return <header className="chapter-nav">
    <Link to="/" className="chapter-brand" aria-label="CodeChef ABESEC home"><img src={logo} alt="CodeChef ABESEC Chapter" /></Link>
    <nav id="chapter-menu" className="glass-nav" aria-label="Main navigation">
      {links.map(([title, href]) => <NavLink key={href} to={href} className={({ isActive }) => isActive ? 'active' : ''}>{title}</NavLink>)}
    </nav>
  </header>;
}

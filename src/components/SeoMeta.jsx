import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { eventPosters, events } from '../data/chapter';
import { eventDetails } from '../data/eventDetails';

const SITE = 'https://cc.priyanshugupta.com';
const DEFAULT_IMAGE = '/event-posters/clash-of-coders.webp';
const pages = {
  '/': ['CodeChef ABESEC — Coding Together, Growing Together', 'Join CodeChef ABESEC at ABES Engineering College, Ghaziabad. Explore coding competitions, workshops, our team, and chapter achievements.'],
  '/events': ['Events | CodeChef ABESEC', 'Explore CodeChef ABESEC competitions, workshops, and community events, with posters and photographs from the chapter archive.'],
  '/team': ['Team | CodeChef ABESEC', 'Meet the students and alumni behind CodeChef ABESEC at ABES Engineering College, Ghaziabad.'],
  '/achievements': ['Achievements | CodeChef ABESEC', 'Celebrate the work and achievements of CodeChef ABESEC members.'],
  '/contact': ['Contact | CodeChef ABESEC', 'Get in touch with the CodeChef ABESEC chapter for events, collaborations, and community questions.'],
};

function setMeta(attribute, key, content) {
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function SeoMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.toLowerCase().replace(/\/$/, '') || '/';
    const event = events.find(([, url]) => url === path);
    const [title, description] = event
      ? [`${event[0]} | CodeChef ABESEC`, eventDetails[path].description]
      : pages[path] || pages['/'];
    const privatePage = !event && !pages[path];
    const url = `${SITE}${path === '/' ? '/' : path}`;
    const image = `${SITE}/${event ? eventPosters[path] : DEFAULT_IMAGE.replace(/^\//, '')}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', privatePage ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'CodeChef ABESEC');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [pathname]);
  return null;
}

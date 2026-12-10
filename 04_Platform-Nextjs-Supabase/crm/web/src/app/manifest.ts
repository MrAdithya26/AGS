import type { MetadataRoute } from 'next';

// Installable web app (PWA). Offline pages and push notifications come in phase P6.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AGS Business OS',
    short_name: 'AGS',
    description: 'Adithya Group of Services – service management',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F6F7F9',
    theme_color: '#0E1B34',
    lang: 'te',
    icons: [{ src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}

import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((registration) => {
            const scriptUrl =
              registration.active?.scriptURL ||
              registration.waiting?.scriptURL ||
              registration.installing?.scriptURL ||
              '';
            return scriptUrl.endsWith('/sw.js');
          })
          .map((registration) => registration.unregister())
      );

      await navigator.serviceWorker.register('/pwabuilder-sw.js', {scope: '/'});
    } catch (error) {
      console.warn('Service worker registration failed:', error);
    }
  });
}

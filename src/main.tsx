import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary, RuntimeGuardBanner} from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="WebdeHepSeeK geçici bir görüntüleme hatası yakaladı">
      <RuntimeGuardBanner />
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

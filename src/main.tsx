import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './design/tokens.css';
import './design/base.css';
import { App } from './app/App.tsx';
import { openRecords, setRecords } from './records/store.ts';
import { registerApp } from './app/pwa.ts';

async function boot() {
  setRecords(await openRecords());
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
}
registerApp();
boot();

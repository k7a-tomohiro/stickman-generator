import './style.css';
import { initAnalytics } from './analytics';
import { initI18n } from './i18n';

initAnalytics();

// Load the dictionary before building the screen (UI components fix their wording when they load)
initI18n().then(() => import('./app'));

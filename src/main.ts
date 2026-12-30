import './style.css';
import { initI18n } from './i18n';

// Load the dictionary before building the screen (UI components fix their wording when they load)
initI18n().then(() => import('./app'));

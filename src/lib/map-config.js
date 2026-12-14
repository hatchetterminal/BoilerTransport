import { DEFAULT_MAP_STYLE_URL } from './public-config.js';

const configuredStyle = String(import.meta.env.VITE_MAP_STYLE_URL || '').trim();

export const MAP_STYLE_URL = configuredStyle || DEFAULT_MAP_STYLE_URL;
export const CAMPUS_MAP_CENTER = Object.freeze([-86.916, 40.427]);

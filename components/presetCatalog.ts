import { ChargePreset, Equipment } from '../types';
import { SCENARIO_PRESETS } from '../constants';

const KEY_USER_PRESETS = 'db_presets';
const EVT = 'presets:changed';

const slug = (s: string) =>
  (s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

export function notifyPresetsChanged() {
  window.dispatchEvent(new Event(EVT));
}

export function subscribePresetsChanged(cb: () => void) {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
}

export function readUserPresets(): ChargePreset[] {
  try {
    const raw = localStorage.getItem(KEY_USER_PRESETS);
    return raw ? (JSON.parse(raw) as ChargePreset[]) : [];
  } catch {
    return [];
  }
}

export function getPresetCatalog(): Record<string, Partial<Equipment>[]> {
  const user = readUserPresets();

  const userAsCatalog: Record<string, Partial<Equipment>[]> = {};
  for (const p of user) {
    const key = `USER_${slug(p.nome) || p.id}`;
    userAsCatalog[key] = (p.equipamentos || []).map(e => ({ ...e }));
  }

  return { ...SCENARIO_PRESETS, ...userAsCatalog };
}

export function presetFamilyFromKey(key: string) {
  if (key.startsWith('RESIDENCIAL_')) return 'RESIDENCIAL';
  if (key.startsWith('COMERCIAL_')) return 'COMERCIAL';
  if (key.startsWith('RURAL_')) return 'RURAL';
  if (key.startsWith('USER_')) return 'USER';
  return 'OUTROS';
}

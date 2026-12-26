import * as v from 'valibot';

export const POSITIONS_SCHEMA = v.record(v.string(), v.number());

// A modifier alone does nothing yet, and F5 loads the page again.
export const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'F5']);

// The side buttons of a mouse, which go back and forward.
export const HISTORY_BUTTONS = new Set([3, 4]);

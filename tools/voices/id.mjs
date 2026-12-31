/** The file name of a spoken line. src/voice.js works it out the same way. */
export const id = (who, text) => { let h = 2166136261; for (const c of who + '|' + text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36) }

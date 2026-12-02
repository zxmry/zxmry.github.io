import fs from 'node:fs';
import profile from '../data/profile.json';

export { profile };

/** True when a value is still a "[ fill me in ]" placeholder. */
export const isPlaceholder = (value: string) => /^\s*\[.*\]\s*$/.test(value);

/** The resume link only works once public/resume.pdf exists. */
export const hasResume = fs.existsSync('public/resume.pdf');

/** assets/audio/audio.json, written by tools/audio/build-audio.ts: every licensed sound, where it loops, and its credits. */
export interface AudioManifest {
  /** `peak`: seconds from the start of the file to its loudest moment (the hit), for timing checks. */
  sfx: Record<string, { file: string; duration: number; peak?: number; jingle?: true; pack: string }>;
  /** loopStart/loopEnd are seconds in the file; a track without them plays once. */
  music: Record<string, { file: string; loopStart?: number; loopEnd?: number; duration: number; pack: string }>;
  credits: AudioCredit[];
}

export interface AudioCredit {
  kind: 'music' | 'sfx';
  title: string;
  author: string;
  site?: string;
  licence: string;
  page: string;
  /** The attribution line the author asks for, when they ask for one. */
  credit?: string;
}

export const EMPTY_MANIFEST: AudioManifest = { sfx: {}, music: {}, credits: [] };

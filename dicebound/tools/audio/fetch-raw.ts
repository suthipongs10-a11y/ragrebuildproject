// Downloads the audio packs listed in tools/audio/sources.json into raw/audio/ (`npm run audio:fetch`).
// Only files that are missing are fetched. Archives are unpacked in a fresh temporary folder and only
// the listed members are copied out; nothing inside a download is ever run. Needs curl and unzip.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { loadSources, rawPath } from './sources';

function run(cmd: string, args: string[]): void {
  const out = spawnSync(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  if (out.status !== 0) throw new Error(`${cmd} ${args.join(' ')}\n${out.stderr.toString()}`);
}

const sources = loadSources();
let fetched = 0;
for (const pack of sources.packs) {
  for (const download of pack.downloads) {
    const wanted = download.extract ? Object.entries(download.extract) : [[decodeURIComponent(basename(download.url)), decodeURIComponent(basename(download.url))] as const];
    const missing = wanted.filter(([, name]) => !existsSync(rawPath(pack, name)));
    if (missing.length === 0) continue;
    const work = mkdtempSync(join(tmpdir(), 'pipbound-audio-'));
    try {
      const file = join(work, 'download');
      console.log(`audio:fetch ${pack.id} <- ${download.url}`);
      run('curl', ['-sSfL', '-o', file, download.url]);
      for (const [member, name] of missing) {
        const target = rawPath(pack, name);
        mkdirSync(dirname(target), { recursive: true });
        if (download.extract) {
          const out = join(work, 'x');
          run('unzip', ['-q', '-o', file, member, '-d', out]);
          copyFileSync(join(out, member), target);
        } else copyFileSync(file, target);
        fetched++;
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }
}
console.log(`audio:fetch ${fetched} file(s) fetched into raw/audio/`);

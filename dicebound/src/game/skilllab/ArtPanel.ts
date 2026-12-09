import { Container, Graphics, Sprite, type Renderer, type Texture } from 'pixi.js';
import type { Content } from '../../data/content';
import { emblemArtId, keyOfPath, portraitArtId, statusArtId } from '../anim/pathArt';
import { PATH_TUNING, type MarkName } from '../anim/pathTuning';
import { pathSkillIconId, pathTraitIconId, pathUltIconId } from '../anim/skillIconArt';
import { SKILL_LAB, type LabCue } from '../anim/skillLabTuning';
import type { GameAssets } from '../assets';
import { UI_COLOR } from '../theme';

/** Statuses that wear an icon (the cue list also names drawn cues, which do not). */
const MARKS = new Set<string>(Object.keys(PATH_TUNING.statusColor));
const isMark = (cue: LabCue): cue is LabCue & MarkName => MARKS.has(cue);

/**
 * The lab's DOM pictures, cut from the loaded atlases with the renderer (no second copy of the art): icons for the
 * buttons and the "art of this path" shelf. A missing id shows as "not drawn".
 */
export class ArtPanel {
  private readonly cache = new Map<string, string>();

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly renderer: Renderer,
  ) {}

  /** A data URL of atlas frame `id` (black behind additive sheets), or null when it is not drawn. */
  url(id: string, image = false): string | null {
    const known = this.cache.get(id);
    if (known) return known;
    if (image ? !this.assets.hasImage(id) : !this.assets.has(id)) return null;
    const texture = image ? this.assets.image(id) : this.assets.frame(id);
    const add = !image && this.assets.blendOf(id) === 'add';
    const url = this.snap(texture, add);
    this.cache.set(id, url);
    return url;
  }

  private snap(texture: Texture, onBlack: boolean): string {
    const node = new Container();
    const { width, height } = texture.orig;
    if (onBlack) node.addChild(new Graphics().rect(0, 0, width, height).fill(UI_COLOR.black));
    const sprite = new Sprite(texture);
    node.addChild(sprite);
    const canvas = this.renderer.extract.canvas({ target: node }) as HTMLCanvasElement;
    node.destroy({ children: true });
    return canvas.toDataURL();
  }

  /** The icon a cue button wears: its status icon, else the first frame of its drawn cue. */
  cueIcon(cue: LabCue): string | null {
    if (isMark(cue)) return this.url(statusArtId(cue));
    const knack = cue === 'thorns_reflect' ? 'thorns' : cue;
    const k = (PATH_TUNING.cue.knack as Record<string, { fx: string }>)[knack];
    return k ? this.url(`${k.fx}_${SKILL_LAB.cueIconFrame[knack] ?? 0}`) : null;
  }

  /** The icons of the play buttons: skill (also empowered) and ultimate. */
  playIcons(pathId: string): { skill: string | null; ultimate: string | null } {
    const path = this.content.paths.byId[pathId];
    return { skill: path ? this.url(pathSkillIconId(path.skill.id)) : null, ultimate: path ? this.url(pathUltIconId(path.ultimate.id)) : null };
  }

  /** Fills `host` with every picture path `pathId` uses. */
  fill(host: HTMLElement, pathId: string): void {
    host.replaceChildren();
    const path = this.content.paths.byId[pathId];
    if (!path) return;
    const key = keyOfPath(pathId);
    const add = (id: string, caption: string, image = false, wide = false): void => host.append(this.figure(this.url(id, image), caption, wide));
    add(emblemArtId(key), 'emblem');
    // Empowered wears the path skill's icon (tierIconId), so it has no picture of its own.
    add(pathSkillIconId(path.skill.id), 'skill + empowered');
    for (const row of path.traits) add(pathTraitIconId(row.trait.id), `trait ${row.trait.id}`);
    add(pathUltIconId(path.ultimate.id), 'ultimate');
    for (const cue of SKILL_LAB.cues[pathId] ?? []) if (isMark(cue)) add(statusArtId(cue), `status ${cue}`);
    add(portraitArtId(path.class), 'cut-in portrait', true, true);
    this.sheet(host, `fx_ult_${path.class}_${key}`, 'ultimate');
    for (const cue of SKILL_LAB.cues[pathId] ?? []) {
      const k = (PATH_TUNING.cue.knack as Record<string, { fx: string }>)[cue === 'thorns_reflect' ? 'thorns' : cue];
      if (k) this.sheet(host, k.fx, cue);
    }
  }

  private sheet(host: HTMLElement, prefix: string, caption: string): void {
    const frames = this.assets.sequence(prefix);
    if (frames.length === 0) host.append(this.figure(null, `${prefix} (sheet)`, false));
    frames.forEach((_, i) => host.append(this.figure(this.url(`${prefix}_${i}`), `${caption} ${i}`, false)));
  }

  private figure(url: string | null, caption: string, wide: boolean): HTMLElement {
    const fig = document.createElement('figure');
    if (wide) fig.className = 'wide';
    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = caption;
      img.width = wide ? SKILL_LAB.thumb * 2 : SKILL_LAB.thumb;
      fig.append(img);
    }
    const cap = document.createElement('figcaption');
    cap.textContent = url ? caption : `${caption} · not drawn`;
    fig.append(cap);
    return fig;
  }
}

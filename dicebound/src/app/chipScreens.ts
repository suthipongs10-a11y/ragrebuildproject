import type { Content } from '../data/content';
import type { GameAssets } from '../game/assets';
import type { MenuRow } from '../game/ui/MenuView';
import { ChipTreeView, type ChipTreeState } from '../game/ui/chiptree/ChipTreeView';
import { LoadoutView, type LoadoutChoice } from '../game/ui/menu/LoadoutView';
import { buyNode, ownedLoadouts, setFork } from '../sim/chipTree';
import { t } from './i18n';
import type { Profile } from './profile';
import type { SaveService } from './save';
import type { Screen } from './spireSession';

/** What the Bone Chip screens need from App. */
export interface ChipHost {
  content: Content;
  assets: GameAssets;
  save: SaveService;
  profile: () => Profile;
  push: (screen: Screen) => void;
  pop: () => void;
  menu: (title: string, rows: MenuRow[], onBack: (() => void) | null, body?: string) => void;
}

/** The "nothing extra" card reuses the empty-tile picture. */
const NONE_ICON = 'tile_empty';

const treeState = (profile: Profile): ChipTreeState => ({ perks: [...profile.perks], shards: profile.shards, forks: { ...profile.forks } });

/** The tree screen: buying spends chips, switching a fork side is free; both save the profile at once. */
export function openChipTree(host: ChipHost): void {
  const { content, save } = host;
  const view = new ChipTreeView(
    content,
    host.assets,
    treeState(host.profile()),
    (id) => {
      const profile = host.profile();
      const bought = buyNode(content, profile.perks, profile.shards, id);
      if (!bought) return null;
      profile.perks = bought.owned;
      profile.shards = bought.shards;
      // A fork starts on side a; storing it keeps the saved choices explicit.
      if (content.chipTree.byId[id]?.kind === 'fork') profile.forks = { ...profile.forks, [id]: 'a' };
      void save.saveProfile(profile);
      return treeState(profile);
    },
    (id, side) => {
      const profile = host.profile();
      const forks = setFork(content, profile.perks, profile.forks, id, side);
      if (!forks) return null;
      profile.forks = forks;
      void save.saveProfile(profile);
      return treeState(profile);
    },
    () => host.pop(),
  );
  host.push(view);
}

/** Shows the one-time "the tree changed, chips refunded" notice if the v4 migration left one. Returns whether it did. */
export function showRefundNotice(host: ChipHost): boolean {
  const profile = host.profile();
  if (profile.chipRefund <= 0) return false;
  const n = profile.chipRefund;
  profile.chipRefund = 0;
  void host.save.saveProfile(profile);
  host.menu(t('chiptree.refund_title'), [{ label: t('chiptree.refund_ok'), primary: true, activate: () => host.pop() }], () => host.pop(), t('chiptree.refund_body', { n }));
  return true;
}

/** Asks for the run's loadout when an owned node offers one, then calls `begin`; with none owned it begins at once. */
export function pickLoadout(host: ChipHost, begin: (loadout: string | null) => void): void {
  const { content, assets } = host;
  const options = ownedLoadouts(content, host.profile().perks);
  if (options.length === 0) {
    begin(null);
    return;
  }
  const choices: LoadoutChoice[] = [
    { id: null, icon: assets.frame(NONE_ICON), name: t('loadout.none.name'), desc: t('loadout.none.desc') },
    ...options.map((o): LoadoutChoice => ({ id: o.id, icon: assets.frame(o.icon), name: t(`loadout.${o.id}.name`), desc: t(`loadout.${o.id}.desc`) })),
  ];
  host.push(new LoadoutView(choices, begin, () => host.pop()));
}

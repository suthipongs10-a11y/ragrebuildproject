import { t } from '../../app/i18n';
import type { SignatureDef } from '../../data/signatureSchema';

/** The numbers a signature's description names (`signature.<id>.desc`), read from the move itself. */
function params(sig: SignatureDef): Record<string, string | number> {
  const move = sig.move;
  switch (move.kind) {
    case 'marked_strike':
    case 'front_strike':
      return { count: move.count };
    case 'dice':
      return { count: move.dice, who: t(`signature.target.${move.target}`) };
    case 'sweep':
      return { rounds: move.burn.rounds };
    case 'coin':
      return { steal: move.stealPct };
    case 'wheel': {
      // The longest timed effect on the wheel (its boon and its curse last as long in the data).
      const rounds = Object.values(move.outcomes).flat().map((effect) => ('rounds' in effect ? effect.rounds : 0));
      return { rounds: Math.max(0, ...rounds) };
    }
    case 'brew':
      return {};
  }
}

/** The move's name and what it does, for the boss's codex page. */
export function signatureHint(sig: SignatureDef): string {
  return t('ui.signature_hint', { name: t(`signature.${sig.id}.name`), desc: t(`signature.${sig.id}.desc`, params(sig)) });
}

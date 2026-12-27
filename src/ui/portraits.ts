import { getPortraitArtUrl } from '../domain/art-assets';
import { NPC_PROFILES, type NpcExpression, type NpcId } from '../domain/dialogue';

export type PortraitVariant = 'stage' | 'detail' | 'thumb';

export function getNpcPortraitHtml(
  npcId: NpcId,
  expression: NpcExpression = 'neutral',
  variant: PortraitVariant = 'stage',
): string {
  const profile = NPC_PROFILES[npcId];
  const src = getPortraitArtUrl(npcId, expression);
  const alt = `${profile.name} ${profile.rank}`;
  return `<div class="npc-portrait-card ${variant}" data-npc="${npcId}" data-expr="${expression}"><img class="npc-portrait-img" src="${src}" alt="${alt}" decoding="async" /><span class="npc-portrait-vignette" aria-hidden="true"></span></div>`;
}

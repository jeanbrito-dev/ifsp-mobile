import type { Tribute } from '../types/ifsp-content';

export function withLike(tribute: Tribute, liked: boolean): Tribute {
  if (tribute.likedByMe === liked) return tribute;
  return {
    ...tribute,
    likedByMe: liked,
    likesCount: Math.max(0, tribute.likesCount + (liked ? 1 : -1)),
  };
}

export function withReaction(tribute: Tribute, emoji: string, active: boolean): Tribute {
  const current = tribute.reactions.find((reaction) => reaction.emoji === emoji);
  if ((current?.reactedByMe ?? false) === active) return tribute;

  // Garante no máximo uma reação por usuário: ao ativar um novo emoji, remove o anterior.
  const baseReactions = active
    ? tribute.reactions
        .map((reaction) =>
          reaction.reactedByMe && reaction.emoji !== emoji
            ? {
                ...reaction,
                reactedByMe: false,
                count: Math.max(0, reaction.count - 1),
              }
            : reaction,
        )
        .filter((reaction) => reaction.count > 0)
    : tribute.reactions;

  const targetExists = baseReactions.some((reaction) => reaction.emoji === emoji);
  const reactions = targetExists
    ? baseReactions
        .map((reaction) =>
          reaction.emoji === emoji
            ? {
                ...reaction,
                reactedByMe: active,
                count: Math.max(0, reaction.count + (active ? 1 : -1)),
              }
            : reaction,
        )
        .filter((reaction) => reaction.count > 0)
    : active
      ? [...baseReactions, { emoji, count: 1, reactedByMe: true }]
      : baseReactions;

  return { ...tribute, reactions };
}
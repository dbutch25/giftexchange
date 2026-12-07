/**
 * Secret Santa draw.
 *
 * Every participant gives exactly one gift and receives exactly one gift.
 * Nobody draws themselves, and nobody draws someone an exclusion rule forbids.
 * Pure function: no database access, so it is easy to test.
 */

export type DrawRule = { a: string; b: string; bothWays: boolean };
export type DrawPair = { giverId: string; receiverId: string };

export class DrawImpossibleError extends Error {
  constructor(message = "No valid draw exists with these rules.") {
    super(message);
    this.name = "DrawImpossibleError";
  }
}

type Random = () => number;

function shuffle<T>(items: T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildForbidden(ids: string[], rules: DrawRule[]) {
  const forbidden = new Map<string, Set<string>>();
  for (const id of ids) forbidden.set(id, new Set([id]));
  for (const rule of rules) {
    forbidden.get(rule.a)?.add(rule.b);
    if (rule.bothWays) forbidden.get(rule.b)?.add(rule.a);
  }
  return forbidden;
}

/**
 * Returns one random valid assignment, or throws DrawImpossibleError.
 * Uses backtracking, assigning the most constrained giver first.
 */
export function drawNames(
  participantIds: string[],
  rules: DrawRule[] = [],
  random: Random = Math.random,
): DrawPair[] {
  const ids = [...new Set(participantIds)];
  if (ids.length < 3) {
    throw new DrawImpossibleError("You need at least 3 people to draw names.");
  }

  const forbidden = buildForbidden(ids, rules);
  const options = new Map<string, string[]>();
  for (const giver of ids) {
    options.set(giver, shuffle(ids.filter((r) => !forbidden.get(giver)!.has(r)), random));
  }

  // Most constrained first; shuffle before the stable sort so ties are random.
  const givers = shuffle(ids, random).sort(
    (x, y) => options.get(x)!.length - options.get(y)!.length,
  );

  const taken = new Set<string>();
  const result = new Map<string, string>();
  let steps = 0;
  const MAX_STEPS = 200_000;

  const solve = (index: number): boolean => {
    if (index === givers.length) return true;
    if (++steps > MAX_STEPS) return false;
    const giver = givers[index];
    for (const receiver of options.get(giver)!) {
      if (taken.has(receiver)) continue;
      taken.add(receiver);
      result.set(giver, receiver);
      if (solve(index + 1)) return true;
      taken.delete(receiver);
      result.delete(giver);
    }
    return false;
  };

  if (!solve(0)) throw new DrawImpossibleError();

  return ids.map((giverId) => ({ giverId, receiverId: result.get(giverId)! }));
}

/** True when at least one valid draw exists. Used to warn organizers while they edit rules. */
export function isDrawPossible(participantIds: string[], rules: DrawRule[] = []): boolean {
  try {
    drawNames(participantIds, rules, () => 0.5);
    return true;
  } catch {
    return false;
  }
}

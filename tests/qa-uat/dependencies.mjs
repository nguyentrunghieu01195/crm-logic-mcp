import { norm } from './history.mjs';
// Stronger oracle only for new hypothetical chains. The original eight
// criteria remain in force. A matching conclusion cannot hide a missing step.
export function preservesDependencies({ conditions, actions, forbidden }, row) {
  const given = norm(row.given),
    when = norm(row.when),
    then = norm(row.then);
  if (!conditions.every((c) => given.includes(norm(c)))) return false;
  let cursor = 0;
  for (const action of actions) {
    const key = norm(action);
    const pos = when.indexOf(key, cursor);
    if (pos === -1) return false;
    cursor = pos + key.length;
  }
  return !forbidden || !then.includes(norm(forbidden));
}

const TAG = "expo-pico6";

/** Inserts or replaces a block delimited by generated markers, so prebuild is idempotent. */
export function upsertBlock(src: string, id: string, block: string): string {
  const start = `// @generated begin ${TAG}-${id}`;
  const end = `// @generated end ${TAG}-${id}`;
  const body = `${start}\n${block.trim()}\n${end}`;
  const from = src.indexOf(start);
  if (from === -1) return `${src.trimEnd()}\n\n${body}\n`;
  const to = src.indexOf(end, from);
  if (to === -1)
    throw new Error(`[${TAG}] Unterminated generated block "${id}".`);
  return src.slice(0, from) + body + src.slice(to + end.length);
}

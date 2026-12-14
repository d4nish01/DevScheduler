// Keeps the retrieved context inside a size the model can actually use.
// Upstash returns topK chunks that can repeat, and the raw join can grow past
// what the prompt should carry, so duplicates are dropped and the total is capped.
export const DEFAULT_MAX_CONTEXT_CHARS = 6000;
const MIN_PARTIAL_CHARS = 200;

export function buildContext(bodies, userContext, maxChars = DEFAULT_MAX_CONTEXT_CHARS) {
    const seen = new Set();
    const kept = [];
    let used = 0;

    for (const body of bodies ?? []) {
        if (typeof body !== 'string') continue;
        const text = body.trim();
        if (!text || seen.has(text)) continue;
        // The join separator counts against the budget too.
        const separator = kept.length ? 1 : 0;
        const room = maxChars - used - separator;
        if (text.length > room) {
            if (room >= MIN_PARTIAL_CHARS) {
                kept.push(text.slice(0, room));
                used += separator + room;
            }
            break;
        }
        seen.add(text);
        kept.push(text);
        used += separator + text.length;
    }

    const personal = typeof userContext === 'string' ? userContext.trim() : '';
    return { context: kept.join('\n'), userContext: personal };
}

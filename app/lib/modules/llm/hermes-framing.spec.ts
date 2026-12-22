import { describe, expect, it } from 'vitest';
import { createHermesFramingFilter, filterTextLines } from './providers/zoth-local';

// Captured verbatim from `hermes chat --oneshot --query-file ...` runs.
const SINGLE_LINE_SAMPLE = `Query: reply with exactly: VERIFIED
\r
────────────────────────────────────────
\r
☤ Hermes
\r
VERIFIED
\r
────────────────────────────────────────
\r

Resume this session with:
  hermes --resume local-6ceed78bc0b1714a8673a4a876ccc4430d915a7b7fded49298f83e3297598720
  hermes -c "Multiline reply test MULTI_OK"

Session:        local-6ceed78bc0b1714a8673a4a876ccc4430d915a7b7fded49298f83e3297598720
Title:          Multiline reply test MULTI_OK
Duration:       6s
Messages:       2 (1 user, 0 tool calls)
`;

// A multi-line answer shaped like a Bolt artifact reply.
const ARTIFACT_SAMPLE = `Query: [SYSTEM INSTRUCTION]
build a clock
[USER]
build a clock
\r
────────────────────────────────────────
\r
☤ Hermes
\r
Here is your clock:

<boltArtifact id="clock" title="Clock">
<boltAction type="file" filePath="index.html">
<html></html>
</boltAction>
</boltAction>
</boltArtifact>
\r
────────────────────────────────────────
\r

Resume this session with:
  hermes --resume local-abc123

Session:        local-abc123
Title:          build a clock
Duration:       9s
Messages:       2 (1 user, 0 tool calls)
`;

describe('hermes framing filter', () => {
  it('strips header echo and footer from a finished response', () => {
    const framing = createHermesFramingFilter();
    const cleaned = framing.finalFilter(SINGLE_LINE_SAMPLE);

    expect(cleaned).toBe('VERIFIED');
  });

  it('keeps artifact XML intact while dropping framing', () => {
    const framing = createHermesFramingFilter();
    const cleaned = framing.finalFilter(ARTIFACT_SAMPLE);

    expect(cleaned).toContain('<boltArtifact id="clock" title="Clock">');
    expect(cleaned).toContain('<html></html>');
    expect(cleaned).not.toMatch(/─{4,}/);
    expect(cleaned).not.toContain('Query:');
    expect(cleaned).not.toContain('Resume this session with:');
    expect(cleaned).not.toMatch(/Session:\s+local-/);
    expect(cleaned).not.toContain('☤ Hermes');
  });

  it('stream handler emits clean deltas for oddly chunked output', () => {
    const framing = createHermesFramingFilter();
    const deltas: string[] = [];

    const enqueue = (part: any) => {
      if (part.type === 'text-delta') {
        deltas.push(part.textDelta);
      }
    };

    // Feed in awkward 7-char chunks to split framing across boundaries.
    for (let i = 0; i < SINGLE_LINE_SAMPLE.length; i += 7) {
      framing.streamHandler(SINGLE_LINE_SAMPLE.slice(i, i + 7), enqueue);
    }

    const joined = deltas.join('');
    expect(joined).toContain('VERIFIED');
    expect(joined).not.toContain('Query:');
    expect(joined).not.toContain('Resume this session with:');
    expect(joined).not.toMatch(/Session:\s+local-/);
  });
});

describe('muse info-line filter', () => {
  it('drops muse status lines but keeps the answer', () => {
    const keepMuseAnswerLine = (rawLine: string): boolean => !rawLine.trimStart().startsWith('muse: ');

    const sample = `muse: workspace root: /home/zoth/NullAITech/bolt.diy (cwd default)
muse: Agent delegation: auto unavailable: workspace is untrusted.
VERIFIED`;

    expect(filterTextLines(sample, keepMuseAnswerLine)).toBe('VERIFIED');
  });
});

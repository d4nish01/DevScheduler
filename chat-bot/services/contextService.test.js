import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContext, DEFAULT_MAX_CONTEXT_CHARS } from './contextService.js';

test('drops repeated chunks returned by the vector query', () => {
    const { context } = buildContext(['same chunk', 'same chunk', 'other chunk']);
    assert.equal(context, 'same chunk\nother chunk');
});

test('caps the context at the character budget', () => {
    const bodies = Array.from({ length: 20 }, (_, i) => `${i}:` + 'x'.repeat(500));
    const { context } = buildContext(bodies, '', 2000);
    assert.ok(context.length <= 2000, `context was ${context.length} chars`);
});

test('ignores empty and non-string chunks', () => {
    const { context } = buildContext([null, '', '   ', 42, 'real chunk']);
    assert.equal(context, 'real chunk');
});

test('trims user context and defaults to an empty string', () => {
    assert.equal(buildContext(['chunk'], '  my stats  ').userContext, 'my stats');
    assert.equal(buildContext(['chunk']).userContext, '');
    assert.equal(buildContext(['chunk'], { not: 'a string' }).userContext, '');
});

test('empty input gives empty context', () => {
    const result = buildContext([], undefined);
    assert.equal(result.context, '');
    assert.equal(result.userContext, '');
});

test('default budget is a positive number', () => {
    assert.ok(DEFAULT_MAX_CONTEXT_CHARS > 0);
});

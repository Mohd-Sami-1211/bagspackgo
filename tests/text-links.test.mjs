import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTextLinks, stripTextLinks, formatTextLink, normalizeLinkHref } from '../src/lib/textLinks.js';
import { plainText } from '../src/lib/seo.js';

test('markdown links become link segments with their label', () => {
  assert.deepEqual(parseTextLinks('Read the [packing list](https://example.com/list) first.'), [
    { type: 'text', value: 'Read the ' },
    { type: 'link', label: 'packing list', href: 'https://example.com/list' },
    { type: 'text', value: ' first.' },
  ]);
});

test('pasted URLs are linked without swallowing sentence punctuation', () => {
  const segments = parseTextLinks('Register at https://forms.gle/abc123. Or visit www.example.com, thanks');
  assert.deepEqual(segments.filter(s => s.type === 'link'), [
    { type: 'link', label: 'https://forms.gle/abc123', href: 'https://forms.gle/abc123' },
    { type: 'link', label: 'www.example.com', href: 'https://www.example.com/' },
  ]);
  assert.equal(stripTextLinks('Register at https://forms.gle/abc123.'), 'Register at https://forms.gle/abc123.');
});

test('links without a scheme, email and phone links are supported', () => {
  assert.equal(normalizeLinkHref('example.com/page'), 'https://example.com/page');
  assert.equal(normalizeLinkHref('mailto:hello@example.com'), 'mailto:hello@example.com');
  assert.equal(normalizeLinkHref('tel:+919999999999'), 'tel:+919999999999');
});

test('unsafe targets render as plain text', () => {
  for (const target of ['javascript:alert(1)', 'data:text/html;base64,PGgxPg==', 'vbscript:x', 'not a link']) {
    const segments = parseTextLinks(`[click](${target})`);
    assert.ok(segments.every(s => s.type === 'text'), target);
  }
  assert.deepEqual(parseTextLinks('[click](javascript:alert(1))').map(s => s.type), ['text']);
});

test('text without links is returned untouched', () => {
  assert.deepEqual(parseTextLinks('Bring warm clothes [optional] (really)'), [
    { type: 'text', value: 'Bring warm clothes [optional] (really)' },
  ]);
  assert.deepEqual(parseTextLinks(''), []);
});

test('SEO text shows link labels instead of markdown', () => {
  assert.equal(plainText('See [our route](https://example.com/route) here', 200), 'See our route here');
});

test('the link button writes markdown that parses back to the same link', () => {
  const markup = formatTextLink('Day [1] plan', 'https://example.com/a (b)');
  assert.equal(markup, '[Day 1 plan](https://example.com/a%20%28b%29)');
  const [link] = parseTextLinks(markup);
  assert.equal(link.label, 'Day 1 plan');
  assert.equal(link.href, 'https://example.com/a%20%28b%29');
  assert.equal(formatTextLink('', 'https://example.com'), 'https://example.com');
});

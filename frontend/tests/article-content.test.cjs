/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the pure TypeScript module directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getArticleHeadings } = require('../src/lib/article-content.ts');

test('article navigation matches explicit and inferred sections with unique stable anchors', () => {
  const content = '# **Overview**\n## [Dependency rule](https://example.com)\n### `Application` layer\n#### Details\nWhy use layers?\nCore principles:\n## **Overview**';
  assert.deepEqual(getArticleHeadings(content), [
    { id: 'article-section-0', text: 'Overview', level: 2 },
    { id: 'article-section-1', text: 'Dependency rule', level: 2 },
    { id: 'article-section-2', text: 'Application layer', level: 3 },
    { id: 'article-section-3', text: 'Details', level: 4 },
    { id: 'article-section-4', text: 'Why use layers?', level: 3 },
    { id: 'article-section-5', text: 'Core principles:', level: 3 },
    { id: 'article-section-6', text: 'Overview', level: 2 },
  ]);
});

test('fenced code cannot create table-of-contents entries and CRLF preserves anchor order', () => {
  const content = '# Start\r\n```csharp\r\n# Ignore\r\nWhat about this?\r\n```\r\n## Finish\r\n```\r\n## Also ignore\r\n```';
  assert.deepEqual(getArticleHeadings(content), [
    { id: 'article-section-0', text: 'Start', level: 2 },
    { id: 'article-section-1', text: 'Finish', level: 2 },
  ]);
});

test('navigation skips text, unsupported heading levels and lines the renderer treats as lists or links', () => {
  assert.deepEqual(getArticleHeadings('A regular paragraph.\n##### Unsupported\n- List item:\n1. Numbered item?\nhttps://example.com?'), []);
});

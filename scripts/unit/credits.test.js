/**
 * @file
 * What counts as crediting Claude in a commit or a pull request (scripts/credits.js).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { creditsIn, creditsInLog } = require('../credits');

/**
 * A commit as git log gives it to scripts/credits.js.
 *
 * @param {string} message
 * @param {string[]} [author] name and address
 * @param {string[]} [committer] name and address
 * @returns {string}
 */
const commit = (message, author = ['Ann', 'ann@example.com'], committer = author) =>
  `${['0123456789abcdef', ...author, ...committer, message].join('\x1f')}\x1e\n`;

test('credits: what Claude Code adds is found', () => {
  for (const line of [
    'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>',
    'Co-authored-by: Claude <noreply@anthropic.com>',
    'co-authored-by: claude[bot] <209825114+claude[bot]@users.noreply.github.com>',
    'Co-Authored-By: Some Name <noreply@anthropic.com>',
    'Co-Authored-By: Claude Code',
    '🤖 Generated with [Claude Code](https://claude.com/claude-code)',
    'Generated with Claude Code',
    'Claude-Session: https://claude.ai/code/session_1',
  ]) {
    assert.deepEqual(creditsIn(`Torrents: download only\n\nWhy it was done.\n\n${line}\r\n`), [line]);
  }
});

test('credits: people, and text that only speaks of it, are left alone', () => {
  for (const line of [
    'Co-Authored-By: Ann Example <ann@example.com>',
    'Co-Authored-By: Claude Monet <claude.monet@example.com>',
    'CLAUDE.md, and skills for a new Firefox',
    'Instructions for working on the browser with Claude Code.',
    'A line such as `Co-Authored-By: Claude` stops the merge.',
    '',
  ]) {
    assert.deepEqual(creditsIn(line), [], line);
  }
  assert.deepEqual(creditsIn(null), []);
});

test('credits: a commit is looked at for who made it, and for its message', () => {
  const clean = commit('Splits: a pane keeps its width');
  assert.deepEqual(creditsInLog(clean + clean), { commits: 2, found: [] });
  assert.deepEqual(creditsInLog(''), { commits: 0, found: [] });

  const claude = ['Claude', 'noreply@anthropic.com'];
  const { commits, found } = creditsInLog(
    clean +
      commit('One', claude, ['Ann', 'ann@example.com']) +
      commit('Two', ['Ann', 'ann@example.com'], claude) +
      commit('Three\n\nCo-Authored-By: Claude <noreply@anthropic.com>\n'),
  );
  assert.equal(commits, 4);
  assert.deepEqual(found, [
    '0123456 (One): its author is Claude <noreply@anthropic.com>',
    '0123456 (Two): its committer is Claude <noreply@anthropic.com>',
    '0123456 (Three): Co-Authored-By: Claude <noreply@anthropic.com>',
  ]);
});

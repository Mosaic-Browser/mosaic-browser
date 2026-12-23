/**
 * @file
 * npm run credits: that nothing about to go into master credits Claude, so
 * that GitHub doesn't show it as a contributor: no commit by it or co-authored
 * by it, and no "Generated with Claude Code" in a commit or a description.
 *
 *   npm run credits                                 this branch's commits, since it left master
 *   npm run credits -- --pull-request <event.json>  a pull request's commits, title and description,
 *                                                   as GitHub hands them to a workflow (GITHUB_EVENT_PATH)
 *
 * .claude/settings.json asks Claude Code not to add any; this finds what was
 * added all the same. GitHub runs it on every pull request
 * (.github/workflows/checks.yml), and nothing is merged until it passes. It
 * needs none of npm's packages.
 */
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { ROOT } = require('./env');

// The names it goes by ("Claude", "Claude Code", "Claude Opus 5.6",
// "claude[bot]"), and not a person's who is called Claude.
const NAME = /^claude(?:\[bot\]|\s+(?:code|opus|sonnet|haiku|fable|\d).*)?$/i;
const EMAIL = /@anthropic\.com$|(?:^|\+)claude(?:\[bot\])?@users\.noreply\.github\.com$/i;
// A line that credits somebody ("Co-Authored-By: Name <address>").
const TRAILER = /^\s*[a-z]+(?:-[a-z]+)*-by:\s*([^<]*?)\s*(?:<([^>]*)>)?\s*$/i;
// What Claude Code puts under a description, and its link to a session.
const FOOTER = /^[^\p{L}\p{N}]*generated (?:with|by) \[?claude\b|^\s*claude-session:/iu;

/**
 * Whether a commit's or a trailer's name and address are Claude's.
 *
 * @param {string} name
 * @param {string} [email]
 * @returns {boolean}
 */
const isClaude = (name, email = '') => NAME.test(name.trim()) || EMAIL.test(email.trim());

/**
 * The lines of a commit's message or a description that credit Claude. One
 * that only speaks of it isn't one.
 *
 * @param {string|null|undefined} text
 * @returns {string[]}
 */
function creditsIn(text) {
  return (text ?? '')
    .split(/\r?\n/)
    .filter((line) => {
      const trailer = TRAILER.exec(line);
      return FOOTER.test(line) || (trailer !== null && isClaude(trailer[1], trailer[2]));
    })
    .map((line) => line.trim());
}

/**
 * What credits Claude in some commits.
 *
 * @param {string} log git log's, in the format of FORMAT
 * @returns {{ commits: number, found: string[] }} how many commits there are,
 *   and what was found, each as it's said to a person
 */
function creditsInLog(log) {
  const commits = log.split('\x1e').filter((one) => one.trim());
  const found = commits.flatMap((one) => {
    const [id, author, authorEmail, committer, committerEmail, message] = one.trimStart().split('\x1f');
    const which = `${id.slice(0, 7)} (${message.split('\n')[0]})`;
    return [
      ...(isClaude(author, authorEmail) ? [`${which}: its author is ${author} <${authorEmail}>`] : []),
      ...(isClaude(committer, committerEmail) ? [`${which}: its committer is ${committer} <${committerEmail}>`] : []),
      ...creditsIn(message).map((line) => `${which}: ${line}`),
    ];
  });
  return { commits: commits.length, found };
}

// A commit's id, author, committer and message, apart by what none of them has.
const FORMAT = '%H%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1f%B%x1e';

/**
 * git, in this folder.
 *
 * @param {...string} args
 * @returns {string} what it printed
 */
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/**
 * Looks, says what it found, and fails if that's anything.
 *
 * @throws {Error} if there's nothing to look at: a pull request always has a
 *   commit, so then it's looking in the wrong place
 */
function main() {
  const at = process.argv.indexOf('--pull-request');
  const request = at === -1 ? null : JSON.parse(fs.readFileSync(process.argv[at + 1], 'utf8')).pull_request;
  const from = request ? request.base.sha : git('merge-base', 'origin/master', 'HEAD').trim();
  const { commits, found } = creditsInLog(git('log', `--format=${FORMAT}`, `${from}..${request?.head.sha ?? 'HEAD'}`));
  if (request && !commits) throw new Error('No commit of the pull request is here to look at.');
  if (request) {
    found.push(...creditsIn(request.title).map((line) => `the title: ${line}`));
    found.push(...creditsIn(request.body).map((line) => `the description: ${line}`));
  }
  if (!found.length) {
    console.log(
      `ok: nothing credits Claude in ${commits} commit${commits === 1 ? '' : 's'}${request ? ', the title and the description' : ''}`,
    );
    return;
  }
  console.log(`Claude is credited, and isn't to be (BUILDING.md: How a change gets into master):`);
  for (const one of found) console.log(`- ${one}`);
  console.log('In a commit: take the line out of its message (git commit --amend, or git rebase -i), and push again.');
  if (request)
    console.log('In the title or the description: edit it on GitHub, and the checks run again by themselves.');
  process.exitCode = 1;
}

module.exports = { creditsIn, creditsInLog };

if (require.main === module) main();

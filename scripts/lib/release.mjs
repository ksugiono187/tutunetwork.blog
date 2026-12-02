import { execFileSync } from 'node:child_process';

export function resolveBuildCommit(env = process.env, readGit = () => execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) {
  // workflow_run's GITHUB_SHA can point at a different revision than the checkout.
  if (/^[a-f0-9]{40}$/i.test(env.CF_PAGES_COMMIT_SHA ?? '')) return env.CF_PAGES_COMMIT_SHA.toLowerCase();
  try {
    const commit = readGit();
    if (/^[a-f0-9]{40}$/i.test(commit)) return commit.toLowerCase();
  } catch { /* Source archives may not contain .git. */ }
  return /^[a-f0-9]{40}$/i.test(env.GITHUB_SHA ?? '') ? env.GITHUB_SHA.toLowerCase() : null;
}

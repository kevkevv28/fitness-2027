// Run from the FORM repository root. Never print credentials or file contents.
// This is a local development checkpoint, not a production security audit.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { loadEnv } from 'vite';

let failures = 0;
const pass = message => console.log('PASS — ' + message);
const fail = message => { failures++; console.error('FAIL — ' + message); };
const check = (condition, yes, no) => condition ? pass(yes) : fail(no);
const git = (...args) => spawnSync('git', args, { encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
const approvedNames = new Set(['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']);
const localKeyValues = new Set();

if (!existsSync('.env.local')) fail('Missing .env.local. Restore the local configuration, without sharing any values.');
for (const mode of ['development', 'production']) {
  try {
    const env = loadEnv(mode, process.cwd(), 'VITE_');
    const unexpected = Object.keys(env).filter(name => !approvedNames.has(name));
    check(unexpected.length === 0, mode + ': only approved VITE_ variables are present',
      mode + ': unexpected VITE_ variable names; review all Vite environment files locally.');
    let urlOk = false;
    try {
      const url = new URL(env.VITE_SUPABASE_URL);
      urlOk = url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname) &&
        url.port === '15321' && !url.username && !url.password && !url.search && !url.hash &&
        (url.pathname === '/' || !url.pathname);
    } catch {}
    check(urlOk, mode + ': endpoint is the FORM local API on port 15321',
      mode + ': endpoint is missing, nonlocal, or not on FORM port 15321.');
    const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';
    const keyOk = /^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key) &&
      !/replace|placeholder|your[_-]?key/i.test(key);
    if (keyOk) localKeyValues.add(key);
    check(keyOk, mode + ': publishable-key format recognized (value hidden)',
      mode + ': publishable key is missing or has an unexpected format.');
  } catch {
    fail(mode + ': environment could not be loaded.');
  }
}

const repo = git('rev-parse', '--is-inside-work-tree');
if (repo.status !== 0 || repo.stdout.trim() !== 'true') {
  fail('Run this script from the Git repository root.');
} else {
  const privateEnvIgnored = git('check-ignore', '--no-index', '--quiet', '--', '.env.local');
  check(privateEnvIgnored.status === 0, '.env.local is ignored by Git', '.env.local is not covered by Git ignore rules.');
  const exampleIgnored = git('check-ignore', '--no-index', '--quiet', '--', '.env.example');
  check(exampleIgnored.status === 1, '.env.example can be tracked', '.env.example is ignored or could not be checked.');
  try {
    const example = readFileSync('.env.example', 'utf8');
    check(![...localKeyValues].some(value => example.includes(value)),
      '.env.example does not contain the configured local key',
      '.env.example contains the configured local key; replace it with a placeholder.');
  } catch {
    fail('.env.example is missing or unreadable.');
  }

  const tracked = git('ls-files', '-z', '--cached');
  if (tracked.status !== 0) {
    fail('Could not inspect the Git index.');
  } else {
    const files = tracked.stdout.split('\0').filter(Boolean);
    const forbidden = files.filter(file =>
      (file !== '.env.example' && /(^|\/)\.env(?:$|\.)/i.test(file)) ||
      /\.local$/i.test(file) ||
      /(^|\/)(private|node_modules|dist)(\/|$)/i.test(file) ||
      /(^|\/)form-2027-backup-.*\.json$/i.test(file) ||
      /^supabase\/\.(temp|branches)(\/|$)/i.test(file)
    );
    check(forbidden.length === 0, 'No private environment, backup or generated paths in the Git index',
      'Private or generated paths found in the Git index. Review git status and remove them from tracking before committing.');
  }

  // Git searches the index, not untracked files. Output matched paths only,
  // never matched lines or credentials. This is deliberately a limited scan.
  const pattern = 'sb_secret_[A-Za-z0-9_-]{16,}|eyJ[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}|-----BEGIN (RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----';
  const scan = git('grep', '--cached', '-l', '-I', '-E', '-e', pattern, '--', '.');
  if (scan.status === 1) pass('No common secret or JWT patterns found in indexed text files');
  else if (scan.status === 0) {
    fail('Possible secret or JWT in indexed text files. Review these file paths locally (false positives are possible):');
    for (const file of scan.stdout.trim().split(/\r?\n/)) if (file) console.error('  ' + file);
  } else fail('Git secret-pattern scan could not run.');
}
console.log(failures ? 'PHASE 2 ENV CHECK FAILED — ' + failures + ' issue(s).' :
  'PHASE 2 ENV CHECK PASSED — limited local checks only.');
process.exitCode = failures ? 1 : 0;

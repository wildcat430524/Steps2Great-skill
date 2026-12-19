import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { exportProject } from '../_build/export-project.mjs';

const skill = fileURLToPath(new URL('..', import.meta.url));
const run = (path, args = [], cwd = skill) => execFileSync(process.execPath, [path, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const digest = (body) => createHash('sha256').update(body).digest('hex');

test('standalone project is portable, complete, and protects existing learner files', () => {
  const temp = mkdtempSync(join(tmpdir(), 's2g-project-'));
  try {
    const root = join(temp, 'workspace');
    const init = join(skill, 'scripts/init-workspace.mjs');
    run(init, ['--root', root, '--standalone', '--dry']);
    assert.equal(existsSync(root), false);
    run(init, ['--root', root, '--standalone']);
    const manifest = JSON.parse(readFileSync(join(skill, 'assets/project/manifest.json')));
    for (const [rel, expected] of Object.entries(manifest.files)) {
      assert.equal(digest(readFileSync(join(root, rel))), expected, rel);
    }
    assert.equal(readFileSync(join(root, '我的学习/00-学习档案.md'), 'utf8'), readFileSync(join(root, '模板/学习档案模板.md'), 'utf8'));
    run(join(root, '_tools/check.mjs'), ['--quiet'], root);
    run(join(root, '_tools/setup-agents.mjs'), ['--check'], root);
    run(join(root, '_tools/validate-state.mjs'), [], root);
    run(join(root, '_tools/validate-state.mjs'), ['--fixtures', 'tests/fixtures'], root);
    run(join(root, 'tools/materials.mjs'), ['list', '--root', root], root);
    run(join(root, 'tools/behavior-eval.mjs'), ['--help'], root);
    run(join(root, 'tests/progress-view.test.mjs'), [], root);
    assert.ok(existsSync(join(root, 'package-lock.json')));
    for (const rel of ['我的学习/00-学习档案.md', '我的学习/我的规则.md', '资料/README.md', 'AGENTS.md']) {
      const body = readFileSync(join(root, rel), 'utf8') + '\n<!-- keep private change -->\n';
      writeFileSync(join(root, rel), body);
    }
    const before = new Map(['我的学习/00-学习档案.md', '我的学习/我的规则.md', '资料/README.md', 'AGENTS.md'].map(rel => [rel, readFileSync(join(root, rel), 'utf8')]));
    run(init, ['--root', root, '--standalone', '--force']);
    run(init, ['--root', root, '--force']);
    assert.equal(JSON.parse(readFileSync(join(root, '.steps2great.json'))).workspaceMode, 'standalone');
    run(join(skill, 'scripts/update.mjs'), ['--root', root]);
    for (const [rel, body] of before) assert.equal(readFileSync(join(root, rel), 'utf8'), body);

    // Simulate a new release without mutating the installed skill or upstream.
    const release = join(temp, 'release');
    mkdirSync(release);
    cpSync(join(skill, 'scripts'), join(release, 'scripts'), { recursive: true });
    cpSync(join(skill, 'assets'), join(release, 'assets'), { recursive: true });
    cpSync(join(skill, 'package.json'), join(release, 'package.json'));
    const rel = '协议/05_对话导入.md';
    const next = readFileSync(join(release, 'assets/project', rel), 'utf8') + '\n<!-- new release -->\n';
    writeFileSync(join(release, 'assets/project', rel), next);
    manifest.files[rel] = digest(next);
    writeFileSync(join(release, 'assets/project/manifest.json'), JSON.stringify(manifest));
    const checkOut = run(join(release, 'scripts/update.mjs'), ['--root', root, '--check']);
    assert.ok(checkOut.includes(`将更新 ${rel}`), 'standalone --check should list files to update');
    assert.equal(checkOut.includes('脚手架无需更新'), false, 'standalone --check must not claim no updates when files changed');
    assert.notEqual(readFileSync(join(root, rel), 'utf8'), next);
    const applyOut = run(join(release, 'scripts/update.mjs'), ['--root', root]);
    assert.ok(applyOut.includes(`更新 ${rel}`), 'standalone update should list updated files');
    assert.equal(applyOut.includes('脚手架无需更新'), false, 'standalone update must not claim no updates when files changed');
    assert.equal(readFileSync(join(root, rel), 'utf8'), next);
    for (const [rel, body] of before) assert.equal(readFileSync(join(root, rel), 'utf8'), body);
    const newer = next + '\n<!-- further release -->\n';
    writeFileSync(join(release, 'assets/project', rel), newer);
    manifest.files[rel] = digest(newer);
    writeFileSync(join(release, 'assets/project/manifest.json'), JSON.stringify(manifest));
    const corrupt = Object.keys(manifest.files).at(-1);
    writeFileSync(join(release, 'assets/project', corrupt), 'corrupted resource');
    const anchorBefore = readFileSync(join(root, '.steps2great.json'), 'utf8');
    assert.throws(() => run(join(release, 'scripts/update.mjs'), ['--root', root]));
    assert.equal(readFileSync(join(root, rel), 'utf8'), next, 'failed validation must not partially update framework');
    assert.equal(readFileSync(join(root, '.steps2great.json'), 'utf8'), anchorBefore);
    const light = join(temp, 'light');
    run(init, ['--root', light]);
    assert.equal(existsSync(join(light, 'AGENTS.md')), false);
    assert.equal(existsSync(join(light, '我的学习/00-学习档案.md')), true);
    const privateNotes = ['我的学习/README.md', '资料/README.md'];
    for (const rel of privateNotes) writeFileSync(join(light, rel), 'PRIVATE NOTES: ' + rel);
    const lightAnchor = readFileSync(join(light, '.steps2great.json'), 'utf8');
    run(join(skill, 'scripts/update.mjs'), ['--root', light, '--check']);
    assert.equal(readFileSync(join(light, '.steps2great.json'), 'utf8'), lightAnchor);
    run(join(skill, 'scripts/update.mjs'), ['--root', light]);
    for (const rel of privateNotes) assert.equal(readFileSync(join(light, rel), 'utf8'), 'PRIVATE NOTES: ' + rel);
    run(init, ['--root', light, '--standalone']);
    for (const rel of privateNotes) assert.equal(readFileSync(join(light, rel), 'utf8'), 'PRIVATE NOTES: ' + rel);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('native StepsToGreat projects keep their own framework until explicit standalone adoption', () => {
  const root = mkdtempSync(join(tmpdir(), 's2g-native-'));
  try {
    const init = join(skill, 'scripts/init-workspace.mjs');
    const update = join(skill, 'scripts/update.mjs');
    const marker = join(root, '.steps2great.json');
    const args = ['--root', root];
    const profile = join(root, '我的学习/00-学习档案.md');
    const agents = join(root, 'AGENTS.md');
    const protocol = join(root, '协议/00_导师协议.md');
    const notes = join(root, '我的学习/README.md');
    mkdirSync(join(root, '我的学习'));
    mkdirSync(join(root, '协议'));
    writeFileSync(agents, '# Engineering handbook');
    writeFileSync(profile, 'Private progress');
    writeFileSync(protocol, 'Local protocol');
    assert.throws(() => run(update, args));
    assert.equal(existsSync(notes), false);
    assert.equal(existsSync(join(root, '资料')), false);
    writeFileSync(agents, '# StepsToGreat · 导师协议入口');
    for (const result of [run(init, [...args, '--force']), run(update, [...args, '--check']), run(update, args)]) {
      assert.match(result, /独立项目/);
      assert.doesNotMatch(result, /还没初始化|空模板/);
    }
    assert.equal(existsSync(marker), false);
    assert.equal(existsSync(notes), false);
    assert.equal(existsSync(join(root, '资料')), false);
    run(init, [...args, '--standalone']);
    assert.equal(JSON.parse(readFileSync(marker)).workspaceMode, 'standalone');
    run(update, args);
    assert.equal(readFileSync(profile, 'utf8'), 'Private progress');
    assert.equal(readFileSync(protocol, 'utf8'), 'Local protocol');
    assert.equal(readFileSync(agents, 'utf8'), '# StepsToGreat · 导师协议入口');
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('repeated light initialization retains workspace metadata and rejects invalid markers before writing', () => {
  const root = mkdtempSync(join(tmpdir(), 's2g-marker-'));
  try {
    const init = join(skill, 'scripts/init-workspace.mjs');
    const update = join(skill, 'scripts/update.mjs');
    const marker = join(root, '.steps2great.json');
    const args = ['--root', root];
    for (const value of ['{', 'null', '{"version":1,"skill":"another"}']) {
      writeFileSync(marker, value);
      assert.throws(() => run(init, [...args, '--force']));
      assert.throws(() => run(update, args));
      assert.equal(readFileSync(marker, 'utf8'), value);
      assert.equal(existsSync(join(root, '我的学习')), false);
    }
    const metadata = { skill: 'steps2great', version: 1, initializedAt: '2026-08-01', custom: { tag: 'keep' } };
    writeFileSync(marker, '\uFEFF' + JSON.stringify(metadata));
    run(update, [...args, '--check']);
    assert.equal(readFileSync(marker, 'utf8'), '\uFEFF' + JSON.stringify(metadata));
    run(init, [...args, '--force']);
    const profile = join(root, '我的学习/00-学习档案.md');
    writeFileSync(profile, 'In progress');
    assert.doesNotMatch(run(init, args), /已初始化为空模板/);
    run(update, args);
    const saved = JSON.parse(readFileSync(marker));
    assert.equal(saved.initializedAt, metadata.initializedAt);
    assert.deepEqual(saved.custom, metadata.custom);
    assert.equal(readFileSync(profile, 'utf8'), 'In progress');
    writeFileSync(join(root, '.stg-initializing'), '');
    assert.throws(() => run(init, [...args, '--standalone']));
    assert.throws(() => run(update, args));
    assert.deepEqual(JSON.parse(readFileSync(marker)), saved);
    assert.equal(existsSync(join(root, 'AGENTS.md')), false);
    assert.doesNotMatch(run(update, ['--self', '--check'], root), /工作区  ：/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('DSH spaces keep their localized home and client entries during init and framework updates', () => {
  const root = mkdtempSync(join(tmpdir(), 's2g-dsh-'));
  try {
    const protocol = '协议/00_导师协议.md';
    const home = '# My learning space\n';
    const old = '# Earlier protocol\n';
    const profile = '# Saved learner profile\n';
    const anchor = {
      version: 1, skill: 'steps2great', workspaceMode: 'standalone', scaffold: 'dsh',
      projectFiles: { 'README.md': digest(home), [protocol]: digest(old) },
    };
    const marker = join(root, '.steps2great.json');
    mkdirSync(join(root, '协议'));
    mkdirSync(join(root, '我的学习'));
    writeFileSync(join(root, protocol), old);
    writeFileSync(join(root, 'README.md'), home);
    writeFileSync(join(root, '我的学习/00-学习档案.md'), profile);
    writeFileSync(marker, JSON.stringify(anchor));
    const update = join(skill, 'scripts/update.mjs');
    const check = run(update, ['--root', root, '--check']);
    assert.doesNotMatch(check, /将更新 (?:\.agents\/|README\.md|CLAUDE\.md)/);
    assert.equal(readFileSync(marker, 'utf8'), JSON.stringify(anchor));
    run(join(skill, 'scripts/init-workspace.mjs'), ['--root', root, '--force']);
    assert.equal(readFileSync(join(root, protocol), 'utf8'), old);
    run(update, ['--root', root]);
    const saved = JSON.parse(readFileSync(marker));
    assert.equal(saved.scaffold, 'dsh');
    assert.equal(saved.projectFiles['README.md'], digest(home));
    assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), home);
    assert.equal(readFileSync(join(root, '我的学习/00-学习档案.md'), 'utf8'), profile);
    for (const file of ['.agents/rules/00-steps-to-great.md', '.cursor/rules/00-steps-to-great.mdc', 'CLAUDE.md', 'GEMINI.md']) {
      assert.equal(existsSync(join(root, file)), false, file);
      assert.equal(Object.hasOwn(saved.projectFiles, file), false, file);
    }
    for (const file of [protocol, 'AGENTS.md', '.dsh/README.md']) {
      const expected = readFileSync(join(skill, 'assets/project', file));
      assert.deepEqual(readFileSync(join(root, file)), expected);
      assert.equal(saved.projectFiles[file], digest(expected));
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('exported project uses reusable rule templates without learner preferences or progress', () => {
  const temp = mkdtempSync(join(tmpdir(), 's2g-export-'));
  try {
    const upstream = join(temp, 'upstream');
    cpSync(join(skill, 'assets/project'), upstream, { recursive: true });
    for (const rel of ['我的学习/我的规则.md', '我的学习/我的规则.en.md', '我的学习/00-学习档案.md']) {
      writeFileSync(join(upstream, rel), 'PRIVATE LEARNER DATA');
    }
    const output = join(temp, 'output');
    exportProject(upstream, output);
    for (const language of ['', '.en']) {
      assert.equal(readFileSync(join(output, `我的学习/我的规则${language}.md`), 'utf8'),
        readFileSync(join(upstream, `模板/我的规则${language}.md`), 'utf8'));
    }
    assert.equal(existsSync(join(output, '我的学习/00-学习档案.md')), false);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

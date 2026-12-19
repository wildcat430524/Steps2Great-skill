import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';

const hash = (body) => createHash('sha256').update(body).digest('hex');

// Original StepsToGreat projects have no Skill marker. Require the same three
// files as the workbench so an unrelated AGENTS.md is never enough.
export function inspectWorkspace(root) {
  const anchorPath = join(root, '.steps2great.json');
  if (existsSync(join(root, '.stg-initializing'))) {
    throw new Error('学习空间尚未完成初始化，请检查 .stg-initializing。');
  }
  if (!existsSync(anchorPath)) {
    const files = ['我的学习/00-学习档案.md', '协议/00_导师协议.md', 'AGENTS.md'];
    const native = files.every(rel => statSync(join(root, rel), { throwIfNoEntry: false })?.isFile())
      && /Steps(?:To|2)Great/i.test(readFileSync(join(root, 'AGENTS.md'), 'utf8'));
    return { anchorPath, anchor: null, native };
  }
  let anchor;
  try {
    anchor = JSON.parse(readFileSync(anchorPath, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`无法解析 ${anchorPath}：${error.message}`);
  }
  if (anchor?.version !== 1 || anchor.skill !== 'steps2great') {
    throw new Error(`无法识别工作区标记：${anchorPath}`);
  }
  return { anchorPath, anchor, native: false };
}

// DSH supplies a localized home page and deliberately omits other AI clients'
// entry files. Keep this selection aligned with dsh-stg's learning-scaffold.js.
const otherClients = new Set(['CLAUDE.md', 'CODEBUDDY.md', 'GEMINI.md', 'QWEN.md', 'WARP.md']);
function excludedFromDsh(rel) {
  const [top] = rel.split('/');
  return rel === 'README.md' || (top.startsWith('.') && top !== '.dsh') || otherClients.has(top);
}

// Upgrades only replace files whose recorded content is still intact.
export function syncProject(skill, root, { update = false, dry = false, anchor = {} } = {}) {
  const assets = join(skill, 'assets/project');
  const manifest = JSON.parse(readFileSync(join(assets, 'manifest.json'), 'utf8'));
  const managed = { ...anchor.projectFiles };
  const changed = [], conflicts = [];
  // Verify every resource before updating any existing project file.
  const resources = Object.entries(manifest.files).map(([rel, expected]) => {
    const source = readFileSync(join(assets, rel));
    if (hash(source) !== expected) throw new Error('项目资源指纹不符：' + rel);
    return { rel, expected, source };
  });
  const profileSource = readFileSync(join(assets, '模板/学习档案模板.md'));
  for (const { rel, expected, source } of resources) {
    if (anchor.scaffold === 'dsh' && excludedFromDsh(rel)) continue;
    const dest = join(root, rel);
    const current = existsSync(dest) ? hash(readFileSync(dest)) : null;
    // Rules and learner materials are assets, never upgrade targets.
    const preserved = rel.startsWith('我的学习/') || rel.startsWith('资料/');
    if (current !== null) {
      if (current === expected) { managed[rel] = expected; continue; }
      if (!update || preserved || current !== anchor.projectFiles?.[rel]) {
        conflicts.push(rel);
        continue;
      }
    }
    changed.push(rel);
    managed[rel] = expected;
    if (!dry) {
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, source);
    }
  }
  // A fresh profile is a template, not an upstream learner's progress.
  const profile = join(root, '我的学习/00-学习档案.md');
  if (!existsSync(profile)) {
    changed.push('我的学习/00-学习档案.md');
    if (!dry) {
      mkdirSync(dirname(profile), { recursive: true });
      writeFileSync(profile, profileSource);
    }
  }
  if (!dry) mkdirSync(join(root, '我的学习/学科'), { recursive: true });
  console.log(`独立项目：${changed.length} 个文件${dry ? '将写入' : '已写入'}；${conflicts.length} 个已有差异文件保留。`);
  for (const rel of conflicts) console.log('  保留 ' + rel);
  return { projectFiles: managed, conflicts, changed };
}

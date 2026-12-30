import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const checkOnly = process.argv.includes('--check');
const manifestPath = join(root, 'src', 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

if (!manifest.target || !Array.isArray(manifest.modules) || !manifest.modules.length) {
  throw new Error('src/manifest.json inválido.');
}

const parts = manifest.modules.map((entry) => readFileSync(join(root, 'src', entry.file), 'utf8'));
const assembled = parts.join('\n');
const targetPath = join(root, manifest.target);
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

if (checkOnly) {
  const current = readFileSync(targetPath, 'utf8');
  if (current !== assembled) {
    console.error(`Divergência entre src/ e ${manifest.target}. Revise o diff antes de remontar o núcleo.`);
    process.exit(1);
  }
  console.log(`Build íntegro · ${manifest.modules.length} módulos em src/ == ${manifest.target} (${sha(assembled).slice(0, 12)}).`);
} else {
  if (readFileSync(targetPath,'utf8') !== assembled) {
    const base = execFileSync('git',['show','HEAD:core/main.js'],{encoding:'utf8',maxBuffer:16000000});
    if (base !== readFileSync(targetPath,'utf8')) {
      throw new Error('Há alterações locais em core/main.js. Preserve-as antes de remontar o núcleo.');
    }
  }
  writeFileSync(targetPath, assembled, 'utf8');
  execFileSync(process.execPath, ['-c', targetPath], { stdio: 'inherit' });
  console.log(`Gerado ${manifest.target} a partir de ${manifest.modules.length} módulos (${Buffer.byteLength(assembled, 'utf8')} bytes, sha256:${sha(assembled).slice(0, 12)}).`);
}

import { strict as assert } from 'node:assert';

// Preserva as fronteiras existentes. Recusa divisões ambíguas ou alteradas.
export function separar(core, partes) {
  let inicio = 0;
  const resultado = [];
  for (let i = 1; i < partes.length; i++) {
    const fim = partes[i-1].slice(-120);
    const marca = fim + '\n' + partes[i].slice(0,120);
    const pos = core.indexOf(marca);
    assert(pos >= 0 && pos === core.lastIndexOf(marca) && pos + fim.length > inicio,
      'Fronteira de módulo alterada ou ambígua. Reconcilie src/ e core/main.js antes de publicar.');
    resultado.push(core.slice(inicio, pos + fim.length));
    inicio = pos + fim.length + 1;
  }
  resultado.push(core.slice(inicio));
  assert(resultado.join('\n') === core, 'A divisão em módulos alteraria o núcleo.');
  return resultado;
}

export function modulos(ler) {
  const manifest = JSON.parse(ler('src/manifest.json'));
  assert(manifest.target === 'core/main.js' && manifest.modules.length, 'Manifesto de módulos inválido');
  const paths = manifest.modules.map(m => 'src/' + m.file);
  assert(new Set(paths).size === paths.length, 'Módulo duplicado');
  return { paths, partes: paths.map(ler) };
}

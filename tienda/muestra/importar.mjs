import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const tienda = fileURLToPath(new URL('../', import.meta.url));
const leer = ruta => readFileSync(new URL(ruta, import.meta.url));
const ejecutar = (comando, args, input) =>
  execFileSync(comando, args, { cwd: tienda, encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'inherit'] }).trim();

function validar(productos) {
  const variantes = productos.flatMap(p => p.variantes);
  const alias = new Set();
  const codigos = new Set();
  if (productos.length !== 15 || variantes.length !== 33) throw Error('Muestra incompleta');
  const disenos = new Set(productos.map(p => p.codigo));
  if (disenos.size !== 15 || productos.some(p => !/^DEM-[A-Z0-9-]+$/.test(p.codigo) || !p.variantes.length))
    throw Error('Diseño de muestra inválido o repetido');
  for (const v of variantes) {
    if (!/^CJ[A-Z]{1,2}[0-9]{3}$/.test(v.codigo) || codigos.has(v.codigo)
      || !/^CJ-0(0[1-9]|[12][0-9]|3[0-3])$/.test(v.anterior) || alias.has(v.anterior))
      throw Error('Referencia inválida o duplicada: ' + v.codigo);
    codigos.add(v.codigo);
    alias.add(v.anterior);
    const foto = leer('fotos/' + v.codigo + '.jpg');
    if (createHash('sha256').update(foto).digest('hex') !== v.sha256)
      throw Error('Foto diferente a la registrada: ' + v.codigo);
  }
}

export function comprobarDestino(entorno, base) {
  if (!['dev','test'].includes(entorno) || ![undefined,'development','test'].includes(process.env.NODE_ENV)
      || process.env.DOCKER_HOST || process.env.DOCKER_CONTEXT
      || (base !== 'colon' && !(entorno === 'test' && /^cj056_[a-f0-9]{12}$/.test(base))))
    throw Error('Destino de muestra no permitido');
  if (ejecutar('docker', ['context','show']) !== 'desktop-linux') throw Error('Se requiere Docker Desktop local');
  const id = ejecutar('./entorno', [entorno,'ps','-q','db']);
  if (!id) throw Error('Iniciá la base local antes de cargar la muestra');
  const db = JSON.parse(ejecutar('docker', ['inspect', '--format',
    '{"proyecto":{{json (index .Config.Labels "com.docker.compose.project")}},' +
    '"servicio":{{json (index .Config.Labels "com.docker.compose.service")}},' +
    '"montajes":{{json .Mounts}}}',id]));
  if (db.proyecto !== 'colon-' + entorno || db.servicio !== 'db' ||
      !db.montajes.some(m => m.Destination === '/var/lib/postgresql/data' && m.Name === db.proyecto + '_pgdata'))
    throw Error('Proyecto o volumen inesperado');

  return id;
}

export function cargar(entorno, base, productos = JSON.parse(leer('piezas.json'))) {
  const id = comprobarDestino(entorno, base);
  validar(productos);
  // Usar el mismo contenedor verificado. El JSON viaja por stdin como datos de COPY.
  const sql = leer('importar.sql').toString().replace('-- DATOS', Buffer.from(JSON.stringify(productos)).toString('base64'));
  console.log(ejecutar('docker', ['exec','-i',id,'psql','-XqAt','-v','ON_ERROR_STOP=1',
    '-U','cj_migrador','-d',base], sql));
}

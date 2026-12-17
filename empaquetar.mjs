import { readFileSync, writeFileSync } from 'node:fs';

const local = path => new URL(path, import.meta.url);
const source = readFileSync(local('index.html'), 'utf8');
const catalog = readFileSync(local('catalogo.js'), 'utf8');
const tag = '<script src="catalogo.js"></script>';
if (!source.includes(tag)) throw new Error('Falta el catálogo en index.html');
const embedded = source.replace(tag, () => `<script>${catalog}</script>`);
const standalone = embedded.replace(/(?:generated_images|marca)\/[\w-]+\.(?:png|jpg)/g, path =>
  'data:image/' + (path.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + readFileSync(local(path)).toString('base64')
);
writeFileSync(local('Colon-Joyas.html'), standalone);

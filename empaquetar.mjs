import { readFileSync, writeFileSync } from 'node:fs';

const local = path => new URL(path, import.meta.url);
const source = readFileSync(local('index.html'), 'utf8');
const standalone = source.replace(/(?:generated_images|marca)\/[\w-]+\.png/g, path =>
  'data:image/png;base64,' + readFileSync(local(path)).toString('base64')
);
writeFileSync(local('Colon-Joyas.html'), standalone);

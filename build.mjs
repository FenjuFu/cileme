import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const page = readFileSync('index.html', 'utf8');
const catalogueTag = '<script type="application/json" id="rights-catalogue">';
const start = page.indexOf(catalogueTag);
if (start === -1) throw new Error('Missing workplace rights catalogue');
const jsonStart = start + catalogueTag.length;
const jsonEnd = page.indexOf('</script>', jsonStart);
const catalogue = JSON.parse(page.slice(jsonStart, jsonEnd));

mkdirSync('public', { recursive: true });
writeFileSync('public/index.html', page);
writeFileSync('public/workplace-rights.json', JSON.stringify(catalogue, null, 2) + '\n');

import ejs from 'ejs';
import fs from 'node:fs';
import path from 'node:path';

const pages = ['index']; // add 'about', etc. for more pages

fs.rmSync('docs', { recursive: true, force: true });
fs.mkdirSync('docs', { recursive: true });

if (fs.existsSync('static')) {
  fs.cpSync('static', 'docs', { recursive: true });
}

for (const name of pages) {
  const html = await ejs.renderFile(path.join('views', `${name}.ejs`), {});
  fs.writeFileSync(path.join('docs', `${name}.html`), html);
}

console.log('Build complete');
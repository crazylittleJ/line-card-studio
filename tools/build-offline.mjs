// Use only Node built-ins. Keep the offline build in sync with the GitHub Pages source.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file, encoding = 'utf8') => readFile(join(root, 'docs', file), encoding);
const image = await read('coast.jpg', 'base64');
const css = await read('style.css');
let html = (await read('index.html'))
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + css + '\n</style>')
  .replace(' src="coast.jpg"', '')
  .replace('id="art" src="coast.jpg"', 'id="art" src="data:image/jpeg;base64,' + image + '"');
for (const name of ['zip', 'editor', 'app']) {
  const script = await read(name + '.js');
  assert(!/<\/script/i.test(script), 'Inline script contains an HTML end tag');
  const tag = '<script src="' + name + '.js"></script>';
  assert(html.includes(tag), 'Missing script ' + name);
  html = html.replace(tag, () => '<script>\n' + script + '\n</script>');
}
assert(!html.includes('src="coast.jpg"') && html.includes('src="data:image/jpeg;base64,'));
await mkdir(join(root, 'build'), {recursive: true});
await writeFile(join(root, 'build', 'LINE-Card-Studio.html'), html, 'utf8');
console.log('Built build/LINE-Card-Studio.html');

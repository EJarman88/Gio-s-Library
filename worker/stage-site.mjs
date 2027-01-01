// Stage only public frontend assets for Cloudflare Workers Static Assets.
import { mkdirSync, rmSync, copyFileSync, lstatSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const worker = dirname(fileURLToPath(import.meta.url));
const root = resolve(worker, '..');
const output = join(worker, 'public-site');
const files = [
  'catalog-data.mjs','gio-catalog.js','story-sound.js','estate.js','voices.js','valley.js','wing.js','theme-windows.js','assets/valley.jpg','models/gio.glb',
  'realms/fireside/vendor/GLTFLoader.js','realms/fireside/seated.js',
  ...['forest','mountain','space','treehouse','underwater'].flatMap(name=>
    ['thumb','panorama'].map(kind=>'realms/fireside/assets/'+name+'-'+kind+'.jpg')),
  'lounge/index.html','lounge/lounge.js','lounge/live.js','lounge/games.js','lounge/bar.js','lounge/counter.js','lounge/estate-room.js','lounge/room.js','lounge/walk.js','lounge/saloon-games.js',
  'family-gallery.js','family-frames.js','index.html','gio-vr.js','gio-house.js','config.js','books.js','culdesac.js','gio-auth.js','gio-scenes.js','gio-words.js',
  'admin/index.html','admin/household.js','authors/index.html','bank/index.html','room/index.html','household.css','household.js','rooms/index.html','story/index.html',
  'realms/fireside/index.html','realms/fireside/realm.js','realms/fireside/spatial.js',
  'realms/fireside/depth.js','realms/fireside/living.js','realms/fireside/assets/rain-panorama.jpg','realms/fireside/assets/beach-panorama.jpg','realms/fireside/assets/garden-panorama.jpg','realms/fireside/styles.css','realms/fireside/assets/fireside-panorama.jpg',
  'realms/fireside/vendor/three.min.js','realms/fireside/vendor/LICENSE.txt',
];
// Fail before altering output if an allowlisted source is missing or a symlink.
for (const path of files) {
  if (!lstatSync(join(root,path)).isFile()) throw new Error('Expected public file: '+path);
}
rmSync(output,{recursive:true,force:true});
for (const path of files) {
  const destination=join(output,path);
  mkdirSync(dirname(destination),{recursive:true});
  copyFileSync(join(root,path),destination);
}
console.log('Staged '+files.length+' public website files; API source and credentials excluded.');


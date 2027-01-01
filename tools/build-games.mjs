// Rebuilds the GAMES block in rooms/index.html from games/*.html.
// Usage: node tools/build-games.mjs
// Existing games already in the block (pinball, claw, hoops, monster) are kept as they are.
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const roomsPath = path.join(root, 'rooms/index.html');
const src = fs.readFileSync(roomsPath, 'utf8');
const a = src.indexOf('/*GAMES_START*/'), b = src.indexOf('/*GAMES_END*/');
if (a < 0 || b < 0) throw new Error('GAMES markers not found');
const block = src.slice(a + '/*GAMES_START*/'.length, b);
const m = block.match(/^\s*var GAMES=([\s\S]*?);?\s*$/);
if (!m) throw new Error('cannot parse GAMES block');
const games = JSON.parse(m[1]);

const SHIM = "<script>(function(){var cache=[];window.addEventListener('message',function(e){var m=e.data;if(m&&m.gio==='peers')cache=m.list||[];});var room={presence:function(p){parent.postMessage({gio:'pres',p:p},'*');return Promise.resolve();},peers:function(){return cache;},on:function(){return function(){};},emit:function(){return Promise.resolve();}};window.claude={use:function(n){return Promise.resolve(n==='room'?room:null);}};})();<\/script>";
const NEW = { bookman: 'bookman.html', shelfinvaders: 'shelfinvaders.html', deweykong: 'deweykong.html', shelffighter: 'shelffighter.html' };
for (const [key, file] of Object.entries(NEW)) {
  let html = fs.readFileSync(path.join(root, 'games', file), 'utf8');
  if (html.includes('<!--')) throw new Error(file + ' contains an HTML comment opener');
  html = html.replace('<head>', '<head>' + SHIM);
  games[key] = html;
}
let json = JSON.stringify(games, null, 1);
json = json.replace(/<\//g, '<\\/').replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const out = src.slice(0, a) + '/*GAMES_START*/var GAMES=' + json + ';' + src.slice(b);
fs.writeFileSync(roomsPath, out);
console.log('games:', Object.keys(games).join(', '), '| bytes', out.length);

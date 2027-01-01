// Run from repository root: node tests/library-books.cjs
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('books.js','utf8'),c);
vm.runInContext(fs.readFileSync('black-books.js','utf8'),c);
const books=c.BOOKS;
const classics=Object.values(books).filter(b=>b.source);
assert.equal(classics.length,10);
for(const b of classics){
  assert(b.author&&b.year<1927&&b.source.startsWith('https://www.gutenberg.org/ebooks/'));
  assert(b.ch.every(ch=>ch.t&&ch.p.length&&ch.p.every(p=>typeof p==='string'&&p.length)));
  assert(b.quiz.length>=3);
  for(const q of b.quiz){assert(q.o.length===4&&Number.isInteger(q.a)&&q.a>=0&&q.a<4);assert(b.ch[q.c[0]].p[q.c[1]])}
  const words=b.ch.flatMap(ch=>ch.p).join(' ');
  assert(!/END OF THIS PROJECT GUTENBERG|Produced by Robert Cicconetti|Project Gutenberg License/.test(words));
}
assert.equal(books["Alice's Adventures in Wonderland"].ch.length,12);
assert.equal(books["The Wonderful Wizard of Oz"].ch.length,25);
assert(books["The Wonderful Wizard of Oz"].ch.flatMap(ch=>ch.p).join(' ').includes("Silver Shoes"));
assert(books["The Tale of Peter Rabbit"].ch[0].p.at(-1).includes("blackberries"));
assert(c.window.GioBookWords.find('fortnight').meaning.includes('fourteen'));
assert(c.window.GioBookWords.find('caterpillars').meaning.includes('butterfly'));
assert.equal(c.window.GioBookWords.find('__unknown_test_word__'),null);
const index=fs.readFileSync('index.html','utf8'),realm=fs.readFileSync('realms/fireside/realm.js','utf8'),xr=fs.readFileSync('gio-vr.js','utf8');
assert(index.includes("data-act=\"freebooks\"")&&index.includes("reportHtml")&&index.includes("reportKey"));
assert(realm.includes('wordHits.find')&&realm.includes('realmWord=GioBookWords.norm'));
assert(xr.includes('wordView=word;draw()')&&xr.includes('let word=GioBookWords.norm'));
assert.equal(c.window.GIO_BLACK_BOOKS.length,5);
assert.equal(books["Iola Leroy; Or, Shadows Uplifted"].ch.length,35);
assert.equal(books["Iola Leroy; Or, Shadows Uplifted"].age,14);
assert.equal(new Set(c.window.GIO_BLACK_BOOKS.map(b=>b.author)).size,5);
assert(index.indexOf('src="black-books.js"')<index.indexOf('src="voices.js"'));
console.log('PASS 10 full-text public-domain books, author metadata, chapter counts, quiz evidence, glossary and reader wiring');

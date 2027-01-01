const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {default:books}=await import('../catalog-data.mjs');
 assert.equal(books.length,1000);assert.equal(new Set(books.map(b=>b.id)).size,1000);
 assert.equal(books.filter(b=>b.genre==='Children & family').length,450);
 const {extract,getText,lookup,library}=await import('../worker/src/library.js');
 const raw='Title: Test\n*** START OF THE PROJECT GUTENBERG EBOOK TEST ***\nChapter I\n\nThe little bird sang as the rain fell softly over the garden, and everyone listened with delight. The children walked through the green meadow.\n\n*** END OF THE PROJECT GUTENBERG EBOOK TEST ***';
 const body=extract(raw);assert.equal(await getText(books[0].id,async()=>new Response(raw)),body);
 await assert.rejects(getText(99999999,async()=>{throw Error('must not fetch')}));
 assert.throws(()=>extract('not an edition'));assert.throws(()=>extract(raw.replace('Title: Test','Copyrighted work')));
 const window={};const ctx={window,URL,document:{currentScript:{src:'https://visitgio.win/gio-catalog.js'}}};
 vm.runInNewContext(fs.readFileSync('gio-catalog.js','utf8'),ctx);
 const b=window.GioCatalog.parse(books[0],body);assert.equal(b.pgId,books[0].id);assert.ok(b.ch.flatMap(c=>c.p).join(' ').includes('children walked'));assert.ok(b.quiz.length);
 for(const q of b.quiz)assert.ok(b.ch[q.c[0]].p[q.c[1]].includes(q.o[q.a]));
 vm.runInNewContext(fs.readFileSync('story-sound.js','utf8'),ctx);
 assert.equal(window.GioStorySound.detect('The rain fell softly.'),'rain');assert.equal(window.GioStorySound.detect('She read a book.'),null);
 console.log('1000 unique editions; full-text mirror, parsing, evidence quiz and story sound cue tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
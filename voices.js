// Public-domain selections and original introductions. Profiles are about the
// featured writers, not excerpts from their copyrighted books.
window.VOICES=[
 ['Langston Hughes','Dreams','Dreams • 1923',
  ['Hold fast to dreams / For if dreams die / Life is a broken-winged bird / That cannot fly.',
   'Hold fast to dreams / For when dreams go / Life is a barren field / Frozen with snow.'],
  'What prevents the bird from flying?','A broken wing','A locked cage','Heavy rain',
  'Hughes gives an idea a body. What would hope look like if it had wings?'],
 ['Frances E. W. Harper','Songs for the People','Opening stanza • Poems, 1895',
  ['Let me make the songs for the people, / Songs for the old and young; / Songs to stir like a battle-cry / Wherever they are sung.'],
  'Who are these songs for?','Old and young people','Only soldiers','Only teachers',
  'Harper was a poet and abolitionist who traveled to speak to crowds. Try reading the stanza as if you were addressing your whole neighborhood.'],
 ['Paul Laurence Dunbar','The Lesson','Opening stanza • Lyrics of Lowly Life, 1896',
  ['My cot was down by a cypress grove, / And I sat by my window the whole night long, / And heard well up from the deep dark wood / A mocking-bird’s passionate song.'],
  'What does the speaker hear?','A mockingbird','A distant drum','A train',
  'Dunbar grew up in Dayton, Ohio. Listen to the repeating sounds in “deep dark wood.” How would the scene change at noon?'],
 ['Claude McKay','After the Winter','Opening stanza • Harlem Shadows, 1922',
  ['Some day, when trees have shed their leaves / And against the morning’s white / The shivering birds beneath the eaves / Have sheltered for the night,',
   'We’ll turn our faces southward, love, / Toward the summer isle / Where bamboos spire to shafted grove / And wide-mouthed orchids smile.'],
  'Where are the birds sheltering?','Beneath the eaves','In a cave','In a boat',
  'McKay grew up in Jamaica. His winter scene makes way for an island of orchids. Which words make you feel the change of temperature?'],
 ['Octavia E. Butler','Seeds of Tomorrow','Author portrait • Octavia E. Butler',
  ['Octavia E. Butler grew up in Pasadena, California. As a girl she watched a science fiction movie and thought she could tell a better story. She began writing one.',
   'In 1995 Butler received a MacArthur Fellowship. Her science fiction often asks how people adapt when the world they know changes. In her Earthseed books, even the name of a community suggests a plant that might grow somewhere new.'],
  'What kind of stories did Butler write?','Science fiction','Cookbooks','Travel guides',
  'Invent a city where the sun rises only once a month. What might the people who live there teach a newcomer?'],
 ['Nnedi Okorafor','A Library of Stars','Author portrait • Nnedi Okorafor',
  ['Nnedi Okorafor was born in the United States to Nigerian parents. Visits to Nigeria helped shape the places, creatures and questions in her writing.',
   'In her novella Binti, a young Himba mathematician leaves Earth for a university among the stars. Okorafor uses the word Africanfuturism for science fiction rooted in African cultures and perspectives.'],
  'What is Binti especially good at?','Mathematics','Skating','Cooking',
  'Imagine you are leaving Earth to study. Which object from home would you carry, and what would you teach a classmate about it?'],
 ['Zora Neale Hurston','A Story in Every Voice','Author portrait • Zora Neale Hurston',
  ['Zora Neale Hurston grew up in Eatonville, Florida. People told stories on the porch of the local store. Hurston paid attention to the rhythms of their voices.',
   'She became both a novelist and an anthropologist. She traveled to collect folktales, songs and accounts of daily life. In Mules and Men she brought readers into the gatherings where people shared stories.'],
  'Where did Hurston hear stories growing up?','On a store porch','In a spaceship','At a lighthouse',
  'Ask someone you trust to tell a favorite family story. What changes when you hear their voice instead of reading the words?'],
 ['Jacqueline Woodson','A Childhood in Verse','Author portrait • Jacqueline Woodson',
  ['Jacqueline Woodson spent parts of her childhood in South Carolina and New York. She tells that story in Brown Girl Dreaming, a memoir written in verse.',
   'A memoir is a true story drawn from the writer’s memories. A poem can make room for a pause, a sound or a single detail. Woodson brings those two forms together so readers can follow a child discovering her own voice.'],
  'Which two forms does Woodson combine?','Memoir and poetry','Maps and recipes','News and puzzles',
  'Choose a sound you remember from home. Write three lines about it without naming its source. Can a friend guess what it is?']
].map(([author,t,source,p,q,right,wrong,other,prompt],i)=>{
 const a=i<4?author:'Gio’s Library';
 const o=[right,wrong,other];o.push(...o.splice(0,i%3));
 BOOKS[t]={t,mins:2,blurb:source,ch:[{t:author,p:[source,...p]},{t:'Gio’s notebook',p:[prompt]}],
   quiz:[{q,o,a:o.indexOf(right),c:[0,i===5?2:1]}]};
 return {t,a,author,call:'Black Authors • '+(i+1),mins:2,age:8,lv:'Average',rd:true,src:source};
});

// Complete texts follow the original eight exhibit entries.
window.VOICES.push(...(window.GIO_BLACK_BOOKS || []));

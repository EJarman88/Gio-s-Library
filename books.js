/* Book files (sample set). The Worker will serve these from storage later. */
var BOOKS={
'The Missing Muffin':{t:'The Missing Muffin',mins:6,
 blurb:'Six blueberry muffins were baked. Only five are left. Can Mia solve the mystery before the picnic?',
 ch:[
 {t:'A Hole in the Basket',think:{after:3,q:'What would you do first if a muffin went missing?'},p:[
  'Mia woke up early. The kitchen smelled like blueberries.',
  '“Mom baked six muffins,” said Mia. “They are for the picnic.”',
  'She looked in the basket. She counted. One, two, three, four, five.',
  '“Five?” said Mia. “There were six! A muffin is missing.”',
  'Mia is a good detective. She got her magnifying glass.']},
 {t:'Follow the Crumbs',think:{after:4,q:'Pepper has a clean nose. Do you still think Pepper did it? Why or why not?'},p:[
  'Mia looked on the floor. She saw tiny blue crumbs.',
  'The crumbs went past the stove. They went past the sink. They stopped by the back door.',
  'There was a muddy paw print next to the last crumb.',
  '“Pepper!” said Mia. Pepper is the family dog. “Did you take the muffin?”',
  'Pepper was asleep on his bed. His nose was clean. There was no blue on his face at all.']},
 {t:'The Little Thief',think:{after:3,q:'Why do you think Ben told the truth?'},p:[
  'Mia looked at the kitchen table. Her little brother Ben sat there. He was very quiet.',
  'Mia saw a blue spot on his chin. She saw blue on his shirt, too.',
  '“Ben,” said Mia, “did you eat the muffin?”',
  'Ben looked down. “I was hungry,” he said. “I am sorry.”',
  'Mia took a deep breath. Then she smiled. She broke her own muffin in half. “Next time, just ask,” she said.',
  'The mystery was solved. Ben ate his half. Pepper got a crumb, too.']}
 ],
 quiz:[
 {q:'How many muffins did Mom bake?',o:['Four','Five','Six','Seven'],a:2,c:[0,1]},
 {q:'How many muffins were in the basket?',o:['Five','Six','Four','Three'],a:0,c:[0,2]},
 {q:'What color were the crumbs on the floor?',o:['Red','Green','Blue','Yellow'],a:2,c:[1,0]},
 {q:'How could Mia tell that Pepper did not take the muffin?',o:['He was barking','His nose was clean','He was at the door','He was hungry'],a:1,c:[1,4]},
 {q:'Who took the muffin?',o:['Pepper','Mom','Mia','Ben'],a:3,c:[2,3]}
 ]},

'Case of the Silent Clock':{t:'Case of the Silent Clock',mins:9,
 blurb:'The old library clock has stopped at exactly 3:15. Theo and Priya follow the clues to find out who, how, and why.',
 ch:[
 {t:'The Clock That Stopped',think:{after:3,q:'Detectives write down questions first. What question would you add to Theo’s list?'},p:[
  'Every morning at eight, the clock on Willow Street Library chimed eight times. Every morning, for as long as Theo could remember.',
  'But on Tuesday, the clock was silent. Its hands were frozen at exactly 3:15.',
  '“Strange,” said Theo’s friend Priya, looking up from the sidewalk. “Mr. Alvarez fixed it last week. He told everyone it would run for a hundred years.”',
  'Theo took out his notebook. He wrote three words at the top of a clean page: Who? How? Why?']},
 {t:'Inside the Tower',think:{after:4,q:'Priya says whoever did this had a key. What clue made her say that?'},p:[
  'The library door was locked, but Mrs. Chen, the librarian, let them climb the narrow stairs to the clock room. She stood at the bottom and said, “Touch nothing.”',
  'The room smelled of oil and dust. Big brass gears sat in rows. One gear was missing a tooth, and a small scrap of red wool was caught beside it.',
  '“Someone’s scarf, or mitten,” said Priya, lifting the wool with tweezers.',
  'Theo noticed something else. The floor was covered with dust everywhere except one clean circle near the window, as if something heavy had been moved.',
  '“The window is locked from the inside,” said Priya. “Nobody climbed in. Whoever did this had a key.”']},
 {t:'The Red Scarf',think:{after:3,q:'Do you believe Mr. Alvarez? What would you ask him next?'},p:[
  'Only three people had keys: Mrs. Chen, Mr. Alvarez, and the night janitor, Mr. Boyd.',
  'Theo remembered Mr. Alvarez at the community picnic. He had worn a bright red scarf, even though the day was warm.',
  'They found Mr. Alvarez at his workshop. His scarf hung on a hook, and one corner was torn off.',
  '“I can explain,” he said quietly. “The clock was running too fast. I stopped it to adjust a gear, but I forgot to tell anyone, and my scarf got caught.”',
  'He had never meant to cause trouble. He restarted the clock that afternoon, and at exactly eight the next morning it chimed eight times.',
  'Theo closed his notebook. Case closed. He wrote one more line: Always ask why before deciding who.']}
 ],
 quiz:[
 {q:'What time were the clock’s hands frozen at?',o:['8:00','3:15','12:00','3:50'],a:1,c:[0,1]},
 {q:'What was caught beside the missing gear tooth?',o:['A scrap of red wool','A silver key','A torn page','A brass button'],a:0,c:[1,1]},
 {q:'Why did Priya think the person had a key?',o:['The door was open','Mrs. Chen told her','The window was locked from the inside','There were footprints outside'],a:2,c:[1,4]},
 {q:'Who had keys to the clock tower?',o:['Theo, Priya, and Mrs. Chen','Mrs. Chen, Mr. Alvarez, and Mr. Boyd','Only Mr. Alvarez','Everyone in town'],a:1,c:[2,0]},
 {q:'Why did Mr. Alvarez stop the clock?',o:['He wanted to play a trick','He was angry at the library','The clock was running too fast and he wanted to adjust a gear','He was trying to break it'],a:2,c:[2,3]},
 {q:'What does the ending show about Mr. Alvarez?',o:['He tried to hide the truth forever','He fixed his mistake and the clock chimed again','He blamed Mr. Boyd','He ran away from town'],a:1,c:[2,4]}
 ]},

'The Lighthouse Letters':{t:'The Lighthouse Letters',mins:12,
 blurb:'Behind a loose stone in an old lighthouse, Nora finds letters from 1923 that could change who the town calls a hero.',
 ch:[
 {t:'The Loose Stone',think:{after:3,q:'Why might someone hide letters inside a wall instead of keeping them in a drawer?'},p:[
  'The summer Nora turned twelve, her mother sent her to Cape Marrow to stay with Great-Aunt Hesper, who lived in a decommissioned lighthouse and distrusted anything invented after 1950.',
  'The tower leaned, ever so slightly, into the wind, and the spiral staircase groaned under every step. Nora counted a hundred and four of them to the lamp room.',
  'On the third rainy afternoon, she dropped her pencil. It rolled across the floor and vanished into a gap beneath a loose stone in the wall.',
  'Behind the stone, wrapped in oilcloth, lay a bundle of letters tied with fishing line. The envelopes were brittle and stained the color of weak tea.']},
 {t:'Letters from E.',think:{after:4,q:'Who do you think E. is? What evidence do you have so far?'},p:[
  'Every letter was dated 1923 and signed with a single initial: E. They were addressed to a woman named Clara, who, according to the postmarks, lived three towns away.',
  '“The fog has been thick for nine days,” read the first. “Mr. Pruitt grumbles that no ship would be foolish enough to sail in it, but I keep the lamp trimmed all the same.”',
  'Nora frowned. Mr. Pruitt, Aunt Hesper had told her, was the famous head keeper whose portrait hung in the town museum. Her aunt called him the Hero of Cape Marrow.',
  'The later letters grew tense. E. wrote that Mr. Pruitt had been ill and, on the worst night of the autumn gales, had fallen asleep in his chair.',
  '“The lamp must never go dark,” E. wrote. “I climbed the stairs alone.”']},
 {t:'The Storm Night',think:{after:2,q:'Why do you think E. did not correct Mr. Pruitt? Would you have?'},p:[
  'The final letter was the longest. A steamship called the Aurelia had been struggling toward the harbor in a storm, and her captain could not find the rocks without the beam.',
  'E. had worked the lamp by hand for six hours, turning the great lens until his arms shook. By dawn, every passenger was safe on shore.',
  '“Mr. Pruitt woke at sunrise and told the newspapers he had stood watch all night,” E. wrote. “I did not correct him. A keeper’s assistant is not supposed to be noticed.”',
  'Nora set the letter down very carefully. Her hands, she noticed, were trembling.']},
 {t:'Setting It Right',think:{after:1,q:'What does Aunt Hesper mean by “a hundred years is long enough for a mistake”?'},p:[
  'Great-Aunt Hesper read the letters twice, adjusting her spectacles each time. For a long minute, she said nothing at all.',
  '“Pruitt’s portrait has hung in that museum for a hundred years,” she finally said. “I suppose a hundred years is long enough for a mistake.”',
  'Together they found the old lighthouse log in the attic. In neat handwriting at the bottom of the entry for that stormy night was a full name: Edmund Vale, Assistant Keeper.',
  'The museum agreed to add a second plaque beside the portrait. On the day it was unveiled, Nora stood at the back of the crowd and read the words quietly to herself: He kept the light.',
  'That night she climbed all hundred and four steps to the lamp room and, for no reason she could explain, whispered thank you to the dark.']}
 ],
 quiz:[
 {q:'Where did Nora find the letters?',o:['In the attic','Behind a loose stone in the wall','In the museum','Under the staircase'],a:1,c:[0,3]},
 {q:'In the first paragraph, “decommissioned” most likely means the lighthouse:',o:['Was brand new','Was haunted','No longer worked as a lighthouse','Was painted a new color'],a:2,c:[0,0]},
 {q:'What year were the letters dated?',o:['1950','1923','1823','1903'],a:1,c:[1,0]},
 {q:'Who did the town believe saved the passengers of the Aurelia?',o:['E.','Aunt Hesper','Mr. Pruitt','Clara'],a:2,c:[2,2]},
 {q:'Why did E. not correct Mr. Pruitt?',o:['He was afraid of the storm','He thought an assistant is not supposed to be noticed','He did not know how to write to the newspapers','He wanted to leave Cape Marrow'],a:1,c:[2,2]},
 {q:'What was the name of the ship?',o:['The Clara','The Hesper','The Pruitt','The Aurelia'],a:3,c:[2,0]},
 {q:'What evidence proved who E. really was?',o:['His portrait in the museum','The postmarks on the letters','A full name in the old lighthouse log','Aunt Hesper’s memory'],a:2,c:[3,2]},
 {q:'Which lesson does this story best support?',o:['Storms are dangerous','Quiet work deserves to be remembered honestly','Old things should be thrown away','Never climb stairs alone'],a:1,c:[3,3]}
 ]}
};

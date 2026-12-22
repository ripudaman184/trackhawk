/* TrackHawk: the reading list shown on the Read tab (from the ReaD app).
   A book is [id, title, author, why it is worth reading, note]. Only the ids are
   used to store progress, so titles and notes can be edited freely.            */

const BOOKS = {
  shelves: [
    {name: "Coding foundations", c: "#E8A400", why: "Easiest to hardest: a visual warm-up, a short design book, then the longer practical ones.", books: [
      ["grokking","Grokking Algorithms","Aditya Bhargava","An illustrated intro to core algorithms like sorting, searching, recursion and graphs, explained with drawings instead of heavy maths.","A gentle warm-up."],
      ["posd","A Philosophy of Software Design","John Ousterhout","Argues that complexity is the real enemy in software, and shows how simple interfaces and deep modules keep code easy to change.","Short. Read it before Refactoring: the why before the how."],
      ["refactoring","Refactoring","Martin Fowler","A catalog of small, safe changes that clean up messy code without changing what it does, with tests as your safety net.","Get the 2nd edition."],
      ["swegoogle","Software Engineering at Google","Winters, Manshreck and Wright","How Google builds software at huge scale: code review, testing culture, dependencies and working in big teams.","Moved here from your coding stories group. Read the testing chapters closely."]
    ]},
    {name: "Systems and architecture", c: "#2455C3", why: "Easiest to hardest: a friendly overview, real outage stories, the deep dive, then architecture trade-offs.", books: [
      ["uds","Understanding Distributed Systems","Roberto Vitillo","A compact tour of how distributed systems talk to each other, stay consistent, scale and survive failures.","The friendly on-ramp to DDIA."],
      ["releaseit","Release It!","Michael Nygard","Real production outage stories and the patterns that prevent them, like timeouts, bulkheads and circuit breakers.","2nd edition. Story-driven and great for testers."],
      ["ddia","Designing Data-Intensive Applications","Martin Kleppmann and Chris Riccomini","The big ideas behind databases and data systems: storage, replication, partitioning, transactions and streaming, without vendor hype.","Get the 2nd edition (2026). The toughest here: go a chapter a week."],
      ["hardparts","Software Architecture: The Hard Parts","Ford, Richards, Sadalage and Dehghani","How architects make tough trade-offs when splitting systems into services: who owns the data, how services talk, how workflows run.","Assumes some architecture basics. Save it for last."]
    ]},
    {name: "Management", c: "#1F8A7A", why: "Easiest to hardest: a novel first, then the practical manual.", books: [
      ["phoenix","The Phoenix Project","Gene Kim, Kevin Behr and George Spafford","A novel about an IT manager rescuing a failing project, which teaches DevOps ideas through the story.","Reads in a weekend."],
      ["engmgmt","Engineering Management for the Rest of Us","Sarah Drasner","A practical guide to leading engineers: one-on-ones, feedback, planning and building a healthy team.",""]
    ]},
    {name: "Tech history and stories", c: "#7A3E7A", why: "Easiest to hardest: gripping true stories first, then the more technical explainers.", books: [
      ["soul","The Soul of a New Machine","Tracy Kidder","A true story of an engineering team at Data General racing to build a new computer in 1979.","Pulitzer Prize winner."],
      ["hackers","Hackers","Steven Levy","Hacker culture from MIT in the 1950s to the first personal computers and games, and the colourful people behind it.",""],
      ["ideafactory","The Idea Factory","Jon Gertner","The story of Bell Labs, where the transistor, the laser and information theory were invented.",""],
      ["code","Code","Charles Petzold","Builds up how a computer works from scratch, starting with flashlights and Morse code and ending with a working processor.","Get the 2nd edition (2022)."],
      ["information","The Information","James Gleick","The history of information itself, from African talking drums and the telegraph to Claude Shannon and the internet.","Dense but rewarding. Code sets it up perfectly."]
    ]},
    {name: "Space and physics", c: "#B8323E", why: "Easiest to hardest: fun and light first, then Sagan, then denser physics, ending with the longest book.", books: [
      ["whatif","What If?","Randall Munroe","The xkcd cartoonist answers absurd questions with real physics, like what happens if you pitch a baseball at nearly light speed.","Pure fun. Dip in and out."],
      ["feynman","Surely You're Joking, Mr. Feynman!","Richard Feynman","Funny true stories from a Nobel physicist who picked locks, played drums and questioned everything.","Light and funny. He appears later in The Making of the Atomic Bomb."],
      ["astro","Astrophysics for People in a Hurry","Neil deGrasse Tyson","A short, punchy tour of the universe: the Big Bang, dark matter, dark energy and our place in it all.",""],
      ["cosmos","Cosmos","Carl Sagan","Sagan's classic journey through the universe and the history of science, written with rare wonder.",""],
      ["paleblue","Pale Blue Dot","Carl Sagan","A reflection on humanity's place in space and the future of exploration, inspired by the famous photo of Earth from Voyager 1.",""],
      ["chaos","Chaos","James Gleick","How scientists discovered that tiny changes can cause huge effects, from weather to dripping taps. The birth of chaos theory.",""],
      ["brief","A Brief History of Time","Stephen Hawking","Hawking explains black holes, the Big Bang and the nature of time for non-scientists.","The illustrated edition helps with the tough chapters."],
      ["atomic","The Making of the Atomic Bomb","Richard Rhodes","The full story of the scientists and events that led to the first nuclear weapons.","Pulitzer winner. Around 900 pages, so pair it with something short."]
    ]},
    {name: "Big history", c: "#6B7A1F", why: "Easiest to hardest: two breezy big-picture books, then detailed narrative history.", books: [
      ["shorthist","A Short History of Nearly Everything","Bill Bryson","A funny, curious tour of how science worked out everything from the age of the Earth to the atom.",""],
      ["sapiens","Sapiens","Yuval Noah Harari","How humans came to rule the world, through the cognitive, farming and scientific revolutions.","Great storytelling, but historians dispute some claims. Read it as a big-picture essay."],
      ["anarchy","The Anarchy","William Dalrymple","How the East India Company, a private trading firm with its own army, conquered India in the 1700s.","Reads like a thriller."]
    ]},
    {name: "Historical fiction", c: "#3D6E9E", why: "Easiest to hardest: shorter novels first, then longer epics, ending with the most demanding writing.", books: [
      ["bookthief","The Book Thief","Markus Zusak","In Nazi Germany, a foster girl steals books and shares them with the Jewish man hiding in her basement. Narrated by Death.","An easy, moving start."],
      ["trainpak","Train to Pakistan","Khushwant Singh","A peaceful Punjab village on the new border is torn apart in the summer of 1947 Partition.","Short and powerful."],
      ["remains","The Remains of the Day","Kazuo Ishiguro","An English butler looks back on decades of loyal service before WWII, and slowly realises what it cost him.","Nobel-winning author. Quiet, beautiful writing."],
      ["alllight","All the Light We Cannot See","Anthony Doerr","A blind French girl and a young German radio expert whose lives cross in occupied France during WWII.","Pulitzer winner. Very short chapters."],
      ["gentleman","A Gentleman in Moscow","Amor Towles","After the Russian Revolution, a count is sentenced to spend the rest of his life inside a grand Moscow hotel.","Witty and warm."],
      ["pachinko","Pachinko","Min Jin Lee","Four generations of a Korean family who move to Japan and fight for their place through the 20th century.",""],
      ["poppies","Sea of Poppies","Amitav Ghosh","In 1838, a ship of convicts, migrants and sailors leaves Calcutta, set against the British opium trade.","Read after The Anarchy. First of a trilogy."],
      ["shogun","Shōgun","James Clavell","An English navigator shipwrecked in 1600 Japan is pulled into a deadly power struggle between warlords.","Long but addictive."],
      ["rose","The Name of the Rose","Umberto Eco","A monk investigates a string of murders in a medieval abbey. A detective story wrapped in history and philosophy.","The first 100 pages are slow. Push through."],
      ["wolfhall","Wolf Hall","Hilary Mantel","Thomas Cromwell rises from a blacksmith's son to become Henry VIII's most powerful adviser.","Booker winner and some of the finest prose on this list. First of a trilogy."]
    ]},
    {name: "Biology", c: "#2E7D4F", why: "Easiest to hardest: a human story first, then the big theory, then the long history of genetics.", books: [
      ["henrietta","The Immortal Life of Henrietta Lacks","Rebecca Skloot","How cells taken from a poor woman in 1951, without her knowledge, became one of the most important tools in medicine.",""],
      ["selfish","The Selfish Gene","Richard Dawkins","Explains evolution from the gene's point of view, and how that accounts for behaviour like cooperation.",""],
      ["gene","The Gene","Siddhartha Mukherjee","The history of genetics from Mendel's peas to gene editing, woven together with the author's own family story.","Long, but reads like a saga."]
    ]},
    {name: "Mind and psychology", c: "#4A5872", why: "Easiest to hardest: a practical focus guide first, Kahneman's dense classic last.", books: [
      ["deepwork","Deep Work","Cal Newport","Why focused, distraction-free work is rare and valuable, with a plan for building the habit.","Practical and quick."],
      ["influence","Influence","Robert Cialdini","The principles of persuasion, like reciprocity and scarcity, how marketers use them, and how to resist.","Get the expanded 2021 edition."],
      ["flow","Flow","Mihaly Csikszentmihalyi","The psychology of being fully absorbed in what you do, and how to find more of that state in work and life.","More academic. Deep Work is its practical cousin."],
      ["tfs","Thinking, Fast and Slow","Daniel Kahneman","How our fast, gut-feel thinking and slow, careful thinking work, and the biases that trip us up.","The densest here. A few studies (like priming in chapter 4) didn't replicate, but the core ideas hold."]
    ]},
    {name: "Philosophy and life", c: "#C2567A", why: "Easiest to hardest: modern and quick, then a dialogue, then the ancient original.", books: [
      ["naval","The Almanack of Naval Ravikant","Eric Jorgenson","Naval's ideas on building wealth and being happy, collected from his tweets and podcasts.",""],
      ["courage","The Courage to Be Disliked","Kishimi and Koga","A dialogue between a philosopher and a young man, based on Adler's psychology, about living free of other people's approval.",""],
      ["meditations","Meditations","Marcus Aurelius","A Roman emperor's private journal on staying calm, doing your duty and accepting what you can't control.","Gregory Hays translation. A few pages a day."]
    ]},
    {name: "Money", c: "#B7791F", why: "Easiest to hardest: simple parables, then behaviour, then Munger's full toolkit.", books: [
      ["babylon","The Richest Man in Babylon","George S. Clason","Parables set in ancient Babylon teaching basic money rules: save a tenth, invest carefully, avoid bad debt.","Old-fashioned, but the lessons hold."],
      ["psychmoney","The Psychology of Money","Morgan Housel","Short stories showing that behaviour, not intelligence, decides how well people do with money.",""],
      ["charlie","Poor Charlie's Almanack","Charlie Munger","Munger's speeches and mental models on investing, decision-making and avoiding stupid mistakes.","The Stripe Press edition is beautiful."]
    ]},
    {name: "Stories and literature", c: "#8C4A2F", why: "Easiest to hardest: a true story first, then novels from lighter to heavier.", books: [
      ["thinair","Into Thin Air","Jon Krakauer","A journalist's first-hand account of the 1996 Everest disaster, when a storm killed eight climbers.",""],
      ["catcher","The Catcher in the Rye","J.D. Salinger","A teenager expelled from school wanders New York for a few days, angry at the fakeness of the adult world.",""],
      ["stranger","The Stranger","Albert Camus","A detached man in French Algeria commits a senseless killing and stands trial. A short novel about meaning and indifference.","Matthew Ward translation. Very short."],
      ["underground","Notes from Underground","Fyodor Dostoevsky","The bitter monologue of a man who rejects society and reason, often called the first existentialist novel.","Pevear and Volokhonsky translation."],
      ["crime","Crime and Punishment","Fyodor Dostoevsky","A poor student in St. Petersburg kills a pawnbroker to prove a theory, then is slowly crushed by guilt.","Same translators, or Oliver Ready's."]
    ]}
  ],
  tips: [
    ["Read two at a time","Keep one tech book and one non-tech book going. DDIA in the morning, Cosmos at night. The heavy one never burns you out."],
    ["Start here","Grokking Algorithms plus What If?. Both are fun and quick, so you build momentum early."],
    ["Go slow on the heavy ones","DDIA, The Information, The Gene and The Making of the Atomic Bomb are marathons. Aim for 20 to 30 pages a day, not a chapter a sitting."],
    ["Tie tech books to your job","After each chapter, ask where it shows up in the systems you test. Release It! and DDIA get far more useful this way."],
    ["Use audiobooks for stories","Feynman, Bryson, Into Thin Air and The Phoenix Project are great on a commute. Keep the technical books on paper."],
    ["Short after long","After a big book, grab a short one like The Stranger, Meditations or The Psychology of Money as a reset."],
    ["Give each book 50 pages","If it still isn't working, skip it and come back later. Finishing a book you hate kills your reading habit."],
    ["Write three lines after each book","What it was about, one idea you'll keep, and one thing you'll do differently. Future you will thank you."]
  ],
};

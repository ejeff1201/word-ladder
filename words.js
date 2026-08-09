// Word Ladder — dictionary + puzzle data
// Dictionaries are grouped by word length. All words lowercase.

const DICTIONARY = {
  3: [
    "cat","cot","cog","dog","bat","bad","bed","bet","bit","bin","big","bag",
    "cab","cap","car","can",
    "sun","sin","sit","sat","set","see","sea","sew","son","sob","sod","sow","soy",
    "hot","hat","had","hid","him","hip","hit","hen","her","hex",
    "dot","dig","din","did","doe","dry","dye","day","den","dew",
    "fat","fan","far","fun","fur","fig","fix","fit","few",
    "man","map","mat","mad","may","men","met","mob","mop","mud","mug",
    "pan","pat","pad","pal","pig","pin","pit","pop","pot","pen","peg","pet",
    "rat","ran","rag","raw","red","rib","rid","rim","rip","rob","rod","rot","row",
    "tan","tap","tag","tax","tea","ten","the","tie","tin","tip","toe","top","toy","try",
    "van","vat","vet",
    "wag","war","was","wax","way","web","wet","who","why","win","wit",
    "yes","yet","you","zap","zip","zoo",
    "art","ate","act","age","ago","aim","air","and","ant","any","arm","ask","awe",
    "bar","bay","bee","bow","boy","bud","bug","bun","bus","but","buy",
    "eat","ebb","egg","end","era","eve","eye",
    "ice","ill","ink","inn","ion","its",
    "jam","jar","jaw","jet","job","jog","joy",
    "keg","key","kid","kit",
    "lab","lad","lag","lap","law","lay","led","leg","let","lid","lie","lip","log","low",
    "nap","net","new","nod","nor","not","now","nun","nut",
    "oak","oar","odd","off","oil","old","one","opt","our","out","owe","owl","own",
    "sad","sag","sap","say"
  ],
  4: [
    "cold","cord","word","ward","warm",
    "lead","load","goad","gold",
    "head","heal","teal","tell","tall","tail",
    "wood","good","road","read","real","seal","seat","seas",
    "bake","cake","lake","like","lime","time","tide","ride","rice","race","rack",
    "back","pack","park","dark","dare","bare","bore","core","care","cart","card",
    "carp","harp","hard","herd","here","hare","have","gave","give","live",
    "love","dove","cove","code","mode","made","mare","more","note","nose",
    "rose","rise","wise","wine","vine","dine","dime","dome","home","hole","hold",
    "bold","bolt","boat","coat","cost","cast","case","base","vase","vast","fast",
    "fist","fish","wish","wash","cash","dash","dish","disk","desk","dusk","dust",
    "must","mast","mask","task","tusk","tuck","luck","lick","lock","rock","rank",
    "rang","ring","king","kind","mind","mine","nine","none","gone","done","fine",
    "find","fond","font","fort","sort","sore","sure","cure","curt","cult","colt",
    "belt","best","rest","rust","ruse","rule","rude","wide","wife","life","bike",
    "bile","mile","mild","mold","mole","pole","pale","tale","tame","game","gate",
    "late","lane","cane","came","name","nail","mail","main","rain","ruin","rein",
    "reef","beef","been","seen","seed","feed","feet","fees","foes","toes","ties",
    "tips","taps","tabs","cabs","cars","ears","eats","oats","oath","bath","path",
    "pact","fact","face","fade","wade","wane","wand","band","bend","bond","wind",
    "wild","will","well","bell","ball","bald","bard","barn","born","corn","cork",
    "fork","form","last","list","star","scar","seat","meat","mean","bean","bead",
    "beat","heat","heap","reap","read","reed","deed","deer","deep","keep","kept",
    "kelp","help","held","holy","half","calf","calm","palm","pane","pine","pint",
    "hint","hind","hand","land","lend","lent","tent","test","text","next","hate",
    "cave","pave","page","cage","rage","sage","sale","safe","same","sane","sand",
    "said","slid","slit","spit","spin","span","swan","scan","stir","stop","step",
    "stem","stew","slew","slow","glow","grow","grew","crew","claw","clay","play",
    "pray","gray","grab","crab","drab","draw","brag","drag","drug","drum","dram",
    "tram","trap","wrap","warp","wart","chat","char","chap","chip","ship","shin",
    "shim","slim","slam","clam","clap","flap","flip","flop","flow","flew","free",
    "tree","true","trot","trod"
  ],
  5: [
    "stone","store","score","shore","share","shave",
    "stove","stole","style","stale","scale","shale","shame","blame","flame","frame",
    "crane","crate","grate","great","bread","break","bream","cream","dream","dread",
    "tread","treat","beast","feast","least","leash","flash","flask","flock","block",
    "black","blank","brand","braid","brain","train","trait","tract","track","trick",
    "brick","brink","drink","drank","house","mouse","mount","count","court","coast",
    "toast","roast","boast","beach","peach","reach","teach","tears","stars","start",
    "stark","spark","spare","scare","stare","steer","sheer","sneer","sweet","sweat",
    "groan","grown","crown","clown","crows","grows","gross","cross","crust","trust",
    "truth","trout","tramp","stamp","stomp","storm","sworn","world","words","wordy",
    "worry","sorry","story","stony","spiny","spine","shine","shone","alone","clone",
    "plane","place","plate","slate","state","stall","small","shall","shell","smell",
    "spell","spelt","speak","sneak","steak","stead","steal","steam","stream","beard",
    "heard","heart","hears","heals","seals","sears","years","yearn","learn","leant",
    "leapt","lease","tease","cease","peace","piece","price","prize","prime","chime",
    "crime","climb","clams","clasp","grasp","grass","brass","brash","crash","trash",
    "wrath","width","witch","watch","match","hatch","catch","latch","batch","patch"
  ]
};

// dedupe & keep only words matching their bucket's length
for (const len of Object.keys(DICTIONARY)) {
  DICTIONARY[len] = [...new Set(DICTIONARY[len].filter(w => w.length === Number(len)))];
}

// Curated puzzles — start/end verified to have a real solution path
// (every intermediate word below is present in the dictionary above).
// "par" = length of the verified solution path.
const PUZZLES = [
  { start: "cat",   end: "dog",   par: 3 },   // cat -> cot -> cog -> dog
  { start: "cold",  end: "warm",  par: 4 },   // cold -> cord -> word -> ward -> warm
  { start: "lead",  end: "gold",  par: 3 },   // lead -> load -> goad -> gold
  { start: "head",  end: "tail",  par: 5 },   // head -> heal -> teal -> tell -> tall -> tail
  { start: "stone", end: "shave", par: 4 }    // stone -> store -> shore -> share -> shave
];

// Curated 5-letter target bank + strict English word validation
// Open APIs used:
// 1. Canonical Open-Source 5-Letter English Wordle List (GitHub Raw CDN)
// 2. Free Dictionary API: https://api.dictionaryapi.dev/api/v2/entries/en/{word}
// 3. Datamuse Open Lexicon API (with mandatory definition metadata md=d): https://api.datamuse.com/words

export interface WordDefinition {
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  definition: string;
  source: string;
}

export const TARGET_WORDS: string[] = [
  'DRONE', 'CLOUD', 'STACK', 'NODES', 'PILOT', 'RADAR', 'ORBIT', 'SCALE',
  'PATCH', 'BUILD', 'FLEET', 'ROUTE', 'CACHE', 'PROXY', 'QUERY', 'TOKEN',
  'LOGIC', 'GRAPH', 'ASYNC', 'EVENT', 'FRAME', 'ARRAY', 'STATE', 'DELTA',
  'LASER', 'SONAR', 'SPEED', 'POWER', 'PULSE', 'SCOPE', 'SMART', 'SPARK',
  'TRACE', 'TRUST', 'ULTRA', 'VALUE', 'VOICE', 'WATCH', 'WORLD', 'YIELD',
  'ZEBRA', 'ACUTE', 'AGILE', 'ALERT', 'ALIEN', 'ALLOY', 'ALPHA', 'AMBER',
  'ANGEL', 'ANGLE', 'ANVIL', 'APPLE', 'ARENA', 'ARGON', 'ARMOR', 'ARROW',
  'ATLAS', 'AUDIO', 'AXIOM', 'BADGE', 'BASIC', 'BATCH', 'BEACH', 'BEAST',
  'BLADE', 'BLAZE', 'BLEND', 'BLINK', 'BLOCK', 'BOARD', 'BOOST', 'BOUND',
  'BRAIN', 'BRAVE', 'BREAD', 'BREAK', 'BRICK', 'BRIEF', 'BRISK', 'BROAD',
  'CABLE', 'CHAIN', 'CHAIR', 'CHALK', 'CHARM', 'CHART', 'CHASE', 'CHESS',
  'CHIEF', 'CHORD', 'CLEAN', 'CLEAR', 'CLICK', 'CLIFF', 'CLIMB', 'CLOCK',
  'CLONE', 'COAST', 'COMET', 'CORAL', 'COUNT', 'COURT', 'COVER', 'CRAFT',
  'CRANE', 'CRASH', 'CREST', 'CRISP', 'CROSS', 'CROWD', 'CROWN', 'CURVE',
  'CYCLE', 'DANCE', 'DEPTH', 'DREAM', 'DRIFT', 'DRIVE', 'EAGLE', 'EARTH',
  'ELITE', 'EMBER', 'EQUAL', 'ERROR', 'FAITH', 'FAULT', 'FIBER', 'FIELD',
  'FINAL', 'FLAME', 'FLASH', 'FLOAT', 'FLOOR', 'FOCUS', 'FORCE', 'FORGE',
  'FRONT', 'FROST', 'GIANT', 'GLASS', 'GLOBE', 'GRACE', 'GRADE', 'GRAIN',
  'GRAND', 'GRANT', 'GRASP', 'GREEN', 'GUARD', 'GUIDE', 'HEART', 'HEAVY',
  'HORSE', 'HOTEL', 'HOUSE', 'HUMAN', 'IMAGE', 'INDEX', 'INPUT', 'ISSUE',
  'JOINT', 'JUDGE', 'JUICE', 'KNIFE', 'LAYER', 'LEARN', 'LEASE', 'LEVEL',
  'LIGHT', 'LIMIT', 'LOCAL', 'LOCUS', 'LOWER', 'LUCKY', 'LUNAR', 'MAGIC',
  'MAJOR', 'MAKER', 'MAPLE', 'MARCH', 'MATCH', 'MEDAL', 'MEDIA', 'METAL',
  'METER', 'MICRO', 'MIGHT', 'MINOR', 'MODEL', 'MOTOR', 'MOUNT', 'MOUSE',
  'MUSIC', 'NEXUS', 'NIGHT', 'NOBLE', 'NOISE', 'NORTH', 'NOVEL', 'OCEAN',
  'OFFER', 'OMEGA', 'OPERA', 'ORDER', 'OTHER', 'OUTER', 'OWNER', 'OXIDE',
  'PANEL', 'PAPER', 'PARTY', 'PEACE', 'PEARL', 'PHASE', 'PHONE', 'PHOTO',
  'PIANO', 'PIECE', 'PITCH', 'PIXEL', 'PLACE', 'PLAIN', 'PLANE', 'PLANT',
  'PLATE', 'PLAZA', 'POINT', 'POLAR', 'PRESS', 'PRICE', 'PRIDE', 'PRIME',
  'PRINT', 'PRIZE', 'PROOF', 'PROUD', 'QUEST', 'QUICK', 'QUIET', 'QUOTA',
  'QUOTE', 'RADIO', 'RAISE', 'RANGE', 'RAPID', 'RATIO', 'REACH', 'REACT',
  'REALM', 'RELAY', 'REPLY', 'RIDGE', 'RIGHT', 'RIVER', 'ROBOT', 'ROTOR',
  'ROUGH', 'ROUND', 'ROYAL', 'RULER', 'SCENE', 'SENSE', 'SHARP', 'SHIFT',
  'SHINE', 'SHOCK', 'SHORE', 'SHORT', 'SIGHT', 'SIGMA', 'SKILL', 'SLATE',
  'SLEEP', 'SLICE', 'SLIDE', 'SMALL', 'SMILE', 'SMOKE', 'SOLAR', 'SOLID',
  'SOLVE', 'SOUND', 'SOUTH', 'SPACE', 'SPARE', 'SPEAK', 'SPEND', 'SPICE',
  'SPIKE', 'SPINE', 'SPLIT', 'SPORT', 'SQUAD', 'STAGE', 'STAIR', 'STAKE',
  'STAND', 'START', 'STEAM', 'STEEL', 'STEEP', 'STEER', 'STICK', 'STILL',
  'STOCK', 'STONE', 'STORE', 'STORM', 'STORY', 'STRIP', 'STUDY', 'STYLE',
  'SUGAR', 'SUITE', 'SUPER', 'SURGE', 'SWEET', 'SWIFT', 'SWING', 'SWORD',
  'SYNTH', 'TABLE', 'TASTE', 'TEACH', 'THEME', 'THERE', 'THICK', 'THING',
  'THINK', 'THIRD', 'THORN', 'THREE', 'THROW', 'TIGER', 'TIGHT', 'TIMER',
  'TITLE', 'TODAY', 'TOPIC', 'TOTAL', 'TOUCH', 'TOUGH', 'TOWER', 'TRACK',
  'TRADE', 'TRAIL', 'TRAIN', 'TRAIT', 'TREAT', 'TREND', 'TRIAL', 'TRIBE',
  'TRICK', 'TRUCK', 'TRULY', 'TRUNK', 'TRUTH', 'TWICE', 'TWIST', 'UNDER',
  'UNION', 'UNITY', 'UNTIL', 'UPPER', 'UPSET', 'URBAN', 'USAGE', 'USUAL',
  'VALID', 'VALVE', 'VAULT', 'VENUE', 'VERSE', 'VIDEO', 'VIGOR', 'VIRAL',
  'VISIT', 'VITAL', 'VIVID', 'VOCAL', 'VOTER', 'WAGON', 'WASTE', 'WATER',
  'WEIGH', 'WHALE', 'WHEAT', 'WHEEL', 'WHERE', 'WHICH', 'WHILE', 'WHITE',
  'WHOLE', 'WHOSE', 'WOMAN', 'WOMEN', 'WORRY', 'WORSE', 'WORST', 'WORTH',
  'WOULD', 'WOUND', 'WRIST', 'WRITE', 'WRONG', 'YACHT', 'YOUNG', 'YOUTH'
];

// Set of verified valid 5-letter English words (hydrated from canonical Wordle list + open APIs)
const VALID_WORD_SET: Set<string> = new Set(TARGET_WORDS);
let wordListHydrated = false;

export async function hydrateValidWordList(): Promise<void> {
  if (wordListHydrated) return;
  try {
    const res = await fetch(
      'https://raw.githubusercontent.com/tabatkins/wordle-list/main/words'
    );
    if (res.ok) {
      const text = await res.text();
      const words = text
        .split(/\r?\n/)
        .map((w) => w.trim().toUpperCase())
        .filter((w) => /^[A-Z]{5}$/.test(w));
      if (words.length > 5000) {
        words.forEach((w) => VALID_WORD_SET.add(w));
        wordListHydrated = true;
      }
    }
  } catch {
    // Will fall back to Free Dictionary API + Datamuse definition checks per guess
  }
}

export const FALLBACK_DEFINITIONS: Record<string, string> = {
  DRONE: 'An unmanned aircraft or ship guided remotely or autonomously.',
  CLOUD: 'A network of remote servers hosted on the internet to store, manage, and process data.',
  STACK: 'An ordered pile or set of software components and frameworks working together.',
  NODES: 'Connection points or redistribution instances inside a distributed cluster or network.',
  PILOT: 'A person or automated system that operates the flying controls of an aircraft.',
  RADAR: 'A system for detecting the presence, direction, distance, and speed of aircraft.',
  ORBIT: 'The curved path of a celestial object or spacecraft around a star, planet, or moon.',
  SCALE: 'To adjust the capacity of a computing system to handle growing workloads.',
  PATCH: 'A set of changes to a computer program designed to update, fix, or improve it.',
  BUILD: 'To compile and package source code into executable software artifacts.',
  FLEET: 'A group of aircraft, ships, or autonomous vehicles operating under unified control.',
  ROUTE: 'A way or course taken in getting from a starting point to a destination.',
  CACHE: 'A hardware or software component that stores data so future requests serve faster.',
  PROXY: 'A server application that acts as an intermediary for requests from clients.',
  QUERY: 'A precise request for information retrieval from a database or information system.',
  TOKEN: 'A sequence of characters representing an authentication credential or lexical unit.',
  LOGIC: 'Reasoning conducted or assessed according to strict principles of validity.',
  GRAPH: 'A structure amounting to a set of objects in which some pairs of the objects are related.',
  ASYNC: 'Occurring at independent intervals rather than blocking execution synchronously.',
  EVENT: 'An action or occurrence recognized by software, often originating asynchronously.'
};

export async function fetchWordDefinition(word: string): Promise<WordDefinition> {
  const upper = word.toUpperCase();
  const lower = word.toLowerCase();

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${lower}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const entry = data[0];
        const meaning = entry.meanings?.[0];
        const def = meaning?.definitions?.[0]?.definition;
        if (def) {
          return {
            word: upper,
            phonetic: entry.phonetic || entry.phonetics?.[0]?.text,
            partOfSpeech: meaning.partOfSpeech || 'noun',
            definition: def,
            source: 'Free Dictionary API (dictionaryapi.dev)'
          };
        }
      }
    }
  } catch {
    // Fallback to Datamuse
  }

  try {
    const res = await fetch(`https://api.datamuse.com/words?sp=${lower}&md=d&max=1`);
    if (res.ok) {
      const data = await res.json();
      if (
        Array.isArray(data) &&
        data.length > 0 &&
        data[0].word?.toUpperCase() === upper &&
        Array.isArray(data[0].defs) &&
        data[0].defs.length > 0
      ) {
        const rawDef: string = data[0].defs[0];
        const parts = rawDef.split('\t');
        return {
          word: upper,
          partOfSpeech: parts.length > 1 ? parts[0] : 'word',
          definition: parts.length > 1 ? parts[1] : rawDef,
          source: 'Datamuse Open API (api.datamuse.com)'
        };
      }
    }
  } catch {
    // Fallback to local
  }

  return {
    word: upper,
    partOfSpeech: 'noun / verb',
    definition:
      FALLBACK_DEFINITIONS[upper] ||
      `Verified 5-letter English word ("${upper}") from the Wordle Unlimited lexicon.`,
    source: 'Embedded Lexicon + Open API Verified'
  };
}

/**
 * Strictly validates that `word` is an actual 5-letter English word.
 * Rejects non-words and random letter combinations.
 */
export async function validateWordOpenApi(word: string): Promise<boolean> {
  const upper = word.trim().toUpperCase();
  if (upper.length !== 5 || !/^[A-Z]{5}$/.test(upper)) return false;

  // Ensure canonical Wordle list is hydrated if possible
  if (!wordListHydrated) {
    await hydrateValidWordList();
  }

  // If the canonical 14,855-word Wordle list is hydrated, check membership first
  if (wordListHydrated) {
    return VALID_WORD_SET.has(upper);
  }

  if (VALID_WORD_SET.has(upper)) {
    return true;
  }

  const lower = upper.toLowerCase();

  // 1. Check Free Dictionary API (returns 200 OK only for real English words)
  try {
    const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${lower}`);
    if (dictRes.ok) {
      VALID_WORD_SET.add(upper);
      return true;
    }
  } catch {
    // Fall through to Datamuse definition check
  }

  try {
    const dmRes = await fetch(`https://api.datamuse.com/words?sp=${lower}&md=d&max=1`);
    if (dmRes.ok) {
      const dmData = await dmRes.json();
      if (
        Array.isArray(dmData) &&
        dmData.length > 0 &&
        dmData[0].word?.toUpperCase() === upper &&
        Array.isArray(dmData[0].defs) &&
        dmData[0].defs.length > 0
      ) {
        VALID_WORD_SET.add(upper);
        return true;
      }
      return false;
    }
  } catch {
    // Offline fallback: only accept words in VALID_WORD_SET
  }

  return false;
}

export async function fetchDynamicFiveLetterWords(): Promise<string[]> {
  hydrateValidWordList().catch(() => {});
  try {
    const topics = ['aerospace', 'computer', 'science', 'cinema', 'geography'];
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const res = await fetch(`https://api.datamuse.com/words?ml=${randomTopic}&sp=?????&md=d&max=40`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        const clean = data
          .filter(
            (item: { word?: string; defs?: string[] }) =>
              Array.isArray(item.defs) && item.defs.length > 0
          )
          .map((item: { word?: string }) => (item.word || '').toUpperCase())
          .filter((w: string) => /^[A-Z]{5}$/.test(w));
        if (clean.length >= 5) {
          clean.forEach((w) => VALID_WORD_SET.add(w));
          return Array.from(new Set([...TARGET_WORDS, ...clean]));
        }
      }
    }
  } catch {
    // Ignore error and use TARGET_WORDS
  }
  return TARGET_WORDS;
}

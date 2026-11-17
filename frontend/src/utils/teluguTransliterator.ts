/**
 * Telugu Phonetic Transliteration Engine
 * Supports online transliteration via Google Input Tools with an offline RTS rule-based & dictionary fallback.
 */

// In-memory cache for transliterated words
const transliterationCache = new Map<string, string[]>();

// Curated offline news dictionary for high-accuracy local & state journalism terms
const OFFLINE_DICTIONARY: Record<string, string[]> = {
  // Common locations & places
  gajuwaka: ['గాజువాక'],
  visakhapatnam: ['విశాఖపట్నం', 'విశాఖ'],
  vizag: ['వైజాగ్', 'విశాఖపట్నం'],
  vijayawada: ['విజయవాడ'],
  hyderabad: ['హైదరాబాద్'],
  amaravati: ['అమరావతి'],
  tirupati: ['తిరుపతి'],
  guntur: ['గుంటూరు'],
  kurnool: ['కర్నూలు'],
  rajahmundry: ['రాజమండ్రి', 'రాజమహేంద్రవరం'],
  kakinada: ['కాకినాడ'],
  nellore: ['నెల్లూరు'],
  kadapa: ['కడప'],
  anantapur: ['అనంతపురం'],
  warangal: ['వరంగల్'],
  chennai: ['చెన్నై'],
  andhra: ['ఆంధ్ర'],
  pradesh: ['ప్రదేశ్'],
  telangana: ['తెలంగాణ'],

  // Time & News terms
  nedu: ['నేడు'],
  repu: ['రేపు'],
  ninna: ['నిన్న'],
  varthalu: ['వార్తలు'],
  vartha: ['వార్త'],
  samacharam: ['సమాచారం'],
  breaking: ['బ్రేకింగ్'],
  visheshalu: ['విశేషాలు'],
  mukhyamshaalu: ['ముఖ్యాంశాలు'],
  taja: ['తాజా'],
  live: ['లైవ్'],

  // Governance & Civic terms
  prabhutvam: ['ప్రభుత్వం'],
  prajalu: ['ప్రజలు'],
  samasyalu: ['సమస్యలు'],
  samasya: ['సమస్య'],
  mantri: ['మంత్రి'],
  mukhyamantri: ['ముఖ్యమంత్రి'],
  cm: ['సీఎం', 'ముఖ్యమంత్రి'],
  pm: ['పీఎం', 'ప్రధాని'],
  pradhani: ['ప్రధాని'],
  collector: ['కలెక్టర్'],
  police: ['పోలీస్', 'పోలీసులు'],
  adhikarulu: ['అధికారులు'],
  adhikari: ['అధికారి'],
  neta: ['నేత'],
  netalu: ['నేతలు'],
  rajakeeyalu: ['రాజకీయాలు'],
  rajakeeyam: ['రాజకీయం'],
  shasanasabha: ['శాసనసభ'],
  mla: ['ఎమ్మెల్యే'],
  mp: ['ఎంపీ'],
  party: ['పార్టీ'],
  sabha: ['సభ'],
  samavesham: ['సమావేశం'],

  // Infrastructure, Weather & Agriculture
  roaddulu: ['రోడ్లు'],
  drainage: ['డ్రైనేజీ'],
  neeti: ['నీటి'],
  manchi: ['మంచి'],
  electricity: ['విద్యుత్'],
  vidyut: ['విద్యుత్'],
  varsham: ['వర్షం'],
  varshalu: ['వర్షాలు'],
  varada: ['వరద'],
  varadalu: ['వరదలు'],
  tufanu: ['తుఫాను'],
  raithu: ['రైతు'],
  raithulu: ['రైతులు'],
  pantalu: ['పంటలు'],
  vyavasayam: ['వ్యవసాయం'],
  dharalu: ['ధరలు'],
  dhanya: ['ధాన్యం'],

  // Health, Education, Sports, Cinema
  vidya: ['విద్య'],
  paathashala: ['పాఠశాల'],
  college: ['కళాశాల', 'కాలేజ్'],
  vaidyam: ['వైద్యం'],
  aarogyam: ['ఆరోగ్యం'],
  hospital: ['ఆసుపత్రి', 'హాస్పిటల్'],
  cinema: ['సినిమా'],
  kreedalu: ['క్రీడలు'],
  cricket: ['క్రికెట్'],
  vijayam: ['విజయం'],
  gelupu: ['గెలుపు'],
  otami: ['ఓటమి'],
  bhavan: ['భవన్'],
  kendram: ['కేంద్రం'],
};

// Character definitions for RTS phonetic converter
const VOWELS: Record<string, string> = {
  aa: 'ఆ',
  a: 'అ',
  ee: 'ఈ',
  ii: 'ఈ',
  i: 'ఇ',
  oo: 'ఊ',
  uu: 'ఊ',
  u: 'ఉ',
  ae: 'ఏ',
  ai: 'ఐ',
  e: 'ఎ',
  oa: 'ఓ',
  au: 'ఔ',
  o: 'ఒ',
  am: 'అం',
  aha: 'అః',
};

const VOWEL_SIGNS: Record<string, string> = {
  aa: 'ా',
  a: '',
  ee: 'ీ',
  ii: 'ీ',
  i: 'ి',
  oo: 'ూ',
  uu: 'ూ',
  u: 'ు',
  ae: 'ే',
  ai: 'ై',
  e: 'ె',
  oa: 'ో',
  au: 'ౌ',
  o: 'ొ',
  am: 'ం',
  aha: 'ః',
};

const CONSONANTS: Record<string, string> = {
  ksha: 'క్ష',
  ksh: 'క్ష్',
  tra: 'త్ర',
  gnya: 'జ్ఞ',
  chha: 'ఛ',
  chh: 'ఛ్',
  kha: 'ఖ',
  kh: 'ఖ్',
  gha: 'ఘ',
  gh: 'ఘ్',
  jha: 'ఝ',
  jh: 'ఝ్',
  tha: 'థ',
  th: 'థ్',
  dha: 'ధ',
  dh: 'ధ్',
  pha: 'ఫ',
  ph: 'ఫ్',
  bha: 'భ',
  bh: 'భ్',
  shha: 'ష',
  shh: 'ష్',
  sha: 'శ',
  sh: 'శ్',
  cha: 'చ',
  ch: 'చ్',
  ka: 'క',
  k: 'క్',
  ga: 'గ',
  g: 'గ్',
  ja: 'జ',
  j: 'జ్',
  ta: 'ట',
  t: 'ట్',
  da: 'డ',
  d: 'డ్',
  na: 'న',
  n: 'న్',
  pa: 'ప',
  p: 'ప్',
  ba: 'బ',
  b: 'బ్',
  ma: 'మ',
  m: 'మ్',
  ya: 'య',
  y: 'య్',
  ra: 'ర',
  r: 'ర్',
  la: 'ల',
  l: 'ల్',
  va: 'వ',
  v: 'వ్',
  wa: 'వ',
  w: 'వ్',
  sa: 'స',
  s: 'స్',
  ha: 'హ',
  h: 'హ్',
  La: 'ళ',
  L: 'ళ్',
};

/**
 * Synchronous word transliterator for spacebar phonetic typing
 */
export function transliterateTeluguWord(word: string): string {
  const candidates = transliterateWordOffline(word);
  return candidates[0] || word;
}

/**
 * Rule-based offline Roman-to-Telugu transliteration
 */
export function transliterateWordOffline(word: string): string[] {
  if (!word || !word.trim()) return [word];
  const lower = word.toLowerCase().trim();

  // 1. Direct dictionary match
  if (OFFLINE_DICTIONARY[lower]) {
    return OFFLINE_DICTIONARY[lower];
  }

  // 2. RTS Syllable Rule Parser
  let result = '';
  let i = 0;
  const n = lower.length;

  while (i < n) {
    // Check 4-character consonant clusters
    const c4 = lower.substring(i, i + 4);
    const c3 = lower.substring(i, i + 3);
    const c2 = lower.substring(i, i + 2);
    const c1 = lower.substring(i, i + 1);

    // Try multi-character consonants
    let matchedConsonant = '';
    let consLen = 0;

    if (CONSONANTS[c4]) {
      matchedConsonant = CONSONANTS[c4];
      consLen = 4;
    } else if (CONSONANTS[c3]) {
      matchedConsonant = CONSONANTS[c3];
      consLen = 3;
    } else if (CONSONANTS[c2]) {
      matchedConsonant = CONSONANTS[c2];
      consLen = 2;
    } else if (CONSONANTS[c1]) {
      matchedConsonant = CONSONANTS[c1];
      consLen = 1;
    }

    if (matchedConsonant) {
      i += consLen;
      // Look ahead for vowel sign attached to consonant
      const v2 = lower.substring(i, i + 2);
      const v1 = lower.substring(i, i + 1);

      if (VOWEL_SIGNS[v2] !== undefined) {
        // Strip inherent pollu if present
        const base = matchedConsonant.endsWith('్')
          ? matchedConsonant.slice(0, -1)
          : matchedConsonant;
        result += base + VOWEL_SIGNS[v2];
        i += 2;
      } else if (VOWEL_SIGNS[v1] !== undefined) {
        const base = matchedConsonant.endsWith('్')
          ? matchedConsonant.slice(0, -1)
          : matchedConsonant;
        result += base + VOWEL_SIGNS[v1];
        i += 1;
      } else {
        result += matchedConsonant;
      }
      continue;
    }

    // Try standalone vowels
    if (VOWELS[c2]) {
      result += VOWELS[c2];
      i += 2;
      continue;
    }
    if (VOWELS[c1]) {
      result += VOWELS[c1];
      i += 1;
      continue;
    }

    // Default: retain character (e.g. punctuation, numbers)
    result += lower[i];
    i += 1;
  }

  return [result, word];
}

/**
 * Transliterates a single romanized word to Telugu script using Google Input Tools API
 * with instant fallback to offline dictionary and phonetic RTS rules.
 */
export async function transliterateWordToTelugu(word: string): Promise<string[]> {
  if (!word || !word.trim()) {
    return [word];
  }

  const cleanWord = word.trim();
  const lower = cleanWord.toLowerCase();

  // Check memory cache
  if (transliterationCache.has(lower)) {
    return transliterationCache.get(lower)!;
  }

  // Pre-generate offline candidates
  const offlineCandidates = transliterateWordOffline(cleanWord);

  try {
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
      cleanWord
    )}&itc=te-t-i0-und&num=5&cp=0&cs=1&ie=utf-8&oe=utf-8`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
        const candidates: string[] = data[1][0][1];
        if (candidates.length > 0) {
          transliterationCache.set(lower, candidates);
          return candidates;
        }
      }
    }
  } catch (_e) {
    // Network failure, offline, or timed out - use offline results
  }

  transliterationCache.set(lower, offlineCandidates);
  return offlineCandidates;
}

/**
 * Transliterates an entire sentence or paragraph to Telugu script
 */
export async function transliterateSentence(sentence: string): Promise<string> {
  if (!sentence) return '';
  const tokens = sentence.split(/(\s+|[.,!?:;"'()[\]{}])/);
  const transliteratedTokens = await Promise.all(
    tokens.map(async (token) => {
      if (!token || /^\s+$/.test(token) || /^[.,!?:;"'()[\]{}0-9]+$/.test(token)) {
        return token;
      }
      const suggestions = await transliterateWordToTelugu(token);
      return suggestions[0] || token;
    })
  );
  return transliteratedTokens.join('');
}

/**
 * Structured Aksharamala for the Virtual Telugu Keyboard / Character Picker
 */
export const AKSHARAMALA = {
  achulu: [
    'అ', 'ఆ', 'ఇ', 'ఈ', 'ఉ', 'ఊ', 'ఋ', 'ౠ', 'ఎ', 'ఏ', 'ఐ', 'ఒ', 'ఓ', 'ఔ', 'అం', 'అః',
  ],
  hallulu: [
    'క', 'ఖ', 'గ', 'ఘ', 'ఙ',
    'చ', 'ఛ', 'జ', 'ఝ', 'ఞ',
    'ట', 'ఠ', 'డ', 'ఢ', 'ణ',
    'త', 'థ', 'ద', 'ధ', 'న',
    'ప', 'ఫ', 'బ', 'భ', 'మ',
    'య', 'ర', 'ల', 'వ', 'శ',
    'ష', 'స', 'హ', 'ళ', 'క్ష', 'ఱ',
  ],
  gunintalu: [
    '్', 'ా', 'ి', 'ీ', 'ు', 'ూ', 'ృ', 'ౄ', 'ె', 'ే', 'ై', 'ొ', 'ో', 'ౌ', 'ం', 'ః',
  ],
  numbers: ['౦', '౧', '౨', '౩', '౪', '౫', '౬', '౭', '౮', '౯'],
};

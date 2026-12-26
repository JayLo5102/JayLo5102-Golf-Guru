import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

// =========================================================================
// TYPES
// =========================================================================
interface VideoAnalysisItem {
  time: string;
  text: string;
}

interface VideoSnapshot {
  id: string;
  dataUrl: string;
  caption?: string;
}

interface GolfVideo {
  id: string;
  title: string;
  pro: string;
  category: string;
  subcategory: string;
  subcategories?: string[];
  situation?: string;
  situations?: string[];
  shotTypes?: string[];
  techniques?: string[];
  conditions?: string[];
  url: string;
  pinned: boolean;
  isTopLevel: boolean;
  tags: string[];
  notes: string;
  analysis: VideoAnalysisItem[];
  snapshots?: VideoSnapshot[];
  relatedVideoIds?: string[];
}

interface TrainingSession {
  id: string;
  date: string;
  category: string;
  duration: number;
  location: string;
  notes: string;
}

interface WedgeEntry {
  id: string;
  club: string;
  half: number;
  threeQuarter: number;
  full: number;
}

interface GolfRound {
  id: string;
  date: string;
  course: string;
  tournament: string;
  score: number;
  hcp: number;
}

type ConditionGroup = 'Gelände und Neigung' | 'Untergrund' | 'Wetter' | 'Hindernisse';

interface VideoConditionItem {
  name: string;
  group: ConditionGroup;
}

interface GolfGuruState {
  isCustomData: boolean;
  videos: GolfVideo[];
  videoPros?: string[];
  videoClubs?: string[];
  videoShotTypes?: string[];
  videoTechniques?: string[];
  videoConditions?: VideoConditionItem[];
  videoSituations?: string[];
  tagListsVersion?: number;
  trainings: TrainingSession[];
  wedges: WedgeEntry[];
  rounds: GolfRound[];
}

type ViewId = 'overview' | 'videos' | 'training' | 'wedges' | 'rounds';
type SyncStatus = 'idle' | 'loading' | 'saving' | 'synced' | 'error' | 'local';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    lucide?: { createIcons: () => void };
  }
}

// =========================================================================
// SUPABASE CLIENT
// =========================================================================
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!)
  : null;

// =========================================================================
// 1. CONSTANTS & INITIAL SAMPLE DATA (German, Realistic, Complete)
// =========================================================================
const STORAGE_KEY = 'golf_guru_data_v1';

const DEFAULT_VIDEO_CLUBS = [
  'Driver',
  'Hölzer',
  'Eisen',
  'Wedges',
  'Putter',
  'Course Management',
  'Common Drills',
];

const CURRENT_TAG_LISTS_VERSION = 3;
const MAX_VIDEO_SHOT_TYPES = 2;
const MAX_VIDEO_TECHNIQUES = 3;
const MAX_VIDEO_SNAPSHOTS = 8;

const DEFAULT_VIDEO_SHOT_TYPES = [
  'Bunkerschlag',
  'Chip / Bump & Run',
  'Fade / Draw',
  'High Lob / Flop',
  'Lag Putt',
  'Low Punch / Knockdown',
  'Pitch',
  'Short Putt',
  'Standard-Schlag',
];

const DEFAULT_VIDEO_TECHNIQUES = [
  'Ballposition',
  'Finish',
  'Greenreading',
  'Griff',
  'Impact & Lowpoint',
  'Posture & Balance',
  'Setup & Alignment',
  'Takeaway & Backswing',
  'Tempo & Rhythmus',
  'Transition & Downswing',
];

const CONDITION_GROUPS: ConditionGroup[] = ['Gelände und Neigung', 'Untergrund', 'Wetter', 'Hindernisse'];

const DEFAULT_VIDEO_CONDITION_GROUPS: Array<{ label: ConditionGroup; items: string[] }> = [
  {
    label: 'Gelände und Neigung',
    items: ['Ball Above Feet', 'Ball Below Feet', 'Downhill', 'Uphill'],
  },
  {
    label: 'Untergrund',
    items: [
      'Bunker (nass)',
      'Bunker (trocken)',
      'Divot',
      'Fairway',
      'Hardpan / Tight Lie',
      'Rough (hoch)',
      'Rough (leicht)',
      'Wet Grass',
    ],
  },
  {
    label: 'Wetter',
    items: ['Gegenwind', 'Kälte / Regen', 'Rückenwind', 'Seitenwind'],
  },
  {
    label: 'Hindernisse',
    items: ['Baum / Flach rausschlagen', 'Dogleg', 'Wasserhindernis'],
  },
];

const DEFAULT_VIDEO_CONDITIONS: VideoConditionItem[] = DEFAULT_VIDEO_CONDITION_GROUPS.flatMap((g) =>
  g.items.map((name) => ({ name, group: g.label }))
).sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));

const DEFAULT_VIDEO_CONDITION_NAMES: string[] = DEFAULT_VIDEO_CONDITIONS.map((c) => c.name);

const TRAINING_CATEGORIES = [
  'Putting',
  'Eisenspiel',
  'Pitchen',
  'Driver',
  'Chippen',
  'Platzrunde',
  'Wedges',
  'Bunker',
];

function createDefaultData(): GolfGuruState {
  return {
    isCustomData: false,
    tagListsVersion: CURRENT_TAG_LISTS_VERSION,
    videoPros: ['Markus Brandl', 'Sandra Keller', 'Tobias Weber'],
    videoClubs: [...DEFAULT_VIDEO_CLUBS],
    videoShotTypes: [...DEFAULT_VIDEO_SHOT_TYPES],
    videoTechniques: [...DEFAULT_VIDEO_TECHNIQUES],
    videoConditions: DEFAULT_VIDEO_CONDITIONS.map((c) => ({ ...c })),
    videos: [
      {
        id: 'vid-1',
        title: 'Hüftrotation im Abschwung – der Schlüssel zu mehr Länge',
        pro: 'Markus Brandl',
        category: 'Driver',
        subcategory: 'Standard-Schlag',
        subcategories: ['Transition & Downswing'],
        situation: 'Gegenwind',
        situations: ['Gegenwind'],
        shotTypes: ['Standard-Schlag'],
        techniques: ['Transition & Downswing'],
        conditions: ['Gegenwind'],
        url: 'https://www.youtube.com/watch?v=xQ6vP0wJ0uQ',
        pinned: true,
        isTopLevel: true,
        tags: ['Hüfte', 'Länge'],
        notes: 'Gewicht früh auf die linke Seite. Drill mit Alignment-Stick an der Hüfte, 10 Probeschwünge vor jeder Serie.',
        analysis: [
          { time: '0:40', text: 'Ausgangsposition und Gewichtsverteilung' },
          { time: '2:15', text: 'Alignment-Stick Drill an der Hüfte' },
        ],
      },
      {
        id: 'vid-2',
        title: 'Der neutrale Griff in drei Schritten',
        pro: 'Markus Brandl',
        category: 'Eisen',
        subcategory: 'Standard-Schlag',
        subcategories: ['Griff', 'Setup & Alignment'],
        situation: '',
        situations: [],
        shotTypes: ['Standard-Schlag'],
        techniques: ['Griff', 'Setup & Alignment'],
        conditions: [],
        url: 'https://www.youtube.com/watch?v=9x5rP2eK0mY',
        pinned: false,
        isTopLevel: true,
        tags: ['Griffdruck'],
        notes: 'Zwei bis drei Knöchel der linken Hand sichtbar. Griffdruck 4 von 10.',
        analysis: [],
      },
      {
        id: 'vid-3',
        title: 'Chip & Run mit dem Eisen 8',
        pro: 'Sandra Keller',
        category: 'Eisen',
        subcategory: 'Chip / Bump & Run',
        subcategories: ['Impact & Lowpoint'],
        situation: '',
        situations: ['Fairway'],
        shotTypes: ['Chip / Bump & Run'],
        techniques: ['Impact & Lowpoint', 'Ballposition'],
        conditions: ['Fairway'],
        url: 'https://www.youtube.com/watch?v=3vT8m4L1kQw',
        pinned: true,
        isTopLevel: true,
        tags: ['Eisen 8', 'Landepunkt'],
        notes: 'Ball rechts der Mitte, Hände vorn, Putt-Bewegung. Landepunkt 1 m auf dem Grün anvisieren.',
        analysis: [
          { time: '0:25', text: 'Schlägerwahl und Ballposition' },
          { time: '1:45', text: 'Bewegung wie beim Putt ohne Handgelenke' },
        ],
      },
      {
        id: 'vid-4',
        title: 'Konstante Längenkontrolle beim Putten',
        pro: 'Sandra Keller',
        category: 'Putter',
        subcategory: 'Lag Putt',
        subcategories: ['Tempo & Rhythmus', 'Greenreading'],
        situation: 'Downhill',
        situations: ['Downhill'],
        shotTypes: ['Lag Putt'],
        techniques: ['Tempo & Rhythmus', 'Greenreading'],
        conditions: ['Downhill'],
        url: 'https://www.youtube.com/watch?v=7yK2n9R4pLs',
        pinned: false,
        isTopLevel: true,
        tags: ['Tempo', 'Leiter-Drill'],
        notes: 'Rückschwung und Durchschwung im gleichen Rhythmus halten. Blick kurz aufs Ziel vor dem Putt.',
        analysis: [{ time: '1:10', text: 'Leiter-Drill Setup von 1 bis 4 Metern' }],
      },
      {
        id: 'vid-5',
        title: 'Sauberer Ball-Boden-Kontakt beim Pitch',
        pro: 'Markus Brandl',
        category: 'Wedges',
        subcategory: 'Pitch',
        subcategories: ['Impact & Lowpoint'],
        situation: 'Hardpan / Tight Lie',
        situations: ['Hardpan / Tight Lie'],
        shotTypes: ['Pitch'],
        techniques: ['Impact & Lowpoint'],
        conditions: ['Hardpan / Tight Lie'],
        url: 'https://www.youtube.com/watch?v=5mN8q1W6zXc',
        pinned: false,
        isTopLevel: true,
        tags: ['Bounce', '56°'],
        notes: 'Schlägerblatt neutral bis leicht offen, Körper dreht gleichmäßig durch den Ball.',
        analysis: [{ time: '0:55', text: 'Wie der Bounce des Wedges arbeitet' }],
      },
      {
        id: 'vid-6',
        title: 'Par-5-Strategie: Clever vorlegen statt Risiko',
        pro: 'Tobias Weber',
        category: 'Course Management',
        subcategory: 'Standard-Schlag',
        subcategories: ['Setup & Alignment'],
        situation: 'Gegenwind',
        situations: ['Gegenwind', 'Wasserhindernis'],
        shotTypes: ['Standard-Schlag'],
        techniques: ['Setup & Alignment'],
        conditions: ['Gegenwind', 'Wasserhindernis'],
        url: 'https://www.youtube.com/watch?v=2bH4k8P9vNr',
        pinned: false,
        isTopLevel: true,
        tags: ['Lieblingsdistanz', 'Score'],
        notes: 'Immer auf meine sichere 85-m-Marke vorlegen (PW Halb oder 52° Dreiviertel), niemals ins Fairwaybunker-Risiko.',
        analysis: [{ time: '1:30', text: 'Streuung von Holz 3 vs. Hybrid 4' }],
      },
    ],
    trainings: [
      {
        id: 'tr-1',
        date: '2026-12-07',
        category: 'Putting',
        duration: 45,
        location: 'Indoor-Anlage',
        notes: 'Gate-Drill aus 1,5 m: 17 von 20. Leiter-Drill fühlt sich deutlich sicherer an.',
      },
      {
        id: 'tr-2',
        date: '2026-12-03',
        category: 'Eisenspiel',
        duration: 60,
        location: 'Driving Range',
        notes: 'Eisen 7 und 9, Fokus auf Hüftrotation. Ballkontakt besser, Tendenz noch leichter Push.',
      },
      {
        id: 'tr-3',
        date: '2026-11-28',
        category: 'Pitchen',
        duration: 50,
        location: 'Kurzspielbereich',
        notes: 'Wedge Matrix überprüft: 56° halber Schwung konstant 58 m carry.',
      },
      {
        id: 'tr-4',
        date: '2026-11-21',
        category: 'Driver',
        duration: 40,
        location: 'Driving Range',
        notes: 'Höher aufgeteet, Ballposition weiter links. Weniger Slice, 7 von 10 im Zielkorridor.',
      },
      {
        id: 'tr-5',
        date: '2026-11-14',
        category: 'Chippen',
        duration: 35,
        location: 'Kurzspielbereich',
        notes: 'Chip & Run mit Eisen 8 – Landepunkt mit Handtuch markiert.',
      },
      {
        id: 'tr-6',
        date: '2026-11-08',
        category: 'Platzrunde',
        duration: 130,
        location: '9 Loch Platz',
        notes: 'Ruhige Tee-Shots, sichere Annäherungsbälle auf den Par 3, konsequent Routine gespielt.',
      },
    ],
    wedges: [
      { id: 'w-1', club: 'PW', half: 85, threeQuarter: 100, full: 115 },
      { id: 'w-2', club: '52°', half: 70, threeQuarter: 85, full: 98 },
      { id: 'w-3', club: '56°', half: 58, threeQuarter: 72, full: 85 },
      { id: 'w-4', club: '60°', half: 45, threeQuarter: 58, full: 70 },
    ],
    rounds: [
      { id: 'r-1', date: '2026-10-18', course: 'GC Wörthsee', tournament: 'Herbstpreis', score: 91, hcp: 18.4 },
      { id: 'r-2', date: '2026-10-03', course: 'GC Starnberg', tournament: 'Monatsbecher Oktober', score: 95, hcp: 19.0 },
      { id: 'r-3', date: '2026-09-12', course: 'GC Feldafing', tournament: 'Clubmeisterschaft', score: 93, hcp: 19.0 },
      { id: 'r-4', date: '2026-08-29', course: 'GC Wörthsee', tournament: 'Monatsbecher August', score: 97, hcp: 19.6 },
      { id: 'r-5', date: '2026-08-08', course: 'GC Tutzing', tournament: 'Sommerturnier', score: 94, hcp: 19.6 },
      { id: 'r-6', date: '2026-07-19', course: 'GC Wörthsee', tournament: 'Monatsbecher Juli', score: 99, hcp: 20.5 },
      { id: 'r-7', date: '2026-06-28', course: 'GC Starnberg', tournament: 'Early Bird Turnier', score: 98, hcp: 20.8 },
      { id: 'r-8', date: '2026-06-06', course: 'GC Feldafing', tournament: 'Saisoneröffnung', score: 102, hcp: 21.3 },
    ],
  };
}

// =========================================================================
// 2. APPLICATION STATE, AUTH & CLOUD SYNC
// =========================================================================
let state: GolfGuruState = createDefaultData();
let currentView: ViewId = 'overview';
let videoFilter = 'Top Level';
let videoShotTypeFilter = '';
let videoTechniqueFilter = '';
let videoConditionFilter = '';
let videoSearch = '';
let draftVideoSnapshots: VideoSnapshot[] = [];
let draftVideoShotTypes: string[] = [];
let draftVideoTechniques: string[] = [];
let draftVideoConditions: string[] = [];
let draftVideoRelatedIds: string[] = [];
let draftRelatedSearch = '';
let draftEditingVideoId: string | null = null;
const expandedRelatedVideoCards = new Set<string>();
let isVideoModalOpen = false;
let activeLightboxVideoId: string | null = null;
let activeLightboxIndex = 0;

let currentUser: User | null = null;
let isLocalFallbackMode = false;
let syncStatus: SyncStatus = 'idle';
let syncDebounceTimer: number | null = null;
let loginErrorMsg = '';
let loginSubmitting = false;

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let isStandaloneMode =
  window.matchMedia('(display-mode: standalone)').matches ||
  (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIOSDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e as BeforeInstallPromptEvent;
  renderPWASlots();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  isStandaloneMode = true;
  renderPWASlots();
  showToast('Golf-Guru wurde erfolgreich installiert.');
});

// Flush pending debounced cloud save if tab becomes hidden on iOS/Desktop
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && syncDebounceTimer !== null && supabase && currentUser) {
    window.clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
    void pushStateToSupabase(currentUser.id, state);
  }
});

function isValidStateShape(obj: unknown): obj is GolfGuruState {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Partial<GolfGuruState>;
  return (
    Array.isArray(candidate.videos) &&
    Array.isArray(candidate.trainings) &&
    Array.isArray(candidate.wedges) &&
    Array.isArray(candidate.rounds)
  );
}

function isVideoTopLevel(v: GolfVideo): boolean {
  return v.isTopLevel !== false;
}

function getVideoPros(): string[] {
  const list = Array.isArray(state.videoPros)
    ? state.videoPros
    : Array.from(new Set(state.videos.map((v) => String(v.pro || '').trim()).filter(Boolean)));
  return [...list].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
}

function getVideoClubs(): string[] {
  const list =
    Array.isArray(state.videoClubs) && state.videoClubs.length > 0
      ? state.videoClubs
      : DEFAULT_VIDEO_CLUBS;
  return [...list];
}

function getVideoShotTypes(): string[] {
  const list = Array.isArray(state.videoShotTypes) ? state.videoShotTypes : DEFAULT_VIDEO_SHOT_TYPES;
  return [...list].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
}

function getVideoTechniques(): string[] {
  const list = Array.isArray(state.videoTechniques) ? state.videoTechniques : DEFAULT_VIDEO_TECHNIQUES;
  return [...list].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
}

let lastSelectedConditionGroup: ConditionGroup = 'Gelände und Neigung';

function isConditionGroup(val: unknown): val is ConditionGroup {
  return typeof val === 'string' && CONDITION_GROUPS.includes(val as ConditionGroup);
}

function inferConditionGroup(name: string): ConditionGroup {
  const lower = name.trim().toLowerCase();
  for (const grp of DEFAULT_VIDEO_CONDITION_GROUPS) {
    if (grp.items.some((item) => item.toLowerCase() === lower)) {
      return grp.label;
    }
  }
  if (
    /\b(downhill|uphill|downslope|upslope|sidehill|above feet|below feet|hanglage|neigung|gelände)\b|hang|schräglage/i.test(
      lower
    )
  ) {
    return 'Gelände und Neigung';
  }
  if (/wind|regen|kälte|hitze|nebel|schnee|wetter|frost|sturm/i.test(lower)) {
    return 'Wetter';
  }
  if (/baum|bäume|dogleg|wasser|hindernis|graben|busch|zaun|\bob\b/i.test(lower)) {
    return 'Hindernisse';
  }
  return 'Untergrund';
}

function normalizeVideoConditionItems(raw: unknown): VideoConditionItem[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_VIDEO_CONDITIONS.map((c) => ({ ...c }));
  }
  const seen = new Set<string>();
  const result: VideoConditionItem[] = [];
  for (const entry of raw) {
    let name = '';
    let group: ConditionGroup | null = null;
    if (typeof entry === 'string') {
      name = entry.trim();
      group = name ? inferConditionGroup(name) : null;
    } else if (entry && typeof entry === 'object') {
      const obj = entry as { name?: unknown; group?: unknown };
      name = String(obj.name || '').trim();
      const rawGroup = typeof obj.group === 'string' ? obj.group.trim() : '';
      group =
        rawGroup === 'Hanglage'
          ? 'Gelände und Neigung'
          : isConditionGroup(rawGroup)
          ? rawGroup
          : name
          ? inferConditionGroup(name)
          : null;
    }
    if (!name || !group) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ name, group });
  }
  return result.sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));
}

function getVideoConditionItems(): VideoConditionItem[] {
  return normalizeVideoConditionItems(state.videoConditions);
}

function getVideoConditions(): string[] {
  return getVideoConditionItems().map((c) => c.name);
}

function getConditionGroupMap(): Map<string, ConditionGroup> {
  const map = new Map<string, ConditionGroup>();
  for (const item of getVideoConditionItems()) {
    map.set(item.name, item.group);
  }
  return map;
}

function getConditionGroupForName(name: string, groupMap: Map<string, ConditionGroup>): ConditionGroup {
  return groupMap.get(name) ?? inferConditionGroup(name);
}

function buildGroupedConditionNames(names: string[]): Array<{ label: ConditionGroup; items: string[] }> {
  const groupMap = getConditionGroupMap();
  const buckets = new Map<ConditionGroup, string[]>();
  for (const g of CONDITION_GROUPS) buckets.set(g, []);
  const uniqueNames = Array.from(new Set(names.map((n) => n.trim()).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, 'de', { sensitivity: 'base' })
  );
  for (const name of uniqueNames) {
    const grp = getConditionGroupForName(name, groupMap);
    buckets.get(grp)!.push(name);
  }
  return CONDITION_GROUPS.map((label) => ({ label, items: buckets.get(label)! })).filter(
    (g) => g.items.length > 0
  );
}

function normalizeVideoCategory(cat: string, validClubs: string[]): string {
  const trimmed = (cat || '').trim();
  const mapped =
    trimmed === 'Allgemein & Mental' || trimmed === 'Alignment & Mental'
      ? 'Common Drills'
      : trimmed === 'CM'
      ? 'Course Management'
      : trimmed;
  if (validClubs.includes(mapped)) return mapped;
  return validClubs.includes('Common Drills') ? 'Common Drills' : validClubs[0] || 'Common Drills';
}

function isSafeImageDataUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    /^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(url)
  );
}

function getVideoShotTypesForVideo(v: GolfVideo): string[] {
  if (Array.isArray(v.shotTypes)) {
    return Array.from(new Set(v.shotTypes.map((s) => String(s || '').trim()).filter(Boolean))).slice(
      0,
      MAX_VIDEO_SHOT_TYPES
    );
  }
  return [];
}

function getVideoTechniquesForVideo(v: GolfVideo): string[] {
  if (Array.isArray(v.techniques)) {
    return Array.from(new Set(v.techniques.map((s) => String(s || '').trim()).filter(Boolean))).slice(
      0,
      MAX_VIDEO_TECHNIQUES
    );
  }
  if (Array.isArray(v.subcategories)) {
    return Array.from(new Set(v.subcategories.map((s) => String(s || '').trim()).filter(Boolean))).slice(
      0,
      MAX_VIDEO_TECHNIQUES
    );
  }
  const single = (v.subcategory || '').trim();
  return single ? [single] : [];
}

function getVideoConditionsForVideo(v: GolfVideo): string[] {
  if (Array.isArray(v.conditions)) {
    return Array.from(new Set(v.conditions.map((s) => String(s || '').trim()).filter(Boolean)));
  }
  if (Array.isArray(v.situations)) {
    return Array.from(new Set(v.situations.map((s) => String(s || '').trim()).filter(Boolean)));
  }
  const single = (v.situation || '').trim();
  return single ? [single] : [];
}

function normalizeTagArray(arrVal: unknown, legacySingle: unknown, maxLen: number | null = null): string[] {
  const rawList: string[] = Array.isArray(arrVal)
    ? arrVal.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof legacySingle === 'string' && legacySingle.trim()
    ? [legacySingle.trim()]
    : [];
  const deduped = Array.from(new Set(rawList));
  return maxLen !== null ? deduped.slice(0, maxLen) : deduped;
}

const LEGACY_TO_SHOT_TYPE: Record<string, string> = {
  Bunker: 'Bunkerschlag',
  'Greenside Bunker': 'Bunkerschlag',
  'Fairway Bunker': 'Bunkerschlag',
  'Chippen Grün': 'Chip / Bump & Run',
  'Pitchen kurz (<30m)': 'Pitch',
  'Pitchen lang': 'Pitch',
  Putting: 'Short Putt',
};

const LEGACY_TO_TECHNIQUE: Record<string, string> = {
  Alignment: 'Setup & Alignment',
  Setup: 'Setup & Alignment',
  Backswing: 'Takeaway & Backswing',
  Takeaway: 'Takeaway & Backswing',
  Downswing: 'Transition & Downswing',
  Transition: 'Transition & Downswing',
  Finish: 'Finish',
  Greenreading: 'Greenreading',
  Griff: 'Griff',
  Posture: 'Posture & Balance',
  'Lowpoint-Control': 'Impact & Lowpoint',
};

const LEGACY_TO_CONDITION: Record<string, string> = {
  'Tight Lie': 'Hardpan / Tight Lie',
  Hardpan: 'Hardpan / Tight Lie',
  'Ball Above Feet': 'Ball Above Feet',
  'Ball Below Feet': 'Ball Below Feet',
  Downhill: 'Downhill',
  Downslope: 'Downhill',
  Uphill: 'Uphill',
  'Bunker / nass': 'Bunker (nass)',
  'Bunker / trocken': 'Bunker (trocken)',
  Wind: 'Gegenwind',
};

function migrateLegacyVideoClassification(v: GolfVideo): {
  shotTypes: string[];
  techniques: string[];
  conditions: string[];
} {
  const legacySubs = normalizeTagArray(v.subcategories, v.subcategory, null);
  const legacySits = normalizeTagArray(v.situations, v.situation, null);

  const shotTypesSet = new Set<string>();
  const techSet = new Set<string>();
  const condSet = new Set<string>();

  legacySubs.forEach((tag) => {
    if (LEGACY_TO_SHOT_TYPE[tag]) {
      shotTypesSet.add(LEGACY_TO_SHOT_TYPE[tag]);
    } else if (LEGACY_TO_TECHNIQUE[tag]) {
      techSet.add(LEGACY_TO_TECHNIQUE[tag]);
    } else if (LEGACY_TO_CONDITION[tag]) {
      condSet.add(LEGACY_TO_CONDITION[tag]);
    } else if (DEFAULT_VIDEO_SHOT_TYPES.includes(tag)) {
      shotTypesSet.add(tag);
    } else if (DEFAULT_VIDEO_TECHNIQUES.includes(tag)) {
      techSet.add(tag);
    } else if (DEFAULT_VIDEO_CONDITION_NAMES.includes(tag)) {
      condSet.add(tag);
    } else {
      techSet.add(tag);
    }
  });

  legacySits.forEach((tag) => {
    if (LEGACY_TO_TECHNIQUE[tag]) {
      techSet.add(LEGACY_TO_TECHNIQUE[tag]);
    } else if (LEGACY_TO_CONDITION[tag]) {
      condSet.add(LEGACY_TO_CONDITION[tag]);
    } else {
      condSet.add(tag);
    }
  });

  return {
    shotTypes: Array.from(shotTypesSet).slice(0, MAX_VIDEO_SHOT_TYPES),
    techniques: Array.from(techSet).slice(0, MAX_VIDEO_TECHNIQUES),
    conditions: Array.from(condSet),
  };
}

function normalizeState(snapshot: GolfGuruState): GolfGuruState {
  const videoPros = Array.isArray(snapshot.videoPros)
    ? Array.from(new Set(snapshot.videoPros.map((p) => String(p).trim()).filter(Boolean)))
    : Array.from(
        new Set(snapshot.videos.map((v) => String(v.pro || '').trim()).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));

  const shouldMigrateToV3 = snapshot.tagListsVersion !== CURRENT_TAG_LISTS_VERSION;

  const videoClubs = shouldMigrateToV3
    ? [...DEFAULT_VIDEO_CLUBS]
    : Array.isArray(snapshot.videoClubs) && snapshot.videoClubs.length > 0
    ? Array.from(
        new Set(
          snapshot.videoClubs
            .map((c) => {
              const trimmed = String(c).trim();
              if (trimmed === 'Allgemein & Mental' || trimmed === 'Alignment & Mental') {
                return 'Common Drills';
              }
              return trimmed;
            })
            .filter(Boolean)
        )
      )
    : [...DEFAULT_VIDEO_CLUBS];

  const videoShotTypes = shouldMigrateToV3
    ? [...DEFAULT_VIDEO_SHOT_TYPES]
    : Array.isArray(snapshot.videoShotTypes)
    ? Array.from(new Set(snapshot.videoShotTypes.map((s) => String(s).trim()).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'de', { sensitivity: 'base' })
      )
    : [...DEFAULT_VIDEO_SHOT_TYPES];

  const videoTechniques = shouldMigrateToV3
    ? [...DEFAULT_VIDEO_TECHNIQUES]
    : Array.isArray(snapshot.videoTechniques)
    ? Array.from(new Set(snapshot.videoTechniques.map((t) => String(t).trim()).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'de', { sensitivity: 'base' })
      )
    : [...DEFAULT_VIDEO_TECHNIQUES];

  const videoConditions: VideoConditionItem[] = shouldMigrateToV3
    ? DEFAULT_VIDEO_CONDITIONS.map((c) => ({ ...c }))
    : normalizeVideoConditionItems(snapshot.videoConditions);

  const normalizedVideos: GolfVideo[] = snapshot.videos.map((v) => {
    const hasExplicitV3Fields =
      Array.isArray(v.shotTypes) || Array.isArray(v.techniques) || Array.isArray(v.conditions);
    const migrated =
      shouldMigrateToV3 && !hasExplicitV3Fields
        ? migrateLegacyVideoClassification(v)
        : {
            shotTypes: normalizeTagArray(v.shotTypes, undefined, MAX_VIDEO_SHOT_TYPES),
            techniques: normalizeTagArray(
              Array.isArray(v.techniques) ? v.techniques : v.subcategories,
              v.subcategory,
              MAX_VIDEO_TECHNIQUES
            ),
            conditions: normalizeTagArray(
              Array.isArray(v.conditions) ? v.conditions : v.situations,
              v.situation,
              null
            ),
          };

    const club = normalizeVideoCategory(v.category, videoClubs);

    return {
      ...v,
      category: club,
      shotTypes: migrated.shotTypes,
      techniques: migrated.techniques,
      conditions: migrated.conditions,
      subcategory: migrated.shotTypes[0] || '',
      subcategories: migrated.techniques,
      situation: migrated.conditions[0] || '',
      situations: migrated.conditions,
      isTopLevel: v.isTopLevel !== false,
      snapshots: Array.isArray(v.snapshots)
        ? v.snapshots
            .filter((s): s is VideoSnapshot => Boolean(s && isSafeImageDataUrl(s.dataUrl)))
            .slice(0, MAX_VIDEO_SNAPSHOTS)
            .map((s) => ({
              id: s.id || generateId('snap'),
              dataUrl: s.dataUrl,
              caption: typeof s.caption === 'string' ? s.caption : '',
            }))
        : [],
      relatedVideoIds: Array.isArray(v.relatedVideoIds)
        ? Array.from(new Set(v.relatedVideoIds.map((id) => String(id)).filter(Boolean)))
        : [],
    };
  });

  const validVideoIds = new Set(normalizedVideos.map((v) => v.id));
  const videoMap = new Map(normalizedVideos.map((v) => [v.id, v]));

  normalizedVideos.forEach((v) => {
    v.relatedVideoIds = (v.relatedVideoIds || [])
      .filter((id) => id !== v.id && validVideoIds.has(id))
      .slice(0, 4);
  });

  // Enforce two-way symmetry within the 4-link limit
  normalizedVideos.forEach((v) => {
    v.relatedVideoIds = (v.relatedVideoIds || []).filter((otherId) => {
      const other = videoMap.get(otherId);
      if (!other) return false;
      const otherRel = other.relatedVideoIds || [];
      if (otherRel.includes(v.id)) return true;
      if (otherRel.length < 4) {
        other.relatedVideoIds = [...otherRel, v.id];
        return true;
      }
      return false;
    });
  });

  return {
    ...snapshot,
    tagListsVersion: CURRENT_TAG_LISTS_VERSION,
    videoPros,
    videoClubs,
    videoShotTypes,
    videoTechniques,
    videoConditions,
    videos: normalizedVideos,
  };
}

function loadLocalCache(): GolfGuruState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultData();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidStateShape(parsed)) return createDefaultData();
    return normalizeState(parsed);
  } catch {
    return createDefaultData();
  }
}

function writeLocalCache(snapshot: GolfGuruState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

function setSyncStatus(status: SyncStatus): void {
  syncStatus = status;
  renderSyncStatus();
}

function renderSyncStatus(): void {
  const desktopEl = document.getElementById('sidebar-sync-status');
  const mobileEl = document.getElementById('mobile-sync-status');

  let desktopHtml = '';
  let mobileHtml = '';

  switch (syncStatus) {
    case 'saving':
      desktopHtml = `
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5 animate-spin"></i>
          <span>Speichert...</span>
        </span>
      `;
      mobileHtml = `<span class="text-[11px] font-medium text-muted whitespace-nowrap">Speichert...</span>`;
      break;
    case 'loading':
      desktopHtml = `
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5 animate-spin"></i>
          <span>Lädt...</span>
        </span>
      `;
      mobileHtml = `<span class="text-[11px] font-medium text-muted whitespace-nowrap">Lädt...</span>`;
      break;
    case 'synced':
      desktopHtml = `
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-forest">
          <span>Synchronisiert ✓</span>
        </span>
      `;
      mobileHtml = `<span class="text-[11px] font-medium text-forest whitespace-nowrap">Synchronisiert ✓</span>`;
      break;
    case 'error':
      desktopHtml = `
        <button type="button" onclick="retryCloudSync()" class="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline">
          <span>Sync-Fehler · Erneut versuchen</span>
        </button>
      `;
      mobileHtml = `
        <button type="button" onclick="retryCloudSync()" class="text-[11px] font-medium text-red-700 underline whitespace-nowrap">
          Sync-Fehler
        </button>
      `;
      break;
    case 'local':
      desktopHtml = `<span class="text-xs text-muted">Lokale Vorschau</span>`;
      mobileHtml = `<span class="text-[11px] text-muted whitespace-nowrap">Lokal</span>`;
      break;
    default:
      desktopHtml = '';
      mobileHtml = '';
  }

  if (desktopEl) desktopEl.innerHTML = desktopHtml;
  if (mobileEl) mobileEl.innerHTML = mobileHtml;
  refreshIcons();
}

async function pushStateToSupabase(userId: string, snapshot: GolfGuruState): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('golf_state')
      .upsert({ user_id: userId, data: snapshot }, { onConflict: 'user_id' });

    if (error) {
      console.error('Supabase upsert error:', error.message);
      setSyncStatus('error');
      return false;
    }

    setSyncStatus('synced');
    return true;
  } catch (err) {
    console.error('Supabase upsert exception:', err);
    setSyncStatus('error');
    return false;
  }
}

async function loadCloudState(user: User): Promise<void> {
  if (!supabase) return;
  setSyncStatus('loading');

  try {
    const { data: row, error } = await supabase
      .from('golf_state')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Supabase select error:', error.message);
      state = loadLocalCache();
      setSyncStatus('error');
      showToast('Cloud-Daten konnten nicht geladen werden. Lokaler Stand aktiv.', 'error');
      return;
    }

    if (!row || !row.data || !isValidStateShape(row.data)) {
      // Initialize new user row with default sample data
      const initial = createDefaultData();
      state = initial;
      writeLocalCache(initial);
      await pushStateToSupabase(user.id, initial);
    } else {
      const rawConds = (row.data as { videoConditions?: unknown }).videoConditions;
      const needsConditionObjectMigration =
        Array.isArray(rawConds) &&
        rawConds.some(
          (item) =>
            typeof item === 'string' ||
            !item ||
            typeof item !== 'object' ||
            !isConditionGroup((item as { group?: unknown }).group)
        );
      const rawClubs = (row.data as { videoClubs?: unknown }).videoClubs;
      const rawVideos = (row.data as { videos?: Array<{ category?: unknown }> }).videos;
      const isLegacyCommonDrillsName = (val: unknown): boolean =>
        typeof val === 'string' &&
        (val.trim() === 'Allgemein & Mental' || val.trim() === 'Alignment & Mental');
      const needsClubRenameMigration =
        (Array.isArray(rawClubs) && rawClubs.some(isLegacyCommonDrillsName)) ||
        (Array.isArray(rawVideos) && rawVideos.some((v) => isLegacyCommonDrillsName(v?.category)));
      const needsTagMigration =
        (row.data as Partial<GolfGuruState>).tagListsVersion !== CURRENT_TAG_LISTS_VERSION ||
        needsConditionObjectMigration ||
        needsClubRenameMigration;
      state = normalizeState(row.data);
      writeLocalCache(state);
      if (needsTagMigration) {
        await pushStateToSupabase(user.id, state);
      } else {
        setSyncStatus('synced');
      }
    }
  } catch (err) {
    console.error('loadCloudState failed:', err);
    state = loadLocalCache();
    setSyncStatus('error');
  }
}

function saveState(markCustom = true): void {
  if (markCustom) state.isCustomData = true;
  writeLocalCache(state);
  updateUserSessionUI();

  if (supabase && currentUser) {
    setSyncStatus('saving');
    if (syncDebounceTimer !== null) {
      window.clearTimeout(syncDebounceTimer);
    }
    const userId = currentUser.id;
    syncDebounceTimer = window.setTimeout(() => {
      syncDebounceTimer = null;
      void pushStateToSupabase(userId, state);
    }, 800);
  } else if (isLocalFallbackMode) {
    setSyncStatus('local');
  }
}

async function retryCloudSync(): Promise<void> {
  if (!supabase || !currentUser) return;
  setSyncStatus('saving');
  const ok = await pushStateToSupabase(currentUser.id, state);
  if (ok) {
    showToast('Daten erfolgreich synchronisiert.');
  } else {
    showToast('Synchronisierung fehlgeschlagen.', 'error');
  }
}

function updateUserSessionUI(): void {
  const statusEl = document.getElementById('demo-status-label');
  if (statusEl) {
    if (currentUser?.email) {
      statusEl.textContent = currentUser.email;
    } else {
      statusEl.textContent = state.isCustomData ? 'Lokal gespeichert' : 'Vorschau mit Beispieldaten';
    }
  }

  const sidebarLogout = document.getElementById('sidebar-logout-btn');
  const mobileLogout = document.getElementById('mobile-logout-btn');
  const showLogout = Boolean(currentUser);
  if (sidebarLogout) sidebarLogout.classList.toggle('hidden', !showLogout);
  if (mobileLogout) mobileLogout.classList.toggle('hidden', !showLogout);
}

// =========================================================================
// 2B. AUTH SCREEN & SESSION FLOW
// =========================================================================
function showAuthScreen(): void {
  const authScreen = document.getElementById('auth-screen');
  const appShell = document.getElementById('app-shell');
  const mobileNav = document.getElementById('mobile-nav');

  if (appShell) appShell.classList.add('hidden');
  if (mobileNav) mobileNav.classList.add('hidden');
  if (authScreen) {
    authScreen.classList.remove('hidden');
    renderAuthScreen();
  }
}

function showAppShell(): void {
  const authScreen = document.getElementById('auth-screen');
  const appShell = document.getElementById('app-shell');
  const mobileNav = document.getElementById('mobile-nav');

  if (authScreen) authScreen.classList.add('hidden');
  if (appShell) appShell.classList.remove('hidden');
  if (mobileNav) mobileNav.classList.remove('hidden');

  updateUserSessionUI();
  renderNavigation();
  renderPWASlots();
  renderSyncStatus();
  renderActiveView();
}

function renderAuthScreen(): void {
  const authScreen = document.getElementById('auth-screen');
  if (!authScreen) return;

  authScreen.innerHTML = `
    <div class="min-h-screen bg-white flex flex-col items-center justify-center px-4 py-10">
      <div class="w-full max-w-md space-y-6">
        <!-- Brand Header -->
        <div class="flex flex-col items-center text-center">
          <span class="w-12 h-12 rounded-2xl bg-mint border border-gray-200 flex items-center justify-center mb-3">
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <ellipse cx="12" cy="19.5" rx="7.5" ry="2.2" fill="#52B788" />
              <path d="M10 19V4.5" stroke="#1B4332" stroke-width="2" stroke-linecap="round" />
              <path d="M10 4.5L18.5 7.5L10 10.5V4.5Z" fill="#1B4332" />
              <circle cx="15.5" cy="18.2" r="1.4" fill="#FFFFFF" stroke="#1B4332" stroke-width="1" />
            </svg>
          </span>
          <h1 class="text-2xl font-bold tracking-tight text-charcoal">Golf-Guru</h1>
          <p class="mt-1 text-sm text-muted">Persönliches Golf-Dashboard</p>
        </div>

        <!-- Login Card -->
        <div class="bg-surface border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 class="text-lg font-bold text-charcoal">Anmelden</h2>
            <p class="mt-1 text-xs text-muted leading-relaxed">
              Melde dich mit deinem Konto an, um Training, Videos, Wedge-Matrix und Handicap zwischen Mac und iPhone zu synchronisieren.
            </p>
          </div>

          ${
            !isSupabaseConfigured
              ? `
                <div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 leading-relaxed">
                  <strong>Hinweis zur Einrichtung:</strong> Bitte hinterlege <code class="font-mono">VITE_SUPABASE_URL</code> und <code class="font-mono">VITE_SUPABASE_ANON_KEY</code> in den Umgebungsvariablen, um die Cloud-Synchronisierung zu aktivieren.
                </div>
              `
              : ''
          }

          ${
            loginErrorMsg
              ? `
                <div class="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700" role="alert">
                  ${escapeHtml(loginErrorMsg)}
                </div>
              `
              : ''
          }

          <form onsubmit="handleLoginSubmit(event)" class="space-y-4">
            <div>
              <label for="login-email" class="block text-xs font-semibold text-muted mb-1.5">E-Mail-Adresse</label>
              <input
                id="login-email"
                type="email"
                required
                autocomplete="email"
                placeholder="name@beispiel.de"
                ${!isSupabaseConfigured ? 'disabled' : ''}
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-charcoal placeholder:text-muted focus:outline-none focus:border-forest transition-ui min-h-[46px] disabled:opacity-60"
              />
            </div>

            <div>
              <label for="login-password" class="block text-xs font-semibold text-muted mb-1.5">Passwort</label>
              <input
                id="login-password"
                type="password"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                ${!isSupabaseConfigured ? 'disabled' : ''}
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-charcoal placeholder:text-muted focus:outline-none focus:border-forest transition-ui min-h-[46px] disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              ${!isSupabaseConfigured || loginSubmitting ? 'disabled' : ''}
              class="w-full py-3 px-4 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              ${
                loginSubmitting
                  ? `<i data-lucide="refresh-cw" class="w-4 h-4 animate-spin"></i><span>Wird angemeldet...</span>`
                  : `<span>Anmelden</span>`
              }
            </button>
          </form>

          ${
            !isSupabaseConfigured
              ? `
                <div class="pt-3 border-t border-gray-200 text-center">
                  <button
                    type="button"
                    onclick="enterLocalFallbackMode()"
                    class="text-xs font-semibold text-forest hover:underline min-h-[40px] px-3"
                  >
                    Vorschau ohne Cloud-Sync öffnen →
                  </button>
                </div>
              `
              : ''
          }
        </div>
      </div>
    </div>
  `;
  refreshIcons();
}

async function handleLoginSubmit(e: Event): Promise<void> {
  e.preventDefault();
  if (!supabase || loginSubmitting) return;

  const emailEl = document.getElementById('login-email') as HTMLInputElement | null;
  const passEl = document.getElementById('login-password') as HTMLInputElement | null;
  const email = emailEl?.value.trim() || '';
  const password = passEl?.value || '';

  if (!email || !password) {
    loginErrorMsg = 'Bitte gib E-Mail und Passwort ein.';
    renderAuthScreen();
    return;
  }

  loginSubmitting = true;
  loginErrorMsg = '';
  renderAuthScreen();

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      loginErrorMsg = error?.message === 'Invalid login credentials'
        ? 'E-Mail oder Passwort ist nicht korrekt.'
        : (error?.message || 'Anmeldung fehlgeschlagen.');
      loginSubmitting = false;
      renderAuthScreen();
      return;
    }

    currentUser = data.user;
    loginSubmitting = false;
    loginErrorMsg = '';
    await loadCloudState(data.user);
    showAppShell();
    showToast('Willkommen zurück!');
  } catch {
    loginErrorMsg = 'Verbindung zu Supabase fehlgeschlagen. Bitte versuche es erneut.';
    loginSubmitting = false;
    renderAuthScreen();
  }
}

function enterLocalFallbackMode(): void {
  isLocalFallbackMode = true;
  state = loadLocalCache();
  setSyncStatus('local');
  showAppShell();
}

async function handleLogout(): Promise<void> {
  if (syncDebounceTimer !== null && supabase && currentUser) {
    window.clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
    await pushStateToSupabase(currentUser.id, state);
  }
  if (supabase) {
    await supabase.auth.signOut();
  }
  currentUser = null;
  isLocalFallbackMode = false;
  setSyncStatus('idle');
  closeModal();
  showAuthScreen();
  showToast('Erfolgreich abgemeldet.');
}

// =========================================================================
// 3. FORMATTING & UTILITY HELPERS
// =========================================================================
function escapeHtml(str: unknown): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeExternalUrl(url: string): string {
  if (!url) return '#';
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // ignore
  }
  return '#';
}

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const u = new URL(trimmed);
    let candidate: string | null = null;
    if (u.hostname.includes('youtu.be')) {
      candidate = u.pathname.replace(/^\/+/, '').split('/')[0] || null;
    } else if (u.searchParams.get('v')) {
      candidate = u.searchParams.get('v');
    } else {
      const shorts = u.pathname.match(/\/shorts\/([^/?#]+)/);
      const embed = u.pathname.match(/\/embed\/([^/?#]+)/);
      const live = u.pathname.match(/\/live\/([^/?#]+)/);
      candidate = shorts?.[1] || embed?.[1] || live?.[1] || null;
    }
    if (candidate && /^[a-zA-Z0-9_-]{6,20}$/.test(candidate)) {
      return candidate;
    }
  } catch {
    // ignore
  }
  return null;
}

function getYouTubeWatchUrl(url: string, startSeconds = 0): string {
  const ytId = extractYouTubeId(url);
  if (ytId) {
    const base = `https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}`;
    return startSeconds > 0 ? `${base}&t=${Math.floor(startSeconds)}s` : base;
  }
  return safeExternalUrl(url);
}

function timestampToSeconds(ts: string): number {
  const clean = ts.replace(/[\[\]\s]/g, '');
  const parts = clean.split(':').map((n) => parseInt(n, 10));
  if (parts.some((n) => isNaN(n) || n < 0)) return 0;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text: string, query: string): string {
  const raw = text || '';
  const q = query.trim();
  if (!q) return escapeHtml(raw);
  const regex = new RegExp(`(${escapeRegExp(q)})`, 'gi');
  const parts = raw.split(regex);
  return parts
    .map((part, idx) =>
      idx % 2 === 1
        ? `<mark class="bg-yellow-200 text-gray-900 rounded px-0.5">${escapeHtml(part)}</mark>`
        : escapeHtml(part)
    )
    .join('');
}

function renderTextWithClickableTimestamps(text: string, videoId: string, query: string): string {
  const raw = text || '';
  const tsRegex = /(\[\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b\]|\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b)/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tsRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      result += highlightText(raw.slice(lastIndex, match.index), query);
    }
    const token = match[1];
    const cleanLabel = token.replace(/^\[|\]$/g, '');
    const seconds = timestampToSeconds(cleanLabel);
    result += `<button type="button" onclick="openVideoPlayerModal('${videoId}', ${seconds})" title="Ab ${escapeHtml(cleanLabel)} in der App abspielen" class="bg-[#1B4332] text-white hover:bg-[#143326] text-[11px] font-mono px-1.5 py-0.5 rounded inline-flex items-center cursor-pointer transition-colors tabular-nums align-baseline">${highlightText(cleanLabel, query)}</button>`;
    lastIndex = tsRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    result += highlightText(raw.slice(lastIndex), query);
  }
  return result;
}

function formatGermanNumber(num: number, decimals = 1): string {
  return Number(num).toLocaleString('de-DE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatGermanDate(isoDate: string, withWeekday = false): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const months = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
  const weekdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const base = `${d.getDate()}. ${months[d.getMonth()]} ${d.getFullYear()}`;
  return withWeekday ? `${weekdays[d.getDay()]}, ${base}` : base;
}

function formatDuration(minutes: number): string {
  const m = Number(minutes) || 0;
  if (m < 60) return `${m} Min.`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (rem === 0) return `${h} Std.`;
  return `${h} Std. ${rem} Min.`;
}

function formatTotalHours(minutes: number): string {
  const m = Number(minutes) || 0;
  const hrs = m / 60;
  if (Number.isInteger(hrs)) return `${hrs} Std.`;
  return `${formatGermanNumber(hrs, 1)} Std.`;
}

function getSortedRoundsAsc(): GolfRound[] {
  return [...state.rounds].sort((a, b) => a.date.localeCompare(b.date));
}

function getSortedTrainingsDesc(): TrainingSession[] {
  return [...state.trainings].sort((a, b) => b.date.localeCompare(a.date));
}

function getHandicapStats() {
  const asc = getSortedRoundsAsc();
  const desc = [...asc].reverse();
  if (asc.length === 0) {
    return {
      currentHcp: null as number | null,
      prevDelta: null as number | null,
      seasonDelta: null as number | null,
      bestScore: null as number | null,
      avgScore: null as number | null,
      latestRound: null as GolfRound | null,
      earliestRound: null as GolfRound | null,
      asc: [] as GolfRound[],
      desc: [] as GolfRound[],
    };
  }
  const latest = asc[asc.length - 1];
  const prev = asc.length >= 2 ? asc[asc.length - 2] : null;
  const earliest = asc[0];
  const prevDelta = prev ? Number((latest.hcp - prev.hcp).toFixed(1)) : 0;
  const seasonDelta = Number((latest.hcp - earliest.hcp).toFixed(1));
  const scores = asc.map((r) => Number(r.score));
  const bestScore = Math.min(...scores);
  const avgScore = scores.reduce((acc, s) => acc + s, 0) / scores.length;

  return {
    currentHcp: latest.hcp,
    prevDelta,
    seasonDelta,
    bestScore,
    avgScore,
    latestRound: latest,
    earliestRound: earliest,
    asc,
    desc,
  };
}

function getWedgeStats() {
  const allDistances: { club: string; swing: string; distance: number }[] = [];
  state.wedges.forEach((w) => {
    [
      { label: 'Halb', val: Number(w.half) },
      { label: 'Dreiviertel', val: Number(w.threeQuarter) },
      { label: 'Voll', val: Number(w.full) },
    ].forEach((swing) => {
      if (swing.val > 0) {
        allDistances.push({
          club: w.club,
          swing: swing.label,
          distance: swing.val,
        });
      }
    });
  });
  allDistances.sort((a, b) => b.distance - a.distance);
  const min = allDistances.length ? allDistances[allDistances.length - 1].distance : 0;
  const max = allDistances.length ? allDistances[0].distance : 0;
  return {
    allDistances,
    min,
    max,
    clubCount: state.wedges.length,
  };
}

function getTrainingStats() {
  const sorted = getSortedTrainingsDesc();
  const totalMinutes = sorted.reduce((acc, t) => acc + (Number(t.duration) || 0), 0);
  const byCatMinutes: Record<string, number> = {};
  sorted.forEach((t) => {
    byCatMinutes[t.category] = (byCatMinutes[t.category] || 0) + (Number(t.duration) || 0);
  });
  let topCategory = '–';
  let topVal = -1;
  Object.entries(byCatMinutes).forEach(([cat, mins]) => {
    if (mins > topVal) {
      topVal = mins;
      topCategory = cat;
    }
  });
  return {
    count: sorted.length,
    totalMinutes,
    topCategory,
    latest: sorted[0] || null,
    sorted,
  };
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function showToast(message: string, type: 'success' | 'error' = 'success'): void {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const bgClass = type === 'error' ? 'bg-red-700 text-white' : 'bg-forest text-white';
  toast.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2.5 modal-enter ${bgClass}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-4px)';
    toast.style.transition = 'opacity 160ms ease, transform 160ms ease';
    window.setTimeout(() => toast.remove(), 180);
  }, 2800);
}

// =========================================================================
// 4. NAVIGATION & SHELL RENDERING
// =========================================================================
const NAV_ITEMS: { id: ViewId; label: string; mobileLabel: string; icon: string }[] = [
  { id: 'overview', label: 'Übersicht', mobileLabel: 'Übersicht', icon: 'layout-grid' },
  { id: 'videos', label: 'YT-Videothek', mobileLabel: 'Videos', icon: 'play-circle' },
  { id: 'training', label: 'Mein Trainingsboard', mobileLabel: 'Training', icon: 'clipboard-list' },
  { id: 'wedges', label: 'Wedge Matrix', mobileLabel: 'Wedges', icon: 'ruler' },
  { id: 'rounds', label: 'Turniere und Hcp', mobileLabel: 'Turniere', icon: 'trophy' },
];

function navigateTo(viewId: ViewId): void {
  currentView = viewId;
  renderNavigation();
  renderActiveView();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

function renderNavigation(): void {
  const desktopNav = document.getElementById('desktop-nav');
  if (desktopNav) {
    desktopNav.innerHTML = NAV_ITEMS.map((item) => {
      const active = item.id === currentView;
      return `
        <button
          type="button"
          onclick="navigateTo('${item.id}')"
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-ui min-h-[44px] whitespace-nowrap ${
            active
              ? 'bg-mint text-forest font-semibold border border-forest/20'
              : 'text-muted hover:text-charcoal hover:bg-surface font-medium border border-transparent'
          }"
        >
          <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0 ${active ? 'text-forest' : 'text-muted'}"></i>
          <span class="truncate">${item.label}</span>
        </button>
      `;
    }).join('');
  }

  const mobileNav = document.getElementById('mobile-nav');
  if (mobileNav) {
    mobileNav.innerHTML = `
      <div class="grid grid-cols-5 items-center h-16 px-1">
        ${NAV_ITEMS.map((item) => {
          const active = item.id === currentView;
          return `
            <button
              type="button"
              onclick="navigateTo('${item.id}')"
              class="flex flex-col items-center justify-center min-h-[44px] px-1 rounded-xl transition-ui ${
                active ? 'text-forest font-semibold' : 'text-muted hover:text-charcoal font-medium'
              }"
            >
              <i data-lucide="${item.icon}" class="w-5 h-5 ${active ? 'text-forest' : 'text-muted'}"></i>
              <span class="text-[11px] mt-1 tracking-tight truncate max-w-full">${item.mobileLabel}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  refreshIcons();
}

function renderPWASlots(): void {
  const sidebarSlot = document.getElementById('sidebar-pwa-slot');
  const mobileSlot = document.getElementById('mobile-pwa-slot');

  if (isStandaloneMode) {
    if (sidebarSlot) sidebarSlot.innerHTML = '';
    if (mobileSlot) mobileSlot.innerHTML = '';
    return;
  }

  if (deferredInstallPrompt) {
    if (sidebarSlot) {
      sidebarSlot.innerHTML = `
        <button
          type="button"
          onclick="triggerPWAInstall()"
          class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-forest bg-mint hover:bg-sage transition-ui min-h-[44px]"
        >
          <i data-lucide="download" class="w-4 h-4 shrink-0"></i>
          <span class="truncate">Als App installieren</span>
        </button>
      `;
    }
    if (mobileSlot) {
      mobileSlot.innerHTML = `
        <button
          type="button"
          onclick="triggerPWAInstall()"
          class="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-forest bg-mint hover:bg-sage transition-ui flex items-center gap-1.5 whitespace-nowrap"
        >
          <i data-lucide="download" class="w-3.5 h-3.5"></i>
          <span>Installieren</span>
        </button>
      `;
    }
  } else if (isIOSDevice) {
    if (sidebarSlot) sidebarSlot.innerHTML = '';
    if (mobileSlot) {
      mobileSlot.innerHTML = `
        <button
          type="button"
          onclick="openIOSInstallModal()"
          class="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-forest bg-mint hover:bg-sage transition-ui flex items-center gap-1.5 whitespace-nowrap"
        >
          <i data-lucide="smartphone" class="w-3.5 h-3.5"></i>
          <span>App laden</span>
        </button>
      `;
    }
  } else {
    if (sidebarSlot) sidebarSlot.innerHTML = '';
    if (mobileSlot) mobileSlot.innerHTML = '';
  }
  refreshIcons();
}

async function triggerPWAInstall(): Promise<void> {
  if (!deferredInstallPrompt) {
    openIOSInstallModal();
    return;
  }
  await deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice.outcome === 'accepted') {
    deferredInstallPrompt = null;
    renderPWASlots();
  }
}

function refreshIcons(): void {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function renderActiveView(): void {
  const container = document.getElementById('app-content');
  if (!container) return;

  switch (currentView) {
    case 'overview':
      container.innerHTML = renderOverviewView();
      break;
    case 'videos':
      container.innerHTML = renderVideosView();
      break;
    case 'training':
      container.innerHTML = renderTrainingView();
      break;
    case 'wedges':
      container.innerHTML = renderWedgesView();
      break;
    case 'rounds':
      container.innerHTML = renderRoundsView();
      break;
    default:
      container.innerHTML = renderOverviewView();
  }
  refreshIcons();
  if (currentView === 'videos') {
    attachVideoGridDragHandlers();
  }
  if (currentView === 'rounds') {
    attachChartInteractivity();
  }
}

// =========================================================================
// 5. SVG CHART BUILDERS (Sparkline & Interactive Hcp Chart)
// =========================================================================
function buildSparklineSVG(roundsAsc: GolfRound[]): string {
  if (!roundsAsc || roundsAsc.length === 0) {
    return '<div class="h-20 flex items-center text-xs text-muted">Noch keine Runden eingetragen.</div>';
  }
  if (roundsAsc.length === 1) {
    return `
      <svg viewBox="0 0 360 72" class="w-full h-20 overflow-visible" aria-label="Handicap-Verlauf">
        <line x1="8" y1="36" x2="352" y2="36" stroke="#1B4332" stroke-width="2.5" stroke-linecap="round" />
        <circle cx="180" cy="36" r="4.5" fill="#1B4332" />
      </svg>
    `;
  }
  const width = 360;
  const height = 72;
  const padX = 10;
  const padY = 10;
  const hcps = roundsAsc.map((r) => Number(r.hcp));
  const minVal = Math.min(...hcps);
  const maxVal = Math.max(...hcps);
  const span = maxVal - minVal || 1;

  const points = roundsAsc.map((r, idx) => {
    const x = padX + (idx / (roundsAsc.length - 1)) * (width - padX * 2);
    const normalized = (Number(r.hcp) - minVal) / span;
    const y = padY + (1 - normalized) * (height - padY * 2);
    return { x, y, r };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

  return `
    <svg viewBox="0 0 ${width} ${height}" class="w-full h-20 overflow-visible" aria-label="Handicap-Verlauf">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1B4332" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#1B4332" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#sparkGrad)" />
      <path d="${pathD}" fill="none" stroke="#1B4332" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${points[points.length - 1].x.toFixed(1)}" cy="${points[points.length - 1].y.toFixed(1)}" r="4" fill="#1B4332" />
    </svg>
  `;
}

function buildInteractiveHcpChartSVG(roundsAsc: GolfRound[]): string {
  if (!roundsAsc || roundsAsc.length === 0) {
    return '<div class="h-44 flex items-center justify-center text-sm text-muted">Trage deine erste Runde ein, um den Handicap-Verlauf zu sehen.</div>';
  }

  const width = 760;
  const height = 190;
  const padX = 20;
  const padTop = 22;
  const padBottom = 22;

  const hcps = roundsAsc.map((r) => Number(r.hcp));
  const minVal = Math.min(...hcps);
  const maxVal = Math.max(...hcps);
  const span = maxVal - minVal || 1;

  const points = roundsAsc.map((r, idx) => {
    const x =
      roundsAsc.length === 1
        ? width / 2
        : padX + (idx / (roundsAsc.length - 1)) * (width - padX * 2);
    const normalized = (Number(r.hcp) - minVal) / span;
    const y = padTop + (1 - normalized) * (height - padTop - padBottom);
    return { x, y, round: r };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD =
    points.length > 1
      ? `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${height - 6} L ${points[0].x.toFixed(1)} ${height - 6} Z`
      : '';

  const gridLines = [0.2, 0.5, 0.8]
    .map((ratio) => {
      const gy = (padTop + ratio * (height - padTop - padBottom)).toFixed(1);
      return `<line x1="${padX}" y1="${gy}" x2="${width - padX}" y2="${gy}" stroke="#E5E7EB" stroke-dasharray="4 4" stroke-width="1" />`;
    })
    .join('');

  const dots = points
    .map(
      (p, idx) => `
        <g class="hcp-point cursor-pointer" data-idx="${idx}">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="16" fill="transparent" />
          <circle
            cx="${p.x.toFixed(1)}"
            cy="${p.y.toFixed(1)}"
            r="4.5"
            fill="#FFFFFF"
            stroke="#1B4332"
            stroke-width="2.5"
            class="transition-ui"
          />
        </g>
      `
    )
    .join('');

  return `
    <div class="relative">
      <div id="hcp-chart-tooltip" class="hidden pointer-events-none absolute top-0 right-0 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm text-xs z-10"></div>
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-44 sm:h-48 overflow-visible" id="hcp-main-svg" aria-label="Interaktiver Handicap-Verlauf">
        <defs>
          <linearGradient id="hcpAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1B4332" stop-opacity="0.12" />
            <stop offset="100%" stop-color="#1B4332" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${areaD ? `<path d="${areaD}" fill="url(#hcpAreaGrad)" />` : ''}
        ${points.length > 1 ? `<path d="${pathD}" fill="none" stroke="#1B4332" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${dots}
      </svg>
    </div>
  `;
}

function attachChartInteractivity(): void {
  const svg = document.getElementById('hcp-main-svg');
  const tooltip = document.getElementById('hcp-chart-tooltip');
  if (!svg || !tooltip) return;

  const asc = getSortedRoundsAsc();
  const points = svg.querySelectorAll('.hcp-point');
  points.forEach((pt) => {
    const idx = Number(pt.getAttribute('data-idx'));
    const round = asc[idx];
    if (!round) return;

    const showTip = () => {
      tooltip.classList.remove('hidden');
      tooltip.innerHTML = `
        <div class="font-semibold text-charcoal">${escapeHtml(round.course)}</div>
        <div class="text-muted mt-0.5 tabular-nums">${formatGermanDate(round.date)} · Score ${round.score} · Hcp ${formatGermanNumber(round.hcp, 1)}</div>
      `;
    };
    const hideTip = () => tooltip.classList.add('hidden');

    pt.addEventListener('mouseenter', showTip);
    pt.addEventListener('mouseleave', hideTip);
    pt.addEventListener('click', showTip);
  });
}

// =========================================================================
// 6. VIEW RENDERERS (All 5 Pages)
// =========================================================================

function renderOverviewView(): string {
  const videoCount = state.videos.length;
  const trStats = getTrainingStats();
  const wedgeStats = getWedgeStats();
  const hcpStats = getHandicapStats();

  const hcpDisplay = hcpStats.currentHcp !== null ? formatGermanNumber(hcpStats.currentHcp, 1) : '–';
  const deltaVal = hcpStats.prevDelta;
  const deltaPositive = deltaVal !== null && deltaVal <= 0;
  const deltaSign = deltaVal !== null && deltaVal > 0 ? '+' : '';
  const deltaFormatted = deltaVal !== null ? `${deltaSign}${formatGermanNumber(deltaVal, 1)}` : '–';

  const wedgeRangeText =
    wedgeStats.allDistances.length > 0
      ? `${wedgeStats.min}–${wedgeStats.max} m`
      : '–';

  const latestTr = trStats.latest;

  return `
    <div class="space-y-8">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal text-balance">Hallo Jürgen</h1>
        <p class="mt-1 text-sm sm:text-base text-muted">Dein Spiel auf einen Blick.</p>
      </div>

      <section aria-label="Kennzahlen" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onclick="navigateTo('videos')"
          class="text-left bg-surface border border-gray-200 rounded-2xl p-5 hover:border-forest/40 hover:bg-mint/40 transition-ui group"
        >
          <div class="flex items-center justify-between text-xs font-medium text-muted">
            <span class="flex items-center gap-2">
              <i data-lucide="play-circle" class="w-4 h-4 text-forest"></i>
              <span>YT-Videothek</span>
            </span>
            <i data-lucide="arrow-right" class="w-4 h-4 text-muted group-hover:text-forest group-hover:translate-x-0.5 transition-ui"></i>
          </div>
          <div class="mt-3 text-3xl font-bold text-charcoal tabular-nums">${videoCount}</div>
          <div class="mt-1 text-xs text-muted">Technik-Videos deiner Pros</div>
        </button>

        <button
          type="button"
          onclick="navigateTo('training')"
          class="text-left bg-surface border border-gray-200 rounded-2xl p-5 hover:border-forest/40 hover:bg-mint/40 transition-ui group"
        >
          <div class="flex items-center justify-between text-xs font-medium text-muted">
            <span class="flex items-center gap-2">
              <i data-lucide="clipboard-list" class="w-4 h-4 text-forest"></i>
              <span>Mein Trainingsboard</span>
            </span>
            <i data-lucide="arrow-right" class="w-4 h-4 text-muted group-hover:text-forest group-hover:translate-x-0.5 transition-ui"></i>
          </div>
          <div class="mt-3 text-3xl font-bold text-charcoal tabular-nums">${trStats.count}</div>
          <div class="mt-1 text-xs text-muted tabular-nums">Einheiten · ${formatTotalHours(trStats.totalMinutes)}</div>
        </button>

        <button
          type="button"
          onclick="navigateTo('wedges')"
          class="text-left bg-surface border border-gray-200 rounded-2xl p-5 hover:border-forest/40 hover:bg-mint/40 transition-ui group"
        >
          <div class="flex items-center justify-between text-xs font-medium text-muted">
            <span class="flex items-center gap-2">
              <i data-lucide="ruler" class="w-4 h-4 text-forest"></i>
              <span>Wedge Matrix</span>
            </span>
            <i data-lucide="arrow-right" class="w-4 h-4 text-muted group-hover:text-forest group-hover:translate-x-0.5 transition-ui"></i>
          </div>
          <div class="mt-3 text-3xl font-bold text-charcoal tabular-nums">${wedgeRangeText}</div>
          <div class="mt-1 text-xs text-muted tabular-nums">${wedgeStats.clubCount} Schläger · Carry</div>
        </button>

        <button
          type="button"
          onclick="navigateTo('rounds')"
          class="text-left bg-surface border border-gray-200 rounded-2xl p-5 hover:border-forest/40 hover:bg-mint/40 transition-ui group"
        >
          <div class="flex items-center justify-between text-xs font-medium text-muted">
            <span class="flex items-center gap-2">
              <i data-lucide="trophy" class="w-4 h-4 text-forest"></i>
              <span>Turniere und Hcp</span>
            </span>
            <i data-lucide="arrow-right" class="w-4 h-4 text-muted group-hover:text-forest group-hover:translate-x-0.5 transition-ui"></i>
          </div>
          <div class="mt-3 flex items-baseline gap-2.5">
            <span class="text-3xl font-bold text-charcoal tabular-nums">${hcpDisplay}</span>
            ${
              deltaVal !== null
                ? `<span class="inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                    deltaPositive ? 'text-forest' : 'text-amber-700'
                  }">
                    <i data-lucide="${deltaPositive ? 'trending-down' : 'trending-up'}" class="w-3.5 h-3.5"></i>
                    ${deltaFormatted}
                  </span>`
                : ''
            }
          </div>
          <div class="mt-1 text-xs text-muted tabular-nums">${hcpStats.asc.length} Runden gespielt</div>
        </button>
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div class="bg-surface border border-gray-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between">
              <h2 class="text-xs font-semibold tracking-wider text-muted">HANDICAP-TREND</h2>
              <button
                type="button"
                onclick="navigateTo('rounds')"
                class="text-xs font-medium text-forest hover:underline whitespace-nowrap"
              >
                Alle Runden →
              </button>
            </div>

            <div class="mt-4 flex items-baseline justify-between gap-4 flex-wrap">
              <div>
                <div class="text-xs text-muted">Aktuelles Hcp</div>
                <div class="text-4xl font-bold text-charcoal tabular-nums mt-0.5">${hcpDisplay}</div>
              </div>
              ${
                deltaVal !== null
                  ? `<div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums ${
                      deltaPositive ? 'bg-mint text-forest' : 'bg-amber-50 text-amber-800'
                    }">
                      <i data-lucide="${deltaPositive ? 'trending-down' : 'trending-up'}" class="w-3.5 h-3.5"></i>
                      <span>${deltaFormatted} seit der letzten Runde</span>
                    </div>`
                  : ''
              }
            </div>

            <div class="mt-5">
              ${buildSparklineSVG(hcpStats.asc)}
            </div>
          </div>

          <div class="mt-4 pt-3.5 border-t border-gray-200 text-xs text-muted tabular-nums">
            ${
              hcpStats.latestRound
                ? `Letzte Runde: ${escapeHtml(hcpStats.latestRound.course)}, ${formatGermanDate(hcpStats.latestRound.date)} · Score ${hcpStats.latestRound.score}`
                : 'Noch keine Runde erfasst.'
            }
          </div>
        </div>

        <div class="bg-surface border border-gray-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 class="text-xs font-semibold tracking-wider text-muted">LETZTER TRAININGSEINTRAG</h2>
            ${
              latestTr
                ? `
                  <div class="mt-4 flex items-center gap-3 text-xs text-muted flex-wrap">
                    <span class="px-2.5 py-1 rounded-lg bg-mint text-forest font-semibold">${escapeHtml(latestTr.category)}</span>
                    <span class="inline-flex items-center gap-1 tabular-nums">
                      <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                      ${formatDuration(latestTr.duration)}
                    </span>
                  </div>
                  <div class="mt-3 text-lg font-bold text-charcoal tabular-nums">${formatGermanDate(latestTr.date, true)}</div>
                  <div class="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <i data-lucide="map-pin" class="w-3.5 h-3.5 text-forest"></i>
                    <span>${escapeHtml(latestTr.location)}</span>
                  </div>
                  <p class="mt-3 text-sm text-charcoal leading-relaxed">${escapeHtml(latestTr.notes)}</p>
                `
                : `
                  <p class="mt-4 text-sm text-muted">Noch keine Trainingseinheit eingetragen.</p>
                `
            }
          </div>

          <div class="mt-5 pt-3.5 border-t border-gray-200 flex items-center justify-between">
            <button
              type="button"
              onclick="navigateTo('training')"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline min-h-[44px]"
            >
              <span>Zum Trainingsboard</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2 class="text-xs font-semibold tracking-wider text-muted mb-3">SCHNELLZUGRIFF</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onclick="openTrainingModal()"
            class="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[48px] whitespace-nowrap"
          >
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Training eintragen</span>
          </button>
          <button
            type="button"
            onclick="openRoundModal()"
            class="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-surface border border-gray-200 text-charcoal text-sm font-semibold hover:bg-mint/50 hover:border-forest/30 transition-ui min-h-[48px] whitespace-nowrap"
          >
            <i data-lucide="plus" class="w-4 h-4 text-forest"></i>
            <span>Runde eintragen</span>
          </button>
          <button
            type="button"
            onclick="openVideoModal()"
            class="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-surface border border-gray-200 text-charcoal text-sm font-semibold hover:bg-mint/50 hover:border-forest/30 transition-ui min-h-[48px] whitespace-nowrap"
          >
            <i data-lucide="plus" class="w-4 h-4 text-forest"></i>
            <span>Video hinzufügen</span>
          </button>
          <button
            type="button"
            onclick="navigateTo('wedges')"
            class="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-surface border border-gray-200 text-charcoal text-sm font-semibold hover:bg-mint/50 hover:border-forest/30 transition-ui min-h-[48px] whitespace-nowrap"
          >
            <i data-lucide="ruler" class="w-4 h-4 text-forest"></i>
            <span>Distanzen pflegen</span>
          </button>
        </div>
      </section>
    </div>
  `;
}

function renderVideosView(): string {
  const clubs = getVideoClubs();
  const topLevelCount = state.videos.filter((v) => isVideoTopLevel(v)).length;
  const secondLevelCount = state.videos.filter((v) => !isVideoTopLevel(v)).length;
  const pinnedCount = state.videos.filter((v) => v.pinned && isVideoTopLevel(v)).length;
  const clubCounts: Record<string, number> = {};
  clubs.forEach((c) => (clubCounts[c] = 0));
  state.videos.forEach((v) => {
    if (isVideoTopLevel(v)) {
      clubCounts[v.category] = (clubCounts[v.category] || 0) + 1;
    }
  });

  const filterButtons = [
    { key: 'Top Level', label: 'Top Level', count: topLevelCount, icon: 'star' as string | null, isClub: false },
    { key: 'Second Level', label: 'Second Level', count: secondLevelCount, icon: null as string | null, isClub: false },
    { key: 'Range', label: 'Range', count: pinnedCount, icon: 'pin' as string | null, isClub: false },
    ...clubs.map((c) => ({ key: c, label: c, count: clubCounts[c] || 0, icon: null as string | null, isClub: true })),
  ];

  const q = videoSearch.trim().toLowerCase();
  const shotQ = videoShotTypeFilter.trim();
  const techQ = videoTechniqueFilter.trim();
  const condQ = videoConditionFilter.trim();

  const allShotTypes = Array.from(
    new Set([...getVideoShotTypes(), ...state.videos.flatMap((v) => getVideoShotTypesForVideo(v))])
  ).sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));

  const allTechniques = Array.from(
    new Set([...getVideoTechniques(), ...state.videos.flatMap((v) => getVideoTechniquesForVideo(v))])
  ).sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));

  const allConditions = Array.from(
    new Set([...getVideoConditions(), ...state.videos.flatMap((v) => getVideoConditionsForVideo(v))])
  ).sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
  const groupedConditions = buildGroupedConditionNames(allConditions);

  const hasDropdownOrSearchFilter = Boolean(q || shotQ || techQ || condQ);

  const filteredVideos = state.videos.filter((v) => {
    const shotTypes = getVideoShotTypesForVideo(v);
    const techniques = getVideoTechniquesForVideo(v);
    const conditions = getVideoConditionsForVideo(v);

    if (shotQ && !shotTypes.includes(shotQ)) return false;
    if (techQ && !techniques.includes(techQ)) return false;
    if (condQ && !conditions.includes(condQ)) return false;

    if (q) {
      const haystack = [
        v.title,
        v.pro,
        v.category,
        ...shotTypes,
        ...techniques,
        ...conditions,
        v.notes,
        ...(v.analysis || []).map((a) => `${a.time} ${a.text}`),
        ...(v.snapshots || []).map((s) => s.caption || ''),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }

    if (videoFilter === 'Top Level') return isVideoTopLevel(v);
    if (videoFilter === 'Second Level') return !isVideoTopLevel(v);
    if (videoFilter === 'Range') return v.pinned && isVideoTopLevel(v);
    return v.category === videoFilter && isVideoTopLevel(v);
  });

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">YT-Videothek</h1>
          <p class="mt-1 text-sm text-muted">Technik-Videos deiner Teaching Pros – strukturiert nach Schläger, Schlagart, Technik &amp; Bedingungen.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onclick="openTermsModal('pros')"
            class="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 text-charcoal text-sm font-medium hover:bg-mint/50 hover:border-forest/30 transition-ui min-h-[44px] whitespace-nowrap"
          >
            <i data-lucide="sliders-horizontal" class="w-4 h-4 text-forest"></i>
            <span>Tags verwalten</span>
          </button>
          <button
            type="button"
            onclick="openVideoModal()"
            class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[44px] whitespace-nowrap"
          >
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Video hinzufügen</span>
          </button>
        </div>
      </div>

      <div class="space-y-3">
        <!-- Search Row -->
        <div class="flex flex-col sm:flex-row gap-2">
          <div class="relative flex-1 min-w-0">
            <i data-lucide="search" class="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input
              id="video-search-input"
              type="text"
              autocomplete="off"
              enterkeyhint="search"
              value="${escapeHtml(videoSearch)}"
              oninput="handleVideoSearch(this.value)"
              onkeydown="if(event.key==='Escape'&&this.value){event.preventDefault();clearVideoSearch();}"
              placeholder="Alle Videos durchsuchen..."
              aria-label="Videos durchsuchen"
              class="w-full pl-11 pr-10 py-2.5 rounded-xl bg-surface border border-gray-200 text-charcoal placeholder:text-muted focus:outline-none focus:border-forest focus:bg-white transition-ui"
            />
            ${
              videoSearch.length > 0
                ? `
                  <button
                    type="button"
                    onclick="clearVideoSearch()"
                    aria-label="Suche löschen"
                    title="Suche löschen"
                    class="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-gray-400 hover:text-charcoal hover:bg-gray-200/70 active:bg-gray-200 transition-colors cursor-pointer"
                  >
                    <i data-lucide="x" class="w-4 h-4 pointer-events-none"></i>
                  </button>
                `
                : ''
            }
          </div>
          ${
            hasDropdownOrSearchFilter
              ? `
                <button
                  type="button"
                  onclick="resetAllVideoFilters(false)"
                  class="px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-charcoal hover:bg-surface transition-ui min-h-[44px] whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5"
                >
                  <i data-lucide="x" class="w-3.5 h-3.5"></i>
                  <span>Filter zurücksetzen</span>
                </button>
              `
              : ''
          }
        </div>

        <!-- 3-Level + Context Filter Dropdowns -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            id="video-shottype-filter"
            onchange="setVideoShotTypeFilter(this.value)"
            aria-label="Nach Schlagart filtern"
            class="w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-ui min-h-[42px] focus:outline-none ${
              shotQ
                ? 'bg-amber-50 border-amber-400 text-amber-900'
                : 'bg-surface border-gray-200 text-charcoal focus:border-amber-700 focus:bg-white'
            }"
          >
            <option value="">Alle Schlagarten</option>
            ${allShotTypes
              .map(
                (s) =>
                  `<option value="${escapeHtml(s)}" ${shotQ === s ? 'selected' : ''}>${escapeHtml(s)}</option>`
              )
              .join('')}
          </select>

          <select
            id="video-technique-filter"
            onchange="setVideoTechniqueFilter(this.value)"
            aria-label="Nach Technik & Setup filtern"
            class="w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-ui min-h-[42px] focus:outline-none ${
              techQ
                ? 'bg-sky-50 border-sky-400 text-sky-900'
                : 'bg-surface border-gray-200 text-charcoal focus:border-sky-800 focus:bg-white'
            }"
          >
            <option value="">Alle Techniken &amp; Setups</option>
            ${allTechniques
              .map(
                (t) =>
                  `<option value="${escapeHtml(t)}" ${techQ === t ? 'selected' : ''}>${escapeHtml(t)}</option>`
              )
              .join('')}
          </select>

          <select
            id="video-condition-filter"
            onchange="setVideoConditionFilter(this.value)"
            aria-label="Nach Bedingungen / Kontext filtern"
            class="w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-ui min-h-[42px] focus:outline-none ${
              condQ
                ? 'bg-slate-100 border-slate-400 text-slate-900'
                : 'bg-surface border-gray-200 text-charcoal focus:border-slate-700 focus:bg-white'
            }"
          >
            <option value="">Alle Bedingungen</option>
            ${groupedConditions
              .map(
                (grp) =>
                  `<optgroup label="${escapeHtml(grp.label)}">${grp.items
                    .map(
                      (c) =>
                        `<option value="${escapeHtml(c)}" ${condQ === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
                    )
                    .join('')}</optgroup>`
              )
              .join('')}
          </select>
        </div>

        <!-- Ebene 1: Schläger & Level Tab-Bar -->
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Schläger- und Ebenen-Filter">
          ${filterButtons
            .map((fb) => {
              const active = fb.key === videoFilter;
              const iconClass =
                fb.icon === 'star'
                  ? active
                    ? 'text-amber-300 fill-amber-300'
                    : 'text-amber-500 fill-amber-500'
                  : fb.icon === 'pin'
                  ? active
                    ? 'text-white'
                    : 'text-red-600'
                  : '';
              return `
                <button
                  type="button"
                  onclick="setVideoFilter('${escapeHtml(fb.key)}')"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 min-h-[40px] border transition-ui ${
                    active
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-surface text-charcoal border-gray-200 hover:bg-[#1B4332]/10 hover:border-[#1B4332]/30'
                  }"
                >
                  ${fb.icon ? `<i data-lucide="${fb.icon}" class="w-3.5 h-3.5 ${iconClass}"></i>` : ''}
                  <span>${escapeHtml(fb.label)}</span>
                  <span class="tabular-nums ${active ? 'text-white/85' : 'text-muted'}">${fb.count}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      ${
        filteredVideos.length === 0
          ? `
            <div class="bg-surface border border-gray-200 rounded-2xl p-10 text-center">
              <p class="text-sm font-medium text-charcoal">Keine passenden Videos gefunden.</p>
              <p class="text-xs text-muted mt-1">Passe deine Suche oder die Filter an oder füge ein neues Video hinzu.</p>
              <button
                type="button"
                onclick="resetAllVideoFilters(true)"
                class="mt-4 px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-charcoal hover:bg-mint/40 transition-ui min-h-[44px]"
              >
                Filter zurücksetzen
              </button>
            </div>
          `
          : `
            <div id="videos-grid" class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-start">
              ${filteredVideos.map((v) => renderVideoCard(v)).join('')}
            </div>
          `
      }
    </div>
  `;
}

function renderVideoCard(v: GolfVideo): string {
  const ytId = extractYouTubeId(v.url);
  const watchUrl = getYouTubeWatchUrl(v.url);
  const hasNotes = Boolean(v.notes && v.notes.trim().length > 0);
  const validAnalysis = (v.analysis || []).filter(
    (item) => (item.time && item.time.trim()) || (item.text && item.text.trim())
  );
  const hasAnalysis = validAnalysis.length > 0;
  const videoShotTypes = getVideoShotTypesForVideo(v);
  const videoTechniques = getVideoTechniquesForVideo(v);
  const videoConditions = getVideoConditionsForVideo(v);
  const relatedVideos = (v.relatedVideoIds || [])
    .map((id) => state.videos.find((other) => other.id === id))
    .filter((other): other is GolfVideo => Boolean(other && other.id !== v.id))
    .slice(0, 4);
  const isRelatedOpen = expandedRelatedVideoCards.has(v.id);

  return `
    <article data-video-card="${v.id}" class="bg-white border border-gray-200 rounded-2xl overflow-hidden flex flex-col transition-shadow">
      <!-- Compact Thumbnail (h-24 sm:h-28, opens embedded in-app player at 0s) -->
      <div class="relative h-24 sm:h-28 bg-sage overflow-hidden">
        <button
          type="button"
          onclick="openVideoPlayerModal('${v.id}', 0)"
          title="In der App abspielen: ${escapeHtml(v.title)}"
          aria-label="Video in der App abspielen: ${escapeHtml(v.title)}"
          class="block w-full h-full relative group focus-visible:outline-2 focus-visible:outline-forest cursor-pointer text-left"
        >
          ${
            ytId
              ? `
                <img
                  src="https://img.youtube.com/vi/${encodeURIComponent(ytId)}/mqdefault.jpg"
                  alt="${escapeHtml(v.title)}"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                  onload="if(this.naturalWidth<=120&&this.naturalHeight<=90){this.classList.add('hidden');this.nextElementSibling?.classList.add('hidden');}"
                  onerror="this.classList.add('hidden');this.nextElementSibling?.classList.add('hidden');"
                  class="w-full h-full object-cover group-hover:scale-[1.02] transition-ui"
                />
                <div class="absolute inset-0 bg-black/15 group-hover:bg-black/25 transition-ui"></div>
              `
              : ''
          }
          <span class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-charcoal/80 text-white flex items-center justify-center shadow-sm group-hover:bg-forest transition-ui">
              <i data-lucide="play" class="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5"></i>
            </span>
          </span>
        </button>
      </div>

      <!-- Compact Card Body -->
      <div class="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-2.5">
        <div>
          <!-- Row 1: Grip Handle & Teaching Pro (left) + Star & Pin Icons (right) -->
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-0.5 min-w-0">
              <button
                type="button"
                data-video-drag-handle="${v.id}"
                title="Video ziehen, um Reihenfolge zu ändern"
                aria-label="Video verschieben"
                class="w-5 h-7 -ml-1 flex items-center justify-center rounded text-gray-300 hover:text-gray-600 cursor-grab active:cursor-grabbing touch-none select-none shrink-0 transition-colors"
              >
                <i data-lucide="grip-vertical" class="w-3.5 h-3.5 pointer-events-none"></i>
              </button>
              <span class="inline-flex items-center gap-1 min-w-0 text-xs text-gray-500">
                <i data-lucide="user" class="w-3 h-3 shrink-0"></i>
                <span class="truncate">${highlightText(v.pro, videoSearch)}</span>
              </span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onclick="toggleVideoTopLevel('${v.id}')"
                title="${isVideoTopLevel(v) ? 'Top-Level-Video (klicken für Second-Level)' : 'Als Top-Level-Video markieren'}"
                aria-label="${isVideoTopLevel(v) ? 'Top-Level-Video (klicken für Second-Level)' : 'Als Top-Level-Video markieren'}"
                aria-pressed="${isVideoTopLevel(v) ? 'true' : 'false'}"
                class="w-7 h-7 rounded-lg flex items-center justify-center transition-ui ${
                  isVideoTopLevel(v)
                    ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                    : 'text-gray-300 hover:text-amber-500 hover:bg-gray-100'
                }"
              >
                <i data-lucide="star" class="w-3.5 h-3.5 ${isVideoTopLevel(v) ? 'fill-amber-500' : ''}"></i>
              </button>
              <button
                type="button"
                onclick="toggleVideoPin('${v.id}')"
                title="${v.pinned ? 'Aus Range entfernen' : 'Für Range anpinnen'}"
                aria-label="${v.pinned ? 'Aus Range entfernen' : 'Für Range anpinnen'}"
                aria-pressed="${v.pinned ? 'true' : 'false'}"
                class="w-7 h-7 rounded-lg flex items-center justify-center transition-ui ${
                  v.pinned
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                }"
              >
                <i data-lucide="pin" class="w-3.5 h-3.5 ${v.pinned ? 'fill-red-600' : ''}"></i>
              </button>
            </div>
          </div>

          <!-- Row 2: 3-Level Hierarchy + Context Badges -->
          <div class="flex flex-wrap gap-1 mt-1.5">
            <button
              type="button"
              data-club-value="${escapeHtml(v.category)}"
              onclick="toggleVideoClubFilter(this.dataset.clubValue || '')"
              title="Nach Schläger „${escapeHtml(v.category)}“ filtern"
              class="px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                videoFilter === v.category
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-[#1B4332]/10 text-[#1B4332] border-[#1B4332]/20 hover:bg-[#1B4332]/15'
              }"
            >${highlightText(v.category, videoSearch)}</button>
            ${videoShotTypes
              .map(
                (tag) => `
                  <button
                    type="button"
                    data-tag-value="${escapeHtml(tag)}"
                    onclick="toggleVideoShotTypeFilter(this.dataset.tagValue || '')"
                    title="Nach Schlagart „${escapeHtml(tag)}“ filtern"
                    class="px-1.5 py-0.5 rounded text-[10px] font-medium border transition-colors cursor-pointer ${
                      videoShotTypeFilter === tag
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    }"
                  >${highlightText(tag, videoSearch)}</button>
                `
              )
              .join('')}
            ${videoTechniques
              .map(
                (tag) => `
                  <button
                    type="button"
                    data-tag-value="${escapeHtml(tag)}"
                    onclick="toggleVideoTechniqueFilter(this.dataset.tagValue || '')"
                    title="Nach Technik &amp; Setup „${escapeHtml(tag)}“ filtern"
                    class="px-1.5 py-0.5 rounded text-[10px] font-medium border transition-colors cursor-pointer ${
                      videoTechniqueFilter === tag
                        ? 'bg-sky-800 text-white border-sky-800'
                        : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                    }"
                  >${highlightText(tag, videoSearch)}</button>
                `
              )
              .join('')}
            ${videoConditions
              .map(
                (tag) => `
                  <button
                    type="button"
                    data-tag-value="${escapeHtml(tag)}"
                    onclick="toggleVideoConditionFilter(this.dataset.tagValue || '')"
                    title="Nach Bedingung „${escapeHtml(tag)}“ filtern"
                    class="px-1.5 py-0.5 rounded text-[10px] font-medium border transition-colors cursor-pointer ${
                      videoConditionFilter === tag
                        ? 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70'
                    }"
                  >${highlightText(tag, videoSearch)}</button>
                `
              )
              .join('')}
          </div>

          <!-- Row 3: Full-Width Video Title -->
          <h3 class="text-xs sm:text-sm font-semibold text-gray-900 leading-snug line-clamp-2 mt-1.5">${highlightText(v.title, videoSearch)}</h3>

          <div class="space-y-1.5 sm:space-y-2 mt-2">

          <!-- Conditional Box 1: MEINE NOTIZEN (only rendered when non-empty, compact scrollbox with clickable timestamps) -->
          ${
            hasNotes
              ? `
                <div class="rounded-xl bg-mint/70 border border-forest/10 px-2 py-1.5 sm:px-2.5 sm:py-2">
                  <div class="flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold tracking-wide text-forest">
                    <i data-lucide="sticky-note" class="w-3 h-3 shrink-0"></i>
                    <span class="truncate">MEINE NOTIZEN</span>
                  </div>
                  <div class="mt-1 text-[11px] sm:text-xs text-charcoal leading-snug max-h-[4.2rem] sm:max-h-[5rem] overflow-y-auto pr-1 whitespace-pre-line">${renderTextWithClickableTimestamps(v.notes, v.id, videoSearch)}</div>
                </div>
              `
              : ''
          }

          <!-- Conditional Box 2: ANALYSE VIDEO (only rendered when non-empty, compact scrollbox with clickable timestamps) -->
          ${
            hasAnalysis
              ? `
                <div class="rounded-xl bg-sky-50/80 border border-sky-200/70 px-2 py-1.5 sm:px-2.5 sm:py-2">
                  <div class="flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold tracking-wide text-sky-900">
                    <i data-lucide="clock" class="w-3 h-3 shrink-0"></i>
                    <span class="truncate">ANALYSE VIDEO</span>
                  </div>
                  <ul class="mt-1 space-y-1 max-h-[4.2rem] sm:max-h-[5rem] overflow-y-auto pr-1 text-[11px] sm:text-xs leading-snug">
                    ${validAnalysis
                      .map((item) => {
                        const hasLeadTime = Boolean(item.time && item.time.trim());
                        const cleanLead = hasLeadTime ? item.time.replace(/^\[|\]$/g, '').trim() : '';
                        const leadSeconds = cleanLead ? timestampToSeconds(cleanLead) : 0;
                        return `
                          <li class="text-charcoal flex items-start gap-1 leading-snug">
                            ${
                              cleanLead
                                ? `<button type="button" onclick="openVideoPlayerModal('${v.id}', ${leadSeconds})" title="Ab ${escapeHtml(cleanLead)} in der App abspielen" class="bg-[#1B4332] text-white hover:bg-[#143326] text-[11px] font-mono px-1.5 py-0.5 rounded inline-flex items-center shrink-0 tabular-nums cursor-pointer transition-colors">${highlightText(cleanLead, videoSearch)}</button>`
                                : ''
                            }
                            <span class="leading-snug min-w-0">${renderTextWithClickableTimestamps(item.text || '', v.id, videoSearch)}</span>
                          </li>
                        `;
                      })
                      .join('')}
                  </ul>
                </div>
              `
              : ''
          }
          </div>
          ${
            Array.isArray(v.snapshots) && v.snapshots.length > 0
              ? `
                <div class="grid grid-cols-3 gap-1.5 pt-2" aria-label="Video Snapshots">
                  ${v.snapshots
                    .slice(0, MAX_VIDEO_SNAPSHOTS)
                    .map((snap, idx) =>
                      isSafeImageDataUrl(snap.dataUrl)
                        ? `
                          <button
                            type="button"
                            onclick="openSnapshotLightbox('${v.id}', ${idx})"
                            title="${escapeHtml(snap.caption || `Snapshot ${idx + 1} vergrößern`)}"
                            aria-label="${escapeHtml(snap.caption || `Snapshot ${idx + 1} vergrößern`)}"
                            class="group relative w-full aspect-[4/3] rounded-md overflow-hidden border border-gray-200 hover:border-forest focus-visible:outline-2 focus-visible:outline-forest transition-ui cursor-pointer bg-surface"
                          >
                            <img
                              src="${snap.dataUrl}"
                              alt="${escapeHtml(snap.caption || v.title)}"
                              class="w-full h-full object-cover block"
                            />
                            <span
                              class="pointer-events-none absolute bottom-1 right-1 w-5 h-5 rounded-full bg-charcoal/70 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                              aria-hidden="true"
                            >
                              <i data-lucide="zoom-in" class="w-3 h-3"></i>
                            </span>
                          </button>
                        `
                        : ''
                    )
                    .join('')}
                </div>
              `
              : ''
          }
          ${
            relatedVideos.length > 0
              ? `
                <div class="pt-2">
                  <button
                    type="button"
                    id="related-toggle-${v.id}"
                    onclick="toggleCardRelatedPanel('${v.id}')"
                    aria-expanded="${isRelatedOpen ? 'true' : 'false'}"
                    aria-controls="related-panel-${v.id}"
                    class="text-[11px] font-medium text-[#1B4332] bg-[#1B4332]/10 hover:bg-[#1B4332]/15 px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <i data-lucide="link-2" class="w-3 h-3 shrink-0"></i>
                    <span>Verwandt (${relatedVideos.length}/4)</span>
                    <span id="related-chevron-${v.id}" class="inline-flex items-center">
                      <i data-lucide="${isRelatedOpen ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3 shrink-0 opacity-75"></i>
                    </span>
                  </button>
                  <div
                    id="related-panel-${v.id}"
                    class="${isRelatedOpen ? '' : 'hidden '}mt-1.5 rounded-xl bg-surface border border-gray-200 p-1.5 space-y-1"
                  >
                    ${relatedVideos
                      .map((rel) => {
                        const relYtId = extractYouTubeId(rel.url);
                        return `
                          <button
                            type="button"
                            onclick="openVideoPlayerModal('${rel.id}', 0)"
                            title="In der App abspielen: ${escapeHtml(rel.title)}"
                            class="w-full flex items-center gap-2 p-1.5 rounded-lg bg-white hover:bg-mint/60 border border-gray-100 hover:border-forest/30 transition-ui text-left cursor-pointer group"
                          >
                            <div class="relative w-12 h-8 rounded overflow-hidden bg-sage shrink-0">
                              ${
                                relYtId
                                  ? `<img src="https://img.youtube.com/vi/${encodeURIComponent(relYtId)}/mqdefault.jpg" alt="" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover" />`
                                  : ''
                              }
                              <span class="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-ui">
                                <i data-lucide="play" class="w-3 h-3 text-white fill-current"></i>
                              </span>
                            </div>
                            <div class="min-w-0 flex-1">
                              <div class="flex items-center gap-1 text-[10px] font-medium text-forest truncate">
                                <span>${escapeHtml(rel.category)}</span>
                                ${!isVideoTopLevel(rel) ? `<span class="text-muted font-normal">· Second Level</span>` : ''}
                              </div>
                              <div class="text-[11px] font-semibold text-gray-900 line-clamp-1 leading-tight">${escapeHtml(rel.title)}</div>
                            </div>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `
              : ''
          }
        </div>

        <!-- Symmetrical Single-Row Card Footer -->
        <div class="flex items-center justify-between gap-2 pt-2 sm:pt-2.5 mt-auto border-t border-gray-100 text-[11px] sm:text-xs">
          <a
            href="${watchUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-medium text-forest hover:underline transition-ui whitespace-nowrap min-w-0"
          >
            <span>Auf YouTube</span>
            <i data-lucide="external-link" class="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0"></i>
          </a>
          <div class="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onclick="openVideoModal('${v.id}')"
              aria-label="Video bearbeiten"
              title="Bearbeiten"
              class="p-1 sm:p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-ui"
            >
              <i data-lucide="pencil" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
            </button>
            <button
              type="button"
              onclick="confirmDeleteVideo('${v.id}')"
              aria-label="Video löschen"
              title="Löschen"
              class="p-1 sm:p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-ui"
            >
              <i data-lucide="trash-2" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

let cleanupActiveVideoDrag: ((commit: boolean) => void) | null = null;

function reorderVideosFromFilteredOrder(oldIds: string[], newIds: string[]): void {
  if (oldIds.length !== newIds.length || oldIds.length < 2) return;
  const changed = oldIds.some((id, idx) => id !== newIds[idx]);
  if (!changed) return;

  const oldIdSet = new Set(oldIds);
  const slotIndices: number[] = [];
  const videoById = new Map<string, GolfVideo>();

  state.videos.forEach((v, idx) => {
    videoById.set(v.id, v);
    if (oldIdSet.has(v.id)) {
      slotIndices.push(idx);
    }
  });

  if (slotIndices.length !== newIds.length) return;
  const reorderedSubset = newIds
    .map((id) => videoById.get(id))
    .filter((v): v is GolfVideo => Boolean(v));
  if (reorderedSubset.length !== slotIndices.length) return;

  const nextVideos = [...state.videos];
  slotIndices.forEach((slotIdx, i) => {
    nextVideos[slotIdx] = reorderedSubset[i];
  });

  state.videos = nextVideos;
  saveState();
}

function attachVideoGridDragHandlers(): void {
  if (cleanupActiveVideoDrag) {
    cleanupActiveVideoDrag(false);
    cleanupActiveVideoDrag = null;
  }

  const grid = document.getElementById('videos-grid');
  if (!grid) return;

  grid.addEventListener('contextmenu', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('[data-video-drag-handle]')) {
      e.preventDefault();
    }
  });

  grid.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    const handle = target?.closest<HTMLElement>('[data-video-drag-handle]');
    if (!handle) return;

    const draggedEl = handle.closest<HTMLElement>('[data-video-card]');
    const draggedId = draggedEl?.dataset.videoCard;
    if (!draggedEl || !draggedId) return;

    const originalOrder = Array.from(grid.querySelectorAll<HTMLElement>('[data-video-card]')).map(
      (el) => el.dataset.videoCard || ''
    );
    if (originalOrder.length < 2) return;

    e.preventDefault();

    if (cleanupActiveVideoDrag) {
      cleanupActiveVideoDrag(false);
    }

    const draggedVideo = state.videos.find((v) => v.id === draggedId);
    const activePointerId = e.pointerId;
    let lastPointerY = e.clientY;
    let lastSwapAt = 0;
    let autoScrollRaf: number | null = null;

    draggedEl.classList.add('opacity-60', 'ring-2', 'ring-[#1B4332]', 'shadow-lg', 'z-10');
    document.body.classList.add('select-none');

    // Compact floating drag preview following cursor/finger
    const ghost = document.createElement('div');
    ghost.className =
      'fixed top-0 left-0 z-50 pointer-events-none w-52 rounded-xl bg-white/95 border border-[#1B4332] shadow-2xl px-2.5 py-2 flex items-center gap-2 opacity-90 backdrop-blur-sm';
    ghost.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-[#1B4332] shrink-0"></span>
      <span class="text-xs font-semibold text-charcoal truncate">${escapeHtml(draggedVideo?.title || 'Video')}</span>
    `;
    ghost.style.transform = `translate3d(${Math.round(e.clientX - 24)}px, ${Math.round(e.clientY - 28)}px, 0)`;
    document.body.appendChild(ghost);

    const runAutoScroll = () => {
      const edge = 70;
      let delta = 0;
      if (lastPointerY < edge) {
        delta = -Math.ceil(((edge - lastPointerY) / edge) * 14);
      } else if (lastPointerY > window.innerHeight - edge) {
        delta = Math.ceil(((lastPointerY - (window.innerHeight - edge)) / edge) * 14);
      }
      if (delta !== 0) {
        window.scrollBy(0, delta);
        autoScrollRaf = window.requestAnimationFrame(runAutoScroll);
      } else {
        autoScrollRaf = null;
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      ev.preventDefault();
      lastPointerY = ev.clientY;
      ghost.style.transform = `translate3d(${Math.round(ev.clientX - 24)}px, ${Math.round(ev.clientY - 28)}px, 0)`;

      if (
        (lastPointerY < 70 || lastPointerY > window.innerHeight - 70) &&
        autoScrollRaf === null
      ) {
        autoScrollRaf = window.requestAnimationFrame(runAutoScroll);
      }

      const hit = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
      const targetCard = hit?.closest<HTMLElement>('[data-video-card]') || null;
      if (!targetCard || targetCard === draggedEl || !grid.contains(targetCard)) return;

      const now = performance.now();
      if (now - lastSwapAt < 110) return;

      // Move sibling cards around draggedEl so draggedEl stays attached in the DOM (WebKit/iOS touch safe)
      const isFollowing =
        (draggedEl.compareDocumentPosition(targetCard) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      if (isFollowing) {
        const toMoveBefore: Element[] = [];
        let cursor = draggedEl.nextElementSibling;
        while (cursor) {
          toMoveBefore.push(cursor);
          if (cursor === targetCard) break;
          cursor = cursor.nextElementSibling;
        }
        toMoveBefore.forEach((node) => draggedEl.before(node));
      } else {
        const toMoveAfter: Element[] = [];
        let cursor: Element | null = targetCard;
        while (cursor && cursor !== draggedEl) {
          toMoveAfter.push(cursor);
          cursor = cursor.nextElementSibling;
        }
        if (toMoveAfter.length > 0) {
          draggedEl.after(...toMoveAfter);
        }
      }
      lastSwapAt = now;
    };

    const finishDrag = (commit: boolean) => {
      if (autoScrollRaf !== null) {
        window.cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('keydown', onKeyDown);

      ghost.remove();
      draggedEl.classList.remove('opacity-60', 'ring-2', 'ring-[#1B4332]', 'shadow-lg', 'z-10');
      document.body.classList.remove('select-none');

      if (cleanupActiveVideoDrag === finishDrag) {
        cleanupActiveVideoDrag = null;
      }

      if (commit && grid.isConnected) {
        const newOrder = Array.from(grid.querySelectorAll<HTMLElement>('[data-video-card]')).map(
          (el) => el.dataset.videoCard || ''
        );
        reorderVideosFromFilteredOrder(originalOrder, newOrder);
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      finishDrag(true);
    };

    const onPointerCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      finishDrag(false);
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        finishDrag(false);
        renderActiveView();
      }
    };

    cleanupActiveVideoDrag = finishDrag;
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('keydown', onKeyDown);
  });
}

function renderTrainingView(): string {
  const stats = getTrainingStats();

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">Mein Trainingsboard</h1>
          <p class="mt-1 text-sm text-muted">Alle Trainingseinheiten in zeitlicher Reihenfolge.</p>
        </div>
        <button
          type="button"
          onclick="openTrainingModal()"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[44px] whitespace-nowrap shrink-0"
        >
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Training eintragen</span>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Einheiten</div>
          <div class="mt-2 text-2xl font-bold text-charcoal tabular-nums">${stats.count}</div>
        </div>
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Gesamtdauer</div>
          <div class="mt-2 text-2xl font-bold text-charcoal tabular-nums">${formatTotalHours(stats.totalMinutes)}</div>
        </div>
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Schwerpunkt</div>
          <div class="mt-2 text-2xl font-bold text-charcoal">${escapeHtml(stats.topCategory)}</div>
        </div>
      </div>

      ${
        stats.sorted.length === 0
          ? `
            <div class="bg-surface border border-gray-200 rounded-2xl p-10 text-center">
              <p class="text-sm font-medium text-charcoal">Noch keine Trainingseinheiten vorhanden.</p>
              <p class="text-xs text-muted mt-1">Dokumentiere deine nächste Range-Session oder Platzrunde.</p>
              <button
                type="button"
                onclick="openTrainingModal()"
                class="mt-4 px-4 py-2.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-hover transition-ui min-h-[44px]"
              >
                Erstes Training eintragen
              </button>
            </div>
          `
          : `
            <div class="space-y-3">
              ${stats.sorted
                .map(
                  (tr) => `
                    <article class="bg-surface border border-gray-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-start gap-4 md:gap-8">
                      <div class="md:w-52 shrink-0 space-y-1.5">
                        <div class="text-sm font-bold text-charcoal tabular-nums">${formatGermanDate(tr.date, true)}</div>
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="px-2.5 py-0.5 rounded-lg bg-mint text-forest text-xs font-semibold">${escapeHtml(tr.category)}</span>
                          <span class="inline-flex items-center gap-1 text-xs text-muted tabular-nums">
                            <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                            ${formatDuration(tr.duration)}
                          </span>
                        </div>
                      </div>

                      <div class="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div class="space-y-1.5">
                          <div class="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                            <i data-lucide="map-pin" class="w-3.5 h-3.5 text-forest"></i>
                            <span>${escapeHtml(tr.location)}</span>
                          </div>
                          <p class="text-sm text-charcoal leading-relaxed">${escapeHtml(tr.notes)}</p>
                        </div>

                        <div class="flex items-center gap-1 shrink-0 self-end sm:self-start">
                          <button
                            type="button"
                            onclick="openTrainingModal('${tr.id}')"
                            aria-label="Training bearbeiten"
                            class="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-muted hover:text-charcoal hover:bg-white border border-transparent hover:border-gray-200 transition-ui"
                          >
                            <i data-lucide="pencil" class="w-4 h-4"></i>
                          </button>
                          <button
                            type="button"
                            onclick="confirmDeleteTraining('${tr.id}')"
                            aria-label="Training löschen"
                            class="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-muted hover:text-red-700 hover:bg-red-50 transition-ui"
                          >
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                          </button>
                        </div>
                      </div>
                    </article>
                  `
                )
                .join('')}
            </div>
          `
      }
    </div>
  `;
}

function renderWedgesView(): string {
  const stats = getWedgeStats();

  return `
    <div class="space-y-8">
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">Wedge Matrix</h1>
        <p class="mt-1 text-sm text-muted">Deine Carry-Distanzen in Metern (m) – tippe in ein Feld, um den Wert zu ändern.</p>
      </div>

      <div class="bg-surface border border-gray-200 rounded-2xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr class="border-b border-gray-200 bg-white/70">
                <th class="py-3.5 px-5 text-xs font-semibold text-muted">Schläger</th>
                <th class="py-3.5 px-4 text-xs font-semibold text-charcoal">
                  <div>Halb</div>
                  <div class="text-[11px] font-normal text-muted">9 Uhr</div>
                </th>
                <th class="py-3.5 px-4 text-xs font-semibold text-charcoal">
                  <div>Dreiviertel</div>
                  <div class="text-[11px] font-normal text-muted">10:30 Uhr</div>
                </th>
                <th class="py-3.5 px-4 text-xs font-semibold text-charcoal">
                  <div>Voll</div>
                  <div class="text-[11px] font-normal text-muted">Vollschwung</div>
                </th>
                <th class="py-3.5 px-4 w-14"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 bg-white">
              ${
                state.wedges.length === 0
                  ? `
                    <tr>
                      <td colspan="5" class="py-8 px-5 text-center text-sm text-muted">
                        Noch keine Schläger eingetragen. Füge unten deinen ersten Schläger hinzu.
                      </td>
                    </tr>
                  `
                  : state.wedges
                      .map(
                        (w) => `
                          <tr class="hover:bg-surface/60 transition-ui">
                            <td class="py-3.5 px-5 font-bold text-charcoal whitespace-nowrap">${escapeHtml(w.club)}</td>
                            ${(['half', 'threeQuarter', 'full'] as const)
                              .map(
                                (field) => `
                                  <td class="py-2.5 px-4">
                                    <div class="inline-flex items-center gap-1.5 bg-surface border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-forest focus-within:bg-white transition-ui">
                                      <input
                                        type="number"
                                        inputmode="numeric"
                                        min="0"
                                        max="300"
                                        value="${w[field] ? w[field] : ''}"
                                        placeholder="–"
                                        aria-label="${escapeHtml(w.club)} ${field}"
                                        onchange="updateWedgeValue('${w.id}', '${field}', this.value)"
                                        oninput="updateWedgeValueLive('${w.id}', '${field}', this.value)"
                                        class="w-14 bg-transparent font-semibold text-charcoal tabular-nums focus:outline-none text-right"
                                      />
                                      <span class="text-xs text-muted select-none">m</span>
                                    </div>
                                  </td>
                                `
                              )
                              .join('')}
                            <td class="py-2.5 px-4 text-right">
                              <button
                                type="button"
                                onclick="confirmDeleteWedge('${w.id}')"
                                aria-label="${escapeHtml(w.club)} löschen"
                                class="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-muted hover:text-red-700 hover:bg-red-50 transition-ui"
                              >
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                              </button>
                            </td>
                          </tr>
                        `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>

        <form onsubmit="handleAddWedge(event)" class="p-4 bg-surface border-t border-gray-200 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            id="new-wedge-club-input"
            placeholder="Schläger hinzufügen, z. B. 50° oder Eisen 9"
            aria-label="Neuer Schläger"
            class="flex-1 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-charcoal placeholder:text-muted focus:outline-none focus:border-forest transition-ui min-h-[44px]"
          />
          <button
            type="submit"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[44px] whitespace-nowrap shrink-0"
          >
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Hinzufügen</span>
          </button>
        </form>
      </div>

      <section>
        <div class="mb-4">
          <h2 class="text-xs font-semibold tracking-wider text-muted">DISTANZ-LEITER</h2>
          <p class="mt-1 text-xs sm:text-sm text-muted">Alle Schläge nach Länge sortiert – so findest du auf dem Platz schnell den passenden Schlag.</p>
        </div>
        <div id="distance-ladder-grid">
          ${renderDistanceLadderGrid(stats.allDistances)}
        </div>
      </section>
    </div>
  `;
}

function renderDistanceLadderGrid(allDistances: { club: string; swing: string; distance: number }[]): string {
  if (!allDistances || allDistances.length === 0) {
    return '<div class="bg-surface border border-gray-200 rounded-2xl p-6 text-sm text-muted">Trage oben Carry-Distanzen ein, um deine Distanz-Leiter zu sehen.</div>';
  }
  return `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      ${allDistances
        .map(
          (item) => `
            <div class="bg-surface border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <span class="text-base font-bold text-charcoal tabular-nums whitespace-nowrap">${item.distance} m</span>
              <span class="text-xs text-muted text-right truncate">${escapeHtml(item.club)} · ${escapeHtml(item.swing)}</span>
            </div>
          `
        )
        .join('')}
    </div>
  `;
}

function renderRoundsView(): string {
  const stats = getHandicapStats();
  const hcpDisplay = stats.currentHcp !== null ? formatGermanNumber(stats.currentHcp, 1) : '–';
  const prevDelta = stats.prevDelta;
  const prevPositive = prevDelta !== null && prevDelta <= 0;
  const prevSign = prevDelta !== null && prevDelta > 0 ? '+' : '';
  const prevText = prevDelta !== null ? `${prevSign}${formatGermanNumber(prevDelta, 1)} zur Vorrunde` : '–';

  const seasonDelta = stats.seasonDelta;
  const seasonSign = seasonDelta !== null && seasonDelta > 0 ? '+' : '';
  const seasonText = seasonDelta !== null ? `${seasonSign}${formatGermanNumber(seasonDelta, 1)}` : '–';

  const avgText = stats.avgScore !== null ? formatGermanNumber(stats.avgScore, 1) : '–';

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">Turniere und Hcp</h1>
          <p class="mt-1 text-sm text-muted">Deine gespielten Runden und die Entwicklung deines Handicaps.</p>
        </div>
        <button
          type="button"
          onclick="openRoundModal()"
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[44px] whitespace-nowrap shrink-0"
        >
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Runde eintragen</span>
        </button>
      </div>

      <section class="bg-surface border border-gray-200 rounded-2xl p-6">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div class="text-xs font-medium text-muted">Aktuelles Hcp</div>
            <div class="mt-1 text-4xl font-bold text-charcoal tabular-nums">${hcpDisplay}</div>
          </div>
          ${
            prevDelta !== null
              ? `<div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums ${
                  prevPositive ? 'bg-mint text-forest' : 'bg-amber-50 text-amber-800'
                }">
                  <i data-lucide="${prevPositive ? 'trending-down' : 'trending-up'}" class="w-3.5 h-3.5"></i>
                  <span>${prevText}</span>
                </div>`
              : ''
          }
        </div>

        <div class="mt-6">
          ${buildInteractiveHcpChartSVG(stats.asc)}
        </div>

        ${
          stats.earliestRound && stats.latestRound
            ? `
              <div class="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-muted tabular-nums">
                <span>${formatGermanDate(stats.earliestRound.date)} · ${formatGermanNumber(stats.earliestRound.hcp, 1)}</span>
                <span>${formatGermanDate(stats.latestRound.date)} · ${formatGermanNumber(stats.latestRound.hcp, 1)}</span>
              </div>
            `
            : ''
        }
      </section>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Runden</div>
          <div class="mt-2 text-2xl font-bold text-charcoal tabular-nums">${stats.asc.length}</div>
        </div>
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Bester Score</div>
          <div class="mt-2 text-2xl font-bold text-charcoal tabular-nums">${stats.bestScore !== null ? stats.bestScore : '–'}</div>
        </div>
        <div class="bg-surface border border-gray-200 rounded-2xl p-5">
          <div class="text-xs font-medium text-muted">Seit Saisonstart</div>
          <div class="mt-2 text-2xl font-bold ${seasonDelta !== null && seasonDelta <= 0 ? 'text-forest' : 'text-charcoal'} tabular-nums">${seasonText}</div>
        </div>
      </div>

      <section>
        <h2 class="text-xs font-semibold tracking-wider text-muted mb-3 tabular-nums">GESPIELTE RUNDEN · Ø SCORE ${avgText}</h2>
        <div class="bg-surface border border-gray-200 rounded-2xl overflow-hidden">
          ${
            stats.desc.length === 0
              ? `
                <div class="p-10 text-center">
                  <p class="text-sm font-medium text-charcoal">Noch keine Runden eingetragen.</p>
                  <button
                    type="button"
                    onclick="openRoundModal()"
                    class="mt-4 px-4 py-2.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-hover transition-ui min-h-[44px]"
                  >
                    Erste Runde eintragen
                  </button>
                </div>
              `
              : `
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse">
                    <thead>
                      <tr class="border-b border-gray-200 bg-white/70 text-xs font-semibold text-muted">
                        <th class="py-3.5 px-5">Datum</th>
                        <th class="py-3.5 px-4">Platz</th>
                        <th class="py-3.5 px-4 text-right">Score</th>
                        <th class="py-3.5 px-4 text-right">Neues Hcp</th>
                        <th class="py-3.5 px-4 w-24 text-right"></th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 bg-white text-sm">
                      ${stats.desc
                        .map(
                          (r) => `
                            <tr class="hover:bg-surface/60 transition-ui">
                              <td class="py-3.5 px-5 text-muted whitespace-nowrap tabular-nums">${formatGermanDate(r.date)}</td>
                              <td class="py-3.5 px-4">
                                <div class="font-semibold text-charcoal">${escapeHtml(r.course)}</div>
                                ${r.tournament ? `<div class="text-xs text-muted">${escapeHtml(r.tournament)}</div>` : ''}
                              </td>
                              <td class="py-3.5 px-4 text-right font-semibold text-charcoal tabular-nums">${r.score}</td>
                              <td class="py-3.5 px-4 text-right font-semibold text-charcoal tabular-nums">${formatGermanNumber(r.hcp, 1)}</td>
                              <td class="py-2.5 px-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onclick="openRoundModal('${r.id}')"
                                  aria-label="Runde bearbeiten"
                                  class="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-muted hover:text-charcoal hover:bg-surface transition-ui"
                                >
                                  <i data-lucide="pencil" class="w-4 h-4"></i>
                                </button>
                                <button
                                  type="button"
                                  onclick="confirmDeleteRound('${r.id}')"
                                  aria-label="Runde löschen"
                                  class="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-muted hover:text-red-700 hover:bg-red-50 transition-ui"
                                >
                                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                              </td>
                            </tr>
                          `
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
          }
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// 7. INTERACTIVE HANDLERS
// =========================================================================
function setVideoFilter(filterKey: string): void {
  videoFilter = filterKey;
  renderActiveView();
}

function toggleVideoClubFilter(club: string): void {
  if (!club) return;
  videoFilter = videoFilter === club ? 'Top Level' : club;
  renderActiveView();
}

function setVideoShotTypeFilter(tag: string): void {
  videoShotTypeFilter = tag;
  renderActiveView();
}

function toggleVideoShotTypeFilter(tag: string): void {
  videoShotTypeFilter = videoShotTypeFilter === tag ? '' : tag;
  renderActiveView();
}

function setVideoTechniqueFilter(tag: string): void {
  videoTechniqueFilter = tag;
  renderActiveView();
}

function toggleVideoTechniqueFilter(tag: string): void {
  videoTechniqueFilter = videoTechniqueFilter === tag ? '' : tag;
  renderActiveView();
}

function setVideoConditionFilter(tag: string): void {
  videoConditionFilter = tag;
  renderActiveView();
}

function toggleVideoConditionFilter(tag: string): void {
  videoConditionFilter = videoConditionFilter === tag ? '' : tag;
  renderActiveView();
}

function resetAllVideoFilters(resetLevelTab = false): void {
  if (resetLevelTab) {
    const topLevelCount = state.videos.filter((v) => isVideoTopLevel(v)).length;
    const secondLevelCount = state.videos.filter((v) => !isVideoTopLevel(v)).length;
    videoFilter = topLevelCount === 0 && secondLevelCount > 0 ? 'Second Level' : 'Top Level';
  }
  videoShotTypeFilter = '';
  videoTechniqueFilter = '';
  videoConditionFilter = '';
  videoSearch = '';
  renderActiveView();
}

function handleVideoSearch(value: string): void {
  const prevInput = document.getElementById('video-search-input') as HTMLInputElement | null;
  const selStart = prevInput?.selectionStart ?? value.length;
  const selEnd = prevInput?.selectionEnd ?? value.length;
  videoSearch = value;
  renderActiveView();
  const input = document.getElementById('video-search-input') as HTMLInputElement | null;
  if (input) {
    input.focus();
    input.setSelectionRange(selStart, selEnd);
  }
}

function clearVideoSearch(): void {
  videoSearch = '';
  renderActiveView();
  if (!window.matchMedia('(pointer: coarse)').matches) {
    (document.getElementById('video-search-input') as HTMLInputElement | null)?.focus();
  }
}

function toggleVideoPin(videoId: string): void {
  const v = state.videos.find((x) => x.id === videoId);
  if (!v) return;
  v.pinned = !v.pinned;
  saveState();
  renderActiveView();
  showToast(v.pinned ? 'Video für Range angepinnt.' : 'Video aus Range entfernt.');
}

function toggleVideoTopLevel(videoId: string): void {
  const v = state.videos.find((x) => x.id === videoId);
  if (!v) return;
  const next = !isVideoTopLevel(v);
  v.isTopLevel = next;
  saveState();
  renderActiveView();
  showToast(next ? 'Als Top-Level-Video markiert.' : 'Als Second-Level-Video eingestuft.');
}

function updateWedgeValueLive(wedgeId: string, field: 'half' | 'threeQuarter' | 'full', rawVal: string): void {
  const w = state.wedges.find((x) => x.id === wedgeId);
  if (!w) return;
  const num = rawVal === '' ? 0 : Math.max(0, Math.min(300, parseInt(rawVal, 10) || 0));
  w[field] = num;
  saveState();
  const ladder = document.getElementById('distance-ladder-grid');
  if (ladder) {
    ladder.innerHTML = renderDistanceLadderGrid(getWedgeStats().allDistances);
  }
}

function updateWedgeValue(wedgeId: string, field: 'half' | 'threeQuarter' | 'full', rawVal: string): void {
  updateWedgeValueLive(wedgeId, field, rawVal);
  showToast('Distanz gespeichert.');
}

function handleAddWedge(e: Event): void {
  e.preventDefault();
  const input = document.getElementById('new-wedge-club-input') as HTMLInputElement | null;
  if (!input) return;
  const clubName = input.value.trim();
  if (!clubName) {
    showToast('Bitte gib einen Schlägernamen ein.', 'error');
    input.focus();
    return;
  }
  state.wedges.push({
    id: generateId('w'),
    club: clubName,
    half: 0,
    threeQuarter: 0,
    full: 0,
  });
  saveState();
  renderActiveView();
  showToast(`${clubName} zur Matrix hinzugefügt.`);
}

// =========================================================================
// 8. MODAL SYSTEM
// =========================================================================
let modalDragOffset = { x: 0, y: 0 };
let activeModalTitle = '';
let cleanupActiveModalDrag: (() => void) | null = null;

function applyModalDragTransform(): void {
  const dragEl = document.getElementById('modal-drag-container');
  if (dragEl) {
    dragEl.style.transform = `translate(${modalDragOffset.x}px, ${modalDragOffset.y}px)`;
  }
}

function attachModalDragHandlers(): void {
  if (cleanupActiveModalDrag) {
    cleanupActiveModalDrag();
    cleanupActiveModalDrag = null;
  }

  const header = document.getElementById('modal-drag-header');
  const dragEl = document.getElementById('modal-drag-container');
  if (!header || !dragEl) return;

  const onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) return;

    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const originOffsetX = modalDragOffset.x;
    const originOffsetY = modalDragOffset.y;
    const rect = dragEl.getBoundingClientRect();
    const baseLeft = rect.left - originOffsetX;
    const baseTop = rect.top - originOffsetY;

    const minX = 60 - (baseLeft + rect.width);
    const maxX = window.innerWidth - 60 - baseLeft;
    const minY = -baseTop;
    const maxY = window.innerHeight - 56 - baseTop;

    if (cleanupActiveModalDrag) {
      cleanupActiveModalDrag();
      cleanupActiveModalDrag = null;
    }

    const onPointerMove = (moveEvent: PointerEvent): void => {
      const nextX = originOffsetX + (moveEvent.clientX - startX);
      const nextY = originOffsetY + (moveEvent.clientY - startY);
      modalDragOffset = {
        x: Math.min(Math.max(nextX, minX), maxX),
        y: Math.min(Math.max(nextY, minY), maxY),
      };
      applyModalDragTransform();
    };

    const finishDrag = (): void => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      if (cleanupActiveModalDrag === finishDrag) {
        cleanupActiveModalDrag = null;
      }
    };

    cleanupActiveModalDrag = finishDrag;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  };

  header.addEventListener('pointerdown', onPointerDown);
}

function showModal(title: string, bodyHtml: string, maxWidthClass = 'sm:max-w-lg'): void {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const wasOpen = !root.classList.contains('hidden');
  const isSameModalRefresh = wasOpen && activeModalTitle === title;
  if (!isSameModalRefresh) {
    modalDragOffset = { x: 0, y: 0 };
  }
  activeModalTitle = title;

  if (cleanupActiveModalDrag) {
    cleanupActiveModalDrag();
    cleanupActiveModalDrag = null;
  }

  isVideoModalOpen = false;
  document.removeEventListener('paste', handleVideoModalPaste);
  root.className = 'fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4';
  root.innerHTML = `
    <div class="fixed inset-0" onclick="closeModal()" aria-hidden="true"></div>
    <div
      id="modal-drag-container"
      style="transform: translate(${modalDragOffset.x}px, ${modalDragOffset.y}px);"
      class="relative z-10 w-full ${maxWidthClass}"
    >
      <div class="w-full bg-white rounded-t-3xl sm:rounded-2xl border border-gray-200 shadow-xl max-h-[92vh] flex flex-col ${
        isSameModalRefresh ? '' : 'modal-enter'
      } safe-bottom">
        <div
          id="modal-drag-header"
          title="Zum Verschieben ziehen"
          class="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0 cursor-move select-none touch-none"
        >
          <div class="flex items-center gap-2 min-w-0 pr-4">
            <i data-lucide="grip-horizontal" class="w-4 h-4 text-gray-300 shrink-0 pointer-events-none hidden sm:block"></i>
            <h2 class="text-base sm:text-lg font-bold text-charcoal truncate pointer-events-none">${escapeHtml(title)}</h2>
          </div>
          <button
            type="button"
            onpointerdown="event.stopPropagation()"
            onclick="closeModal()"
            aria-label="Modal schließen"
            class="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-muted hover:text-charcoal hover:bg-surface transition-ui shrink-0 cursor-pointer"
          >
            <i data-lucide="x" class="w-5 h-5 pointer-events-none"></i>
          </button>
        </div>
        <div class="p-5 sm:p-6 overflow-y-auto">
          ${bodyHtml}
        </div>
      </div>
    </div>
  `;
  refreshIcons();
  attachModalDragHandlers();
  document.addEventListener('keydown', handleEscapeModal);
}

function closeModal(): void {
  if (cleanupActiveSnapshotDrag) {
    cleanupActiveSnapshotDrag(false);
    cleanupActiveSnapshotDrag = null;
  }
  if (cleanupActiveModalDrag) {
    cleanupActiveModalDrag();
    cleanupActiveModalDrag = null;
  }
  const root = document.getElementById('modal-root');
  if (!root) return;
  modalDragOffset = { x: 0, y: 0 };
  activeModalTitle = '';
  isVideoModalOpen = false;
  draftVideoSnapshots = [];
  draftVideoShotTypes = [];
  draftVideoTechniques = [];
  draftVideoConditions = [];
  draftVideoRelatedIds = [];
  draftRelatedSearch = '';
  draftEditingVideoId = null;
  document.removeEventListener('paste', handleVideoModalPaste);
  root.className = 'fixed inset-0 z-50 hidden';
  root.innerHTML = '';
  document.removeEventListener('keydown', handleEscapeModal);
}

function handleEscapeModal(e: KeyboardEvent): void {
  if (e.key === 'Escape' && !activeLightboxVideoId) closeModal();
}

function compressImageToJpeg(file: Blob, maxWidth = 750, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;
        if (!origW || !origH) {
          reject(new Error('Ungültige Bildgröße'));
          return;
        }
        const scale = origW > maxWidth ? maxWidth / origW : 1;
        const targetW = Math.max(1, Math.round(origW * scale));
        const targetH = Math.max(1, Math.round(origH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas nicht verfügbar'));
          return;
        }
        // Fill white behind transparent PNG screenshots before converting to JPEG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Bild konnte nicht dekoriert werden'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden'));
    reader.readAsDataURL(file);
  });
}

let cleanupActiveSnapshotDrag: ((commit: boolean) => void) | null = null;

function renderVideoModalSnapshots(): void {
  if (cleanupActiveSnapshotDrag) {
    cleanupActiveSnapshotDrag(false);
    cleanupActiveSnapshotDrag = null;
  }

  const container = document.getElementById('vid-snapshots-preview');
  const countLabel = document.getElementById('vid-snapshots-count');
  const uploadBtn = document.getElementById('vid-snapshot-upload-label');

  if (countLabel) {
    countLabel.textContent = `(${draftVideoSnapshots.length}/${MAX_VIDEO_SNAPSHOTS})`;
  }
  if (uploadBtn) {
    const atLimit = draftVideoSnapshots.length >= MAX_VIDEO_SNAPSHOTS;
    uploadBtn.classList.toggle('opacity-50', atLimit);
    uploadBtn.classList.toggle('pointer-events-none', atLimit);
  }
  if (!container) return;

  if (draftVideoSnapshots.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = draftVideoSnapshots
    .map((snap, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === draftVideoSnapshots.length - 1;
      return `
        <div
          data-snapshot-tile="${snap.id}"
          class="relative min-w-0 rounded-xl border border-gray-200 bg-white/90 p-1.5 space-y-1.5 transition-all"
        >
          <div
            data-snapshot-mouse-drag="${snap.id}"
            class="relative sm:cursor-grab sm:active:cursor-grabbing"
          >
            <img
              src="${snap.dataUrl}"
              alt="${escapeHtml(snap.caption || `Snapshot ${idx + 1}`)}"
              draggable="false"
              class="w-full h-16 sm:h-24 object-cover rounded-lg bg-white border border-gray-200 select-none"
            />
            <span
              class="absolute top-1 left-1 w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-charcoal/85 text-white text-[10px] sm:text-[11px] font-bold tabular-nums flex items-center justify-center shadow-sm pointer-events-none"
              aria-label="Position ${idx + 1}"
            >
              ${idx + 1}
            </span>
            <div class="absolute top-1 right-1 flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onclick="openSnapshotLightbox('__draft__', ${idx})"
                aria-label="Snapshot vergrößern"
                title="Vergrößern"
                class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-charcoal/85 text-white hover:bg-forest flex items-center justify-center shadow-sm transition-ui cursor-pointer"
              >
                <i data-lucide="zoom-in" class="w-2.5 h-2.5 sm:w-3 sm:h-3 pointer-events-none"></i>
              </button>
              <button
                type="button"
                onclick="removeDraftSnapshot('${snap.id}')"
                aria-label="Snapshot entfernen"
                title="Entfernen"
                class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-charcoal/85 text-white hover:bg-red-600 flex items-center justify-center shadow-sm transition-ui cursor-pointer"
              >
                <i data-lucide="x" class="w-3 h-3 sm:w-3.5 sm:h-3.5 pointer-events-none"></i>
              </button>
            </div>
          </div>
          <input
            type="text"
            autocomplete="off"
            value="${escapeHtml(snap.caption || '')}"
            oninput="updateDraftSnapshotCaption('${snap.id}', this.value)"
            placeholder="z. B. Setup..."
            class="w-full min-w-0 px-1.5 sm:px-2 py-1 rounded-lg bg-white border border-gray-200 text-[11px] sm:text-xs text-charcoal placeholder:text-muted focus:outline-none focus:border-forest"
          />
          <div class="flex items-center justify-between gap-1 pt-0.5">
            <button
              type="button"
              data-snapshot-drag-handle="${snap.id}"
              title="Snapshot ziehen, um Reihenfolge zu ändern"
              aria-label="Snapshot verschieben"
              class="inline-flex items-center gap-1 px-1 py-0.5 rounded-md text-[11px] text-gray-400 hover:text-gray-700 hover:bg-slate-100 cursor-grab active:cursor-grabbing touch-none select-none transition-colors"
            >
              <i data-lucide="grip-vertical" class="w-3.5 h-3.5 pointer-events-none"></i>
              <span class="hidden md:inline pointer-events-none">Ziehen</span>
            </button>
            <div class="flex items-center gap-1">
              <button
                type="button"
                onclick="moveDraftSnapshot('${snap.id}', -1)"
                ${isFirst ? 'disabled' : ''}
                title="Nach links verschieben"
                aria-label="Snapshot nach links verschieben"
                class="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-charcoal transition-ui ${
                  isFirst
                    ? 'opacity-35 cursor-not-allowed'
                    : 'hover:bg-mint/60 hover:border-forest/40 hover:text-forest cursor-pointer'
                }"
              >
                <i data-lucide="arrow-left" class="w-3 h-3 pointer-events-none"></i>
              </button>
              <button
                type="button"
                onclick="moveDraftSnapshot('${snap.id}', 1)"
                ${isLast ? 'disabled' : ''}
                title="Nach rechts verschieben"
                aria-label="Snapshot nach rechts verschieben"
                class="w-6 h-6 rounded-md bg-white border border-gray-200 flex items-center justify-center text-charcoal transition-ui ${
                  isLast
                    ? 'opacity-35 cursor-not-allowed'
                    : 'hover:bg-mint/60 hover:border-forest/40 hover:text-forest cursor-pointer'
                }"
              >
                <i data-lucide="arrow-right" class="w-3 h-3 pointer-events-none"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  refreshIcons();
  attachSnapshotModalDragHandlers();
}

function attachSnapshotModalDragHandlers(): void {
  const container = document.getElementById('vid-snapshots-preview');
  if (!container || container.dataset.dragBound === '1') return;
  container.dataset.dragBound = '1';

  container.addEventListener('contextmenu', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('[data-snapshot-drag-handle]')) {
      e.preventDefault();
    }
  });

  container.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (draftVideoSnapshots.length < 2) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Allow touch/mouse drag via grip handle, plus mouse drag via image area (excluding buttons/inputs)
    const isHandle = Boolean(target.closest('[data-snapshot-drag-handle]'));
    const isMouseImageArea =
      e.pointerType === 'mouse' &&
      Boolean(target.closest('[data-snapshot-mouse-drag]')) &&
      !target.closest('button, input');
    if (!isHandle && !isMouseImageArea) return;

    const draggedEl = target.closest<HTMLElement>('[data-snapshot-tile]');
    const draggedId = draggedEl?.dataset.snapshotTile;
    if (!draggedEl || !draggedId) return;

    const originalOrder = Array.from(
      container.querySelectorAll<HTMLElement>('[data-snapshot-tile]')
    ).map((el) => el.dataset.snapshotTile || '');
    if (originalOrder.length < 2) return;

    e.preventDefault();
    if (cleanupActiveSnapshotDrag) {
      cleanupActiveSnapshotDrag(false);
    }

    const activePointerId = e.pointerId;
    const draggedIdx = draftVideoSnapshots.findIndex((s) => s.id === draggedId);
    const draggedSnap = draggedIdx >= 0 ? draftVideoSnapshots[draggedIdx] : null;
    let lastSwapAt = 0;

    draggedEl.classList.add('opacity-60', 'ring-2', 'ring-[#1B4332]', 'bg-mint/30', 'z-10');
    document.body.classList.add('select-none');

    const ghost = document.createElement('div');
    ghost.className =
      'fixed top-0 left-0 z-[70] pointer-events-none w-36 rounded-xl bg-white/95 border-2 border-[#1B4332] shadow-2xl p-1.5 flex items-center gap-2 opacity-95';
    ghost.innerHTML = `
      ${
        draggedSnap && isSafeImageDataUrl(draggedSnap.dataUrl)
          ? `<img src="${draggedSnap.dataUrl}" alt="" class="w-9 h-9 rounded-md object-cover shrink-0" />`
          : ''
      }
      <span class="text-xs font-semibold text-charcoal truncate">${escapeHtml(
        draggedSnap?.caption || `Snapshot ${draggedIdx + 1}`
      )}</span>
    `;
    ghost.style.transform = `translate3d(${Math.round(e.clientX - 24)}px, ${Math.round(e.clientY - 24)}px, 0)`;
    document.body.appendChild(ghost);

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      ev.preventDefault();
      ghost.style.transform = `translate3d(${Math.round(ev.clientX - 24)}px, ${Math.round(ev.clientY - 24)}px, 0)`;

      const hit = document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null;
      const targetTile = hit?.closest<HTMLElement>('[data-snapshot-tile]') || null;
      if (!targetTile || targetTile === draggedEl || !container.contains(targetTile)) return;

      const now = performance.now();
      if (now - lastSwapAt < 90) return;

      const isFollowing =
        (draggedEl.compareDocumentPosition(targetTile) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      if (isFollowing) {
        const toMoveBefore: Element[] = [];
        let cursor = draggedEl.nextElementSibling;
        while (cursor) {
          toMoveBefore.push(cursor);
          if (cursor === targetTile) break;
          cursor = cursor.nextElementSibling;
        }
        toMoveBefore.forEach((node) => draggedEl.before(node));
      } else {
        const toMoveAfter: Element[] = [];
        let cursor: Element | null = targetTile;
        while (cursor && cursor !== draggedEl) {
          toMoveAfter.push(cursor);
          cursor = cursor.nextElementSibling;
        }
        if (toMoveAfter.length > 0) {
          draggedEl.after(...toMoveAfter);
        }
      }
      lastSwapAt = now;
    };

    const finishDrag = (commit: boolean) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);

      ghost.remove();
      draggedEl.classList.remove('opacity-60', 'ring-2', 'ring-[#1B4332]', 'bg-mint/30', 'z-10');
      document.body.classList.remove('select-none');

      if (cleanupActiveSnapshotDrag === finishDrag) {
        cleanupActiveSnapshotDrag = null;
      }

      if (commit && container.isConnected) {
        const newOrder = Array.from(
          container.querySelectorAll<HTMLElement>('[data-snapshot-tile]')
        ).map((el) => el.dataset.snapshotTile || '');
        const changed =
          newOrder.length === originalOrder.length &&
          newOrder.some((id, idx) => id !== originalOrder[idx]);
        if (changed) {
          const byId = new Map(draftVideoSnapshots.map((s) => [s.id, s]));
          const reordered = newOrder
            .map((id) => byId.get(id))
            .filter((s): s is VideoSnapshot => Boolean(s));
          if (reordered.length === draftVideoSnapshots.length) {
            draftVideoSnapshots = reordered;
          }
        }
        renderVideoModalSnapshots();
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      finishDrag(true);
    };

    const onPointerCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== activePointerId) return;
      finishDrag(false);
    };

    cleanupActiveSnapshotDrag = finishDrag;
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  });
}

async function addCompressedSnapshotFiles(files: File[]): Promise<void> {
  if (!files.length) return;
  const remaining = MAX_VIDEO_SNAPSHOTS - draftVideoSnapshots.length;
  if (remaining <= 0) {
    showToast(`Maximal ${MAX_VIDEO_SNAPSHOTS} Snapshots pro Video möglich.`, 'error');
    return;
  }

  const toProcess = files.slice(0, remaining);
  let added = 0;

  for (const file of toProcess) {
    try {
      const dataUrl = await compressImageToJpeg(file, 750, 0.75);
      if (isSafeImageDataUrl(dataUrl)) {
        draftVideoSnapshots.push({
          id: generateId('snap'),
          dataUrl,
          caption: '',
        });
        added++;
      }
    } catch {
      showToast('Ein Bild konnte nicht verarbeitet werden.', 'error');
    }
  }

  if (added > 0) {
    renderVideoModalSnapshots();
    showToast(added === 1 ? 'Snapshot komprimiert & hinzugefügt.' : `${added} Snapshots hinzugefügt.`);
  }
  if (files.length > remaining) {
    showToast(`Maximal ${MAX_VIDEO_SNAPSHOTS} Snapshots pro Video möglich.`, 'error');
  }
}

function handleSnapshotFilesSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files || []).filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(f.name));
  input.value = '';
  if (files.length > 0) {
    void addCompressedSnapshotFiles(files);
  }
}

function handleVideoModalPaste(event: ClipboardEvent): void {
  if (!isVideoModalOpen) return;
  const items = Array.from(event.clipboardData?.items || []);
  const imageFiles = items
    .filter((item) => item.type.startsWith('image/'))
    .map((item) => item.getAsFile())
    .filter((f): f is File => f !== null);

  if (imageFiles.length > 0) {
    event.preventDefault();
    void addCompressedSnapshotFiles(imageFiles);
  }
}

function moveDraftSnapshot(snapId: string, direction: -1 | 1): void {
  const idx = draftVideoSnapshots.findIndex((s) => s.id === snapId);
  if (idx < 0) return;
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= draftVideoSnapshots.length) return;
  const next = [...draftVideoSnapshots];
  const [moved] = next.splice(idx, 1);
  next.splice(targetIdx, 0, moved);
  draftVideoSnapshots = next;
  renderVideoModalSnapshots();
}

function removeDraftSnapshot(snapId: string): void {
  draftVideoSnapshots = draftVideoSnapshots.filter((s) => s.id !== snapId);
  renderVideoModalSnapshots();
}

function updateDraftSnapshotCaption(snapId: string, caption: string): void {
  const target = draftVideoSnapshots.find((s) => s.id === snapId);
  if (target) {
    target.caption = caption;
  }
}

function getOrCreateLightboxRoot(): HTMLElement {
  let root = document.getElementById('snapshot-lightbox-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'snapshot-lightbox-root';
    root.className = 'fixed inset-0 z-[60] hidden';
    document.body.appendChild(root);
  }
  return root;
}

function renderSnapshotLightbox(): void {
  const root = getOrCreateLightboxRoot();
  const isDraftPreview = activeLightboxVideoId === '__draft__';
  const video =
    !isDraftPreview && activeLightboxVideoId
      ? state.videos.find((v) => v.id === activeLightboxVideoId) || null
      : null;
  const snapshots = (isDraftPreview ? draftVideoSnapshots : video?.snapshots || []).filter((s) =>
    isSafeImageDataUrl(s.dataUrl)
  );
  const titleLabel = isDraftPreview
    ? ((document.getElementById('vid-title') as HTMLInputElement | null)?.value.trim() || 'Snapshot-Vorschau')
    : video?.title || '';

  if ((!isDraftPreview && !video) || snapshots.length === 0) {
    closeSnapshotLightbox();
    return;
  }

  const total = snapshots.length;
  const safeIndex = ((activeLightboxIndex % total) + total) % total;
  activeLightboxIndex = safeIndex;
  const current = snapshots[safeIndex];

  root.className = 'fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 modal-enter';
  root.innerHTML = `
    <div class="fixed inset-0" onclick="closeSnapshotLightbox()" aria-hidden="true"></div>
    <button
      type="button"
      onclick="closeSnapshotLightbox()"
      aria-label="Lightbox schließen"
      title="Schließen (Esc)"
      class="fixed top-4 right-4 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-ui safe-top"
    >
      <i data-lucide="x" class="w-5 h-5"></i>
    </button>

    ${
      total > 1
        ? `
          <button
            type="button"
            onclick="stepSnapshotLightbox(-1)"
            aria-label="Vorheriger Snapshot"
            class="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-ui"
          >
            <i data-lucide="chevron-left" class="w-6 h-6"></i>
          </button>
          <button
            type="button"
            onclick="stepSnapshotLightbox(1)"
            aria-label="Nächster Snapshot"
            class="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-ui"
          >
            <i data-lucide="chevron-right" class="w-6 h-6"></i>
          </button>
        `
        : ''
    }

    <div class="relative z-10 flex flex-col items-center max-w-[92vw] max-h-[88vh] pointer-events-none">
      <img
        src="${current.dataUrl}"
        alt="${escapeHtml(current.caption || titleLabel)}"
        class="max-h-[76vh] max-w-[90vw] object-contain rounded-xl shadow-2xl pointer-events-auto"
      />
      <div class="mt-3 text-center space-y-1 pointer-events-auto max-w-lg px-4">
        ${
          current.caption && current.caption.trim()
            ? `<p class="text-sm font-medium text-white">${escapeHtml(current.caption.trim())}</p>`
            : ''
        }
        <p class="text-xs text-white/70">${escapeHtml(titleLabel)}${total > 1 ? ` · ${safeIndex + 1} / ${total}` : ''}</p>
      </div>
    </div>
  `;
  refreshIcons();
}

function openSnapshotLightbox(videoId: string, index = 0): void {
  activeLightboxVideoId = videoId;
  activeLightboxIndex = index;
  renderSnapshotLightbox();
  document.addEventListener('keydown', handleLightboxKeydown);
}

function stepSnapshotLightbox(delta: number): void {
  activeLightboxIndex += delta;
  renderSnapshotLightbox();
}

function closeSnapshotLightbox(): void {
  const root = document.getElementById('snapshot-lightbox-root');
  if (root) {
    root.className = 'fixed inset-0 z-[60] hidden';
    root.innerHTML = '';
  }
  activeLightboxVideoId = null;
  activeLightboxIndex = 0;
  document.removeEventListener('keydown', handleLightboxKeydown);
}

function handleLightboxKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    closeSnapshotLightbox();
  } else if (e.key === 'ArrowLeft') {
    stepSnapshotLightbox(-1);
  } else if (e.key === 'ArrowRight') {
    stepSnapshotLightbox(1);
  }
}

function openVideoPlayerModal(videoId: string, startSeconds = 0): void {
  const v = state.videos.find((x) => x.id === videoId);
  if (!v) return;
  const ytId = extractYouTubeId(v.url);
  const startSec = Math.max(0, Math.floor(Number(startSeconds) || 0));
  const watchUrl = getYouTubeWatchUrl(v.url, startSec);
  const embedUrl = ytId
    ? `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?start=${startSec}&autoplay=1&playsinline=1&rel=0`
    : null;

  showModal(
    v.title,
    `
      <div class="space-y-4">
        ${
          embedUrl
            ? `
              <div class="aspect-video w-full rounded-xl overflow-hidden bg-charcoal">
                <iframe
                  class="w-full h-full"
                  src="${embedUrl}"
                  title="${escapeHtml(v.title)}"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>
            `
            : `
              <div class="rounded-xl bg-sage p-8 text-center">
                <p class="text-sm font-medium text-charcoal">Eingebetteter Player für diese URL nicht verfügbar.</p>
              </div>
            `
        }
        <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>${escapeHtml(v.pro)} · ${escapeHtml(v.category)}</span>
          <a href="${watchUrl}" target="_blank" rel="noopener noreferrer" class="font-semibold text-forest hover:underline inline-flex items-center gap-1 min-h-[36px]">
            <span>In YouTube-App öffnen</span>
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          </a>
        </div>
        ${
          v.notes && v.notes.trim()
            ? `<div class="rounded-xl bg-mint/70 border border-forest/10 p-3 text-xs text-charcoal leading-relaxed"><strong class="block text-forest mb-1">Meine Notizen</strong><div class="whitespace-pre-line">${renderTextWithClickableTimestamps(v.notes, v.id, '')}</div></div>`
            : ''
        }
        <div class="pt-1 flex justify-end">
          <button
            type="button"
            onclick="closeModal()"
            class="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover transition-ui min-h-[44px]"
          >
            Schließen
          </button>
        </div>
      </div>
    `,
    'sm:max-w-2xl'
  );
}

type TermsModalTab = 'pros' | 'clubs' | 'shotTypes' | 'techniques' | 'conditions';

function getTermListForTab(activeTab: TermsModalTab): string[] {
  if (activeTab === 'pros') return getVideoPros();
  if (activeTab === 'clubs') return getVideoClubs();
  if (activeTab === 'shotTypes') return getVideoShotTypes();
  if (activeTab === 'techniques') return getVideoTechniques();
  return getVideoConditions();
}

function countTermUsage(activeTab: TermsModalTab, term: string): number {
  if (activeTab === 'pros') {
    return state.videos.filter((v) => (v.pro || '').trim() === term).length;
  }
  if (activeTab === 'clubs') {
    return state.videos.filter((v) => v.category === term).length;
  }
  if (activeTab === 'shotTypes') {
    return state.videos.filter((v) => getVideoShotTypesForVideo(v).includes(term)).length;
  }
  if (activeTab === 'techniques') {
    return state.videos.filter((v) => getVideoTechniquesForVideo(v).includes(term)).length;
  }
  return state.videos.filter((v) => getVideoConditionsForVideo(v).includes(term)).length;
}

function renderConditionTermPill(
  item: VideoConditionItem,
  idx: number,
  editingIndex: number | null,
  confirmingDeleteIndex: number | null
): string {
  const term = item.name;
  if (editingIndex === idx) {
    return `
      <form onsubmit="submitRenameTerm(event, 'conditions', ${idx})" class="w-full flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 rounded-xl border border-slate-300 focus-within:border-slate-700 bg-slate-100/80">
        <input
          id="rename-term-input"
          type="text"
          required
          autocomplete="off"
          value="${escapeHtml(term)}"
          class="flex-1 min-w-[140px] px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs sm:text-sm text-charcoal focus:outline-none focus:border-slate-700"
        />
        <select
          id="rename-condition-group"
          aria-label="Gruppe wählen"
          class="px-2 py-1 rounded-lg bg-white border border-gray-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-slate-700 min-h-[32px] shrink-0"
        >
          ${CONDITION_GROUPS.map(
            (g) => `<option value="${escapeHtml(g)}" ${item.group === g ? 'selected' : ''}>${escapeHtml(g)}</option>`
          ).join('')}
        </select>
        <div class="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
          <button
            type="submit"
            title="Speichern"
            aria-label="Speichern"
            class="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold min-h-[32px] shrink-0 inline-flex items-center gap-1"
          >
            <i data-lucide="check" class="w-3.5 h-3.5 pointer-events-none"></i>
            <span>Speichern</span>
          </button>
          <button
            type="button"
            onclick="openTermsModal('conditions')"
            title="Abbrechen"
            aria-label="Abbrechen"
            class="w-8 h-8 rounded-lg bg-white border border-gray-200 text-charcoal hover:bg-gray-100 flex items-center justify-center shrink-0"
          >
            <i data-lucide="x" class="w-3.5 h-3.5 pointer-events-none"></i>
          </button>
        </div>
      </form>
    `;
  }
  const isConfirmingThis = confirmingDeleteIndex === idx;
  const usage = countTermUsage('conditions', term);
  return `
    <div class="inline-flex items-center gap-1 max-w-full pl-2.5 pr-1 py-1 rounded-full border text-xs font-medium bg-slate-100 text-slate-700 border-slate-200 ${
      isConfirmingThis ? 'ring-2 ring-red-500 border-red-400' : ''
    }">
      <span class="truncate">${escapeHtml(term)}</span>
      ${usage > 0 ? `<span class="text-[10px] opacity-65 tabular-nums">(${usage})</span>` : ''}
      <button
        type="button"
        onclick="openTermsModal('conditions', ${idx}, null)"
        title="Begriff „${escapeHtml(term)}“ bearbeiten"
        aria-label="Begriff „${escapeHtml(term)}“ bearbeiten"
        class="w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 text-slate-500 hover:text-slate-900 hover:bg-slate-200/80"
      >
        <i data-lucide="pencil" class="w-3 h-3 pointer-events-none"></i>
      </button>
      <button
        type="button"
        onclick="openTermsModal('conditions', null, ${idx})"
        title="Begriff „${escapeHtml(term)}“ löschen"
        aria-label="Begriff „${escapeHtml(term)}“ löschen"
        class="w-6 h-6 rounded-full flex items-center justify-center text-red-600/80 hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
      >
        <i data-lucide="x" class="w-3.5 h-3.5 pointer-events-none"></i>
      </button>
    </div>
  `;
}

function openTermsModal(
  activeTab: TermsModalTab = 'pros',
  editingIndex: number | null = null,
  confirmingDeleteIndex: number | null = null
): void {
  const isPros = activeTab === 'pros';
  const isClubs = activeTab === 'clubs';
  const isShot = activeTab === 'shotTypes';
  const isTech = activeTab === 'techniques';
  const isCond = activeTab === 'conditions';
  const items = getTermListForTab(activeTab);

  const placeholderText = isPros
    ? 'Neuer Teaching Pro...'
    : isClubs
    ? 'Neuer Schläger...'
    : isShot
    ? 'Neue Schlagart...'
    : isTech
    ? 'Neue Technik / Setup...'
    : 'Neue Bedingung / Kontext...';

  const accentBtnClass = isShot
    ? 'bg-amber-700 hover:bg-amber-800 text-white'
    : isTech
    ? 'bg-sky-800 hover:bg-sky-900 text-white'
    : isCond
    ? 'bg-slate-700 hover:bg-slate-800 text-white'
    : 'bg-[#1B4332] hover:bg-[#143326] text-white';
  const inputFocusBorderClass = isShot
    ? 'focus:border-amber-700'
    : isTech
    ? 'focus:border-sky-800'
    : isCond
    ? 'focus:border-slate-700'
    : 'focus:border-[#1B4332]';
  const listBorderClass = isShot
    ? 'border-amber-200'
    : isTech
    ? 'border-sky-200'
    : isCond
    ? 'border-slate-200'
    : isClubs
    ? 'border-[#1B4332]/25'
    : 'border-gray-200';
  const renameRowBgClass = isShot
    ? 'bg-amber-50/70'
    : isTech
    ? 'bg-sky-50/70'
    : isCond
    ? 'bg-slate-100/80'
    : 'bg-mint/40';
  const renameInputBorderClass = isShot
    ? 'border-amber-300 focus:border-amber-700'
    : isTech
    ? 'border-sky-300 focus:border-sky-800'
    : isCond
    ? 'border-slate-300 focus:border-slate-700'
    : 'border-forest/40 focus:border-[#1B4332]';
  const editBtnClass = 'text-[#1B4332] bg-[#1B4332]/10 border border-[#1B4332]/20 hover:bg-[#1B4332]/15';

  const pillSurfaceClass = isClubs
    ? 'bg-[#1B4332]/10 text-[#1B4332] border-[#1B4332]/20'
    : isShot
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : isTech
    ? 'bg-sky-50 text-sky-900 border-sky-200'
    : 'bg-slate-100 text-slate-700 border-slate-200';
  const pillActionHoverClass = isClubs
    ? 'text-[#1B4332]/75 hover:text-[#1B4332] hover:bg-[#1B4332]/15'
    : isShot
    ? 'text-amber-700/80 hover:text-amber-950 hover:bg-amber-200/70'
    : isTech
    ? 'text-sky-800/80 hover:text-sky-950 hover:bg-sky-200/70'
    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/80';

  const confirmTarget =
    confirmingDeleteIndex !== null && confirmingDeleteIndex >= 0 && confirmingDeleteIndex < items.length
      ? items[confirmingDeleteIndex]
      : null;
  const confirmUsageCount = confirmTarget ? countTermUsage(activeTab, confirmTarget) : 0;

  let pillListHtml = '';
  if (!isPros) {
    if (items.length === 0) {
      pillListHtml = `<div class="p-4 text-center text-xs text-muted">Noch keine Tags vorhanden.</div>`;
    } else if (isCond) {
      const condItems = getVideoConditionItems();
      const groupBlocks = CONDITION_GROUPS.map((groupLabel) => {
        const matched = condItems
          .map((item, idx) => ({ item, idx }))
          .filter(({ item }) => item.group === groupLabel);
        if (matched.length === 0) return '';
        return `
          <div class="space-y-1.5">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">${escapeHtml(groupLabel)}</div>
            <div class="flex flex-wrap gap-2">
              ${matched
                .map(({ item, idx }) => renderConditionTermPill(item, idx, editingIndex, confirmingDeleteIndex))
                .join('')}
            </div>
          </div>
        `;
      }).join('');
      pillListHtml = `<div class="space-y-3">${groupBlocks}</div>`;
    } else {
      pillListHtml = `
        <div class="flex flex-wrap gap-2">
          ${items
            .map((term, idx) => {
              if (editingIndex === idx) {
                return `
                  <form onsubmit="submitRenameTerm(event, '${activeTab}', ${idx})" class="w-full flex items-center gap-1.5 p-1.5 rounded-xl border ${renameInputBorderClass} ${renameRowBgClass}">
                    <input
                      id="rename-term-input"
                      type="text"
                      required
                      autocomplete="off"
                      value="${escapeHtml(term)}"
                      class="flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs sm:text-sm text-charcoal focus:outline-none ${inputFocusBorderClass}"
                    />
                    <button
                      type="submit"
                      title="Speichern"
                      aria-label="Speichern"
                      class="px-2.5 py-1 rounded-lg ${accentBtnClass} text-xs font-semibold min-h-[32px] shrink-0 inline-flex items-center gap-1"
                    >
                      <i data-lucide="check" class="w-3.5 h-3.5 pointer-events-none"></i>
                      <span>Speichern</span>
                    </button>
                    <button
                      type="button"
                      onclick="openTermsModal('${activeTab}')"
                      title="Abbrechen"
                      aria-label="Abbrechen"
                      class="w-8 h-8 rounded-lg bg-white border border-gray-200 text-charcoal hover:bg-gray-100 flex items-center justify-center shrink-0"
                    >
                      <i data-lucide="x" class="w-3.5 h-3.5 pointer-events-none"></i>
                    </button>
                  </form>
                `;
              }
              const isConfirmingThis = confirmingDeleteIndex === idx;
              const usage = countTermUsage(activeTab, term);
              const disableDelete = isClubs && items.length <= 1;
              return `
                <div class="inline-flex items-center gap-1 max-w-full pl-2.5 pr-1 py-1 rounded-full border text-xs font-medium ${pillSurfaceClass} ${
                  isConfirmingThis ? 'ring-2 ring-red-500 border-red-400' : ''
                }">
                  <span class="truncate">${escapeHtml(term)}</span>
                  ${usage > 0 ? `<span class="text-[10px] opacity-65 tabular-nums">(${usage})</span>` : ''}
                  <button
                    type="button"
                    onclick="openTermsModal('${activeTab}', ${idx}, null)"
                    title="Begriff „${escapeHtml(term)}“ bearbeiten"
                    aria-label="Begriff „${escapeHtml(term)}“ bearbeiten"
                    class="w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${pillActionHoverClass}"
                  >
                    <i data-lucide="pencil" class="w-3 h-3 pointer-events-none"></i>
                  </button>
                  ${
                    disableDelete
                      ? ''
                      : `
                        <button
                          type="button"
                          onclick="openTermsModal('${activeTab}', null, ${idx})"
                          title="Begriff „${escapeHtml(term)}“ löschen"
                          aria-label="Begriff „${escapeHtml(term)}“ löschen"
                          class="w-6 h-6 rounded-full flex items-center justify-center text-red-600/80 hover:text-red-700 hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                        >
                          <i data-lucide="x" class="w-3.5 h-3.5 pointer-events-none"></i>
                        </button>
                      `
                  }
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  showModal(
    'Tags verwalten',
    `
      <div class="space-y-4">
        <div class="flex flex-wrap gap-1.5 p-1 rounded-xl bg-surface border border-gray-200" role="tablist">
          <button
            type="button"
            onclick="openTermsModal('pros')"
            class="flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs font-semibold transition-ui min-h-[36px] whitespace-nowrap ${
              isPros ? 'bg-[#1B4332] text-white shadow-sm' : 'text-[#1B4332] hover:bg-white'
            }"
          >
            Teaching Pro (${getVideoPros().length})
          </button>
          <button
            type="button"
            onclick="openTermsModal('clubs')"
            class="flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs font-semibold transition-ui min-h-[36px] whitespace-nowrap ${
              isClubs ? 'bg-[#1B4332] text-white shadow-sm' : 'text-[#1B4332] hover:bg-white'
            }"
          >
            Schläger (${getVideoClubs().length})
          </button>
          <button
            type="button"
            onclick="openTermsModal('shotTypes')"
            class="flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs font-semibold transition-ui min-h-[36px] whitespace-nowrap ${
              isShot ? 'bg-amber-700 text-white shadow-sm' : 'text-amber-800 hover:bg-amber-50'
            }"
          >
            Schlagart (${getVideoShotTypes().length})
          </button>
          <button
            type="button"
            onclick="openTermsModal('techniques')"
            class="flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs font-semibold transition-ui min-h-[36px] whitespace-nowrap ${
              isTech ? 'bg-sky-800 text-white shadow-sm' : 'text-sky-900 hover:bg-sky-50'
            }"
          >
            Technik &amp; Setup (${getVideoTechniques().length})
          </button>
          <button
            type="button"
            onclick="openTermsModal('conditions')"
            class="flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs font-semibold transition-ui min-h-[36px] whitespace-nowrap ${
              isCond ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            }"
          >
            Bedingungen (${getVideoConditions().length})
          </button>
        </div>

        <form onsubmit="submitAddTerm(event, '${activeTab}')" class="flex flex-wrap sm:flex-nowrap gap-2">
          <input
            id="new-term-input"
            type="text"
            required
            autocomplete="off"
            placeholder="${placeholderText}"
            class="flex-1 min-w-[160px] px-3.5 py-2 rounded-xl bg-surface border border-gray-200 text-charcoal focus:outline-none ${inputFocusBorderClass} focus:bg-white min-h-[44px]"
          />
          ${
            isCond
              ? `
                <select
                  id="new-condition-group"
                  aria-label="Gruppe für neue Bedingung"
                  class="px-3 py-2 rounded-xl bg-surface border border-gray-200 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-slate-700 focus:bg-white min-h-[44px] shrink-0"
                >
                  ${CONDITION_GROUPS.map(
                    (g) =>
                      `<option value="${escapeHtml(g)}" ${lastSelectedConditionGroup === g ? 'selected' : ''}>${escapeHtml(g)}</option>`
                  ).join('')}
                </select>
              `
              : ''
          }
          <button
            type="submit"
            class="px-4 py-2 rounded-xl ${accentBtnClass} text-xs sm:text-sm font-semibold transition-ui min-h-[44px] whitespace-nowrap shrink-0"
          >
            + Add
          </button>
        </form>

        ${
          confirmTarget !== null && confirmingDeleteIndex !== null
            ? `
              <div class="rounded-xl bg-red-50 border border-red-200 p-3.5 space-y-2.5" role="alertdialog" aria-label="Begriff wirklich löschen?">
                <div class="text-xs sm:text-sm font-semibold text-red-900">
                  Begriff „${escapeHtml(confirmTarget)}“ wirklich löschen?
                </div>
                <p class="text-xs text-red-800">
                  ${
                    isPros
                      ? confirmUsageCount === 0
                        ? 'Wird aktuell in keinem Video verwendet.'
                        : `Hinweis: Aktuell in ${confirmUsageCount} ${confirmUsageCount === 1 ? 'Video' : 'Videos'} hinterlegt (bestehende Videos bleiben erhalten).`
                      : isClubs
                      ? confirmUsageCount === 0
                        ? 'Dieser Schläger wird aktuell keinem Video zugewiesen.'
                        : `Wird aktuell bei ${confirmUsageCount} ${confirmUsageCount === 1 ? 'Video' : 'Videos'} genutzt – diese werden beim Löschen auf „Common Drills“ (bzw. den ersten verbleibenden Schläger) umgestellt.`
                      : confirmUsageCount === 0
                      ? 'Dieser Begriff wird aktuell in keinem Video verwendet.'
                      : `Wird aktuell in ${confirmUsageCount} ${confirmUsageCount === 1 ? 'Video' : 'Videos'} genutzt und dort ebenfalls entfernt.`
                  }
                </p>
                <div class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onclick="openTermsModal('${activeTab}')"
                    class="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-medium text-charcoal hover:bg-gray-100 min-h-[34px]"
                  >
                    Abbrechen
                  </button>
                  <button
                    type="button"
                    onclick="removeTerm('${activeTab}', ${confirmingDeleteIndex})"
                    class="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 min-h-[34px]"
                  >
                    Ja, löschen
                  </button>
                </div>
              </div>
            `
            : ''
        }

        ${
          isPros
            ? `
              <div class="max-h-72 overflow-y-auto divide-y divide-gray-100 border ${listBorderClass} rounded-xl bg-white">
                ${
                  items.length === 0
                    ? `<div class="p-6 text-center text-xs text-muted">Noch keine Teaching Pros vorhanden.</div>`
                    : items
                        .map((term, idx) => {
                          if (editingIndex === idx) {
                            return `
                              <form onsubmit="submitRenameTerm(event, '${activeTab}', ${idx})" class="p-2.5 flex items-center gap-2 ${renameRowBgClass}">
                                <input
                                  id="rename-term-input"
                                  type="text"
                                  required
                                  autocomplete="off"
                                  value="${escapeHtml(term)}"
                                  class="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-white border ${renameInputBorderClass} text-charcoal focus:outline-none"
                                />
                                <button type="submit" class="px-3 py-1.5 rounded-lg ${accentBtnClass} text-xs font-semibold min-h-[36px] shrink-0">Speichern</button>
                                <button type="button" onclick="openTermsModal('${activeTab}')" class="px-2.5 py-1.5 rounded-lg bg-surface text-xs font-medium text-charcoal hover:bg-gray-200 min-h-[36px] shrink-0">Abbrechen</button>
                              </form>
                            `;
                          }
                          return `
                            <div class="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                              <span class="font-medium text-charcoal truncate">${escapeHtml(term)}</span>
                              <div class="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onclick="openTermsModal('${activeTab}', ${idx}, null)"
                                  class="px-2.5 py-1 rounded-lg text-xs font-medium ${editBtnClass} transition-ui min-h-[32px]"
                                >
                                  Bearbeiten
                                </button>
                                <button
                                  type="button"
                                  onclick="openTermsModal('${activeTab}', null, ${idx})"
                                  class="px-2.5 py-1 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 transition-ui min-h-[32px]"
                                >
                                  Entfernen
                                </button>
                              </div>
                            </div>
                          `;
                        })
                        .join('')
                }
              </div>
            `
            : `
              <div class="max-h-72 overflow-y-auto p-3 border ${listBorderClass} rounded-xl bg-white">
                ${pillListHtml}
              </div>
            `
        }

        <div class="pt-1 flex justify-end">
          <button
            type="button"
            onclick="closeModal()"
            class="px-5 py-2.5 rounded-xl bg-surface text-charcoal text-sm font-medium hover:bg-gray-200 transition-ui min-h-[44px]"
          >
            Fertig
          </button>
        </div>
      </div>
    `,
    'sm:max-w-2xl'
  );

  if (editingIndex !== null) {
    window.setTimeout(() => document.getElementById('rename-term-input')?.focus(), 50);
  }
}

function submitAddTerm(e: Event, activeTab: TermsModalTab): void {
  e.preventDefault();
  const input = document.getElementById('new-term-input') as HTMLInputElement | null;
  const val = input ? input.value.trim() : '';
  if (!val) return;

  const currentList = getTermListForTab(activeTab);
  if (currentList.some((x) => x.toLowerCase() === val.toLowerCase())) {
    showToast(
      activeTab === 'pros' ? 'Dieser Teaching Pro existiert bereits.' : 'Dieser Begriff existiert bereits.',
      'error'
    );
    return;
  }

  if (activeTab === 'clubs') {
    state.videoClubs = [...currentList, val];
  } else if (activeTab === 'conditions') {
    const groupSelect = document.getElementById('new-condition-group') as HTMLSelectElement | null;
    const rawGroup = groupSelect?.value;
    const chosenGroup: ConditionGroup = isConditionGroup(rawGroup) ? rawGroup : inferConditionGroup(val);
    lastSelectedConditionGroup = chosenGroup;
    const nextConds = [...getVideoConditionItems(), { name: val, group: chosenGroup }].sort((a, b) =>
      a.name.localeCompare(b.name, 'de', { sensitivity: 'base' })
    );
    state.videoConditions = nextConds;
  } else {
    const updated = [...currentList, val].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
    if (activeTab === 'pros') {
      state.videoPros = updated;
    } else if (activeTab === 'shotTypes') {
      state.videoShotTypes = updated;
    } else {
      state.videoTechniques = updated;
    }
  }

  saveState();
  renderActiveView();
  openTermsModal(activeTab);
  showToast(
    activeTab === 'conditions'
      ? `„${val}“ in „${lastSelectedConditionGroup}“ hinzugefügt.`
      : `„${val}“ hinzugefügt.`
  );
}

function submitRenameTerm(e: Event, activeTab: TermsModalTab, idx: number): void {
  e.preventDefault();
  const input = document.getElementById('rename-term-input') as HTMLInputElement | null;
  const nextVal = input ? input.value.trim() : '';
  if (!nextVal) return;

  const currentList = getTermListForTab(activeTab);
  const oldVal = currentList[idx];
  if (!oldVal) return;

  if (currentList.some((x, i) => i !== idx && x.toLowerCase() === nextVal.toLowerCase())) {
    showToast('Ein Eintrag mit diesem Namen existiert bereits.', 'error');
    return;
  }

  if (activeTab === 'conditions') {
    const condItems = getVideoConditionItems();
    const oldItem = condItems[idx];
    if (!oldItem) return;
    const groupSelect = document.getElementById('rename-condition-group') as HTMLSelectElement | null;
    const rawGroup = groupSelect?.value;
    const nextGroup: ConditionGroup = isConditionGroup(rawGroup) ? rawGroup : oldItem.group;
    lastSelectedConditionGroup = nextGroup;

    state.videoConditions = condItems
      .map((item, i) => (i === idx ? { name: nextVal, group: nextGroup } : item))
      .sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));

    if (oldVal !== nextVal) {
      state.videos.forEach((v) => {
        const current = getVideoConditionsForVideo(v);
        if (current.includes(oldVal)) {
          const nextArr = Array.from(new Set(current.map((c) => (c === oldVal ? nextVal : c))));
          v.conditions = nextArr;
          v.situations = nextArr;
          v.situation = nextArr[0] || '';
        }
      });
      if (videoConditionFilter === oldVal) videoConditionFilter = nextVal;
    }

    saveState();
    renderActiveView();
    openTermsModal(activeTab);
    if (oldVal === nextVal && oldItem.group !== nextGroup) {
      showToast(`„${nextVal}“ nach „${nextGroup}“ verschoben.`);
    } else if (oldVal !== nextVal && oldItem.group !== nextGroup) {
      showToast(`„${oldVal}“ in „${nextVal}“ umbenannt (${nextGroup}).`);
    } else {
      showToast(`„${oldVal}“ in „${nextVal}“ umbenannt.`);
    }
    return;
  }

  if (activeTab === 'clubs') {
    state.videoClubs = currentList.map((x, i) => (i === idx ? nextVal : x));
    state.videos.forEach((v) => {
      if (v.category === oldVal) v.category = nextVal;
    });
    if (videoFilter === oldVal) videoFilter = nextVal;
  } else {
    const updated = currentList
      .map((x, i) => (i === idx ? nextVal : x))
      .sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));

    if (activeTab === 'pros') {
      state.videoPros = updated;
      state.videos.forEach((v) => {
        if ((v.pro || '').trim() === oldVal) v.pro = nextVal;
      });
    } else if (activeTab === 'shotTypes') {
      state.videoShotTypes = updated;
      state.videos.forEach((v) => {
        const current = getVideoShotTypesForVideo(v);
        if (current.includes(oldVal)) {
          const nextArr = Array.from(new Set(current.map((t) => (t === oldVal ? nextVal : t)))).slice(
            0,
            MAX_VIDEO_SHOT_TYPES
          );
          v.shotTypes = nextArr;
          v.subcategory = nextArr[0] || '';
        }
      });
      if (videoShotTypeFilter === oldVal) videoShotTypeFilter = nextVal;
    } else {
      state.videoTechniques = updated;
      state.videos.forEach((v) => {
        const current = getVideoTechniquesForVideo(v);
        if (current.includes(oldVal)) {
          const nextArr = Array.from(new Set(current.map((t) => (t === oldVal ? nextVal : t)))).slice(
            0,
            MAX_VIDEO_TECHNIQUES
          );
          v.techniques = nextArr;
          v.subcategories = nextArr;
        }
      });
      if (videoTechniqueFilter === oldVal) videoTechniqueFilter = nextVal;
    }
  }

  saveState();
  renderActiveView();
  openTermsModal(activeTab);
  showToast(`„${oldVal}“ in „${nextVal}“ umbenannt.`);
}

function removeTerm(activeTab: TermsModalTab, idx: number): void {
  const currentList = getTermListForTab(activeTab);
  const target = currentList[idx];
  if (!target) return;

  if (activeTab === 'clubs' && currentList.length <= 1) {
    showToast('Mindestens ein Schläger muss erhalten bleiben.', 'error');
    return;
  }

  const updated = currentList.filter((_, i) => i !== idx);
  if (activeTab === 'pros') {
    state.videoPros = updated;
  } else if (activeTab === 'clubs') {
    state.videoClubs = updated;
    const fallbackClub = updated.includes('Common Drills') ? 'Common Drills' : updated[0];
    state.videos.forEach((v) => {
      if (v.category === target) {
        v.category = fallbackClub;
      }
    });
    if (videoFilter === target) {
      videoFilter = 'Top Level';
    }
  } else if (activeTab === 'shotTypes') {
    state.videoShotTypes = updated;
    state.videos.forEach((v) => {
      const current = getVideoShotTypesForVideo(v);
      if (current.includes(target)) {
        const nextArr = current.filter((t) => t !== target);
        v.shotTypes = nextArr;
        v.subcategory = nextArr[0] || '';
      }
    });
    if (videoShotTypeFilter === target) videoShotTypeFilter = '';
  } else if (activeTab === 'techniques') {
    state.videoTechniques = updated;
    state.videos.forEach((v) => {
      const current = getVideoTechniquesForVideo(v);
      if (current.includes(target)) {
        const nextArr = current.filter((t) => t !== target);
        v.techniques = nextArr;
        v.subcategories = nextArr;
      }
    });
    if (videoTechniqueFilter === target) videoTechniqueFilter = '';
  } else {
    state.videoConditions = getVideoConditionItems().filter((_, i) => i !== idx);
    state.videos.forEach((v) => {
      const current = getVideoConditionsForVideo(v);
      if (current.includes(target)) {
        const nextArr = current.filter((c) => c !== target);
        v.conditions = nextArr;
        v.situations = nextArr;
        v.situation = nextArr[0] || '';
      }
    });
    if (videoConditionFilter === target) videoConditionFilter = '';
  }

  saveState();
  renderActiveView();
  openTermsModal(activeTab);
  showToast(`„${target}“ gelöscht.`);
}

function toggleInlineProAdd(): void {
  const row = document.getElementById('inline-pro-add-row');
  if (!row) return;
  const willShow = row.classList.contains('hidden');
  row.classList.toggle('hidden', !willShow);
  if (willShow) {
    window.setTimeout(() => document.getElementById('inline-pro-input')?.focus(), 40);
  }
}

function confirmInlineProAdd(): void {
  const input = document.getElementById('inline-pro-input') as HTMLInputElement | null;
  const select = document.getElementById('vid-pro') as HTMLSelectElement | null;
  const val = input ? input.value.trim() : '';
  if (!val) {
    showToast('Bitte gib einen Teaching Pro ein.', 'error');
    input?.focus();
    return;
  }

  const currentList = getVideoPros();
  const existing = currentList.find((x) => x.toLowerCase() === val.toLowerCase());
  const finalVal = existing || val;
  if (!existing) {
    state.videoPros = [...currentList, val].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
    saveState();
  }

  if (select) {
    const updatedList = getVideoPros();
    select.innerHTML = [
      '<option value="">– Teaching Pro wählen –</option>',
      ...updatedList.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`),
    ].join('');
    select.value = finalVal;
  }

  if (input) input.value = '';
  document.getElementById('inline-pro-add-row')?.classList.add('hidden');
  showToast(existing ? `„${finalVal}“ ausgewählt.` : `„${finalVal}“ hinzugefügt.`);
}

function toggleInlineShotTypeAdd(): void {
  const row = document.getElementById('inline-shottype-add-row');
  if (!row) return;
  const willShow = row.classList.contains('hidden');
  row.classList.toggle('hidden', !willShow);
  if (willShow) {
    window.setTimeout(() => document.getElementById('inline-shottype-input')?.focus(), 40);
  }
}

function confirmInlineShotTypeAdd(): void {
  const input = document.getElementById('inline-shottype-input') as HTMLInputElement | null;
  const val = input ? input.value.trim() : '';
  if (!val) {
    showToast('Bitte gib eine Schlagart ein.', 'error');
    input?.focus();
    return;
  }

  const currentList = getVideoShotTypes();
  const existing = currentList.find((x) => x.toLowerCase() === val.toLowerCase());
  const finalVal = existing || val;
  if (!existing) {
    state.videoShotTypes = [...currentList, val].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
    saveState();
  }

  if (!draftVideoShotTypes.includes(finalVal) && draftVideoShotTypes.length < MAX_VIDEO_SHOT_TYPES) {
    draftVideoShotTypes = [...draftVideoShotTypes, finalVal];
  }
  renderVideoModalTagPills();

  if (input) input.value = '';
  document.getElementById('inline-shottype-add-row')?.classList.add('hidden');
  showToast(existing ? `„${finalVal}“ hinzugefügt.` : `„${finalVal}“ erstellt.`);
}

function toggleInlineTechAdd(): void {
  const row = document.getElementById('inline-tech-add-row');
  if (!row) return;
  const willShow = row.classList.contains('hidden');
  row.classList.toggle('hidden', !willShow);
  if (willShow) {
    window.setTimeout(() => document.getElementById('inline-tech-input')?.focus(), 40);
  }
}

function confirmInlineTechAdd(): void {
  const input = document.getElementById('inline-tech-input') as HTMLInputElement | null;
  const val = input ? input.value.trim() : '';
  if (!val) {
    showToast('Bitte gib einen Begriff ein.', 'error');
    input?.focus();
    return;
  }

  const currentList = getVideoTechniques();
  const existing = currentList.find((x) => x.toLowerCase() === val.toLowerCase());
  const finalVal = existing || val;
  if (!existing) {
    state.videoTechniques = [...currentList, val].sort((a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' }));
    saveState();
  }

  if (!draftVideoTechniques.includes(finalVal) && draftVideoTechniques.length < MAX_VIDEO_TECHNIQUES) {
    draftVideoTechniques = [...draftVideoTechniques, finalVal];
  }
  renderVideoModalTagPills();

  if (input) input.value = '';
  document.getElementById('inline-tech-add-row')?.classList.add('hidden');
  showToast(existing ? `„${finalVal}“ hinzugefügt.` : `„${finalVal}“ erstellt.`);
}

function toggleInlineConditionAdd(): void {
  const row = document.getElementById('inline-condition-add-row');
  if (!row) return;
  const willShow = row.classList.contains('hidden');
  row.classList.toggle('hidden', !willShow);
  if (willShow) {
    window.setTimeout(() => document.getElementById('inline-condition-input')?.focus(), 40);
  }
}

function confirmInlineConditionAdd(): void {
  const input = document.getElementById('inline-condition-input') as HTMLInputElement | null;
  const val = input ? input.value.trim() : '';
  if (!val) {
    showToast('Bitte gib eine Bedingung ein.', 'error');
    input?.focus();
    return;
  }

  const currentItems = getVideoConditionItems();
  const existing = currentItems.find((x) => x.name.toLowerCase() === val.toLowerCase());
  const finalVal = existing ? existing.name : val;
  if (!existing) {
    const groupSelect = document.getElementById('inline-condition-group') as HTMLSelectElement | null;
    const rawGroup = groupSelect?.value;
    const chosenGroup: ConditionGroup = isConditionGroup(rawGroup) ? rawGroup : inferConditionGroup(val);
    lastSelectedConditionGroup = chosenGroup;
    state.videoConditions = [...currentItems, { name: val, group: chosenGroup }].sort((a, b) =>
      a.name.localeCompare(b.name, 'de', { sensitivity: 'base' })
    );
    saveState();
  }

  if (!draftVideoConditions.includes(finalVal)) {
    draftVideoConditions = [...draftVideoConditions, finalVal];
  }
  renderVideoModalTagPills();

  if (input) input.value = '';
  document.getElementById('inline-condition-add-row')?.classList.add('hidden');
  showToast(
    existing ? `„${finalVal}“ hinzugefügt.` : `„${finalVal}“ in „${lastSelectedConditionGroup}“ erstellt.`
  );
}

function getModalTagUsageCount(group: 'shotTypes' | 'techniques' | 'conditions', tag: string): number {
  let count = 0;
  for (const v of state.videos) {
    if (draftEditingVideoId && v.id === draftEditingVideoId) continue;
    const tags =
      group === 'shotTypes'
        ? getVideoShotTypesForVideo(v)
        : group === 'techniques'
        ? getVideoTechniquesForVideo(v)
        : getVideoConditionsForVideo(v);
    if (tags.includes(tag)) count += 1;
  }
  const draftTags =
    group === 'shotTypes'
      ? draftVideoShotTypes
      : group === 'techniques'
      ? draftVideoTechniques
      : draftVideoConditions;
  if (draftTags.includes(tag)) count += 1;
  return count;
}

function renderConditionPillButton(tag: string): string {
  const active = draftVideoConditions.includes(tag);
  const count = getModalTagUsageCount('conditions', tag);
  return `
    <button
      type="button"
      data-tag-value="${escapeHtml(tag)}"
      onclick="toggleDraftVideoTag('conditions', this.dataset.tagValue || '')"
      aria-pressed="${active ? 'true' : 'false'}"
      class="px-2.5 py-1 rounded-full text-xs font-medium border transition-ui cursor-pointer ${
        active
          ? 'bg-slate-700 text-white border-slate-700 shadow-sm'
          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70'
      }"
    >${escapeHtml(tag)} <span class="tabular-nums ${active ? 'text-white/85' : 'opacity-75'}">(${count})</span></button>
  `;
}

function renderVideoModalTagPills(): void {
  const shotCountEl = document.getElementById('vid-shottype-count');
  const shotPillsEl = document.getElementById('vid-shottype-pills');
  const techCountEl = document.getElementById('vid-tech-count');
  const techPillsEl = document.getElementById('vid-tech-pills');
  const condCountEl = document.getElementById('vid-condition-count');
  const condPillsEl = document.getElementById('vid-condition-pills');

  if (shotCountEl) shotCountEl.textContent = `(${draftVideoShotTypes.length}/${MAX_VIDEO_SHOT_TYPES})`;
  if (techCountEl) techCountEl.textContent = `(${draftVideoTechniques.length}/${MAX_VIDEO_TECHNIQUES})`;
  if (condCountEl) condCountEl.textContent = `(${draftVideoConditions.length} ausgewählt)`;

  if (shotPillsEl) {
    const allShot = Array.from(new Set([...getVideoShotTypes(), ...draftVideoShotTypes])).sort((a, b) =>
      a.localeCompare(b, 'de', { sensitivity: 'base' })
    );
    const atShotLimit = draftVideoShotTypes.length >= MAX_VIDEO_SHOT_TYPES;
    shotPillsEl.innerHTML = allShot
      .map((tag) => {
        const active = draftVideoShotTypes.includes(tag);
        const disabled = !active && atShotLimit;
        const count = getModalTagUsageCount('shotTypes', tag);
        return `
          <button
            type="button"
            data-tag-value="${escapeHtml(tag)}"
            ${disabled ? 'disabled' : ''}
            onclick="toggleDraftVideoTag('shotTypes', this.dataset.tagValue || '')"
            aria-pressed="${active ? 'true' : 'false'}"
            class="px-2.5 py-1 rounded-full text-xs font-medium border transition-ui ${
              active
                ? 'bg-amber-700 text-white border-amber-700 shadow-sm cursor-pointer'
                : disabled
                ? 'bg-amber-50/60 text-amber-800 border-amber-200 opacity-40 cursor-not-allowed'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 cursor-pointer'
            }"
          >${escapeHtml(tag)} <span class="tabular-nums ${active ? 'text-white/85' : 'opacity-75'}">(${count})</span></button>
        `;
      })
      .join('');
  }

  if (techPillsEl) {
    const allTech = Array.from(new Set([...getVideoTechniques(), ...draftVideoTechniques])).sort((a, b) =>
      a.localeCompare(b, 'de', { sensitivity: 'base' })
    );
    const atTechLimit = draftVideoTechniques.length >= MAX_VIDEO_TECHNIQUES;
    techPillsEl.innerHTML = allTech
      .map((tag) => {
        const active = draftVideoTechniques.includes(tag);
        const disabled = !active && atTechLimit;
        const count = getModalTagUsageCount('techniques', tag);
        return `
          <button
            type="button"
            data-tag-value="${escapeHtml(tag)}"
            ${disabled ? 'disabled' : ''}
            onclick="toggleDraftVideoTag('techniques', this.dataset.tagValue || '')"
            aria-pressed="${active ? 'true' : 'false'}"
            class="px-2.5 py-1 rounded-full text-xs font-medium border transition-ui ${
              active
                ? 'bg-sky-800 text-white border-sky-800 shadow-sm cursor-pointer'
                : disabled
                ? 'bg-sky-50/60 text-sky-900 border-sky-200 opacity-40 cursor-not-allowed'
                : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100 cursor-pointer'
            }"
          >${escapeHtml(tag)} <span class="tabular-nums ${active ? 'text-white/85' : 'opacity-75'}">(${count})</span></button>
        `;
      })
      .join('');
  }

  if (condPillsEl) {
    const allCond = Array.from(new Set([...getVideoConditions(), ...draftVideoConditions]));
    const grouped = buildGroupedConditionNames(allCond);
    condPillsEl.innerHTML = grouped
      .map(
        (grp) => `
          <div class="space-y-1">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">${escapeHtml(grp.label)}</div>
            <div class="flex flex-wrap gap-1.5">${grp.items.map((tag) => renderConditionPillButton(tag)).join('')}</div>
          </div>
        `
      )
      .join('');
  }
}

function toggleDraftVideoTag(group: 'shotTypes' | 'techniques' | 'conditions', tagValue: string): void {
  const val = tagValue.trim();
  if (!val) return;
  if (group === 'shotTypes') {
    if (draftVideoShotTypes.includes(val)) {
      draftVideoShotTypes = draftVideoShotTypes.filter((t) => t !== val);
    } else if (draftVideoShotTypes.length < MAX_VIDEO_SHOT_TYPES) {
      draftVideoShotTypes = [...draftVideoShotTypes, val];
    }
  } else if (group === 'techniques') {
    if (draftVideoTechniques.includes(val)) {
      draftVideoTechniques = draftVideoTechniques.filter((t) => t !== val);
    } else if (draftVideoTechniques.length < MAX_VIDEO_TECHNIQUES) {
      draftVideoTechniques = [...draftVideoTechniques, val];
    }
  } else {
    if (draftVideoConditions.includes(val)) {
      draftVideoConditions = draftVideoConditions.filter((c) => c !== val);
    } else {
      draftVideoConditions = [...draftVideoConditions, val];
    }
  }
  renderVideoModalTagPills();
}

function toggleCardRelatedPanel(videoId: string): void {
  const panel = document.getElementById(`related-panel-${videoId}`);
  const toggleBtn = document.getElementById(`related-toggle-${videoId}`);
  if (!panel || !toggleBtn) return;

  const willOpen = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !willOpen);
  if (willOpen) {
    expandedRelatedVideoCards.add(videoId);
  } else {
    expandedRelatedVideoCards.delete(videoId);
  }
  toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  const chevronWrap = document.getElementById(`related-chevron-${videoId}`);
  if (chevronWrap) {
    chevronWrap.innerHTML = `<i data-lucide="${willOpen ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3 shrink-0 opacity-75"></i>`;
    refreshIcons();
  }
}

function getOtherLinkCountExcluding(video: GolfVideo, excludeVideoId: string | null): number {
  return (video.relatedVideoIds || []).filter((id) => id !== excludeVideoId).length;
}

function renderVideoModalRelatedSection(): void {
  const countEl = document.getElementById('vid-related-count');
  const selectedEl = document.getElementById('vid-related-selected');
  const candidatesEl = document.getElementById('vid-related-candidates');

  if (countEl) {
    countEl.textContent = `(${draftVideoRelatedIds.length}/4)`;
  }

  if (selectedEl) {
    const selectedVideos = draftVideoRelatedIds
      .map((id) => state.videos.find((v) => v.id === id))
      .filter((v): v is GolfVideo => Boolean(v));

    if (selectedVideos.length === 0) {
      selectedEl.innerHTML = `<p class="text-[11px] text-muted">Noch keine verwandten Videos verknüpft.</p>`;
    } else {
      selectedEl.innerHTML = selectedVideos
        .map(
          (rel) => `
            <div class="inline-flex items-center gap-1.5 max-w-full px-2 py-1 rounded-lg bg-white border border-forest/25 text-xs">
              <span class="px-1.5 py-0.5 rounded bg-[#1B4332]/10 text-[#1B4332] border border-[#1B4332]/20 text-[10px] font-semibold shrink-0">${escapeHtml(rel.category)}</span>
              <span class="font-medium text-charcoal truncate max-w-[180px] sm:max-w-[220px]" title="${escapeHtml(rel.title)}">${escapeHtml(rel.title)}</span>
              <button
                type="button"
                onclick="removeDraftRelatedVideo('${rel.id}')"
                aria-label="${escapeHtml(rel.title)} Verknüpfung entfernen"
                title="Verknüpfung entfernen"
                class="w-4 h-4 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0 transition-ui"
              >
                <i data-lucide="x" class="w-3 h-3 pointer-events-none"></i>
              </button>
            </div>
          `
        )
        .join('');
    }
  }

  if (candidatesEl) {
    const q = draftRelatedSearch.trim().toLowerCase();
    const atCurrentLimit = draftVideoRelatedIds.length >= 4;
    const candidates = state.videos.filter((v) => {
      if (v.id === draftEditingVideoId) return false;
      if (draftVideoRelatedIds.includes(v.id)) return false;
      if (!q) return true;
      const hay = `${v.title} ${v.pro} ${v.category} ${getVideoShotTypesForVideo(v).join(' ')} ${getVideoTechniquesForVideo(v).join(' ')} ${getVideoConditionsForVideo(v).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    if (candidates.length === 0) {
      candidatesEl.innerHTML = `<div class="p-3 text-center text-[11px] text-muted">${
        q ? 'Keine passenden Videos gefunden.' : 'Keine weiteren Videos zum Verknüpfen vorhanden.'
      }</div>`;
    } else {
      candidatesEl.innerHTML = candidates
        .map((cand) => {
          const candOtherCount = getOtherLinkCountExcluding(cand, draftEditingVideoId);
          const candFull = candOtherCount >= 4;
          const disabled = atCurrentLimit || candFull;
          const reasonLabel = candFull ? 'Voll (4/4)' : atCurrentLimit ? 'Limit 4/4' : '+ Verknüpfen';

          return `
            <button
              type="button"
              ${disabled ? 'disabled' : `onclick="addDraftRelatedVideo('${cand.id}')"`}
              class="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-ui ${
                disabled ? 'opacity-50 cursor-not-allowed bg-surface/50' : 'hover:bg-mint/50 cursor-pointer'
              }"
            >
              <div class="min-w-0 flex-1">
                <div class="text-xs font-medium text-charcoal truncate">${escapeHtml(cand.title)}</div>
                <div class="text-[10px] text-muted truncate">${escapeHtml(cand.category)} · ${escapeHtml(cand.pro)}${
                  !isVideoTopLevel(cand) ? ' · Second Level' : ''
                }</div>
              </div>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                disabled
                  ? 'bg-gray-100 text-gray-500'
                  : 'bg-[#1B4332]/10 text-[#1B4332]'
              }">${reasonLabel}</span>
            </button>
          `;
        })
        .join('');
    }
  }

  refreshIcons();
}

function handleDraftRelatedSearch(query: string): void {
  draftRelatedSearch = query;
  const clearBtn = document.getElementById('vid-related-search-clear');
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', query.length === 0);
  }
  renderVideoModalRelatedSection();
}

function clearDraftRelatedSearch(): void {
  draftRelatedSearch = '';
  const input = document.getElementById('vid-related-search') as HTMLInputElement | null;
  if (input) {
    input.value = '';
    if (!window.matchMedia('(pointer: coarse)').matches) {
      input.focus();
    }
  }
  document.getElementById('vid-related-search-clear')?.classList.add('hidden');
  renderVideoModalRelatedSection();
}

function addDraftRelatedVideo(targetId: string): void {
  if (targetId === draftEditingVideoId) return;
  if (draftVideoRelatedIds.includes(targetId)) return;
  if (draftVideoRelatedIds.length >= 4) {
    showToast('Maximal 4 verwandte Videos möglich.', 'error');
    return;
  }
  const cand = state.videos.find((v) => v.id === targetId);
  if (!cand) return;
  if (getOtherLinkCountExcluding(cand, draftEditingVideoId) >= 4) {
    showToast('Dieses Video hat bereits 4 Verknüpfungen.', 'error');
    return;
  }
  draftVideoRelatedIds = [...draftVideoRelatedIds, targetId];
  renderVideoModalRelatedSection();
}

function removeDraftRelatedVideo(targetId: string): void {
  draftVideoRelatedIds = draftVideoRelatedIds.filter((id) => id !== targetId);
  renderVideoModalRelatedSection();
}

function openVideoModal(videoId: string | null = null, focusAnalysis = false): void {
  const editing = videoId ? state.videos.find((v) => v.id === videoId) : null;
  draftEditingVideoId = videoId;
  draftRelatedSearch = '';
  draftVideoRelatedIds = (editing?.relatedVideoIds || [])
    .filter((id) => id !== videoId && state.videos.some((x) => x.id === id))
    .slice(0, 4);
  draftVideoShotTypes = editing ? getVideoShotTypesForVideo(editing) : [];
  draftVideoTechniques = editing ? getVideoTechniquesForVideo(editing) : [];
  draftVideoConditions = editing ? getVideoConditionsForVideo(editing) : [];
  draftVideoSnapshots = (editing?.snapshots || [])
    .filter((s) => isSafeImageDataUrl(s.dataUrl))
    .slice(0, MAX_VIDEO_SNAPSHOTS)
    .map((s) => ({ ...s }));
  const analysisText =
    editing && editing.analysis
      ? editing.analysis
          .map((a) => (a.time && a.time.trim() ? `${a.time} ${a.text}`.trim() : a.text))
          .join('\n')
      : '';

  const prosList = getVideoPros();
  const currentPro = (editing?.pro || '').trim();
  const proOptions =
    currentPro && !prosList.includes(currentPro)
      ? [currentPro, ...prosList]
      : prosList;

  const clubList = getVideoClubs();
  const currentClub = (editing?.category || '').trim();
  const clubOptions =
    currentClub && !clubList.includes(currentClub)
      ? [currentClub, ...clubList]
      : clubList;

  showModal(
    editing ? 'Video bearbeiten' : 'Video hinzufügen',
    `
      <form onsubmit="submitVideoForm(event, ${editing ? `'${editing.id}'` : 'null'})" class="space-y-4">
        <div>
          <label for="vid-title" class="block text-xs font-semibold text-muted mb-1">Titel *</label>
          <input id="vid-title" type="text" required value="${editing ? escapeHtml(editing.title) : ''}" placeholder="z. B. Hüftrotation im Abschwung" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
        </div>

        <div>
          <label for="vid-url" class="block text-xs font-semibold text-muted mb-1">YouTube-URL *</label>
          <input id="vid-url" type="url" required value="${editing ? escapeHtml(editing.url) : ''}" placeholder="https://www.youtube.com/watch?v=... oder https://youtu.be/..." class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div>
            <div class="flex items-center justify-between gap-1 mb-1">
              <label for="vid-pro" class="block text-xs font-semibold text-muted truncate">Teaching Pro *</label>
              <button
                type="button"
                onclick="toggleInlineProAdd()"
                title="Neuen Teaching Pro hinzufügen"
                aria-label="Neuen Teaching Pro hinzufügen"
                class="w-5 h-5 rounded-md bg-mint text-forest hover:bg-forest hover:text-white flex items-center justify-center transition-ui shrink-0"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <select id="vid-pro" required class="w-full px-3 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white">
              <option value="">– Teaching Pro wählen –</option>
              ${proOptions
                .map(
                  (pro) =>
                    `<option value="${escapeHtml(pro)}" ${currentPro === pro ? 'selected' : ''}>${escapeHtml(pro)}</option>`
                )
                .join('')}
            </select>
            <div id="inline-pro-add-row" class="hidden mt-1.5 flex items-center gap-1.5">
              <input
                id="inline-pro-input"
                type="text"
                autocomplete="off"
                placeholder="Neuer Teaching Pro..."
                onkeydown="if(event.key==='Enter'){event.preventDefault();confirmInlineProAdd();}"
                class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-forest/40 focus:outline-none focus:border-forest"
              />
              <button
                type="button"
                onclick="confirmInlineProAdd()"
                class="px-2.5 py-1.5 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-hover shrink-0 min-h-[34px]"
              >
                OK
              </button>
            </div>
          </div>
          <div>
            <label for="vid-cat" class="block text-xs font-semibold text-[#1B4332] mb-1">Ebene 1: Schläger *</label>
            <select id="vid-cat" class="w-full px-3.5 py-2.5 rounded-xl bg-[#1B4332]/5 border border-[#1B4332]/25 text-[#1B4332] font-medium focus:outline-none focus:border-[#1B4332] focus:bg-white">
              ${clubOptions
                .map(
                  (c) => `<option value="${escapeHtml(c)}" ${editing && editing.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <div class="space-y-3">
          <!-- Ebene 2: Schlagart (max. 2) -->
          <div class="rounded-xl bg-amber-50/50 border border-amber-200/80 p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <span>Ebene 2: Schlagart</span>
                <span id="vid-shottype-count" class="text-amber-700 font-semibold tabular-nums">(${draftVideoShotTypes.length}/${MAX_VIDEO_SHOT_TYPES})</span>
              </div>
              <button
                type="button"
                onclick="toggleInlineShotTypeAdd()"
                title="Neue Schlagart hinzufügen"
                aria-label="Neue Schlagart hinzufügen"
                class="w-6 h-6 rounded-md bg-amber-100 text-amber-800 hover:bg-amber-700 hover:text-white flex items-center justify-center transition-ui shrink-0"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div id="inline-shottype-add-row" class="hidden flex items-center gap-1.5">
              <input
                id="inline-shottype-input"
                type="text"
                autocomplete="off"
                placeholder="Neue Schlagart..."
                onkeydown="if(event.key==='Enter'){event.preventDefault();confirmInlineShotTypeAdd();}"
                class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs focus:outline-none focus:border-amber-700"
              />
              <button
                type="button"
                onclick="confirmInlineShotTypeAdd()"
                class="px-2.5 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800 shrink-0 min-h-[34px]"
              >
                OK
              </button>
            </div>
            <div id="vid-shottype-pills" class="flex flex-wrap gap-1.5"></div>
          </div>

          <!-- Ebene 3: Technik & Setup (max. 3) -->
          <div class="rounded-xl bg-sky-50/50 border border-sky-200/80 p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-sky-900">
                <span>Ebene 3: Technik &amp; Setup</span>
                <span id="vid-tech-count" class="text-sky-800 font-semibold tabular-nums">(${draftVideoTechniques.length}/${MAX_VIDEO_TECHNIQUES})</span>
              </div>
              <button
                type="button"
                onclick="toggleInlineTechAdd()"
                title="Neuen Technik- & Setup-Tag hinzufügen"
                aria-label="Neuen Technik- & Setup-Tag hinzufügen"
                class="w-6 h-6 rounded-md bg-sky-100 text-sky-900 hover:bg-sky-800 hover:text-white flex items-center justify-center transition-ui shrink-0"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div id="inline-tech-add-row" class="hidden flex items-center gap-1.5">
              <input
                id="inline-tech-input"
                type="text"
                autocomplete="off"
                placeholder="Neuer Technik- & Setup-Tag..."
                onkeydown="if(event.key==='Enter'){event.preventDefault();confirmInlineTechAdd();}"
                class="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-sky-300 text-xs focus:outline-none focus:border-sky-800"
              />
              <button
                type="button"
                onclick="confirmInlineTechAdd()"
                class="px-2.5 py-1.5 rounded-lg bg-sky-800 text-white text-xs font-semibold hover:bg-sky-900 shrink-0 min-h-[34px]"
              >
                OK
              </button>
            </div>
            <div id="vid-tech-pills" class="flex flex-wrap gap-1.5"></div>
          </div>

          <!-- Kontext-Ebene: Bedingungen (optional, beliebig kombinierbar) -->
          <div class="rounded-xl bg-slate-50/80 border border-slate-200 p-3 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-800 flex-wrap">
                <span>Bedingungen / Kontext</span>
                <span id="vid-condition-count" class="text-slate-700 font-semibold tabular-nums">(${draftVideoConditions.length} ausgewählt)</span>
                <span class="text-[11px] font-normal text-slate-500">· optional</span>
              </div>
              <button
                type="button"
                onclick="toggleInlineConditionAdd()"
                title="Neue Bedingung hinzufügen"
                aria-label="Neue Bedingung hinzufügen"
                class="w-6 h-6 rounded-md bg-slate-200 text-slate-700 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-ui shrink-0"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div id="inline-condition-add-row" class="hidden flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              <input
                id="inline-condition-input"
                type="text"
                autocomplete="off"
                placeholder="Neue Bedingung..."
                onkeydown="if(event.key==='Enter'){event.preventDefault();confirmInlineConditionAdd();}"
                class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs focus:outline-none focus:border-slate-700 min-h-[34px]"
              />
              <select
                id="inline-condition-group"
                aria-label="Gruppe wählen"
                class="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-700 min-h-[34px] shrink-0"
              >
                ${CONDITION_GROUPS.map(
                  (g) =>
                    `<option value="${escapeHtml(g)}" ${lastSelectedConditionGroup === g ? 'selected' : ''}>${escapeHtml(g)}</option>`
                ).join('')}
              </select>
              <button
                type="button"
                onclick="confirmInlineConditionAdd()"
                class="px-2.5 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 shrink-0 min-h-[34px]"
              >
                OK
              </button>
            </div>
            <div id="vid-condition-pills" class="space-y-2.5"></div>
          </div>
        </div>

        <div>
          <label for="vid-notes" class="block text-xs font-semibold text-amber-900/90 mb-1">Meine Notizen</label>
          <textarea id="vid-notes" rows="3" placeholder="Wichtigste Schwunggedanken oder Drills..." class="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 text-charcoal placeholder:text-muted/80 focus:outline-none focus:border-amber-500 focus:bg-white transition-ui">${editing ? escapeHtml(editing.notes || '') : ''}</textarea>
        </div>

        <div>
          <label for="vid-analysis" class="block text-xs font-semibold text-amber-900/90 mb-1">Analyse Video (Zeitstempel wie 0:40 oder [00:54] werden klickbar)</label>
          <textarea id="vid-analysis" rows="3" placeholder="0:40 Ausgangsposition und Gewichtsverteilung&#10;[1:25] Drill mit Alignment-Stick" class="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 text-charcoal placeholder:text-muted/80 focus:outline-none focus:border-amber-500 focus:bg-white transition-ui">${escapeHtml(analysisText)}</textarea>
        </div>

        <!-- Snapshots / Standbilder (max. ${MAX_VIDEO_SNAPSHOTS}) -->
        <div class="rounded-xl bg-slate-100/80 border border-slate-200/90 p-3 space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 text-xs font-semibold text-charcoal">
              <i data-lucide="camera" class="w-3.5 h-3.5 text-forest"></i>
              <span>Snapshots / Standbilder (max. ${MAX_VIDEO_SNAPSHOTS})</span>
              <span id="vid-snapshots-count" class="text-muted font-normal tabular-nums">(${draftVideoSnapshots.length}/${MAX_VIDEO_SNAPSHOTS})</span>
            </div>
            <label
              id="vid-snapshot-upload-label"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-forest hover:bg-mint/50 hover:border-forest/30 transition-ui cursor-pointer min-h-[36px]"
            >
              <i data-lucide="image-plus" class="w-3.5 h-3.5"></i>
              <span>+ Bild auswählen</span>
              <input
                id="vid-snapshot-input"
                type="file"
                accept="image/*"
                multiple
                onchange="handleSnapshotFilesSelected(event)"
                class="hidden"
              />
            </label>
          </div>
          <p class="text-[11px] text-muted">Auf dem Mac kannst du Screenshots im geöffneten Fenster auch direkt per <strong>Cmd + V</strong> einfügen.</p>
          <div id="vid-snapshots-preview" class="grid grid-cols-3 gap-1.5 sm:gap-2"></div>
        </div>

        <!-- Verwandte Videos (max. 4) -->
        <div class="rounded-xl bg-slate-100/80 border border-slate-200/90 p-3 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 text-xs font-semibold text-charcoal">
              <i data-lucide="link-2" class="w-3.5 h-3.5 text-forest"></i>
              <span>Verwandte Videos (max. 4)</span>
              <span id="vid-related-count" class="text-muted font-normal tabular-nums">(${draftVideoRelatedIds.length}/4)</span>
            </div>
          </div>
          <div id="vid-related-selected" class="flex flex-wrap gap-1.5"></div>
          <div class="space-y-1.5">
            <div class="relative">
              <i data-lucide="search" class="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
              <input
                id="vid-related-search"
                type="text"
                autocomplete="off"
                enterkeyhint="search"
                value=""
                oninput="handleDraftRelatedSearch(this.value)"
                onkeydown="if(event.key==='Enter'){event.preventDefault();}else if(event.key==='Escape'&&this.value){event.preventDefault();clearDraftRelatedSearch();}"
                placeholder="Videos nach Titel, Pro oder Kategorie suchen..."
                class="w-full pl-8 pr-10 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-charcoal placeholder:text-muted focus:outline-none focus:border-forest"
              />
              <button
                id="vid-related-search-clear"
                type="button"
                onclick="clearDraftRelatedSearch()"
                aria-label="Suche löschen"
                title="Suche löschen"
                class="hidden absolute right-1 top-1/2 -translate-y-1/2 z-10 w-8 h-8 min-w-[32px] min-h-[32px] rounded-md flex items-center justify-center text-gray-400 hover:text-charcoal hover:bg-gray-200/70 active:bg-gray-200 transition-colors cursor-pointer"
              >
                <i data-lucide="x" class="w-3.5 h-3.5 pointer-events-none"></i>
              </button>
            </div>
            <div id="vid-related-candidates" class="max-h-36 overflow-y-auto divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white"></div>
          </div>
        </div>

        <div class="space-y-1">
          <label class="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer min-h-[40px]">
            <input id="vid-top-level" type="checkbox" ${!editing || isVideoTopLevel(editing) ? 'checked' : ''} class="w-5 h-5 accent-forest rounded" />
            <span>Als Top-Level-Video markieren</span>
          </label>
          <label class="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer min-h-[40px]">
            <input id="vid-pinned" type="checkbox" ${editing && editing.pinned ? 'checked' : ''} class="w-5 h-5 accent-forest rounded" />
            <span>Für Range anpinnen</span>
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-gray-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover min-h-[44px]">Speichern</button>
        </div>
      </form>
    `
  );

  isVideoModalOpen = true;
  document.addEventListener('paste', handleVideoModalPaste);
  renderVideoModalTagPills();
  renderVideoModalSnapshots();
  renderVideoModalRelatedSection();

  if (focusAnalysis) {
    window.setTimeout(() => document.getElementById('vid-analysis')?.focus(), 60);
  }
}

function submitVideoForm(e: Event, editId: string | null): void {
  e.preventDefault();
  const title = (document.getElementById('vid-title') as HTMLInputElement).value.trim();
  const url = (document.getElementById('vid-url') as HTMLInputElement).value.trim();
  const pro = (document.getElementById('vid-pro') as HTMLSelectElement).value.trim();
  const category = (document.getElementById('vid-cat') as HTMLSelectElement).value;
  const shotTypes = draftVideoShotTypes.slice(0, MAX_VIDEO_SHOT_TYPES);
  const techniques = draftVideoTechniques.slice(0, MAX_VIDEO_TECHNIQUES);
  const conditions = [...draftVideoConditions];
  const subcategory = shotTypes[0] || '';
  const subcategories = techniques;
  const situation = conditions[0] || '';
  const situations = conditions;
  const notes = (document.getElementById('vid-notes') as HTMLTextAreaElement).value.trim();
  const analysisRaw = (document.getElementById('vid-analysis') as HTMLTextAreaElement).value;
  const isTopLevel = (document.getElementById('vid-top-level') as HTMLInputElement).checked;
  const pinned = (document.getElementById('vid-pinned') as HTMLInputElement).checked;
  const snapshots = draftVideoSnapshots
    .filter((s) => isSafeImageDataUrl(s.dataUrl))
    .slice(0, MAX_VIDEO_SNAPSHOTS)
    .map((s) => ({
      id: s.id,
      dataUrl: s.dataUrl,
      caption: (s.caption || '').trim(),
    }));

  const analysis = analysisRaw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^\[?((?:\d{1,2}:)?\d{1,2}:\d{2})\]?\s*(.*)$/);
      if (match) {
        return { time: match[1], text: match[2].trim() };
      }
      return { time: '', text: line };
    });

  const targetVideoId = editId || generateId('vid');
  const desiredRelatedIds = draftVideoRelatedIds
    .filter((id) => id !== targetVideoId && state.videos.some((v) => v.id === id))
    .slice(0, 4);

  // Enforce two-way link integrity: only keep targets that still have capacity (< 4 other links)
  const validRelatedIds = desiredRelatedIds.filter((otherId) => {
    const other = state.videos.find((v) => v.id === otherId);
    return Boolean(other && getOtherLinkCountExcluding(other, targetVideoId) < 4);
  });

  if (editId) {
    const idx = state.videos.findIndex((v) => v.id === editId);
    if (idx !== -1) {
      state.videos[idx] = {
        ...state.videos[idx],
        title,
        url,
        pro,
        category,
        subcategory,
        subcategories,
        situation,
        situations,
        shotTypes,
        techniques,
        conditions,
        notes,
        analysis,
        snapshots,
        relatedVideoIds: validRelatedIds,
        isTopLevel,
        pinned,
      };
    }
    showToast('Video aktualisiert.');
  } else {
    state.videos.unshift({
      id: targetVideoId,
      title,
      url,
      pro,
      category,
      subcategory,
      subcategories,
      situation,
      situations,
      shotTypes,
      techniques,
      conditions,
      tags: [],
      notes,
      analysis,
      snapshots,
      relatedVideoIds: validRelatedIds,
      isTopLevel,
      pinned,
    });
    showToast('Neues Video hinzugefügt.');
  }

  // Apply reciprocal links on all other videos
  state.videos.forEach((other) => {
    if (other.id === targetVideoId) return;
    const withoutTarget = (other.relatedVideoIds || []).filter((id) => id !== targetVideoId);
    if (validRelatedIds.includes(other.id)) {
      other.relatedVideoIds = [...withoutTarget, targetVideoId].slice(0, 4);
    } else {
      other.relatedVideoIds = withoutTarget;
    }
  });

  saveState();
  closeModal();
  renderActiveView();
}

function confirmDeleteVideo(videoId: string): void {
  const v = state.videos.find((x) => x.id === videoId);
  if (!v) return;
  showModal(
    'Video löschen',
    `
      <p class="text-sm text-charcoal">Möchtest du <strong>„${escapeHtml(v.title)}“</strong> wirklich aus deiner Videothek entfernen?</p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
        <button type="button" onclick="deleteVideo('${videoId}')" class="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 min-h-[44px]">Löschen</button>
      </div>
    `
  );
}

function deleteVideo(videoId: string): void {
  expandedRelatedVideoCards.delete(videoId);
  state.videos = state.videos
    .filter((v) => v.id !== videoId)
    .map((v) => ({
      ...v,
      relatedVideoIds: (v.relatedVideoIds || []).filter((id) => id !== videoId),
    }));
  saveState();
  closeModal();
  renderActiveView();
  showToast('Video gelöscht.');
}

function openTrainingModal(trainingId: string | null = null): void {
  const editing = trainingId ? state.trainings.find((t) => t.id === trainingId) : null;
  const todayIso = new Date().toISOString().slice(0, 10);

  showModal(
    editing ? 'Training bearbeiten' : 'Training eintragen',
    `
      <form onsubmit="submitTrainingForm(event, ${editing ? `'${editing.id}'` : 'null'})" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="tr-date" class="block text-xs font-semibold text-muted mb-1">Datum *</label>
            <input id="tr-date" type="date" required value="${editing ? editing.date : todayIso}" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
          </div>
          <div>
            <label for="tr-cat" class="block text-xs font-semibold text-muted mb-1">Kategorie *</label>
            <select id="tr-cat" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white">
              ${TRAINING_CATEGORIES.map(
                (c) => `<option value="${escapeHtml(c)}" ${editing && editing.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
              ).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="tr-dur" class="block text-xs font-semibold text-muted mb-1">Dauer (Minuten) *</label>
            <input id="tr-dur" type="number" inputmode="numeric" min="5" max="600" required value="${editing ? editing.duration : 45}" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white tabular-nums" />
          </div>
          <div>
            <label for="tr-loc" class="block text-xs font-semibold text-muted mb-1">Ort *</label>
            <input id="tr-loc" type="text" required value="${editing ? escapeHtml(editing.location) : 'Driving Range'}" placeholder="z. B. Driving Range" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
          </div>
        </div>

        <div>
          <label for="tr-notes" class="block text-xs font-semibold text-muted mb-1">Trainingsnotizen *</label>
          <textarea id="tr-notes" rows="3" required placeholder="Was hast du geübt? Wie war das Gefühl?" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white">${editing ? escapeHtml(editing.notes) : ''}</textarea>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-gray-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover min-h-[44px]">Speichern</button>
        </div>
      </form>
    `
  );
}

function submitTrainingForm(e: Event, editId: string | null): void {
  e.preventDefault();
  const date = (document.getElementById('tr-date') as HTMLInputElement).value;
  const category = (document.getElementById('tr-cat') as HTMLSelectElement).value;
  const duration = Math.max(1, parseInt((document.getElementById('tr-dur') as HTMLInputElement).value, 10) || 45);
  const location = (document.getElementById('tr-loc') as HTMLInputElement).value.trim();
  const notes = (document.getElementById('tr-notes') as HTMLTextAreaElement).value.trim();

  if (editId) {
    const idx = state.trainings.findIndex((t) => t.id === editId);
    if (idx !== -1) {
      state.trainings[idx] = { ...state.trainings[idx], date, category, duration, location, notes };
    }
    showToast('Trainingseinheit aktualisiert.');
  } else {
    state.trainings.unshift({
      id: generateId('tr'),
      date,
      category,
      duration,
      location,
      notes,
    });
    showToast('Trainingseinheit eingetragen.');
  }

  saveState();
  closeModal();
  renderActiveView();
}

function confirmDeleteTraining(trainingId: string): void {
  const t = state.trainings.find((x) => x.id === trainingId);
  if (!t) return;
  showModal(
    'Training löschen',
    `
      <p class="text-sm text-charcoal">Möchtest du den Eintrag <strong>${escapeHtml(t.category)} (${formatGermanDate(t.date)})</strong> wirklich löschen?</p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
        <button type="button" onclick="deleteTraining('${trainingId}')" class="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 min-h-[44px]">Löschen</button>
      </div>
    `
  );
}

function deleteTraining(trainingId: string): void {
  state.trainings = state.trainings.filter((t) => t.id !== trainingId);
  saveState();
  closeModal();
  renderActiveView();
  showToast('Trainingseinheit gelöscht.');
}

function confirmDeleteWedge(wedgeId: string): void {
  const w = state.wedges.find((x) => x.id === wedgeId);
  if (!w) return;
  showModal(
    'Schläger entfernen',
    `
      <p class="text-sm text-charcoal">Möchtest du <strong>„${escapeHtml(w.club)}“</strong> wirklich aus der Wedge Matrix löschen?</p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
        <button type="button" onclick="deleteWedge('${wedgeId}')" class="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 min-h-[44px]">Entfernen</button>
      </div>
    `
  );
}

function deleteWedge(wedgeId: string): void {
  state.wedges = state.wedges.filter((w) => w.id !== wedgeId);
  saveState();
  closeModal();
  renderActiveView();
  showToast('Schläger entfernt.');
}

function openRoundModal(roundId: string | null = null): void {
  const editing = roundId ? state.rounds.find((r) => r.id === roundId) : null;
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentHcp = getHandicapStats().currentHcp ?? 18.4;

  showModal(
    editing ? 'Runde bearbeiten' : 'Runde eintragen',
    `
      <form onsubmit="submitRoundForm(event, ${editing ? `'${editing.id}'` : 'null'})" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="rd-date" class="block text-xs font-semibold text-muted mb-1">Datum *</label>
            <input id="rd-date" type="date" required value="${editing ? editing.date : todayIso}" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
          </div>
          <div>
            <label for="rd-course" class="block text-xs font-semibold text-muted mb-1">Golfplatz *</label>
            <input id="rd-course" type="text" required value="${editing ? escapeHtml(editing.course) : ''}" placeholder="z. B. GC Wörthsee" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
          </div>
        </div>

        <div>
          <label for="rd-tourn" class="block text-xs font-semibold text-muted mb-1">Turniername / Anlass</label>
          <input id="rd-tourn" type="text" value="${editing ? escapeHtml(editing.tournament || '') : ''}" placeholder="z. B. Monatsbecher oder Privatrunde (RPR)" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="rd-score" class="block text-xs font-semibold text-muted mb-1">Brutto-Score *</label>
            <input id="rd-score" type="number" inputmode="numeric" min="50" max="200" required value="${editing ? editing.score : 92}" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white tabular-nums" />
          </div>
          <div>
            <label for="rd-hcp" class="block text-xs font-semibold text-muted mb-1">Neues Hcp *</label>
            <input id="rd-hcp" type="number" inputmode="decimal" step="0.1" min="-10" max="54" required value="${editing ? editing.hcp : currentHcp}" class="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-gray-200 focus:outline-none focus:border-forest focus:bg-white tabular-nums" />
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-gray-200">
          <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover min-h-[44px]">Speichern</button>
        </div>
      </form>
    `
  );
}

function submitRoundForm(e: Event, editId: string | null): void {
  e.preventDefault();
  const date = (document.getElementById('rd-date') as HTMLInputElement).value;
  const course = (document.getElementById('rd-course') as HTMLInputElement).value.trim();
  const tournament = (document.getElementById('rd-tourn') as HTMLInputElement).value.trim();
  const score = parseInt((document.getElementById('rd-score') as HTMLInputElement).value, 10) || 95;
  const hcp = parseFloat(String((document.getElementById('rd-hcp') as HTMLInputElement).value).replace(',', '.'));

  if (isNaN(hcp)) {
    showToast('Bitte gültiges Handicap eingeben.', 'error');
    return;
  }

  if (editId) {
    const idx = state.rounds.findIndex((r) => r.id === editId);
    if (idx !== -1) {
      state.rounds[idx] = { ...state.rounds[idx], date, course, tournament, score, hcp: Number(hcp.toFixed(1)) };
    }
    showToast('Runde aktualisiert.');
  } else {
    state.rounds.unshift({
      id: generateId('r'),
      date,
      course,
      tournament,
      score,
      hcp: Number(hcp.toFixed(1)),
    });
    showToast('Neue Runde gespeichert.');
  }

  saveState();
  closeModal();
  renderActiveView();
}

function confirmDeleteRound(roundId: string): void {
  const r = state.rounds.find((x) => x.id === roundId);
  if (!r) return;
  showModal(
    'Runde löschen',
    `
      <p class="text-sm text-charcoal">Möchtest du die Runde <strong>${escapeHtml(r.course)} (${formatGermanDate(r.date)})</strong> wirklich löschen?</p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
        <button type="button" onclick="deleteRound('${roundId}')" class="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 min-h-[44px]">Löschen</button>
      </div>
    `
  );
}

function deleteRound(roundId: string): void {
  state.rounds = state.rounds.filter((r) => r.id !== roundId);
  saveState();
  closeModal();
  renderActiveView();
  showToast('Runde gelöscht.');
}

// =========================================================================
// 9. SETTINGS / BACKUP / RESET / IOS PWA GUIDE
// =========================================================================
function openSettingsModal(): void {
  showModal(
    'Daten, Backup & iPhone App',
    `
      <div class="space-y-5">
        ${
          currentUser
            ? `
              <div class="bg-mint/60 border border-forest/15 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-xs font-bold text-forest">Cloud-Synchronisierung aktiv</div>
                  <div class="text-xs text-charcoal truncate mt-0.5">${escapeHtml(currentUser.email || '')}</div>
                </div>
                <button
                  type="button"
                  onclick="retryCloudSync()"
                  class="px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-charcoal hover:bg-surface transition-ui min-h-[40px] whitespace-nowrap"
                >
                  Jetzt syncen
                </button>
              </div>
            `
            : ''
        }

        <div class="bg-surface border border-gray-200 rounded-2xl p-4 space-y-3">
          <div>
            <h3 class="text-sm font-bold text-charcoal">JSON-Backup</h3>
            <p class="text-xs text-muted mt-0.5">Sichere deine Videos, Trainingseinheiten, Wedge-Matrix und Turniere als JSON-Datei auf deinem iPhone oder Desktop.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onclick="exportBackupJSON()"
              class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-hover transition-ui min-h-[44px]"
            >
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Backup exportieren</span>
            </button>
            <label class="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-charcoal text-xs font-semibold hover:bg-mint/40 transition-ui cursor-pointer min-h-[44px]">
              <i data-lucide="upload" class="w-4 h-4 text-forest"></i>
              <span>Backup importieren</span>
              <input type="file" accept="application/json,.json" onchange="importBackupJSON(event)" class="hidden" />
            </label>
          </div>
        </div>

        <div class="bg-mint/50 border border-forest/15 rounded-2xl p-4 space-y-2">
          <h3 class="text-sm font-bold text-forest flex items-center gap-2">
            <i data-lucide="smartphone" class="w-4 h-4"></i>
            <span>Auf dem iPhone als App nutzen</span>
          </h3>
          <p class="text-xs text-charcoal leading-relaxed">
            Öffne Golf-Guru in <strong>Safari</strong>, tippe unten auf das <strong>Teilen-Symbol</strong> und wähle <strong>„Zum Home-Bildschirm“</strong>. Deine Daten bleiben über dein Konto automatisch synchron.
          </p>
        </div>

        <div class="pt-3 border-t border-gray-200 flex items-center justify-between gap-3">
          <div>
            <div class="text-xs font-semibold text-charcoal">Beispieldaten wiederherstellen</div>
            <div class="text-[11px] text-muted">Setzt alle Einträge auf die Ausgangsdaten zurück.</div>
          </div>
          <button
            type="button"
            onclick="confirmResetSampleData()"
            class="px-3.5 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 transition-ui min-h-[44px] whitespace-nowrap"
          >
            Beispieldaten zurücksetzen
          </button>
        </div>
      </div>
    `
  );
}

function openIOSInstallModal(): void {
  showModal(
    'Auf dem iPhone installieren',
    `
      <div class="space-y-4">
        <p class="text-sm text-charcoal leading-relaxed">
          Füge <strong>Golf-Guru</strong> direkt zum Home-Bildschirm hinzu, um das Dashboard im Vollbild wie eine native App zu nutzen:
        </p>
        <ol class="space-y-2.5 text-sm text-charcoal bg-surface border border-gray-200 rounded-2xl p-4 list-decimal list-inside">
          <li>Tippe in der Safari-Leiste auf das <strong>Teilen-Symbol</strong>.</li>
          <li>Scrolle nach unten und tippe auf <strong>„Zum Home-Bildschirm“</strong>.</li>
          <li>Bestätige oben rechts mit <strong>„Hinzufügen“</strong>.</li>
        </ol>
        <button
          type="button"
          onclick="closeModal()"
          class="w-full py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-hover min-h-[44px]"
        >
          Verstanden
        </button>
      </div>
    `
  );
}

function exportBackupJSON(): void {
  const payload = {
    app: 'Golf-Guru',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `golf-guru-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('JSON-Backup heruntergeladen.');
}

function importBackupJSON(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(String(e.target?.result || ''));
      const imported = parsed.data ? parsed.data : parsed;
      if (!isValidStateShape(imported)) {
        throw new Error('Ungültiges Backup-Format');
      }
      state = normalizeState(imported);
      saveState(true);
      closeModal();
      renderActiveView();
      showToast('Backup erfolgreich importiert.');
    } catch {
      showToast('Import fehlgeschlagen: Ungültige JSON-Datei.', 'error');
    }
  };
  reader.readAsText(file);
}

function confirmResetSampleData(): void {
  showModal(
    'Beispieldaten zurücksetzen',
    `
      <p class="text-sm text-charcoal leading-relaxed">
        Alle deine eigenen Änderungen werden dabei durch die ursprünglichen Beispieldaten ersetzt. Möchtest du fortfahren?
      </p>
      <div class="mt-6 flex justify-end gap-2">
        <button type="button" onclick="openSettingsModal()" class="px-4 py-2.5 rounded-xl bg-surface text-sm font-medium text-charcoal hover:bg-gray-200 min-h-[44px]">Abbrechen</button>
        <button type="button" onclick="resetSampleData()" class="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 min-h-[44px]">Zurücksetzen</button>
      </div>
    `
  );
}

function resetSampleData(): void {
  state = createDefaultData();
  saveState(false);
  closeModal();
  renderActiveView();
  showToast('Beispieldaten wurden wiederhergestellt.');
}

// =========================================================================
// 10. EXPOSE HANDLERS FOR INLINE HTML EVENTS & BOOTSTRAP APP
// =========================================================================
Object.assign(window, {
  navigateTo,
  triggerPWAInstall,
  openIOSInstallModal,
  openSettingsModal,
  exportBackupJSON,
  importBackupJSON,
  confirmResetSampleData,
  resetSampleData,
  setVideoFilter,
  toggleVideoClubFilter,
  setVideoShotTypeFilter,
  toggleVideoShotTypeFilter,
  setVideoTechniqueFilter,
  toggleVideoTechniqueFilter,
  setVideoConditionFilter,
  toggleVideoConditionFilter,
  resetAllVideoFilters,
  handleVideoSearch,
  clearVideoSearch,
  toggleVideoPin,
  toggleVideoTopLevel,
  openTermsModal,
  submitAddTerm,
  submitRenameTerm,
  removeTerm,
  toggleInlineProAdd,
  confirmInlineProAdd,
  toggleInlineShotTypeAdd,
  confirmInlineShotTypeAdd,
  toggleInlineTechAdd,
  confirmInlineTechAdd,
  toggleInlineConditionAdd,
  confirmInlineConditionAdd,
  toggleDraftVideoTag,
  handleSnapshotFilesSelected,
  moveDraftSnapshot,
  removeDraftSnapshot,
  updateDraftSnapshotCaption,
  toggleCardRelatedPanel,
  handleDraftRelatedSearch,
  clearDraftRelatedSearch,
  addDraftRelatedVideo,
  removeDraftRelatedVideo,
  openSnapshotLightbox,
  stepSnapshotLightbox,
  closeSnapshotLightbox,
  openVideoPlayerModal,
  openVideoModal,
  submitVideoForm,
  confirmDeleteVideo,
  deleteVideo,
  openTrainingModal,
  submitTrainingForm,
  confirmDeleteTraining,
  deleteTraining,
  updateWedgeValueLive,
  updateWedgeValue,
  handleAddWedge,
  confirmDeleteWedge,
  deleteWedge,
  openRoundModal,
  submitRoundForm,
  confirmDeleteRound,
  deleteRound,
  closeModal,
  handleLoginSubmit,
  handleLogout,
  retryCloudSync,
  enterLocalFallbackMode,
});

async function bootstrap(): Promise<void> {
  if (!supabase) {
    showAuthScreen();
    return;
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      currentUser = data.session.user;
      await loadCloudState(data.session.user);
      showAppShell();
    } else {
      showAuthScreen();
    }

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        currentUser = null;
        setSyncStatus('idle');
        showAuthScreen();
      } else if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const userChanged = currentUser?.id !== session.user.id;
        currentUser = session.user;
        if (userChanged) {
          await loadCloudState(session.user);
          showAppShell();
        } else {
          updateUserSessionUI();
        }
      }
    });
  } catch (err) {
    console.error('Supabase session init failed:', err);
    showAuthScreen();
  }
}

void bootstrap();

// Telugu + English labels. Every label used by the new screens comes from here, so both languages stay complete.
// Rule: keep Telugu simple and everyday (as spoken at a service counter), not formal government Telugu.

export const LANGS = ['en', 'te'] as const;
export type Lang = (typeof LANGS)[number];

const en = {
  'app.name': 'AGS Business OS',
  'app.org': 'Adithya Group of Services',
  'app.disclaimer': 'AGS is an independent private service, not a government service.',

  'nav.overview': 'Overview',
  'nav.dashboard': 'Dashboard',
  'nav.myWork': 'My work',
  'nav.reports': 'Reports',
  'nav.work': 'Work',
  'nav.jobs': 'Requests',
  'nav.newJob': 'New request',
  'nav.customers': 'Customers',
  'nav.money': 'Money',
  'nav.accounts': 'Accounts & cash',
  'nav.wallets': 'Portal wallets',
  'nav.admin': 'Admin',
  'nav.departments': 'Departments & services',
  'nav.staff': 'Staff & roles',
  'nav.import': 'Import from Sheet',
  'nav.search': 'Search',
  'nav.menu': 'Menu',

  'role.owner': 'Owner', 'role.manager': 'Manager', 'role.counter': 'Counter staff', 'role.agent': 'Field agent',
  'role.accountant': 'Accountant', 'role.viewer': 'Viewer',

  'action.signOut': 'Sign out',
  'action.search': 'Search',
  'action.clear': 'Clear',
  'action.save': 'Save',
  'action.cancel': 'Cancel',
  'action.confirm': 'Confirm',
  'action.newer': 'Newer',
  'action.older': 'Older',
  'action.view': 'View',

  'search.placeholder': 'Request no, mobile, customer no or name',
  'search.title': 'Search',
  'search.hint': 'Type at least 3 characters: a request number (AGS-TTD-…), PNR, mobile number, customer number (C00012) or name.',
  'search.requests': 'Requests',
  'search.customers': 'Customers',
  'search.none': 'Nothing found.',

  'lang.switch': 'తెలుగు',
  'lang.label': 'Language',

  'login.title': 'Sign in to AGS',
  'login.subtitle': 'Staff workspace',
  'login.email': 'Email',
  'login.password': 'Password',
  'login.submit': 'Sign in',
  'login.busy': 'Signing in…',
  'login.wrong': 'Email or password is wrong.',
  'login.note': 'Staff accounts are created by the owner.',

  'access.pending': 'Your login works, but the owner has not given you access yet. Ask the owner to switch you on in Staff & roles.',

  'page.of': 'Page {page} of {pages}',
  'state.empty': 'Nothing here yet.',
  'state.saved': 'Saved.',
  'state.error': 'Something went wrong.',
} as const;

export type Key = keyof typeof en;

const te: Record<Key, string> = {
  'app.name': 'AGS బిజినెస్ OS',
  'app.org': 'ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్',
  'app.disclaimer': 'AGS ఒక స్వతంత్ర ప్రైవేట్ సేవ. ఇది ప్రభుత్వ సేవ కాదు.',

  'nav.overview': 'సారాంశం',
  'nav.dashboard': 'డాష్‌బోర్డ్',
  'nav.myWork': 'నా పని',
  'nav.reports': 'రిపోర్టులు',
  'nav.work': 'పని',
  'nav.jobs': 'అభ్యర్థనలు',
  'nav.newJob': 'కొత్త అభ్యర్థన',
  'nav.customers': 'కస్టమర్లు',
  'nav.money': 'డబ్బు',
  'nav.accounts': 'ఖాతాలు & నగదు',
  'nav.wallets': 'పోర్టల్ వాలెట్లు',
  'nav.admin': 'నిర్వహణ',
  'nav.departments': 'విభాగాలు & సేవలు',
  'nav.staff': 'సిబ్బంది & పాత్రలు',
  'nav.import': 'షీట్ నుండి దిగుమతి',
  'nav.search': 'వెతకండి',
  'nav.menu': 'మెనూ',

  'role.owner': 'యజమాని', 'role.manager': 'మేనేజర్', 'role.counter': 'కౌంటర్ సిబ్బంది', 'role.agent': 'ఫీల్డ్ ఏజెంట్',
  'role.accountant': 'అకౌంటెంట్', 'role.viewer': 'చూసేవారు',

  'action.signOut': 'సైన్ అవుట్',
  'action.search': 'వెతకండి',
  'action.clear': 'తీసివేయండి',
  'action.save': 'సేవ్ చేయండి',
  'action.cancel': 'రద్దు',
  'action.confirm': 'నిర్ధారించండి',
  'action.newer': 'కొత్తవి',
  'action.older': 'పాతవి',
  'action.view': 'చూడండి',

  'search.placeholder': 'అభ్యర్థన నం., మొబైల్, కస్టమర్ నం. లేదా పేరు',
  'search.title': 'వెతకండి',
  'search.hint': 'కనీసం 3 అక్షరాలు టైప్ చేయండి: అభ్యర్థన నంబర్ (AGS-TTD-…), PNR, మొబైల్, కస్టమర్ నంబర్ (C00012) లేదా పేరు.',
  'search.requests': 'అభ్యర్థనలు',
  'search.customers': 'కస్టమర్లు',
  'search.none': 'ఏమీ దొరకలేదు.',

  'lang.switch': 'English',
  'lang.label': 'భాష',

  'login.title': 'AGS లో సైన్ ఇన్ చేయండి',
  'login.subtitle': 'సిబ్బంది కార్యస్థలం',
  'login.email': 'ఇమెయిల్',
  'login.password': 'పాస్‌వర్డ్',
  'login.submit': 'సైన్ ఇన్',
  'login.busy': 'సైన్ ఇన్ అవుతోంది…',
  'login.wrong': 'ఇమెయిల్ లేదా పాస్‌వర్డ్ తప్పు.',
  'login.note': 'సిబ్బంది ఖాతాలను యజమాని సృష్టిస్తారు.',

  'access.pending': 'మీ లాగిన్ పనిచేస్తోంది, కానీ యజమాని ఇంకా అనుమతి ఇవ్వలేదు. సిబ్బంది & పాత్రలలో మిమ్మల్ని ఆన్ చేయమని యజమానిని అడగండి.',

  'page.of': 'పేజీ {page} / {pages}',
  'state.empty': 'ఇక్కడ ఇంకా ఏమీ లేదు.',
  'state.saved': 'సేవ్ అయింది.',
  'state.error': 'ఏదో తప్పు జరిగింది.',
};

export const DICT: Record<Lang, Record<Key, string>> = { en, te };

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>) {
  let s = DICT[lang][key] ?? DICT.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

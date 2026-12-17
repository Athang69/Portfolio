/**
 * Content layer for every editor pane.
 *
 * Static facts live here. Anything that changes on its own (LeetCode stats,
 * merged pull requests) comes from live-stats.json, refreshed by
 * `npm run sync` and automatically before each build.
 */

import live from './live-stats.json'

export const DIAGRAMS = ['fleet', 'orderbook', 'files', 'shortener', 'expenses'] as const
export type DiagramId = typeof DIAGRAMS[number]

export type FileId =
  | 'home'
  | 'about'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'opensource'
  | 'publications'
  | 'contact'
  | 'readme'
  | DiagramId

export interface EditorFile {
  id: FileId
  name: string
  folder: 'src' | 'data' | 'diagrams' | 'root'
  lang: string
  icon: string
}

export const WORKSPACE = 'athang-kali'
export const SITE = 'https://www.athangkali.me'
export const SYNCED_AT = live.generatedAt

export const FILES: EditorFile[] = [
  { id: 'home', name: 'home.tsx', folder: 'src', lang: 'TypeScript React', icon: 'tsx' },
  { id: 'about', name: 'about.md', folder: 'src', lang: 'Markdown', icon: 'md' },
  { id: 'projects', name: 'projects.tsx', folder: 'src', lang: 'TypeScript React', icon: 'tsx' },
  { id: 'opensource', name: 'opensource.go', folder: 'src', lang: 'Go', icon: 'go' },
  { id: 'experience', name: 'experience.ts', folder: 'src', lang: 'TypeScript', icon: 'ts' },
  { id: 'skills', name: 'skills.json', folder: 'data', lang: 'JSON', icon: 'json' },
  { id: 'publications', name: 'publications.bib', folder: 'data', lang: 'BibTeX', icon: 'bib' },
  { id: 'contact', name: 'contact.sh', folder: 'src', lang: 'Shell Script', icon: 'sh' },
  { id: 'readme', name: 'README.md', folder: 'root', lang: 'Markdown', icon: 'md' },
  // Append to keep the existing Ctrl+1 through Ctrl+9 shortcuts stable.
  ...DIAGRAMS.map((id): EditorFile => ({
    id, name: `${id}.excalidraw`, folder: 'diagrams', lang: 'Diagram', icon: 'diagram',
  })),
]

export const RESUME = { name: 'Athang_Kali_Resume.pdf', href: '/Athang_Kali_Resume.pdf' }

/* ------------------------------------------------------------ diff tabs */

/**
 * A merged pull request opened as an editor tab, for example
 * "diff:kubernetes-sigs/headlamp#3245". Tabs are either one of the fixed
 * FILES or one of these, so everything that renders a tab takes a TabId.
 */
export type DiffId = `diff:${string}#${number}`
export type TabId = FileId | DiffId

export const diffId = (repo: string, number: number) => `diff:${repo}#${number}` as DiffId
export const isDiffId = (id: TabId): id is DiffId => id.startsWith('diff:')

export function parseDiffId(id: DiffId) {
  const body = id.slice('diff:'.length)
  const hash = body.lastIndexOf('#')
  return { repo: body.slice(0, hash), number: Number(body.slice(hash + 1)) }
}

export interface TabMeta { name: string; folder: string; lang: string; icon: string }

export function tabMeta(id: TabId): TabMeta {
  if (isDiffId(id)) {
    const { repo, number } = parseDiffId(id)
    return {
      name: `${repo.split('/')[1]}-${number}.diff`,
      folder: 'pulls',
      lang: 'Diff',
      icon: 'diff',
    }
  }
  const f = FILES.find((x) => x.id === id)!
  return { name: f.name, folder: f.folder, lang: f.lang, icon: f.icon }
}

/* ------------------------------------------------------------ live data */

/**
 * Shape of lib/live-stats.json, and of the /api/stats payload.
 *
 * Declared rather than inferred from the JSON: a field that happens to be
 * populated in the current snapshot is still nullable when a source is
 * unreachable, and the inferred type would not say so.
 */
export interface PullRequest {
  number: number
  title: string
  url: string
  mergedAt: string | null
}

export interface LiveStats {
  generatedAt: string
  leetcode: {
    username: string
    solved: number
    easy: number
    medium: number
    hard: number
    ranking: number | null
    rating: number | null
    globalRanking: number | null
    totalParticipants: number | null
    topPercentage: number | null
    contests: number | null
  }
  oss: {
    repo: string
    merged: number
    open: number
    firstMerged: string | null
    lastMerged: string | null
    prs: PullRequest[]
    openPrs: PullRequest[]
  }[]
  totalMerged: number
  totalOpen: number
}

/** The snapshot baked in at build time. Server rendering and metadata use it. */
export const BAKED: LiveStats = live

export const LEETCODE = live.leetcode
export const TOTAL_MERGED = live.totalMerged
export const TOTAL_OPEN = live.totalOpen

/** Totals as shown on the official CNCF contributor card. */
const CNCF_CONTRIBUTIONS = 106

/* ---------------------------------------------------------- mentorship */

/**
 * LFX Mentorship, CNCF 2026 Term 3. The lead credential on this site, so it
 * renders on home.tsx, opensource.go and experience.ts from this one object.
 */
const completedAt = 'November 2026'
const mentorshipResult = `in ${completedAt} with 10 merged pull requests`

export const MENTORSHIP = {
  completedAt,
  status: 'Completed',
  program: 'LFX Mentorship',
  term: '2026 Term 3',
  period: 'Sep 2026 to Nov 2026',
  role: 'LFX Mentee',
  org: 'CNCF · Headlamp and Kyverno',
  project: 'Headlamp: Kyverno Policy Visualization and Operational Improvements',
  summary:
    `I completed my LFX mentorship ${mentorshipResult} for Headlamp’s Kyverno plugin. I built tools that help Kubernetes operators see which resources a policy matches and why a rule failed.`,
  context:
    'When I started, the plugin listed policies, reports and violations. Operators still had to trace a violation back to the resource and rule by hand.',
  deliverables: [
    'Built the Policy Impact Map to show which cluster resources matched each policy and which rules applied.',
    'Added a violation drill-down that traced a failed policy check to the rule that rejected the resource.',
    'Integrated Prometheus metrics to show policy engine health alongside compliance data.',
    'Built detail views for Kyverno v2 policies written in CEL.',
    'Registered Kyverno as a data source in the Headlamp Map view.',
    'Improved accessibility and translation coverage across the plugin.',
  ],
  stack: ['React', 'TypeScript', 'Kubernetes', 'Kyverno', 'CEL', 'Prometheus', 'i18n', 'Accessibility'],
  links: [
    { label: 'LFX Mentorship', url: 'https://mentorship.lfx.linuxfoundation.org/project/db537dd6-3ea7-49d0-9a53-f0b4ad772add' },
    { label: 'Headlamp plugins', url: 'https://github.com/headlamp-k8s/plugins' },
  ],
}

/* ---------------------------------------------------------------- home */

export const HERO = {
  first: 'Athang',
  last: 'Kali',
  roles: ['Systems Engineer', 'Cloud Native / Backend', 'Open Source Contributor'],
  affiliation: `LFX alum · ${MENTORSHIP.completedAt} · CNCF Headlamp · KubeArmor`,
  typed: [
    'kernel adjacent systems in C++.',
    'Go services that hold under load.',
    'security fixes for CNCF projects.',
    'distributed fleet management.',
  ],
  summary:
    `I build systems software in Go and C++. During my LFX mentorship, I built the Policy Impact Map and violation drill-down for Headlamp’s Kyverno plugin. I completed the mentorship ${mentorshipResult}.`,
  seeking: 'Open to software engineering roles in Systems, Cloud Native and Backend Development.',
  stats: heroStats(live),
}

/* --------------------------------------------------------------- about */

export const ABOUT = {
  intro: aboutIntro(live),
  focus: aboutFocus(live),
  education: [
    {
      school: 'Shri Guru Gobind Singhji Institute of Engineering and Technology',
      place: 'Nanded, Maharashtra',
      period: '2023 to 2027',
      degree: 'B.Tech, Electronics and Telecommunication Engineering',
      notes: ['CGPA 9.21 / 10', 'Final year, with relevant computer science coursework performed'],
    },
  ],
}

/* ------------------------------------------------------------ projects */

export interface Project {
  tags: string[]
  title: string
  blurb: string
  bullets: string[]
  stack: string[]
  architecture: DiagramId
  github: string | null
  live: string | null
}

export const PROJECT_LIST: Project[] = [
  {
    tags: ['Distributed', 'C++', 'Observability'],
    title: 'Distributed Linux Fleet Management',
    blurb:
      'A distributed host monitoring platform in C++ with a lightweight Linux agent collecting live /proc and /sys metrics, plus a zero touch systemd onboarding pipeline that registers a new node from a single generated shell command.',
    bullets: [
      'Lightweight C++ agent built on Drogon, streaming live /proc and /sys metrics from every node',
      'Zero touch systemd onboarding: one generated shell command registers a new host',
      'Remote command execution secured with HMAC-SHA256 request signing, constant time verification and a server side whitelist',
      'Dual observability pipelines: a custom PostgreSQL backed dashboard alongside self hosted Prometheus and Grafana scraping',
    ],
    stack: ['C++', 'Drogon', 'React', 'systemd', 'PostgreSQL', 'Prometheus', 'Grafana', 'HMAC-SHA256'],
    architecture: 'fleet',
    github: 'https://github.com/Athang69/Distributed-Linux-Fleet-Management',
    live: null,
  },
  {
    tags: ['Trading systems', 'C++20', 'Team project'],
    title: 'OrderBook Matching Engine',
    blurb:
      'A paper trading platform for Indian equities. Traders place market and limit orders with virtual funds while a C++ engine simulates fills using live NSE prices and reported volume.',
    bullets: [
      'Matches orders by best price first, then arrival time within each price level',
      'Stores prices in integer paise, queues orders in a preallocated pool and indexes them by ID for cancellation',
      'Checks cash, holdings and margin before accepting an order, then tracks charges and profit or loss on simulated fills',
    ],
    stack: ['C++20', 'Python', 'FastAPI', 'WebSockets', 'React', 'TypeScript'],
    architecture: 'orderbook',
    github: 'https://github.com/Athang69/OrderBook-Matching-Engine',
    live: null,
  },
  {
    tags: ['Systems', 'C++', 'File I/O'],
    title: 'File Encrypter / Decrypter',
    blurb:
      'A C++ command-line experiment in file I/O and task queues. It walks a directory tree and applies a reversible byte shift to each file.',
    bullets: [
      'Recursive directory encryption driven by a producer consumer task queue',
      'Processes files sequentially and updates each one in place',
      'Flexible key derivation supporting hex, decimal and UTF-8 key material',
      'RAII smart pointers and move semantics transferring file stream ownership safely across IO, Task and ProcessManagement layers',
    ],
    stack: ['C++', 'RAII', 'std::filesystem', 'File I/O', 'CLI'],
    architecture: 'files',
    github: 'https://github.com/Athang69/file_encrypter_decrypter',
    live: null,
  },
  {
    tags: ['Backend', 'Go', 'Redis'],
    title: 'URL Shortener API',
    blurb:
      'A production ready containerised REST API in Go using Fiber and Redis for high throughput link management, reaching sub 10ms redirect latency through O(1) key lookups with TTL based expiry.',
    bullets: [
      'Sub 10ms redirects via Redis O(1) lookups with TTL based expiry',
      'Custom alias support and domain validation on write',
      'Per IP rate limiting on a dedicated Redis database, logically isolated from link storage, so abuse is blocked without touching redirect throughput',
      'Containerised with Docker Compose for reproducible deployment',
    ],
    stack: ['Go', 'Fiber', 'Redis', 'Docker', 'Docker Compose'],
    architecture: 'shortener',
    github: 'https://github.com/Athang69/shorten-url-fiber-redis',
    live: null,
  },
  {
    tags: ['Full Stack', 'MERN', 'Fintech'],
    title: 'Expense Tracker System',
    blurb:
      'A full stack MERN expense manager: track income and spending, then read it back as interactive Recharts dashboards, with JWT auth and bcrypt hashed passwords guarding every route.',
    bullets: [
      'MongoDB, Express, React and Node end to end',
      'Recharts visualisations for income, spending and account balance',
      'JWT and bcrypt authentication protecting all financial data',
      'Reworked MongoDB queries cutting read latency by roughly 15%',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Recharts', 'JWT'],
    architecture: 'expenses',
    github: 'https://github.com/Athang69/Expense-Tracker',
    live: 'https://expense-tracker-lemon-eta-39.vercel.app/',
  },
]

/* ---------------------------------------------------------- open source */

/** Curated narrative per repo. PR lists and counts come from live-stats.json. */
interface RepoMeta {
  tag: string
  blurb: string
  wins: string[]
  order: number
  /** Chosen for what the diff shows, not for recency. Rendered as openable diffs. */
  featured: { number: number; note: string }[]
}

const REPO_META: Record<string, RepoMeta> = {
  'kubernetes-sigs/headlamp': {
    order: 0,
    tag: 'CNCF Kubernetes Dashboard',
    blurb:
      'Headlamp is the CNCF Kubernetes dashboard. My work spans the React frontend, the Helm layer and the Go backend, mostly on crashes, routing failures, release integrity and test coverage.',
    wins: [
      'Fixed a CronJob UI crash, a portforward handler exposing userID suffixes in responses, and a test that corrupted the real user kubeconfig.',
      'Broke a circular frontend import by moving cluster hooks to api/v1/hooks, unblocking static analysis.',
      'Added authenticated Helm repository support, enabling private registry workflows.',
      'Raised pkg/config test coverage from 74.2% to 83.9%.',
      'Hardened isValidRedirectPath against whitespace and URL encoded protocol bypass.',
      'Added cosign keyless signing for release checksums.',
    ],
    featured: [
      { number: 5120, note: 'Feature. Authenticated Helm repositories, which unlocked private registry workflows.' },
      { number: 6188, note: 'Security. The portforward handler was exposing userID suffixes in its responses.' },
      { number: 6076, note: 'Architecture. Relocating cluster hooks to break a circular import that blocked static analysis.' },
    ],
  },
  'headlamp-k8s/plugins': {
    order: 1,
    tag: 'CNCF Plugin Ecosystem',
    blurb:
      'During my LFX mentorship, I extended the Kyverno plugin so operators could trace policy violations to the rules and resources involved directly in Headlamp.',
    wins: [],
    featured: [
      { number: 1294, note: 'The policy impact aggregation module, with unit tests, behind the Policy Impact Map.' },
      { number: 1310, note: 'Prometheus backed health metrics for the Kyverno policy engine.' },
      { number: 1306, note: 'List and detail views for the Kyverno v2 CEL based policy kinds.' },
    ],
  },
  'kubearmor/KubeArmor': {
    order: 2,
    tag: 'CNCF Runtime Security',
    blurb:
      'KubeArmor is a runtime security engine for Kubernetes. I work on correctness in the enforcement and container lifecycle paths, and on hardening the project supply chain.',
    wins: [
      'Integrated Renovate and pinned dependencies, lifting the OpenSSF Scorecard from 0/10 to 6/10.',
      'Fixed containerd exit event handling by unmarshalling through the TaskExit type.',
      'Updated Go dependencies to clear known security vulnerabilities.',
      'Added unit tests for the main package and stabilised intermittent blockposture CI failures.',
      'Added openEuler 24.03 LTS-SP3 to the supported platform matrix.',
    ],
    featured: [
      { number: 2527, note: 'Runtime bug. containerd exit events were being unmarshalled through the wrong type.' },
      { number: 2585, note: 'Supply chain. Renovate and pinned dependencies, taking the OpenSSF Scorecard from 0/10 to 6/10.' },
      { number: 2559, note: 'Coverage. Unit tests for the main package, which had none.' },
    ],
  },
}

export interface OssRepo {
  repo: string
  tag: string
  blurb: string
  wins: string[]
  merged: number
  open: number
  firstMerged: string | null
  lastMerged: string | null
  featured: { number: number; note: string }[]
  allPrs: string
  openPrsUrl: string
  prs: PullRequest[]
  openPrs: PullRequest[]
}

function ossRepos(s: LiveStats): OssRepo[] {
  return s.oss
    .map((o) => ({
      ...o,
      ...(REPO_META[o.repo] ?? { tag: 'Open Source', blurb: '', wins: [], order: 99, featured: [] }),
        allPrs: `https://github.com/${o.repo}/pulls?q=is%3Apr+author%3AAthang69`,
      openPrsUrl: `https://github.com/${o.repo}/pulls?q=is%3Apr+state%3Aopen+author%3AAthang69`,
    }))
    .sort((a, b) => a.order - b.order)
}

export const OSS: OssRepo[] = ossRepos(live)

/* ------------------------------------------------------- CNCF contributor */

/** Mirrors the official CNCF contributor card for Athang69. */
export const CNCF_CARD = {
  handle: 'Athang69',
  avatar: 'https://github.com/Athang69.png?size=160',
  contributions: CNCF_CONTRIBUTIONS,
  repoCount: 3,
  repos: ['headlamp', 'KubeArmor', 'plugins'],
  counts: [
    { label: 'commits', value: 36 },
    { label: 'pull requests', value: 57 },
    { label: 'issues', value: 13 },
  ],
  years: ['2026'],
  firstContribution: {
    repo: 'kubearmor/KubeArmor',
    title: 'docs(getting-started): fix typos in default_posture and alert_throttling',
    date: '1 April 2026',
    url: 'https://github.com/kubearmor/KubeArmor/pull/2513',
  },
}

/* ----------------------------------------------------------- experience */

export interface ExperienceEntry {
  period: string
  role: string
  org: string
  mode: string
  current: boolean
  /** Set on the single lead credential, which renders with an accent badge. */
  featured?: boolean
  link: { label: string; url: string }
  bullets: string[]
  stack: string[]
}

function experienceList(s: LiveStats): ExperienceEntry[] {
  return [
    {
      period: MENTORSHIP.period,
      role: MENTORSHIP.role,
      org: MENTORSHIP.org,
      mode: MENTORSHIP.term,
      current: false,
      featured: true,
      link: { label: 'About LFX Mentorship', url: MENTORSHIP.links[0].url },
      bullets: [
        `Completed the LFX mentorship ${mentorshipResult} for Headlamp’s Kyverno plugin.`,
        ...MENTORSHIP.deliverables,
      ],
      stack: MENTORSHIP.stack,
    },
    {
      period: 'Apr 2026 to present',
      role: 'Open Source Contributor',
      org: 'CNCF · Headlamp and KubeArmor',
      mode: 'Community',
      current: true,
      link: { label: 'View contributions', url: 'https://github.com/Athang69' },
      bullets: [
        `${s.totalMerged} pull requests merged across Headlamp and KubeArmor, with ${s.totalOpen} more in review, totalling ${CNCF_CARD.contributions} contributions to ${CNCF_CARD.repoCount} CNCF repositories.`,
        'Shipped stability fixes into Headlamp: a CronJob detail crash, a portforward handler leaking userID suffixes, and a test that overwrote real user kubeconfig.',
        'Added authenticated Helm repository support to Headlamp, unlocking private registry workflows for operators.',
        'Broke a circular frontend import in Headlamp by relocating cluster hooks, unblocking static analysis across the codebase.',
        'Raised the KubeArmor OpenSSF Scorecard from 0/10 to 6/10 by introducing Renovate and pinning every dependency.',
        'Corrected containerd exit event handling in KubeArmor and stabilised intermittent CI failures in the block posture suite.',
      ],
      stack: ['Go', 'Kubernetes', 'React', 'TypeScript', 'Helm', 'OpenSSF Scorecard'],
    },
    {
      period: 'Sep 2025 to Nov 2025',
      role: 'Full Stack Developer Intern',
      org: 'Aeons Technologies',
      mode: 'Remote',
      current: false,
      link: {
        label: 'View certificate',
        url: 'https://drive.google.com/file/d/1Elxi4uv47QLZAEnGCjGRs3Ow731NBdCi/view?usp=sharing',
      },
      bullets: [
        'Shipped full stack features across React, Node and MongoDB, improving application responsiveness by 30%.',
        'Designed RESTful APIs that cut data retrieval latency by 20%, and reworked MongoDB indexing to bring query times down materially.',
        'Introduced input validation and consistent error handling, reducing runtime failures in production.',
        'Worked to an agile Git workflow: branch hygiene, peer reviewed pull requests and continuous integration.',
      ],
      stack: ['React.js', 'Node.js', 'MongoDB', 'REST APIs', 'Git', 'Agile'],
    },
  ]
}

export const EXPERIENCE_LIST: ExperienceEntry[] = experienceList(live)

/* --------------------------------------------------------- publications */

export const PUBLICATIONS = [
  {
    key: 'kali2025collaborative',
    title: 'Design and Development of a Collaborative Learning System for Interactive Two-Way Education',
    venue: 'IJEDR, International Journal of Engineering Development and Research',
    detail: 'Volume 13, Issue 4, November 2025, pages 198 to 201',
    issn: 'ISSN 2321-9939',
    url: 'https://rjwave.org/ijedr/viewpaperforall.php?paper=IJEDR2504276',
  },
]

/* --------------------------------------------------------------- skills */

export interface SkillGroup {
  group: string
  items: string[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  { group: 'Languages', items: ['Go', 'C++', 'JavaScript', 'TypeScript', 'SQL', 'Shell', 'YAML', 'Python'] },
  { group: 'Cloud Native and Security', items: ['Kubernetes', 'eBPF', 'Kyverno', 'KubeArmor', 'CEL', 'Docker', 'SLSA', 'OpenSSF Scorecard', 'GitHub Actions'] },
  { group: 'Web', items: ['Next.js', 'React.js', 'Node.js', 'Express.js', 'Tailwind CSS', 'WebSocket', 'REST APIs'] },
  { group: 'Databases', items: ['MySQL', 'MongoDB', 'PostgreSQL', 'Prisma', 'Redis'] },
  { group: 'Observability', items: ['Prometheus', 'Grafana', 'Node Exporter'] },
  { group: 'Tools', items: ['Linux', 'Git', 'Docker', 'Vercel', 'Render'] },
]

export const ALSO_KNOWN = [
  'Drogon', 'systemd', 'HMAC-SHA256', 'POSIX', 'RAII', 'Fiber', 'Docker Compose',
  'Chart.js', 'JWT', 'Data Structures and Algorithms', 'Operating Systems', 'Computer Networks',
]

/* ------------------------------------------------------------ highlights */

function highlights(s: LiveStats) {
  return [
    {
      label: `${MENTORSHIP.program}, CNCF ${MENTORSHIP.term}`,
      detail: MENTORSHIP.summary,
      url: MENTORSHIP.links[0].url,
    },
    {
      label: `LeetCode ${s.leetcode.rating}, top ${s.leetcode.topPercentage}%`,
      detail: `${s.leetcode.solved} problems solved across ${s.leetcode.contests} contests, with strong algorithmic and DSA fundamentals.`,
      url: 'https://leetcode.com/u/AthangOP/',
    },
    {
      label: 'Open source impact',
      detail: `${s.totalMerged} pull requests merged into CNCF projects, with ${s.totalOpen} currently in review.`,
      url: 'https://github.com/Athang69',
    },
    {
      label: 'Academic record',
      detail: 'CGPA 9.21 in B.Tech Electronics and Telecommunication Engineering.',
      url: null,
    },
  ]
}

export const HIGHLIGHTS = highlights(live)

/* -------------------------------------------------------------- contact */

export const LINKS = [
  { key: 'Email', value: 'athangkali21@gmail.com', href: 'mailto:athangkali21@gmail.com' },
  { key: 'GitHub', value: 'github.com/Athang69', href: 'https://github.com/Athang69' },
  { key: 'LinkedIn', value: 'in/athang-kali', href: 'https://www.linkedin.com/in/athang-kali-56341426a/' },
  { key: 'LeetCode', value: 'leetcode.com/u/AthangOP', href: 'https://leetcode.com/u/AthangOP/' },
  { key: 'X', value: '@AthangKali', href: 'https://x.com/AthangKali' },
  { key: 'Website', value: 'athangkali.me', href: SITE },
  { key: 'Phone', value: '+91 93095 88914', href: 'tel:+919309588914' },
]

/* ============================================================ live layer */

/*
 * Every number on this site comes from one of the builders below. The
 * constants above are these builders applied to the build time snapshot, so
 * server rendered HTML is correct for SEO and for the first paint. derive()
 * applies the same builders to whatever /api/stats returns, which is how the
 * LeetCode and pull request counts move without a redeploy.
 */

function heroStats(s: LiveStats) {
  return [
    { value: String(s.totalMerged), label: 'PRs merged' },
    { value: String(CNCF_CONTRIBUTIONS), label: 'CNCF contributions' },
    { value: String(s.leetcode.solved), label: 'problems solved' },
    { value: String(s.leetcode.rating), label: 'LeetCode rating' },
  ]
}

function aboutIntro(s: LiveStats) {
  return `I work on systems software, mostly in Go and C++, close to the metal: kernel level programming, container orchestration internals and distributed agents. Most of that work happens in the open, across CNCF projects like Headlamp and KubeArmor, where ${s.totalMerged} of my pull requests have been merged. In ${MENTORSHIP.completedAt}, I completed my LFX mentorship with CNCF, where I built policy visualisation tools for Headlamp’s Kyverno plugin. I am in my final year of an engineering degree, and I spend most of it writing code that ships.`
}

function aboutFocus(s: LiveStats) {
  return [
    { icon: '01', text: 'Kubernetes policy visualisation and troubleshooting, based on my LFX work on Headlamp’s Kyverno plugin' },
    { icon: '02', text: 'Plugin architecture, Helm internals and frontend stability in Headlamp, the CNCF Kubernetes dashboard' },
    { icon: '03', text: 'Runtime security in KubeArmor: policy enforcement, container lifecycle events, CI reliability' },
    { icon: '04', text: 'Supply chain hardening through SLSA, OpenSSF Scorecard and signed release artifacts' },
    { icon: '05', text: 'C++ systems work: distributed Linux fleet agents and file processing' },
    { icon: '06', text: `LeetCode ${s.leetcode.rating} rating, top ${s.leetcode.topPercentage}%, ${s.leetcode.solved} problems solved` },
    { icon: '07', text: 'Happy to talk about Go, C++, Kubernetes internals or eBPF' },
  ]
}

export type SiteData = ReturnType<typeof derive>

export function derive(s: LiveStats) {
  return {
    syncedAt: s.generatedAt,
    leetcode: s.leetcode,
    totalMerged: s.totalMerged,
    totalOpen: s.totalOpen,
    stats: heroStats(s),
    aboutIntro: aboutIntro(s),
    aboutFocus: aboutFocus(s),
    highlights: highlights(s),
    experience: experienceList(s),
    oss: ossRepos(s),
  }
}

/** derive() applied to the build time snapshot. */
export const DEFAULTS: SiteData = derive(BAKED)

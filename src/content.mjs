// Single source of truth for every word on the site.
// Facts here come only from the verified portfolio brief. Do not add figures,
// dates, URLs, credentials, or claims that are not in that brief.
// Copy rules: no financial figures, no em dashes, no en dashes, no spaced hyphens.

export const site = {
  url: 'https://jannesester.github.io/My-Site/',
  basePath: '/My-Site/',
  lang: 'en-AU',
};

export const profile = {
  name: 'Jannes Esterhuysen',
  role: 'Senior operational leader and hands-on AI software builder',
  location: 'Perth, Western Australia',
  citizenship: 'Australian Citizen',
  github: 'https://github.com/JannesEster',
  githubLabel: 'github.com/JannesEster',
  positioning:
    'Building complex, secure software with AI across multiple industries, turning real-world operational problems into production tools fast.',
  summary:
    'Years on offshore oil and gas facilities, WA mining sites, industrial workshops, and high-volume live events, now building secure production software with AI. I listen to operators, turn paper sheets and bottlenecks into tools people actually use, and verify everything with strict automated tests before it ships.',
};

export const contact = {
  heading: 'Grab a coffee in Perth',
  intro:
    'If you lead operations, IT, or a business in energy, power, data centres, mining, oil and gas, transport, or industrial operations, I would value a coffee or lunch in Perth, or a quick call.',
  // Leave empty until a public contact address is chosen. When set, the
  // "Draft in your email app" button fills in the recipient automatically.
  email: '',
  emailSubject: 'Coffee in Perth',
  template: [
    'Hi Jannes,',
    '',
    "I'm [your name], [your role] at [company]. I saw your portfolio and would like to grab a coffee in Perth (or a quick call) to talk about [topic].",
    '',
    'A few times that suit me: [two or three options]',
    '',
    'Thanks,',
    '[your name]',
    '[best way to reach you]',
  ].join('\n'),
};

export const atAGlance = [
  { label: 'Based in', value: 'Perth, Western Australia (Australian Citizen)' },
  { label: 'Leadership', value: 'Led industrial workshop crews of up to 20 staff' },
  {
    label: 'Field experience',
    value: 'Offshore oil and gas (FIFO) on Varanus Island and STAG, plus WA mining sites',
  },
  { label: 'Safety systems', value: 'Permit to Work (PTW), JHA, JSA, and Take 5' },
  {
    label: 'Builds',
    value:
      'Offline-first mobile apps, customer portals, booking platforms, AI agent fleets, and compliance tooling',
  },
  {
    label: 'Verification',
    value: 'Strict pass/fail unit and end-to-end tests, security-first defaults, manual code review',
  },
];

export const pillars = [
  {
    title: 'Operations to software translation',
    body: 'Years working on offshore oil and gas facilities, WA mining sites, industrial workshops (leading crews up to 20 staff), and high-volume live events. I listen to non-technical operators and turn paper sheets and bottlenecks into software they actually use.',
  },
  {
    title: 'Fast, verified delivery with AI',
    body: 'I use AI coding agents and automation paired with strict pass/fail unit and end-to-end test suites, security-first defaults, and manual code review before anything reaches production.',
  },
  {
    title: 'Clear technical communication',
    body: 'I coach non-technical teams and teach mixed-skill cohorts to build working hardware and software from scratch.',
  },
];

export const categories = [
  { id: 'all', label: 'All' },
  { id: 'field-aviation', label: 'Field and Aviation' },
  { id: 'web-portals', label: 'Web and Portals' },
  { id: 'ai-automation', label: 'AI and Automation' },
];

export const caseStudies = [
  {
    id: 'restveld',
    title: 'Restveld',
    subtitle: 'Offline-first mobile app and cloud sync',
    sector: 'Livestock farming',
    categories: ['field-aviation', 'web-portals'],
    problem:
      'Cattle and small-stock farmers often manage grazing plans, herd moves, rainfall, and compliance records on paper in low-signal rural areas.',
    solution:
      "Built an offline-first mobile and web app with a recovery-based grazing planner, NamLITS statement reconciliation, Leaflet camp maps, and a fuel and vehicle log modelled directly from a pilot farmer's paper sheet.",
    safeguardsLabel: 'Security and verification',
    safeguards: [
      'Append-only local audit event log',
      'Farm-scoped backups and row-level isolation',
      'PBKDF2 password hashing and HttpOnly session cookies',
      '182 automated unit test files and Playwright end-to-end specs',
      'GitHub Actions CI for typecheck, lint, and tests',
    ],
    outcome: 'Praised in the livestock industry and live in production.',
    stack: ['Expo', 'React Native', 'SQLite', 'Leaflet', 'Cloudflare Pages', 'Cloudflare D1'],
    link: { href: 'https://restveld.com', label: 'Visit restveld.com' },
    cv: 'Offline-first mobile and web app (Expo, React Native, SQLite, Cloudflare D1 backup) with a grazing planner, NamLITS reconciliation, and a fuel log modelled on a pilot farmer\'s paper sheet. Audit log, row-level isolation, PBKDF2 hashing, 182 unit test files, Playwright specs, CI. Live in production.',
  },
  {
    id: 'aircraft-propeller-specialists',
    title: 'Aircraft Propeller Specialists',
    subtitle: 'Aviation compliance tooling',
    sector: 'Aviation',
    categories: ['field-aviation'],
    problem:
      'High-precision workshop inspection tracking for Hartzell and McCauley aircraft propellers, where manual checks carry tolerance risks.',
    solution:
      'Built a custom Excel and VBA blade measurement workbook with automated pass/fail minimum limit checks for Aircraft Propeller Specialists.',
    note: 'Underlying specifications and operational details remain strictly private.',
    stack: ['Excel', 'VBA'],
    cv: 'Excel and VBA blade measurement workbook with automated pass/fail minimum limit checks for Hartzell and McCauley propeller inspections. Specifications remain private.',
  },
  {
    id: 'stomp-sphere',
    title: 'Stomp Sphere',
    subtitle: 'Customer portal and interactive event systems',
    sector: 'Events and entertainment',
    categories: ['web-portals'],
    problem:
      'Needed a reliable self-service customer portal and custom live visual tooling for an interactive LED dance floor and screen hire business.',
    solution:
      'Built a React, TypeScript, and Express customer portal backed by Airtable on Render, alongside custom interactive LED floor effect plugins and show launchers.',
    safeguardsLabel: 'Security and verification',
    safeguards: [
      '256-bit random access tokens',
      'Server-only API credentials',
      'Strict input validation',
      'Sanitised server logs',
    ],
    outcome: 'Production portal actively supporting wedding and corporate event bookings.',
    stack: ['React', 'TypeScript', 'Express', 'Airtable', 'Render'],
    cv: 'React, TypeScript, and Express customer portal on Airtable and Render, plus interactive LED floor effect plugins and show launchers. 256-bit access tokens, server-only credentials, strict validation. Supports wedding and corporate bookings.',
  },
  {
    id: 'complete-dj',
    title: 'Complete DJ',
    subtitle: 'Booking and operations platform',
    sector: 'Events and entertainment',
    categories: ['web-portals'],
    problem:
      'Coordinating multi-section client event planners, meetings, email workflows, and live run sheets across high-volume events.',
    solution:
      'Built a Node.js and PostgreSQL booking hub with a 21-section client planner, Google Calendar, Meet, and Gmail integration, internal operational forms, and automated Python run-sheet PDF generation.',
    safeguardsLabel: 'Security and verification',
    safeguards: [
      'scrypt password hashing',
      'AES-256-GCM encryption for stored tokens',
      'Rate limiting',
      'Per-booking access controls',
      '141 passing automated tests',
    ],
    stack: ['Node.js', 'PostgreSQL', 'Python', 'Google Calendar', 'Google Meet', 'Gmail'],
    cv: 'Node.js and PostgreSQL booking hub with a 21-section client planner, Google Calendar, Meet, and Gmail integration, and automated Python run-sheet PDFs. scrypt hashing, AES-256-GCM token encryption, rate limiting, 141 passing tests.',
  },
  {
    id: 'ai-operations-fleet',
    title: 'Multi-Agent AI Operations Fleet',
    subtitle: 'Business automation',
    sector: 'Business operations',
    categories: ['ai-automation'],
    problem:
      'Repetitive inbox triage, scheduling, CRM hygiene, and reporting across multiple separate businesses, without risking cross-business data leaks.',
    solution:
      'Designed and deployed a fleet of 65 specialised AI agents and 91 reusable workflow skills.',
    safeguardsLabel: 'Safeguards',
    safeguards: [
      'Explicit human-in-the-loop approval gates',
      'Strict data isolation between businesses',
    ],
    stack: ['AI agents', 'Workflow skills', 'Human approval gates'],
    cv: 'Fleet of 65 specialised AI agents and 91 reusable workflow skills for inbox triage, scheduling, CRM hygiene, and reporting across separate businesses, with human approval gates and strict data isolation.',
  },
  {
    id: 'parametric-cad',
    title: '3D Printing and Parametric CAD',
    subtitle: 'Parametric 3D CAD and render automation',
    sector: 'Manufacturing and e-commerce',
    categories: ['ai-automation'],
    problem:
      'Repetitive manual CAD customisation and slow studio photography for custom 3D printed products.',
    solution:
      'Built OpenSCAD parametric generators with batch STL export, a Python bag and name tag generator, and an automated Blender photorealistic render pipeline.',
    stack: ['OpenSCAD', 'Python', 'Blender', 'STL'],
    cv: 'OpenSCAD parametric generators with batch STL export, a Python bag and name tag generator, and an automated Blender photorealistic render pipeline.',
  },
];

export const teaching = {
  title: 'Kinross College FPV Drone Program',
  place: 'Western Australia',
  dates: 'Sep to Dec 2026',
  summary:
    'Coached the school teacher weekly and taught mixed-skill high school students to solder, assemble, configure, and safely fly FPV drones.',
  points: [
    'Custom schematics and practice boards',
    'LiPo battery safety procedures',
    'Plain-English lesson plans',
  ],
};

export const career = [
  {
    role: 'Events Manager',
    org: 'Complete DJ',
    dates: 'Mid 2018 to Present',
    body: 'Operational management, client planning systems, team coordination, and internal software and automation delivery.',
  },
  {
    role: 'Workshop Supervisor',
    org: 'Corrosion Control Services',
    dates: '2015 to 2017',
    body: 'Led industrial workshop crews of up to 20 staff on quality-critical surface preparation and protective coating projects.',
  },
  {
    role: 'Events Manager and Lead DJ',
    org: 'Degraaf Entertainment',
    dates: '2007 to 2017',
    body: 'Event operations, client management, and crew coordination, including 2 years as Events Manager.',
  },
  {
    role: 'Offshore Oil and Gas (FIFO) and WA Mining Operations',
    org: '',
    dates: '',
    body: 'Worked on Varanus Island and STAG offshore facilities (Woodside approved specifications) plus MacMahon Mining, Orontide, and Action Mining sites.',
  },
];

export const safetySystems = ['Permit to Work (PTW)', 'JHA', 'JSA', 'Take 5'];

export const qualifications = [
  {
    name: 'Bachelor of Medical Science',
    issuer: 'Edith Cowan University',
    status: 'Commenced Jun 2018',
  },
  { name: 'Certificate III in Surface Preparation and Coating Application' },
  { name: 'Certificate III in Automotive Spray Painting' },
  { name: 'Certificate IV in Fitness' },
];

const defaultOrder = caseStudies.map((c) => c.id);

// Page configs. The home page is public. Every entry in `tailored` becomes an
// unlisted, noindex page at /for/<slug>/. To add a page for a specific
// company, copy an entry, change the slug, headline, callout, and order.
export const pages = {
  home: {
    eyebrow: 'Perth, Western Australia',
    headline: 'Senior operational leader and hands-on AI software builder',
    lead: profile.positioning,
    callout: null,
    order: defaultOrder,
  },
  tailored: [
    {
      slug: 'energy',
      title: 'Energy, power, and oil and gas',
      eyebrow: 'For energy, power, data centre, and oil and gas teams',
      headline: 'Hands-on AI software builder with offshore oil and gas experience',
      lead: profile.positioning,
      callout: {
        heading: 'Why this is relevant to energy and power operations',
        points: [
          'Offshore oil and gas (FIFO) on Varanus Island and STAG facilities (Woodside approved specifications).',
          'Works inside Permit to Work (PTW), JHA, JSA, and Take 5 safety systems.',
          'Turns paper sheets and operational bottlenecks into software that operators actually use.',
          'Security-first builds verified by strict pass/fail unit and end-to-end test suites before anything reaches production.',
        ],
      },
      order: [
        'ai-operations-fleet',
        'aircraft-propeller-specialists',
        'restveld',
        'complete-dj',
        'stomp-sphere',
        'parametric-cad',
      ],
    },
    {
      slug: 'mining',
      title: 'Mining and industrial operations',
      eyebrow: 'For WA mining and industrial operations teams',
      headline: 'Hands-on AI software builder with WA mining and industrial experience',
      lead: profile.positioning,
      callout: {
        heading: 'Why this is relevant to mining and industrial operations',
        points: [
          'Worked on MacMahon Mining, Orontide, and Action Mining sites in Western Australia.',
          'Led industrial workshop crews of up to 20 staff on quality-critical surface preparation and protective coating projects.',
          'Works inside Permit to Work (PTW), JHA, JSA, and Take 5 safety systems.',
          'Builds offline-first software for low-signal environments, proven in production on Restveld.',
        ],
      },
      order: [
        'restveld',
        'aircraft-propeller-specialists',
        'ai-operations-fleet',
        'complete-dj',
        'stomp-sphere',
        'parametric-cad',
      ],
    },
  ],
};

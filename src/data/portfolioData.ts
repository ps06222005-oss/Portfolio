import type {
  PortfolioProfile,
  ProjectEntry,
  SoftwareLayerId,
  TechnicalModuleMeta,
  TimelineStageMeta,
  WorkspaceModuleMeta,
} from '../types';

export const TIMELINE_STAGES: TimelineStageMeta[] = [
  { id: 'reveal', index: 0, label: 'Processor Reveal', start: 0.0, end: 0.15, beatWord: 'IDEA.' },
  { id: 'explode', index: 1, label: 'Exploded Architecture', start: 0.15, end: 0.35, beatWord: 'INTERFACE.' },
  { id: 'entry', index: 2, label: 'Core Entry', start: 0.35, end: 0.55, beatWord: 'ARCHITECTURE.' },
  { id: 'transform', index: 3, label: 'System Synthesis', start: 0.55, end: 0.8, beatWord: 'INTELLIGENCE.' },
  { id: 'workspace', index: 4, label: 'Developer Workspace', start: 0.8, end: 1.0, beatWord: 'CREATION.' },
];

export const KINETIC_BEATS: string[] = [
  'IDEA.',
  'INTERFACE.',
  'ARCHITECTURE.',
  'INTELLIGENCE.',
  'CREATION.',
];

export interface SoftwareLayerMeta {
  id: SoftwareLayerId;
  index: string;
  label: string;
  role: string;
  accent: 'cyan' | 'violet' | 'copper';
}

export const SOFTWARE_LAYERS: SoftwareLayerMeta[] = [
  {
    id: 'ui',
    index: '01',
    label: 'User Interface',
    role: 'React, Tailwind CSS, responsive layouts & interactive 3D craft',
    accent: 'cyan',
  },
  {
    id: 'logic',
    index: '02',
    label: 'Application Logic',
    role: 'TypeScript, JavaScript, state orchestration & real-time sync',
    accent: 'cyan',
  },
  {
    id: 'backend',
    index: '03',
    label: 'Backend',
    role: 'Node.js, Express, Socket.IO & structured service flows',
    accent: 'copper',
  },
  {
    id: 'api',
    index: '04',
    label: 'APIs',
    role: 'REST APIs, WebSockets, YouTube IFrame API & Zod validation',
    accent: 'violet',
  },
  {
    id: 'database',
    index: '05',
    label: 'Data & Storage',
    role: 'CSV datasets, preprocessing pipelines & app state models',
    accent: 'copper',
  },
  {
    id: 'ai',
    index: '06',
    label: 'AI & Machine Learning',
    role: 'Python, Scikit-learn, NumPy, Pandas, KNN & model evaluation',
    accent: 'violet',
  },
];

export const TECHNICAL_MODULES: TechnicalModuleMeta[] = [
  {
    id: 'programming',
    index: '01',
    label: 'Programming',
    role: 'Languages used directly across documented web, voice, and machine learning projects.',
    genuineSkills: ['Python', 'JavaScript', 'TypeScript'],
    accent: 'blue',
  },
  {
    id: 'frontend',
    index: '02',
    label: 'Frontend',
    role: 'Modern browser interfaces built with component architecture and utility-first styling.',
    genuineSkills: ['React', 'HTML', 'CSS', 'Tailwind CSS'],
    accent: 'cyan',
  },
  {
    id: 'logic',
    index: '03',
    label: 'App Logic',
    role: 'Synchronized state management, role-based access, and voice-first user workflows.',
    genuineSkills: ['State Sync', 'Zod Validation', 'Voice Fallbacks'],
    accent: 'blue',
  },
  {
    id: 'backend',
    index: '04',
    label: 'Backend',
    role: 'Real-time communication and server foundations powering watch-party and app flows.',
    genuineSkills: ['Node.js', 'Express', 'Socket.IO'],
    accent: 'violet',
  },
  {
    id: 'api',
    index: '05',
    label: 'APIs',
    role: 'Structured contracts connecting interfaces, WebSockets, and media services.',
    genuineSkills: ['REST APIs', 'WebSockets', 'YouTube IFrame API'],
    accent: 'cyan',
  },
  {
    id: 'database',
    index: '06',
    label: 'Workflow & Data',
    role: 'Dataset preparation, repository management, and fast Vite build tooling.',
    genuineSkills: ['Git', 'GitHub', 'Vite', 'Data Preprocessing'],
    accent: 'violet',
  },
  {
    id: 'ai',
    index: '07',
    label: 'AI & ML',
    role: 'Foundational machine learning and plotting libraries used in the Decodelabs project.',
    genuineSkills: ['Scikit-learn', 'NumPy', 'Pandas', 'KNN', 'Matplotlib', 'Seaborn'],
    accent: 'cyan',
  },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'onlinestream',
    index: '01',
    name: 'OnlineStream',
    tier: 'featured',
    category: 'Real-Time Web Application',
    engineeringQuestion: 'How does someone who joins late catch up?',
    summary:
      'A real-time synchronized YouTube watch-party application where users create rooms, invite participants, and watch videos together.',
    overview:
      'Built around low-latency WebSocket coordination, OnlineStream keeps video playback aligned across connected viewers with late-join recovery, structured role permissions, and smooth host transfers.',
    visualLabel: 'CONCEPTUAL VISUALIZATION · NOT A LIVE SCREENSHOT',
    visualDirection:
      'Synchronized desktop media screens connected by animated WebSocket signal pathways.',
    deviceForm: 'desktop-network',
    accentHex: '#22d3ee',
    secondaryHex: '#6366f1',
    features: [
      'Room creation and invite codes',
      'Real-time playback synchronization',
      'WebSocket communication via Socket.IO',
      'Late-join and reconnect synchronization',
      'Role-based access control',
      'Host transfer workflow',
      'Live participant roster',
    ],
    stack: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'Socket.IO',
      'Zod',
      'YouTube IFrame API',
    ],
    repoUrl: 'https://github.com/ps06222005-oss/onlinestream',
    repoSlug: 'ps06222005-oss/onlinestream',
    liveUrl: null,
  },
  {
    id: 'gridshield',
    index: '02',
    name: 'GRIDSHIELD AI',
    tier: 'featured',
    category: 'Sustainability App · HackCult ’26',
    context: 'HackCult ’26 project addressing a green energy and sustainability problem statement.',
    statusNote: 'Documented as demo-ready; production deployment is pending.',
    summary:
      'A sustainability-focused citizen engagement application inspired by Mission LiFE to turn everyday eco-friendly actions into trackable habits.',
    overview:
      'Created for HackCult ’26, GRIDSHIELD AI encourages sustainable habits through daily tasks, reward streaks, community rankings, and concise environmental learning flows.',
    visualLabel: 'CONCEPTUAL VISUALIZATION · DEMO PROTOTYPE',
    visualDirection:
      'Interactive energy grid nodes, emerald data pathways, and sustainability indicator panels.',
    deviceForm: 'energy-grid',
    accentHex: '#10b981',
    secondaryHex: '#22d3ee',
    features: [
      'Daily eco-friendly tasks',
      'Reward points system',
      'Habit tracking dashboard',
      'Streaks and milestones',
      'Community leaderboard',
      'Sustainability learning modules',
    ],
    stack: ['Green Energy Concept', 'Citizen Engagement UX', 'Habit Loops', 'Mission LiFE'],
    repoUrl: 'https://github.com/ps06222005-oss/Project---Gridshield-',
    repoSlug: 'ps06222005-oss/Project---Gridshield-',
    liveUrl: null,
  },
  {
    id: 'voicecare',
    index: '03',
    name: 'VoiceCare',
    tier: 'featured',
    category: 'Voice-First Healthcare PWA',
    context: 'Scaler × Wispr Flow Voice-First Hackathon for India (Healthcare Theme).',
    statusNote: 'Hackathon application prototype — not a clinically validated medical product.',
    summary:
      'A voice-first medication management Progressive Web App designed to improve accessibility for elderly users and caregivers.',
    overview:
      'Designed with multilingual accessibility in mind, VoiceCare guides users through medicine entry and reminders via English, Hindi, and Hinglish voice flows paired with safety confirmations and manual fallback.',
    visualLabel: 'CONCEPTUAL VISUALIZATION · HACKATHON PROTOTYPE',
    visualDirection:
      'Accessible portrait mobile interface accompanied by animated multilingual voice waveforms.',
    deviceForm: 'mobile-voice',
    accentHex: '#d98a52',
    secondaryHex: '#22d3ee',
    features: [
      'English, Hindi, and Hinglish voice interaction',
      'Medicine entry and confirmation',
      'Safety confirmation cards',
      'Medicine inventory tracking',
      'Reminder workflow',
      'Consent-based caregiver summaries',
      'Manual interaction fallback',
    ],
    stack: ['PWA', 'Voice-First UX', 'Multilingual Flows', 'Accessibility Design'],
    repoUrl: 'https://github.com/ps06222005-oss/voicecare',
    repoSlug: 'ps06222005-oss/voicecare',
    liveUrl: null,
  },
  {
    id: 'decodelabs',
    index: '04',
    name: 'Decodelabs Internship',
    tier: 'featured',
    category: 'Machine Learning · Internship Project',
    context: 'Documented Decodelabs internship repository.',
    statusNote:
      'Built on the educational Iris dataset — demonstrates ML workflow fundamentals rather than production-scale performance.',
    summary:
      'Iris Flower Classification implemented using K-Nearest Neighbors (KNN) with complete preprocessing, scaling, evaluation, and confusion matrix visualization.',
    overview:
      'Documents a clean, reproducible supervised learning pipeline in Python—from loading and scaling the Iris dataset through KNN classification and visual error analysis.',
    visualLabel: 'CONCEPTUAL VISUALIZATION · EDUCATIONAL DATASET',
    visualDirection:
      'Animated machine learning pipeline connecting feature scaling, KNN classification, and confusion matrix nodes.',
    deviceForm: 'ml-pipeline',
    accentHex: '#a855f7',
    secondaryHex: '#38bdf8',
    features: [
      'Dataset loading & exploratory checks',
      'Data preprocessing & feature scaling',
      'Train-test split evaluation',
      'K-Nearest Neighbors (KNN) classification',
      'Confusion matrix visualization',
    ],
    workflow: [
      'Dataset Loading',
      'Data Preprocessing',
      'Train-Test Split',
      'Feature Scaling',
      'KNN Classification',
      'Model Evaluation',
      'Confusion Matrix',
    ],
    stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Scikit-learn'],
    repoUrl: 'https://github.com/ps06222005-oss/Decodelabs-internship',
    repoSlug: 'ps06222005-oss/Decodelabs-internship',
    liveUrl: null,
  },
  {
    id: 'jarvis',
    index: '05',
    name: 'Jarvis Voice Assistant',
    tier: 'secondary',
    category: 'Secondary Learning Project · Python',
    summary: 'A Python-based voice assistant mini-project created while exploring voice scripting and automation basics.',
    overview:
      'An early secondary mini-project experimenting with Python voice interaction concepts. Kept scoped honestly to the documented repository description without inventing extra features.',
    visualLabel: 'CONCEPTUAL VISUALIZATION · MINI-PROJECT',
    visualDirection: 'Minimal software terminal paired with quiet reactive voice waveform bars.',
    deviceForm: 'terminal-voice',
    accentHex: '#94a3b8',
    secondaryHex: '#22d3ee',
    features: ['Python voice assistant mini-project', 'Explored basic voice interaction workflow'],
    stack: ['Python'],
    repoUrl: 'https://github.com/ps06222005-oss/Jarvis-voice-assistant-',
    repoSlug: 'ps06222005-oss/Jarvis-voice-assistant-',
    liveUrl: null,
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.tier === 'featured');
export const SECONDARY_PROJECTS = PROJECTS.filter((p) => p.tier === 'secondary');

export const WORKSPACE_MODULES: WorkspaceModuleMeta[] = [
  {
    id: 'creative',
    label: 'Creative World',
    world: 'Creative',
    summary: 'Warm porcelain design lab exploring UI wireframes, components, and product thinking.',
    targetSection: 'core',
    targetView: 'creative',
    accent: 'copper',
  },
  {
    id: 'technical',
    label: 'Technical World',
    world: 'Technical',
    summary: 'Interactive software stack featuring verified languages, web frameworks, and ML tools.',
    targetSection: 'skills',
    targetView: 'technical',
    accent: 'cyan',
  },
  {
    id: 'applications',
    label: 'Applications',
    world: 'Core',
    summary: 'Spatial exhibition showcasing OnlineStream, GRIDSHIELD AI, VoiceCare, Decodelabs, and Jarvis.',
    targetSection: 'work',
    targetView: 'applications',
    accent: 'cyan',
  },
  {
    id: 'capabilities',
    label: 'Capabilities',
    world: 'Technical',
    summary: 'Project-verified technologies separated clearly from ongoing learning interests.',
    targetSection: 'skills',
    targetView: 'capabilities',
    accent: 'copper',
  },
  {
    id: 'intelligence',
    label: 'Intelligence Core',
    world: 'Technical',
    summary: 'Visual sculpture representing undergraduate B.Tech CSE (AI & ML) exploration.',
    targetSection: 'about',
    targetView: 'intelligence',
    accent: 'violet',
  },
  {
    id: 'journey',
    label: 'Learning Journey',
    world: 'Core',
    summary: 'B.Tech CSE (AI & ML), Decodelabs internship repository, and hackathon projects.',
    targetSection: 'journey',
    targetView: 'journey',
    accent: 'cyan',
  },
  {
    id: 'contact',
    label: 'Contact',
    world: 'Core',
    summary: 'Verified GitHub and LinkedIn links for internships and collaboration.',
    targetSection: 'contact',
    targetView: 'contact',
    accent: 'copper',
  },
];

export const PORTFOLIO_DATA: PortfolioProfile = {
  name: 'Prince Chauhan',
  monogram: 'PC',
  role: 'Aspiring Application Developer | CSE (AI & ML) Student',
  degree: 'B.Tech Computer Science and Engineering (Artificial Intelligence and Machine Learning)',
  university: 'Sunderdeep Global University',
  academicPeriod: '2024–2028',
  tagline: 'Building Apps. Exploring Possibilities.',
  concept: 'Enter the Application Core',
  secondaryConcept: 'Two Worlds. One Creator.',
  sequenceWords: ['IDEA.', 'INTERFACE.', 'ARCHITECTURE.', 'INTELLIGENCE.', 'CREATION.'],
  introParagraphs: [
    'I am a Computer Science and Engineering student specializing in AI and Machine Learning, exploring application development through practical projects, software engineering, and creative technology.',
    'I enjoy transforming ideas into useful digital experiences while continuously improving my technical knowledge.',
  ],
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/ps06222005-oss',
      handle: 'ps06222005-oss',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/prince-chauhan-3418a3288',
      handle: 'prince-chauhan-3418a3288',
    },
    {
      id: 'portfolio',
      label: 'Public Portfolio',
      url: 'https://ps06222005-oss.github.io/',
      handle: 'ps06222005-oss.github.io',
    },
  ],
  // Set to a real hosted or bundled PDF path only when supplied.
  resumePdfUrl: null,
  // Set only when an approved public email address is provided.
  contactEmail: null,
  capabilities: [
    {
      id: 'programming',
      title: 'Programming',
      summary: 'Core languages used across web applications, voice experiments, and ML scripts.',
      items: ['Python', 'JavaScript', 'TypeScript'],
      basis: 'project',
    },
    {
      id: 'frontend',
      title: 'Frontend',
      summary: 'Accessible, responsive interfaces built with modern component workflows.',
      items: ['React', 'HTML', 'CSS', 'Tailwind CSS'],
      basis: 'project',
    },
    {
      id: 'backend',
      title: 'Backend & Communication',
      summary: 'Server routing, input validation, and synchronized real-time messaging.',
      items: ['Node.js', 'Express', 'Socket.IO', 'REST APIs'],
      basis: 'project',
    },
    {
      id: 'ai-ml',
      title: 'AI / ML',
      summary: 'Foundational machine learning workflows documented in the Decodelabs repository.',
      items: [
        'Scikit-learn',
        'NumPy',
        'Pandas',
        'KNN',
        'Data Preprocessing',
        'Model Evaluation',
      ],
      basis: 'project',
    },
    {
      id: 'visualization',
      title: 'Visualization',
      summary: 'Exploratory plotting and confusion-matrix inspection for ML datasets.',
      items: ['Matplotlib', 'Seaborn'],
      basis: 'project',
    },
    {
      id: 'workflow',
      title: 'Developer Workflow',
      summary: 'Version control, repository collaboration, and fast frontend bundling.',
      items: ['Git', 'GitHub', 'Vite'],
      basis: 'project',
    },
  ],
  learningInterests: [
    'Interactive 3D & WebXR Interfaces',
    'Production Deployment & Cloud Architecture',
    'Accessible Voice-First Design Systems',
    'Applied Machine Learning Evaluation',
  ],
  journey: [
    {
      period: '2024–2028',
      kind: 'Education',
      title: 'B.Tech CSE (AI & ML)',
      organization: 'Sunderdeep Global University',
      description:
        'Undergraduate degree focused on computer science fundamentals, artificial intelligence, and machine learning.',
    },
    {
      period: 'Repository',
      kind: 'Internship',
      title: 'Decodelabs Internship — Iris Flower Classification',
      organization: 'Decodelabs',
      description:
        'Documented K-Nearest Neighbors (KNN) machine learning workflow covering preprocessing, feature scaling, evaluation, and confusion matrix plotting.',
      repoUrl: 'https://github.com/ps06222005-oss/Decodelabs-internship',
    },
    {
      period: 'HackCult ’26',
      kind: 'Hackathon',
      title: 'GRIDSHIELD AI',
      organization: 'Green Energy & Sustainability Track',
      description:
        'Demo-ready citizen engagement prototype inspired by Mission LiFE with daily eco-tasks, streaks, points, and sustainability learning.',
      repoUrl: 'https://github.com/ps06222005-oss/Project---Gridshield-',
    },
    {
      period: 'Hackathon',
      kind: 'Hackathon',
      title: 'VoiceCare',
      organization: 'Scaler × Wispr Flow Voice-First Hackathon for India',
      description:
        'Healthcare-theme prototype exploring English, Hindi, and Hinglish voice-first medication tracking with caregiver summaries and manual fallback.',
      repoUrl: 'https://github.com/ps06222005-oss/voicecare',
    },
  ],
  projects: PROJECTS,
};

export type ThemeMode = 'dark' | 'light';

export type QualityMode = 'auto' | 'low' | 'high';

export type SectionId = 'home' | 'work' | 'about' | 'skills' | 'journey' | 'contact';

export type ExperienceMode = 'portfolio' | 'core' | 'workspace';

export type WorkspaceView =
  | 'overview'
  | 'creative'
  | 'technical'
  | 'merge'
  | 'applications'
  | 'intelligence'
  | 'capabilities'
  | 'journey'
  | 'contact';

export type CameraPreset = 'gateway' | 'exploded' | 'die' | 'angle';

export type CinematicStageId =
  | 'reveal'
  | 'explode'
  | 'entry'
  | 'transform'
  | 'workspace';

export type SoftwareLayerId =
  | 'ui'
  | 'logic'
  | 'backend'
  | 'api'
  | 'database'
  | 'ai';

export type TechnicalModuleId =
  | 'programming'
  | 'frontend'
  | 'logic'
  | 'backend'
  | 'api'
  | 'database'
  | 'ai';

export type WorkspaceModuleId =
  | 'creative'
  | 'technical'
  | 'applications'
  | 'capabilities'
  | 'intelligence'
  | 'journey'
  | 'contact';

export type ProjectId =
  | 'onlinestream'
  | 'gridshield'
  | 'voicecare'
  | 'decodelabs'
  | 'jarvis';

export type ProjectTier = 'featured' | 'secondary';

export type ProjectDeviceForm =
  | 'desktop-network'
  | 'energy-grid'
  | 'mobile-voice'
  | 'ml-pipeline'
  | 'terminal-voice';

export interface TechnicalModuleMeta {
  id: TechnicalModuleId;
  index: string;
  label: string;
  role: string;
  genuineSkills: string[];
  accent: 'cyan' | 'violet' | 'blue';
}

export interface SocialLink {
  id: 'github' | 'linkedin' | 'portfolio';
  label: string;
  url: string;
  handle: string;
}

export interface CapabilityGroup {
  id: string;
  title: string;
  summary: string;
  items: string[];
  basis: 'project' | 'learning';
}

export interface JourneyMilestone {
  period: string;
  kind: 'Education' | 'Internship' | 'Hackathon' | 'Direction';
  title: string;
  organization: string;
  description: string;
  repoUrl?: string;
}

export interface ProjectEntry {
  id: ProjectId;
  index: string;
  name: string;
  tier: ProjectTier;
  category: string;
  context?: string;
  statusNote?: string;
  engineeringQuestion?: string;
  summary: string;
  overview: string;
  visualLabel: string;
  visualDirection: string;
  deviceForm: ProjectDeviceForm;
  accentHex: string;
  secondaryHex: string;
  features: string[];
  workflow?: string[];
  stack: string[];
  repoUrl: string;
  repoSlug: string;
  liveUrl?: string | null;
}

export interface GitHubRepoStats {
  language: string | null;
  stars: number;
  updatedAt: string;
}

export interface WorkspaceModuleMeta {
  id: WorkspaceModuleId;
  label: string;
  world: 'Creative' | 'Technical' | 'Core';
  summary: string;
  targetSection: SectionId | 'core';
  targetView: WorkspaceView;
  accent: 'cyan' | 'violet' | 'copper';
}

export interface PortfolioProfile {
  name: string;
  monogram: string;
  role: string;
  degree: string;
  university: string;
  academicPeriod: string;
  tagline: string;
  concept: string;
  secondaryConcept: string;
  sequenceWords: string[];
  introParagraphs: string[];
  socials: SocialLink[];
  resumePdfUrl: string | null;
  contactEmail: string | null;
  capabilities: CapabilityGroup[];
  learningInterests: string[];
  journey: JourneyMilestone[];
  projects: ProjectEntry[];
}

export interface TimelineStageMeta {
  id: CinematicStageId;
  index: number;
  label: string;
  start: number;
  end: number;
  beatWord: string;
}

export interface TimelineSnapshot {
  progress: number;
  stage: CinematicStageId;
  stageLabel: string;
  stageIndex: number;
  wordIndex: number;
  heroOpacity: number;
  beatsOpacity: number;
  architectureOpacity: number;
  workspaceOpacity: number;
  activeLayerIndex: number;
  autoPlaying: boolean;
}

export interface CoreStateSnapshot {
  theme: ThemeMode;
  mode: ExperienceMode;
  workspaceView: WorkspaceView;
  quality: QualityMode;
  explodeAmount: number;
  scrollProgress: number;
  cameraPreset: CameraPreset;
  xrSupported: boolean;
  xrSupportChecked: boolean;
  webglError: string | null;
}

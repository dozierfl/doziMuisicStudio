import type {
  CreativeAssetVersion,
  SongProject,
  VersionedCreativeAsset,
} from "../../types/songProject";
import { createEmptyCreativeAsset } from "../../types/songProject";
import { createEmptyVoiceAsset, type VoiceAsset } from "../../types/voice";
import { createEmptyMusicAsset, type MusicAsset } from "../../types/music";

const PROJECTS_STORAGE_KEY = "dozi-song-projects-v1";
const CURRENT_PROJECT_ID_KEY = "dozi-current-project-id-v1";
const LEGACY_PROJECT_KEY = "dozi-current-project-v1";

interface LegacySongVersion {
  id: number;
  label: string;
  response: string;
}

interface LegacySongProject {
  id: string;
  title: string;
  songIdea: string;
  response: string;
  versions: LegacySongVersion[];
  activeVersionId: number | null;
  createdAt: string;
  updatedAt: string;
}

type PreMusicSongProject = Omit<SongProject, "music">;
type PreVoiceSongProject = Omit<PreMusicSongProject, "voice">;
type PreArrangementSongProject = Omit<PreVoiceSongProject, "arrangement">;
type PreChordsSongProject = Omit<PreArrangementSongProject, "chords">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isValidVersion(value: unknown): value is CreativeAssetVersion {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    Number.isFinite(value.id) &&
    typeof value.label === "string" &&
    typeof value.content === "string"
  );
}

function isValidAsset(value: unknown): value is VersionedCreativeAsset {
  if (!isRecord(value) || !Array.isArray(value.versions)) {
    return false;
  }

  return (
    (value.currentVersionId === null ||
      (typeof value.currentVersionId === "number" &&
        Number.isFinite(value.currentVersionId))) &&
    value.versions.every(isValidVersion)
  );
}

function isValidVoiceAsset(value: unknown): value is VoiceAsset {
  if (!isRecord(value) || !Array.isArray(value.versions)) return false;
  return (
    (value.currentVersionId === null || typeof value.currentVersionId === "number") &&
    value.versions.every((version) =>
      isRecord(version) &&
      typeof version.id === "number" &&
      typeof version.label === "string" &&
      typeof version.voiceId === "string" &&
      typeof version.audioDataUrl === "string" &&
      typeof version.mimeType === "string",
    )
  );
}

function isValidMusicAsset(value: unknown): value is MusicAsset {
  if (!isRecord(value) || !Array.isArray(value.versions)) return false;
  return (
    (value.currentVersionId === null || typeof value.currentVersionId === "number") &&
    value.versions.every((version) => isRecord(version) && typeof version.id === "number" && typeof version.taskId === "string" && typeof version.audioUrl === "string" && typeof version.mode === "string")
  );
}

function isValidProject(value: unknown): value is SongProject {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.songIdea === "string" &&
    isValidAsset(value.concept) &&
    isValidAsset(value.lyrics) &&
    isValidAsset(value.chords) &&
    isValidAsset(value.arrangement) &&
    isValidVoiceAsset(value.voice) &&
    isValidMusicAsset(value.music) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isPreMusicProject(value: unknown): value is PreMusicSongProject {
  if (!isRecord(value)) return false;
  return !('music' in value) && typeof value.id === "string" && typeof value.title === "string" && typeof value.songIdea === "string" && isValidAsset(value.concept) && isValidAsset(value.lyrics) && isValidAsset(value.chords) && isValidAsset(value.arrangement) && isValidVoiceAsset(value.voice) && typeof value.createdAt === "string" && typeof value.updatedAt === "string";
}

function isPreVoiceProject(value: unknown): value is PreVoiceSongProject {
  if (!isRecord(value)) return false;
  return (
    !("voice" in value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.songIdea === "string" &&
    isValidAsset(value.concept) &&
    isValidAsset(value.lyrics) &&
    isValidAsset(value.chords) &&
    isValidAsset(value.arrangement) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isPreArrangementProject(
  value: unknown,
): value is PreArrangementSongProject {
  if (!isRecord(value)) return false;

  return (
    !("arrangement" in value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.songIdea === "string" &&
    isValidAsset(value.concept) &&
    isValidAsset(value.lyrics) &&
    isValidAsset(value.chords) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isPreChordsProject(value: unknown): value is PreChordsSongProject {
  if (!isRecord(value)) {
    return false;
  }

  return (
    !("chords" in value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.songIdea === "string" &&
    isValidAsset(value.concept) &&
    isValidAsset(value.lyrics) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isLegacyVersion(value: unknown): value is LegacySongVersion {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    Number.isFinite(value.id) &&
    typeof value.label === "string" &&
    typeof value.response === "string"
  );
}

function isLegacyProject(value: unknown): value is LegacySongProject {
  if (!isRecord(value) || !Array.isArray(value.versions)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.songIdea === "string" &&
    typeof value.response === "string" &&
    value.versions.every(isLegacyVersion) &&
    (value.activeVersionId === null ||
      (typeof value.activeVersionId === "number" &&
        Number.isFinite(value.activeVersionId))) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function migrateLegacyConcept(
  project: LegacySongProject,
): VersionedCreativeAsset {
  const versions = project.versions.map((version) => ({
    id: version.id,
    label: version.label,
    content: version.response,
  }));

  if (!project.response) {
    return {
      currentVersionId: null,
      versions,
    };
  }

  const activeVersion = versions.find(
    (version) => version.id === project.activeVersionId,
  );

  if (activeVersion?.content === project.response) {
    return {
      currentVersionId: activeVersion.id,
      versions,
    };
  }

  const matchingVersion = versions.find(
    (version) => version.content === project.response,
  );

  if (matchingVersion) {
    return {
      currentVersionId: matchingVersion.id,
      versions,
    };
  }

  const migratedVersion: CreativeAssetVersion = {
    id:
      versions.reduce(
        (highestId, version) => Math.max(highestId, version.id),
        0,
      ) + 1,
    label: versions.length === 0 ? "Original" : "Migrated current version",
    content: project.response,
  };

  return {
    currentVersionId: migratedVersion.id,
    versions: [...versions, migratedVersion],
  };
}

function migrateProject(value: unknown): SongProject | null {
  if (isValidProject(value)) {
    return value;
  }

  if (isPreMusicProject(value)) {
    return { ...value, music: createEmptyMusicAsset() };
  }

  if (isPreVoiceProject(value)) {
    return { ...value, voice: createEmptyVoiceAsset(), music: createEmptyMusicAsset() };
  }

  if (isPreArrangementProject(value)) {
    return { ...value, arrangement: createEmptyCreativeAsset(), voice: createEmptyVoiceAsset(), music: createEmptyMusicAsset() };
  }

  if (isPreChordsProject(value)) {
    return {
      ...value,
      chords: createEmptyCreativeAsset(),
      arrangement: createEmptyCreativeAsset(),
      voice: createEmptyVoiceAsset(),
      music: createEmptyMusicAsset(),
    };
  }

  if (!isLegacyProject(value)) {
    return null;
  }

  return {
    id: value.id,
    title: value.title,
    songIdea: value.songIdea,
    concept: migrateLegacyConcept(value),
    lyrics: createEmptyCreativeAsset(),
    chords: createEmptyCreativeAsset(),
    arrangement: createEmptyCreativeAsset(),
    voice: createEmptyVoiceAsset(),
    music: createEmptyMusicAsset(),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

function sortProjects(projects: SongProject[]) {
  return [...projects].sort((firstProject, secondProject) => {
    const firstTime = new Date(firstProject.updatedAt).getTime();
    const secondTime = new Date(secondProject.updatedAt).getTime();

    return secondTime - firstTime;
  });
}

function storeProjects(projects: SongProject[]) {
  window.localStorage.setItem(
    PROJECTS_STORAGE_KEY,
    JSON.stringify(projects),
  );
}

function migrateLegacyProject() {
  if (typeof window === "undefined") {
    return;
  }

  const existingProjects = window.localStorage.getItem(
    PROJECTS_STORAGE_KEY,
  );

  if (existingProjects) {
    return;
  }

  const legacyValue = window.localStorage.getItem(LEGACY_PROJECT_KEY);

  if (!legacyValue) {
    return;
  }

  try {
    const legacyProject = migrateProject(JSON.parse(legacyValue) as unknown);

    if (!legacyProject) {
      return;
    }

    storeProjects([legacyProject]);
    setCurrentProjectId(legacyProject.id);
    window.localStorage.removeItem(LEGACY_PROJECT_KEY);
  } catch (error) {
    console.error("Failed to migrate the previous Dozi project:", error);
  }
}

export function loadSongProjects(): SongProject[] {
  if (typeof window === "undefined") {
    return [];
  }

  migrateLegacyProject();

  try {
    const savedProjects = window.localStorage.getItem(
      PROJECTS_STORAGE_KEY,
    );

    if (!savedProjects) {
      return [];
    }

    const parsedProjects = JSON.parse(savedProjects) as unknown;

    if (!Array.isArray(parsedProjects)) {
      return [];
    }

    const migratedProjects = sortProjects(
      parsedProjects
        .map(migrateProject)
        .filter((project): project is SongProject => project !== null),
    );

    storeProjects(migratedProjects);

    return migratedProjects;
  } catch (error) {
    console.error("Failed to load Dozi projects:", error);
    return [];
  }
}

export function loadSongProject(
  requestedProjectId?: string | null,
): SongProject | null {
  const projects = loadSongProjects();

  const projectId =
    requestedProjectId?.trim() || getCurrentProjectId();

  if (projectId) {
    const matchingProject = projects.find(
      (project) => project.id === projectId,
    );

    if (matchingProject) {
      setCurrentProjectId(matchingProject.id);
      return matchingProject;
    }
  }

  const mostRecentProject = projects[0];

  if (mostRecentProject) {
    setCurrentProjectId(mostRecentProject.id);
    return mostRecentProject;
  }

  return null;
}

export function saveSongProject(project: SongProject) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const projects = loadSongProjects();
    const existingIndex = projects.findIndex(
      (savedProject) => savedProject.id === project.id,
    );

    const updatedProjects =
      existingIndex >= 0
        ? projects.map((savedProject) =>
            savedProject.id === project.id ? project : savedProject,
          )
        : [...projects, project];

    storeProjects(sortProjects(updatedProjects));
    setCurrentProjectId(project.id);
  } catch (error) {
    console.error("Failed to save the Dozi project:", error);
  }
}

export function deleteSongProject(projectId: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const remainingProjects = loadSongProjects().filter(
      (project) => project.id !== projectId,
    );

    storeProjects(remainingProjects);

    const currentProjectId = getCurrentProjectId();

    if (currentProjectId === projectId) {
      const nextProject = remainingProjects[0];

      if (nextProject) {
        setCurrentProjectId(nextProject.id);
      } else {
        window.localStorage.removeItem(CURRENT_PROJECT_ID_KEY);
      }
    }
  } catch (error) {
    console.error("Failed to delete the Dozi project:", error);
  }
}

export function getCurrentProjectId() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(CURRENT_PROJECT_ID_KEY);
}

export function setCurrentProjectId(projectId: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    CURRENT_PROJECT_ID_KEY,
    projectId,
  );
}

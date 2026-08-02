import type { SongProject } from "../../types/songProject";

const PROJECTS_STORAGE_KEY = "dozi-song-projects-v1";
const CURRENT_PROJECT_ID_KEY = "dozi-current-project-id-v1";
const LEGACY_PROJECT_KEY = "dozi-current-project-v1";

function isValidProject(value: unknown): value is SongProject {
  if (!value || typeof value !== "object") {
    return false;
  }

  const project = value as Partial<SongProject>;

  return (
    typeof project.id === "string" &&
    typeof project.title === "string" &&
    typeof project.songIdea === "string" &&
    typeof project.response === "string" &&
    Array.isArray(project.versions) &&
    typeof project.createdAt === "string" &&
    typeof project.updatedAt === "string"
  );
}

function sortProjects(projects: SongProject[]) {
  return [...projects].sort((firstProject, secondProject) => {
    const firstTime = new Date(firstProject.updatedAt).getTime();
    const secondTime = new Date(secondProject.updatedAt).getTime();

    return secondTime - firstTime;
  });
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
    const legacyProject = JSON.parse(legacyValue) as unknown;

    if (!isValidProject(legacyProject)) {
      return;
    }

    window.localStorage.setItem(
      PROJECTS_STORAGE_KEY,
      JSON.stringify([legacyProject]),
    );

    window.localStorage.setItem(
      CURRENT_PROJECT_ID_KEY,
      legacyProject.id,
    );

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

    return sortProjects(parsedProjects.filter(isValidProject));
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

    let updatedProjects: SongProject[];

    if (existingIndex >= 0) {
      updatedProjects = projects.map((savedProject) =>
        savedProject.id === project.id ? project : savedProject,
      );
    } else {
      updatedProjects = [...projects, project];
    }

    window.localStorage.setItem(
      PROJECTS_STORAGE_KEY,
      JSON.stringify(sortProjects(updatedProjects)),
    );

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

    window.localStorage.setItem(
      PROJECTS_STORAGE_KEY,
      JSON.stringify(remainingProjects),
    );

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
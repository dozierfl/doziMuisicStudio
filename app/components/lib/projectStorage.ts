import type { SongProject } from "../../types/songProject";

const PROJECT_STORAGE_KEY = "dozi-current-project-v1";

export function loadSongProject(): SongProject | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const savedProject = window.localStorage.getItem(PROJECT_STORAGE_KEY);

    if (!savedProject) {
      return null;
    }

    const project = JSON.parse(savedProject) as SongProject;

    const isValidProject =
      project &&
      typeof project.id === "string" &&
      typeof project.title === "string" &&
      typeof project.songIdea === "string" &&
      typeof project.response === "string" &&
      Array.isArray(project.versions) &&
      typeof project.createdAt === "string" &&
      typeof project.updatedAt === "string";

    if (!isValidProject) {
      console.error("Saved Dozi project has an invalid format.");
      return null;
    }

    return project;
  } catch (error) {
    console.error("Failed to load the saved Dozi project:", error);
    return null;
  }
}

export function saveSongProject(project: SongProject) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      PROJECT_STORAGE_KEY,
      JSON.stringify(project),
    );
  } catch (error) {
    console.error("Failed to save the Dozi project:", error);
  }
}

export function clearSongProject() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(PROJECT_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear the saved Dozi project:", error);
  }
}
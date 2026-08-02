import { beforeEach, describe, expect, it } from "vitest";

import {
  deleteSongProject,
  getCurrentProjectId,
  loadSongProject,
  loadSongProjects,
  saveSongProject,
} from "../../app/components/lib/projectStorage";
import type { SongProject } from "../../app/types/songProject";

function createTestProject(
  overrides: Partial<SongProject> = {},
): SongProject {
  return {
    id: "project-1",
    title: "Echoes of Nolan",
    songIdea: "A reflective R&B song.",
    response: "Song Title\nEchoes of Nolan",
    versions: [
      {
        id: 1,
        label: "Original",
        response: "Song Title\nEchoes of Nolan",
      },
    ],
    activeVersionId: 1,
    createdAt: "2026-08-01T12:00:00.000Z",
    updatedAt: "2026-08-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("projectStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves and reloads a project", () => {
    const project = createTestProject();

    saveSongProject(project);

    expect(loadSongProject(project.id)).toEqual(project);
    expect(getCurrentProjectId()).toBe(project.id);
  });

  it("stores multiple song projects", () => {
    const firstProject = createTestProject();

    const secondProject = createTestProject({
      id: "project-2",
      title: "California Thang",
      updatedAt: "2026-08-01T13:00:00.000Z",
    });

    saveSongProject(firstProject);
    saveSongProject(secondProject);

    const projects = loadSongProjects();

    expect(projects).toHaveLength(2);
    expect(projects[0].id).toBe("project-2");
    expect(projects[1].id).toBe("project-1");
  });

  it("updates an existing project instead of duplicating it", () => {
    saveSongProject(createTestProject());

    saveSongProject(
      createTestProject({
        title: "Renamed Song",
        updatedAt: "2026-08-01T14:00:00.000Z",
      }),
    );

    const projects = loadSongProjects();

    expect(projects).toHaveLength(1);
    expect(projects[0].title).toBe("Renamed Song");
  });

  it("deletes only the selected project", () => {
    saveSongProject(createTestProject());

    saveSongProject(
      createTestProject({
        id: "project-2",
        title: "Second Song",
      }),
    );

    deleteSongProject("project-1");

    const projects = loadSongProjects();

    expect(projects).toHaveLength(1);
    expect(projects[0].id).toBe("project-2");
  });
});
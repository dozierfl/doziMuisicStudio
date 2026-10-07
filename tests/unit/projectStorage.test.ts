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
    concept: {
      currentVersionId: 1,
      versions: [
        {
          id: 1,
          label: "Original",
          content: "Song Title\nEchoes of Nolan",
        },
      ],
    },
    lyrics: {
      currentVersionId: null,
      versions: [],
    },
    chords: {
      currentVersionId: null,
      versions: [],
    },
    arrangement: {
      currentVersionId: null,
      versions: [],
    },
    voice: { currentVersionId: null, versions: [] },
    music: { currentVersionId: null, versions: [] },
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

  it("transparently migrates projects from the legacy data model", () => {
    window.localStorage.setItem(
      "dozi-song-projects-v1",
      JSON.stringify([
        {
          id: "legacy-project",
          title: "Legacy Song",
          songIdea: "An existing song idea.",
          response: "Song Title\nLegacy Song",
          versions: [
            {
              id: 1,
              label: "Original",
              response: "Song Title\nLegacy Song",
            },
          ],
          activeVersionId: 1,
          createdAt: "2026-07-01T12:00:00.000Z",
          updatedAt: "2026-07-01T13:00:00.000Z",
        },
      ]),
    );

    const project = loadSongProject("legacy-project");

    expect(project).toEqual({
      id: "legacy-project",
      title: "Legacy Song",
      songIdea: "An existing song idea.",
      concept: {
        currentVersionId: 1,
        versions: [
          {
            id: 1,
            label: "Original",
            content: "Song Title\nLegacy Song",
          },
        ],
      },
      lyrics: {
        currentVersionId: null,
        versions: [],
      },
      chords: {
        currentVersionId: null,
        versions: [],
      },
      arrangement: {
        currentVersionId: null,
        versions: [],
      },
      voice: { currentVersionId: null, versions: [] },
      music: { currentVersionId: null, versions: [] },
      createdAt: "2026-07-01T12:00:00.000Z",
      updatedAt: "2026-07-01T13:00:00.000Z",
    });

    expect(
      JSON.parse(
        window.localStorage.getItem("dozi-song-projects-v1") ?? "[]",
      )[0],
    ).not.toHaveProperty("response");
  });

  it("preserves an unsaved legacy current response during migration", () => {
    window.localStorage.setItem(
      "dozi-song-projects-v1",
      JSON.stringify([
        {
          id: "legacy-project",
          title: "Legacy Song",
          songIdea: "An existing song idea.",
          response: "A current response not present in history",
          versions: [
            {
              id: 3,
              label: "Original",
              response: "An older response",
            },
          ],
          activeVersionId: 3,
          createdAt: "2026-07-01T12:00:00.000Z",
          updatedAt: "2026-07-01T13:00:00.000Z",
        },
      ]),
    );

    const project = loadSongProject("legacy-project");

    expect(project?.concept.currentVersionId).toBe(4);
    expect(project?.concept.versions[1]).toEqual({
      id: 4,
      label: "Migrated current version",
      content: "A current response not present in history",
    });
  });

  it("adds an empty chord asset to Sprint 8 projects", () => {
    const sprintEightProject = createTestProject();
    const projectWithoutChords: Partial<SongProject> = {
      ...sprintEightProject,
    };

    delete projectWithoutChords.chords;

    window.localStorage.setItem(
      "dozi-song-projects-v1",
      JSON.stringify([projectWithoutChords]),
    );

    const project = loadSongProject(sprintEightProject.id);

    expect(project?.concept).toEqual(sprintEightProject.concept);
    expect(project?.lyrics).toEqual(sprintEightProject.lyrics);
    expect(project?.chords).toEqual({
      currentVersionId: null,
      versions: [],
    });
  });

  it("adds an empty arrangement asset to Sprint 9 projects", () => {
    const sprintNineProject = createTestProject();
    const projectWithoutArrangement: Partial<SongProject> = { ...sprintNineProject };
    delete projectWithoutArrangement.arrangement;

    window.localStorage.setItem(
      "dozi-song-projects-v1",
      JSON.stringify([projectWithoutArrangement]),
    );

    const project = loadSongProject(sprintNineProject.id);
    expect(project?.chords).toEqual(sprintNineProject.chords);
    expect(project?.arrangement).toEqual({ currentVersionId: null, versions: [] });
  });

  it("adds an empty voice asset to Sprint 10 projects", () => {
    const sprintTenProject = createTestProject();
    const projectWithoutVoice: Partial<SongProject> = { ...sprintTenProject };
    delete projectWithoutVoice.voice;
    window.localStorage.setItem("dozi-song-projects-v1", JSON.stringify([projectWithoutVoice]));
    const project = loadSongProject(sprintTenProject.id);
    expect(project?.arrangement).toEqual(sprintTenProject.arrangement);
    expect(project?.voice).toEqual({ currentVersionId: null, versions: [] });
  });

  it("adds an empty music asset to projects saved before Kie.ai support", () => {
    const previousProject = createTestProject();
    const projectWithoutMusic: Partial<SongProject> = { ...previousProject };
    delete projectWithoutMusic.music;
    window.localStorage.setItem("dozi-song-projects-v1", JSON.stringify([projectWithoutMusic]));
    const project = loadSongProject(previousProject.id);
    expect(project?.voice).toEqual(previousProject.voice);
    expect(project?.music).toEqual({ currentVersionId: null, versions: [] });
  });

  it("migrates the original single-project storage key", () => {
    window.localStorage.setItem(
      "dozi-current-project-v1",
      JSON.stringify({
        id: "original-project",
        title: "Original Project",
        songIdea: "The earliest persisted format.",
        response: "Song Title\nOriginal Project",
        versions: [],
        activeVersionId: null,
        createdAt: "2026-06-01T12:00:00.000Z",
        updatedAt: "2026-06-01T12:00:00.000Z",
      }),
    );

    const project = loadSongProject();

    expect(project?.id).toBe("original-project");
    expect(project?.concept.versions).toEqual([
      {
        id: 1,
        label: "Original",
        content: "Song Title\nOriginal Project",
      },
    ]);
    expect(window.localStorage.getItem("dozi-current-project-v1")).toBeNull();
  });
});

import { useCallback, useEffect, useState } from 'react';
import projectService from '../services/projectService';
import type { Project, ProjectInput } from '../types/project';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setProjects(await projectService.getProjects());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProjects().catch(() => undefined);
  }, [fetchProjects]);

  const createProject = useCallback(async (input: ProjectInput) => {
    const project = await projectService.createProject(input);
    setProjects((current) => [project, ...current]);
    return project;
  }, []);

  const updateProject = useCallback(async (id: string, input: Partial<ProjectInput>) => {
    const project = await projectService.updateProject(id, input);
    setProjects((current) => current.map((item) => item.id === id ? project : item));
    return project;
  }, []);

  const deleteProject = useCallback(async (id: string) => {
    await projectService.deleteProject(id);
    setProjects((current) => current.filter((item) => item.id !== id));
  }, []);

  return { projects, isLoading, error, refreshProjects: fetchProjects, createProject, updateProject, deleteProject };
}

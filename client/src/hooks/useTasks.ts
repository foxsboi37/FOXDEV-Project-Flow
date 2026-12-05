import { useCallback, useEffect, useState } from 'react';
import taskService from '../services/taskService';
import type { Task, TaskInput } from '../types/task';

export function useTasks(projectId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(projectId));
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!projectId) {
      setTasks([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setTasks(await taskService.getTasks(projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load tasks.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void fetchTasks().catch(() => undefined);
  }, [fetchTasks]);

  const createTask = useCallback(async (input: TaskInput) => {
    if (!projectId) throw new Error('A project is required to create a task.');
    const task = await taskService.createTask(projectId, input);
    setTasks((current) => [...current, task]);
    return task;
  }, [projectId]);

  const updateTask = useCallback(async (taskId: string, input: Partial<TaskInput>) => {
    if (!projectId) throw new Error('A project is required to update a task.');
    const task = await taskService.updateTask(projectId, taskId, input);
    setTasks((current) => current.map((item) => item.id === taskId ? task : item));
    return task;
  }, [projectId]);

  const deleteTask = useCallback(async (taskId: string) => {
    if (!projectId) throw new Error('A project is required to delete a task.');
    await taskService.deleteTask(projectId, taskId);
    setTasks((current) => current.filter((item) => item.id !== taskId));
  }, [projectId]);

  return { tasks, isLoading, error, refreshTasks: fetchTasks, createTask, updateTask, deleteTask };
}

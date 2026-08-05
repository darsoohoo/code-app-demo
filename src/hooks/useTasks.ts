/**
 * Custom hook for managing team tasks in Dataverse.
 *
 * Loads once on mount and exposes typed create, read, update, and delete actions.
 */
import { useCallback, useEffect, useState } from "react";
import type { IOperationResult } from '@microsoft/power-apps/data';
import { Demo_teamtasksService } from '../generated/services/Demo_teamtasksService';
import type { Demo_teamtasks } from '../generated/models/Demo_teamtasksModel';

type DataverseCreateTaskInput = Parameters<typeof Demo_teamtasksService.create>[0];

export type CreateTaskInput = {
    demo_tasktitle: NonNullable<DataverseCreateTaskInput['demo_tasktitle']>;
    demo_taskdescription?: DataverseCreateTaskInput['demo_taskdescription'];
    demo_taskstatus: NonNullable<DataverseCreateTaskInput['demo_taskstatus']>;
};
export type UpdateTaskInput = Parameters<typeof Demo_teamtasksService.update>[1];

// Constants for query limits
const MAX_TASKS_TO_LOAD = 100;

// Query helper used in step 5. Defining this function does not load data;
// the Dataverse request starts only when fetchTasks is called.
const fetchTasks = () => Demo_teamtasksService.getAll({
    orderBy: ["demo_tasktitle asc"],
    top: MAX_TASKS_TO_LOAD,
});

const getSuccessfulData = <T>(result: IOperationResult<T>, action: string) => {
    if (!result.success) {
        throw result.error ?? new Error(`Unable to ${action} task.`);
    }

    return result.data;
};

const sortTasksByTitle = (taskRecords: Demo_teamtasks[]) => (
    [...taskRecords].sort((firstTask, secondTask) => (
        (firstTask.demo_tasktitle ?? "").localeCompare(secondTask.demo_tasktitle ?? "")
    ))
);

export function useTasks() {
    // 3. Initialize the values returned to App for the first render.
    const [tasks, setTasks] = useState<Demo_teamtasks[]>([]);
    const [loading, setLoading] = useState(true);

    // Refresh path (not part of the numbered initial-load path). A UI action
    // can call loadTasks later to request the records again.
    const loadTasks = useCallback(async () => {
        try {
            setLoading(true);

            const result = await fetchTasks();

            setTasks(getSuccessfulData(result, "load") ?? []);
        } catch (error) {
            console.error("Error loading tasks:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const createTask = useCallback(async (task: CreateTaskInput) => {
        try {
            // The generated service type also includes columns supplied by
            // Dataverse, such as owner/state and the configured Task ID value.
            const result = await Demo_teamtasksService.create(task as DataverseCreateTaskInput);
            const createdTask = getSuccessfulData(result, "create");

            setTasks((currentTasks) => (
                sortTasksByTitle([...currentTasks, createdTask])
                    .slice(0, MAX_TASKS_TO_LOAD)
            ));

            return createdTask;
        } catch (error) {
            console.error("Error creating task:", error);
            throw error;
        }
    }, []);

    const updateTask = useCallback(async (id: string, changes: UpdateTaskInput) => {
        try {
            const result = await Demo_teamtasksService.update(id, changes);
            const updatedTask = getSuccessfulData(result, "update");

            setTasks((currentTasks) => sortTasksByTitle(
                currentTasks.map((task) => (
                    task.demo_teamtaskid === id ? updatedTask : task
                )),
            ));

            return updatedTask;
        } catch (error) {
            console.error("Error updating task:", error);
            throw error;
        }
    }, []);

    const deleteTask = useCallback(async (id: string) => {
        try {
            await Demo_teamtasksService.delete(id);
            setTasks((currentTasks) => (
                currentTasks.filter((task) => task.demo_teamtaskid !== id)
            ));
        } catch (error) {
            console.error("Error deleting task:", error);
            throw error;
        }
    }, []);

    // 5. After React commits the first render, request the Dataverse records.
    useEffect(() => {
        let cancelled = false;

        void fetchTasks()
            .then((result) => {
                if (!cancelled) {
                    // 6. Store the records. Together with setLoading(false),
                    // this schedules the App and TaskList re-render in step 7.
                    setTasks(getSuccessfulData(result, "load") ?? []);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    console.error("Error loading tasks:", error);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return {
        tasks,
        loading,
        loadTasks,
        createTask,
        updateTask,
        deleteTask,
    };
}

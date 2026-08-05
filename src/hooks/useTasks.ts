/**
 * Custom hook for loading team tasks from Dataverse.
 *
 * Loads once on mount and exposes loadTasks for user-triggered refreshes.
 */
import { useCallback, useEffect, useState } from "react";
import { Demo_teamtasksService } from '../generated/services/Demo_teamtasksService';
import type { Demo_teamtasks } from '../generated/models/Demo_teamtasksModel';

// Constants for query limits
const MAX_TASKS_TO_LOAD = 100;

// Query helper used in step 5. Defining this function does not load data;
// the Dataverse request starts only when fetchTasks is called.
const fetchTasks = () => Demo_teamtasksService.getAll({
    orderBy: ["demo_tasktitle asc"],
    top: MAX_TASKS_TO_LOAD,
});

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

            setTasks(result.data ?? []);
        } catch (error) {
            console.error("Error loading tasks:", error);
        } finally {
            setLoading(false);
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
                    setTasks(result.data ?? []);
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
    };
}

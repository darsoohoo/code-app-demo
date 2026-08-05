/**
 * TaskCard Component
 * Displays a single task as an item in the task list.
 *
 * PATTERN: Pure Presentational Component
 * - Minimal component focused on a single UI concern
 * - No state or business logic
 * - Delegates all actions via callback props
 */

import {
    Demo_teamtasksdemo_taskstatus,
    type Demo_teamtasks as Tasks,
} from '../generated/models/Demo_teamtasksModel';
import { formatChoice } from '../utils/formatChoice';

interface TaskCardProps {
    task: Tasks;
    isSelected: boolean;
    onSelect: (task: Tasks) => void;
}

export function TaskCard({ task, isSelected, onSelect }: TaskCardProps) {
    // 9. Render one list item for each Dataverse record mapped by TaskList.
    return (
        <li className={`task-list-item ${isSelected ? 'selected' : ''}`}>
            <button
                type="button"
                className="task-list-button"
                aria-pressed={isSelected}
                onClick={() => onSelect(task)}
            >
                <span className="task-id">
                    {task.demo_taskid}
                </span>
                <span className="task-title">
                    {task.demo_tasktitle ?? 'Untitled task'}
                </span>
                <span className="task-status">
                    {formatChoice(
                        task.demo_taskstatus,
                        Demo_teamtasksdemo_taskstatus,
                    )}
                </span>
            </button>
        </li>
    );
}

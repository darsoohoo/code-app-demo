import type { Demo_teamtasks } from "../generated/models/Demo_teamtasksModel";
import { TaskCard } from "./TaskCard";

interface Demo_teamtasksListProps{
    tasks: Demo_teamtasks[];
    selectedTask: Demo_teamtasks | null;
    loading: boolean;
    onSelect: (task: Demo_teamtasks) => void;
    onCreateNew: () => void;
}


export const TaskList = ({ tasks, selectedTask, loading, onSelect, onCreateNew }: Demo_teamtasksListProps) => {
    // const refMap = React.useRef<Record<string, HTMLElement | null>>({});

    // 4. On the first render, loading is true and the loading message is shown.
    // 8. On the later render, map each loaded record to a TaskCard.
    return (
  
        <section className="contacts-list">
            <div className="section-header">
                <h2>tasks({tasks.length})</h2>
                <button onClick={onCreateNew} className="btn-primary">
                    + New Task
                </button>
            </div>

            {loading ? (
                <p>Loading tasks...</p>
            ) : tasks.length === 0 ? (
                <p>No tasks found. Create one to get started!</p>
            ) : (
                <ul className="task-list">
                    {tasks.map((task) => (
                        <TaskCard
                            key={task.demo_teamtaskid}
                            task={task}
                            isSelected={selectedTask?.demo_teamtaskid === task.demo_teamtaskid}
                            onSelect={onSelect}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
};

export default TaskList;

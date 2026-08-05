import { useState, type FormEvent } from "react";
import {
    Demo_teamtasksdemo_taskstatus,
    type Demo_teamtasks,
    type Demo_teamtasksdemo_taskstatus as TaskStatus,
} from "../generated/models/Demo_teamtasksModel";
import type { CreateTaskInput } from "../hooks";
import { formatChoice } from "../utils/formatChoice";
import { TaskCard } from "./TaskCard";

interface Demo_teamtasksListProps {
    tasks: Demo_teamtasks[];
    selectedTask: Demo_teamtasks | null;
    loading: boolean;
    onSelect: (task: Demo_teamtasks) => void;
    onCreateNew: (task: CreateTaskInput) => Promise<Demo_teamtasks>;
}

const taskStatusOptions = Object.keys(Demo_teamtasksdemo_taskstatus).map((value) => {
    const status = Number(value) as TaskStatus;

    return {
        value: status,
        label: formatChoice(status, Demo_teamtasksdemo_taskstatus),
    };
});

export const TaskList = ({ tasks, selectedTask, loading, onSelect, onCreateNew }: Demo_teamtasksListProps) => {
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [taskStatus, setTaskStatus] = useState<TaskStatus | "">("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitMessage, setSubmitMessage] = useState<string | null>(null);

    const clearSubmitFeedback = () => {
        setSubmitError(null);
        setSubmitMessage(null);
    };

    const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const normalizedTitle = taskTitle.trim();
        const normalizedDescription = taskDescription.trim();

        if (!normalizedTitle || taskStatus === "") {
            setSubmitError("Enter a task title and select a task status.");
            setSubmitMessage(null);
            return;
        }

        try {
            setSubmitting(true);
            clearSubmitFeedback();

            const createdTask = await onCreateNew({
                demo_tasktitle: normalizedTitle,
                demo_taskdescription: normalizedDescription || undefined,
                demo_taskstatus: taskStatus,
            });

            setTaskTitle("");
            setTaskDescription("");
            setTaskStatus("");
            setSubmitMessage(`Task ${createdTask.demo_taskid} created.`);
        } catch {
            setSubmitError("Unable to create the task in Dataverse. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // const refMap = React.useRef<Record<string, HTMLElement | null>>({});

    // 4. On the first render, loading is true and the loading message is shown.
    // 8. On the later render, map each loaded record to a TaskCard.
    return (
  
        <section className="contacts-list">
            <div className="section-header">
                <h2>tasks({tasks.length})</h2>
                <form
                    className="task-create-form"
                    aria-busy={submitting}
                    onSubmit={handleCreateTask}
                >
                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? "Creating..." : "+ New Task"}
                    </button>
                    <input
                        aria-label="Task Title"
                        name="taskTitle"
                        placeholder="Task Title"
                        required
                        value={taskTitle}
                        disabled={submitting}
                        onChange={(event) => {
                            setTaskTitle(event.target.value);
                            clearSubmitFeedback();
                        }}
                    />
                    <input
                        aria-label="Task Description"
                        name="taskDescription"
                        placeholder="Task Description"
                        value={taskDescription}
                        disabled={submitting}
                        onChange={(event) => {
                            setTaskDescription(event.target.value);
                            clearSubmitFeedback();
                        }}
                    />
                    <select
                        aria-label="Task Status"
                        name="taskStatus"
                        required
                        value={taskStatus}
                        disabled={submitting}
                        onChange={(event) => {
                            setTaskStatus(Number(event.target.value) as TaskStatus);
                            clearSubmitFeedback();
                        }}
                    >
                        <option value="" disabled>Task Status</option>
                        {taskStatusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    {submitError ? (
                        <p className="form-feedback form-error" role="alert">
                            {submitError}
                        </p>
                    ) : submitMessage ? (
                        <p className="form-feedback form-success" role="status">
                            {submitMessage}
                        </p>
                    ) : null}
                </form>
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

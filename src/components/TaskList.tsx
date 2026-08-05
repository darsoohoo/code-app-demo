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
    onUpdateStatus: (taskId: string, status: TaskStatus) => Promise<Demo_teamtasks>;
}

const taskStatusOptions = Object.keys(Demo_teamtasksdemo_taskstatus).map((value) => {
    const status = Number(value) as TaskStatus;

    return {
        value: status,
        label: formatChoice(status, Demo_teamtasksdemo_taskstatus),
    };
});

interface TaskStatusEditorProps {
    task: Demo_teamtasks;
    onUpdateStatus: Demo_teamtasksListProps["onUpdateStatus"];
}

const TaskStatusEditor = ({ task, onUpdateStatus }: TaskStatusEditorProps) => {
    const [status, setStatus] = useState<TaskStatus | "">(task.demo_taskstatus ?? "");
    const [updating, setUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [updateMessage, setUpdateMessage] = useState<string | null>(null);
    const statusChanged = status !== "" && status !== task.demo_taskstatus;

    const handleUpdateStatus = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === "") {
            setUpdateError("Select a task status.");
            setUpdateMessage(null);
            return;
        }

        try {
            setUpdating(true);
            setUpdateError(null);
            setUpdateMessage(null);

            const updatedTask = await onUpdateStatus(task.demo_teamtaskid, status);
            const savedStatus = updatedTask.demo_taskstatus ?? status;

            setStatus(savedStatus);
            setUpdateMessage(
                `Task ${updatedTask.demo_taskid} updated to ${formatChoice(savedStatus, Demo_teamtasksdemo_taskstatus)}.`,
            );
        } catch {
            setUpdateError("Unable to update the task status in Dataverse. Please try again.");
        } finally {
            setUpdating(false);
        }
    };

    return (
        <section className="task-status-editor" aria-labelledby="task-status-editor-title">
            <h3 id="task-status-editor-title">
                Update {task.demo_taskid} status
            </h3>
            <form aria-busy={updating} onSubmit={handleUpdateStatus}>
                <label htmlFor="selected-task-status">Task Status</label>
                <select
                    id="selected-task-status"
                    value={status}
                    disabled={updating}
                    onChange={(event) => {
                        setStatus(Number(event.target.value) as TaskStatus);
                        setUpdateError(null);
                        setUpdateMessage(null);
                    }}
                >
                    <option value="" disabled>Task Status</option>
                    {taskStatusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <button type="submit" className="btn-primary" disabled={updating || !statusChanged}>
                    {updating ? "Saving..." : "Save Status"}
                </button>
            </form>
            {updateError ? (
                <p className="form-feedback form-error" role="alert">
                    {updateError}
                </p>
            ) : updateMessage ? (
                <p className="form-feedback form-success" role="status">
                    {updateMessage}
                </p>
            ) : null}
        </section>
    );
};

export const TaskList = ({
    tasks,
    selectedTask,
    loading,
    onSelect,
    onCreateNew,
    onUpdateStatus,
}: Demo_teamtasksListProps) => {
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

            {!loading && selectedTask ? (
                <TaskStatusEditor
                    key={selectedTask.demo_teamtaskid}
                    task={selectedTask}
                    onUpdateStatus={onUpdateStatus}
                />
            ) : !loading && tasks.length > 0 ? (
                <p className="task-status-prompt">Select a task to update its status.</p>
            ) : null}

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

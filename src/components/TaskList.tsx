import { useState, type FormEvent } from "react";
import {
    Demo_teamtasksdemo_taskstatus,
    type Demo_teamtasks,
    type Demo_teamtasksdemo_taskstatus as TaskStatus,
} from "../generated/models/Demo_teamtasksModel";
import type { CreateTaskInput, UpdateTaskInput } from "../hooks";
import { formatChoice } from "../utils/formatChoice";
import { TaskCard } from "./TaskCard";

interface Demo_teamtasksListProps {
    tasks: Demo_teamtasks[];
    selectedTask: Demo_teamtasks | null;
    loading: boolean;
    onSelect: (task: Demo_teamtasks) => void;
    onCreateNew: (task: CreateTaskInput) => Promise<Demo_teamtasks>;
    onUpdateTask: (taskId: string, changes: UpdateTaskInput) => Promise<Demo_teamtasks>;
    onDeleteTask: (taskId: string) => Promise<void>;
}

const taskStatusOptions = Object.keys(Demo_teamtasksdemo_taskstatus).map((value) => {
    const status = Number(value) as TaskStatus;

    return {
        value: status,
        label: formatChoice(status, Demo_teamtasksdemo_taskstatus),
    };
});

interface TaskEditorProps {
    task: Demo_teamtasks;
    onUpdateTask: Demo_teamtasksListProps["onUpdateTask"];
    onDeleteTask: (task: Demo_teamtasks) => Promise<void>;
}

const TaskEditor = ({ task, onUpdateTask, onDeleteTask }: TaskEditorProps) => {
    const [title, setTitle] = useState(task.demo_tasktitle ?? "");
    const [description, setDescription] = useState(task.demo_taskdescription ?? "");
    const [status, setStatus] = useState<TaskStatus | "">(task.demo_taskstatus ?? "");
    const [updating, setUpdating] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [updateMessage, setUpdateMessage] = useState<string | null>(null);
    const busy = updating || deleting;
    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();
    const taskChanged = (
        normalizedTitle !== (task.demo_tasktitle ?? "")
        || normalizedDescription !== (task.demo_taskdescription ?? "")
        || status !== (task.demo_taskstatus ?? "")
    );

    const clearUpdateFeedback = () => {
        setUpdateError(null);
        setUpdateMessage(null);
    };

    const handleUpdateTask = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!normalizedTitle || status === "") {
            setUpdateError("Enter a task title and select a task status.");
            setUpdateMessage(null);
            return;
        }

        try {
            setUpdating(true);
            setUpdateError(null);
            setUpdateMessage(null);

            const updatedTask = await onUpdateTask(task.demo_teamtaskid, {
                demo_tasktitle: normalizedTitle,
                demo_taskdescription: normalizedDescription,
                demo_taskstatus: status,
            });
            const savedTitle = updatedTask.demo_tasktitle ?? normalizedTitle;
            const savedDescription = updatedTask.demo_taskdescription ?? normalizedDescription;
            const savedStatus = updatedTask.demo_taskstatus ?? status;

            setTitle(savedTitle);
            setDescription(savedDescription);
            setStatus(savedStatus);
            setUpdateMessage(`Task ${updatedTask.demo_taskid} updated.`);
        } catch {
            setUpdateError("Unable to update the task in Dataverse. Please try again.");
        } finally {
            setUpdating(false);
        }
    };

    const handleDeleteTask = async () => {
        try {
            setDeleting(true);
            clearUpdateFeedback();
            await onDeleteTask(task);
        } catch {
            setUpdateError("Unable to delete the task from Dataverse. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <section className="task-editor" aria-labelledby="task-editor-title">
            <h3 id="task-editor-title">
                Edit {task.demo_taskid}
            </h3>
            <form aria-busy={updating} onSubmit={handleUpdateTask}>
                <label className="task-editor-field">
                    <span>Task Title</span>
                    <input
                        name="selectedTaskTitle"
                        required
                        value={title}
                        disabled={busy || confirmDelete}
                        onChange={(event) => {
                            setTitle(event.target.value);
                            clearUpdateFeedback();
                        }}
                    />
                </label>
                <label className="task-editor-field">
                    <span>Task Description</span>
                    <textarea
                        name="selectedTaskDescription"
                        rows={3}
                        value={description}
                        disabled={busy || confirmDelete}
                        onChange={(event) => {
                            setDescription(event.target.value);
                            clearUpdateFeedback();
                        }}
                    />
                </label>
                <label className="task-editor-field">
                    <span>Task Status</span>
                    <select
                        name="selectedTaskStatus"
                        required
                        value={status}
                        disabled={busy || confirmDelete}
                        onChange={(event) => {
                            setStatus(Number(event.target.value) as TaskStatus);
                            clearUpdateFeedback();
                        }}
                    >
                        <option value="" disabled>Task Status</option>
                        {taskStatusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
                <button type="submit" className="btn-primary" disabled={busy || confirmDelete || !taskChanged}>
                    {updating ? "Saving..." : "Save Changes"}
                </button>
            </form>
            {confirmDelete ? (
                <div className="task-delete-confirmation" role="group" aria-label={`Confirm deletion of task ${task.demo_taskid}`}>
                    <p>Delete task {task.demo_taskid}? This action cannot be undone.</p>
                    <div className="task-delete-actions">
                        <button
                            type="button"
                            className="btn-danger"
                            disabled={busy}
                            onClick={() => void handleDeleteTask()}
                        >
                            {deleting ? "Deleting..." : "Yes, Delete"}
                        </button>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                setConfirmDelete(false);
                                clearUpdateFeedback();
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    className="btn-danger"
                    disabled={busy}
                    onClick={() => {
                        setConfirmDelete(true);
                        clearUpdateFeedback();
                    }}
                >
                    Delete Task
                </button>
            )}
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
    onUpdateTask,
    onDeleteTask,
}: Demo_teamtasksListProps) => {
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [taskStatus, setTaskStatus] = useState<TaskStatus | "">("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitMessage, setSubmitMessage] = useState<string | null>(null);
    const [taskActionMessage, setTaskActionMessage] = useState<string | null>(null);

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

    const handleDeleteTask = async (task: Demo_teamtasks) => {
        await onDeleteTask(task.demo_teamtaskid);
        setTaskActionMessage(`Task ${task.demo_taskid} deleted.`);
    };

    const handleSelectTask = (task: Demo_teamtasks) => {
        setTaskActionMessage(null);
        onSelect(task);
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

            {taskActionMessage ? (
                <p className="form-feedback form-success" role="status">
                    {taskActionMessage}
                </p>
            ) : null}

            {!loading && selectedTask ? (
                <TaskEditor
                    key={selectedTask.demo_teamtaskid}
                    task={selectedTask}
                    onUpdateTask={onUpdateTask}
                    onDeleteTask={handleDeleteTask}
                />
            ) : !loading && tasks.length > 0 ? (
                <p className="task-editor-prompt">Select a task to edit it.</p>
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
                            onSelect={handleSelectTask}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
};

export default TaskList;

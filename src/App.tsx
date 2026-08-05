import { useState } from 'react'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AnnouncementBanner } from './components/AnnouncementBanner'
import TaskList from './components/TaskList'
import type {
  Demo_teamtasks,
} from './generated/models/Demo_teamtasksModel'
import { useLatestAnnouncement, useTasks, type UpdateTaskInput } from './hooks'
import './App.css'

function App() {
  // 2. React calls App, which calls useTasks to initialize task state and
  // register the effect that will load records after this render is committed.
  const { tasks, loading, createTask, updateTask, deleteTask } = useTasks()
  const {
    announcement,
    loading: announcementLoading,
    error: announcementError,
    loadLatestAnnouncement,
  } = useLatestAnnouncement()
  const [selectedTask, setSelectedTask] = useState<Demo_teamtasks | null>(null)

  const handleUpdateTask = async (taskId: string, changes: UpdateTaskInput) => {
    const updatedTask = await updateTask(taskId, changes)
    setSelectedTask((currentTask) => (
      currentTask?.demo_teamtaskid === taskId ? updatedTask : currentTask
    ))

    return updatedTask
  }

  const handleDeleteTask = async (taskId: string) => {
    await deleteTask(taskId)
    setSelectedTask((currentTask) => (
      currentTask?.demo_teamtaskid === taskId ? null : currentTask
    ))
  }

  // 4 and 7. TaskList first receives loading=true. After the hook stores the
  // Dataverse result, React renders App again and passes in the loaded tasks.
  return (
    <FluentProvider theme={webLightTheme}>
      <main className="app-shell">
        <h1>Team Tasks</h1>

        <AnnouncementBanner
          announcement={announcement}
          loading={announcementLoading}
          error={announcementError}
          onRetry={loadLatestAnnouncement}
        />

        <TaskList
          tasks={tasks}
          selectedTask={selectedTask}
          loading={loading}
          onSelect={setSelectedTask}
          onCreateNew={createTask}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
        />

      </main>
    </FluentProvider>
  )
}

export default App

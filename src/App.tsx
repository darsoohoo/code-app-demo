import { useState } from 'react'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import TaskList from './components/TaskList'
import type {
  Demo_teamtasks,
  Demo_teamtasksdemo_taskstatus as TaskStatus,
} from './generated/models/Demo_teamtasksModel'
import { useTasks } from './hooks'
import './App.css'

function App() {
  // 2. React calls App, which calls useTasks to initialize task state and
  // register the effect that will load records after this render is committed.
  const { tasks, loading, createTask, updateTask } = useTasks()
  const [selectedTask, setSelectedTask] = useState<Demo_teamtasks | null>(null)

  const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
    const updatedTask = await updateTask(taskId, { demo_taskstatus: status })
    setSelectedTask((currentTask) => (
      currentTask?.demo_teamtaskid === taskId ? updatedTask : currentTask
    ))

    return updatedTask
  }

  // 4 and 7. TaskList first receives loading=true. After the hook stores the
  // Dataverse result, React renders App again and passes in the loaded tasks.
  return (
    <FluentProvider theme={webLightTheme}>
      <main className="app-shell">
        <h1>Team Tasks</h1>

        <TaskList
          tasks={tasks}
          selectedTask={selectedTask}
          loading={loading}
          onSelect={setSelectedTask}
          onCreateNew={createTask}
          onUpdateStatus={handleUpdateStatus}
        />

      </main>
    </FluentProvider>
  )
}

export default App

# Project Handoff

## Purpose and users

Code App Demo is a Power Apps code app for team members to view and select task records stored in the Dataverse `demo_teamtasks` table.

## Architecture

- React 19 and TypeScript, built with Vite.
- Fluent UI provides the application theme and UI components.
- Power Apps configuration is stored in `power.config.json`.
- Generated Dataverse models and services live under `src/generated`.
- `useTasks` owns typed task CRUD operations and local task state; `TaskList` and `TaskCard` render the results.

## Current status and decisions

- `App` calls hooks only inside the component and passes live `tasks`, `loading`, and selected-task state to `TaskList`.
- `useTasks` queries tasks ordered by the logical Dataverse column `demo_tasktitle`.
- Initial loading uses promise callbacks with unmount cancellation so it satisfies the React Hooks `set-state-in-effect` rule.
- The exported `loadTasks` callback remains available for user-triggered refresh actions.
- `useTasks` now exposes typed `createTask`, `updateTask`, and `deleteTask` callbacks backed by the generated Dataverse service.
- Successful mutations update local state with functional state setters, preserving title order without an additional Dataverse request; failed mutations are logged and rethrown for the calling UI to handle.
- Numbered comments document the logical initial-load sequence from React mount through Dataverse retrieval and task-card rendering.
- Tasks render as a responsive semantic list; each selectable row displays Task ID, Task Title, and the formatted Dataverse Choice status.
- The app shell, task section heading, create controls, and task list share one centered responsive container; task rows stack and center on narrow screens.
- The in-progress New Task controls include a Task Status dropdown populated from the generated Dataverse choice map, preserving the column's numeric values and display order.
- The New Task button is present but its create workflow is not implemented.

## Validation

Run from the repository root:

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run dev -- --host localhost --port 3000
```

Lint and production build passed on 2026-08-05. An authenticated Power Apps Local Play check confirmed that the app loads one `demo_teamtasks` record from Dataverse.

## Blockers and next steps

- Dataverse calls require the authenticated Power Apps Local Play URL printed by Vite; direct localhost rendering does not provide the Power Apps data bridge.
- Verify selection styling and option-set status labels with additional representative records.
- Implement the New Task form with `createTask`, then add edit and delete controls using the corresponding hook callbacks.
- Add user-visible error and retry states so a failed or stalled Dataverse request does not leave an indefinite spinner.

## Environment requirements

- Node.js and npm.
- Power Platform CLI authenticated to the configured environment.
- Access to the Dataverse `demo_teamtasks` table.
- Generated `.power` schemas must match `power.config.json`. Do not store credentials or tokens in the repository.

## Session log

### 2026-08-05

- Fixed the `useTasks` effect/state lint failure without disabling lint rules.
- Corrected task query ordering to use `demo_tasktitle`.
- Wired `useTasks` and selected-task state into `App`.
- Validation: `npm.cmd run lint` passed; `npm.cmd run build` passed; localhost rendered without an app exception, but the Dataverse request remained pending.
- Confirmed the authenticated Local Play URL loads a `demo_teamtasks` record; direct localhost is not a valid Dataverse runtime context.
- Added numbered comments documenting the initial execution order without changing runtime behavior.
- Replaced the task-card grid with a simple semantic task list while preserving selection and formatted Choice labels.
- Added the business-facing Task ID before the Task Title in each list row.
- Added typed create, update, and delete procedures to `useTasks`, including local state synchronization and propagated mutation errors.
- Validation after the CRUD hook update: `npm.cmd run lint` passed; `npm.cmd run build` passed.
- Centered the task workspace and added a narrow-screen layout for the create controls and task rows.
- Added an accessible Task Status dropdown beside Task Description using the generated Dataverse options: Not Started, In Progress, In UAT, and Completed.
- Recommended next action: add an error/timeout state and connect the task CRUD callbacks to accessible form and confirmation UI.

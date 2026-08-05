# Project Handoff

## Purpose and users

Code App Demo is a Power Apps code app for team members to manage task records stored in the Dataverse `demo_teamtasks` table and view announcements stored in SharePoint.

## Architecture

- React 19 and TypeScript, built with Vite.
- Fluent UI provides the application theme and UI components.
- Power Apps configuration is stored in `power.config.json`.
- SharePoint ALM configuration is defined in `power-platform/alm` and validated by `scripts/Test-CodeAppDemoAlm.ps1`.
- Generated Dataverse and SharePoint models and services live under `src/generated`.
- `useTasks` owns typed task CRUD operations and local task state; `TaskList` and `TaskCard` render the results.
- `useLatestAnnouncement` owns the SharePoint announcement query; `AnnouncementBanner` renders its loading, error, empty, and success states.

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
- The New Task controls are a controlled form wired to `createTask`; title and status are required, duplicate submissions are disabled, successful creates clear the form and update the local list, and failures preserve the entered values.
- New records send only writable task columns. Dataverse supplies system-managed columns and the configured Task ID value.
- Selecting a task reveals a centered editor for its title, description, and generated Dataverse Choice status. Save remains disabled until a value changes, title and status are required, duplicate updates are blocked while the request is active, and successful updates synchronize both the sorted list and selected record.
- The selected-task editor includes an inline two-step delete confirmation. Confirmed deletes disable repeat actions, remove the record from local state, clear selection, and leave an accessible success message; failures preserve the task and display an actionable error.
- The SharePoint `Announcements` list is configured as the generated `announcements` data source through solution connection reference `demo_CodeAppDemoSharePoint`. Linked Data source environment variables `demo_CodeAppDemo_Site` and `demo_CodeAppDemo_Announcements` supply the site and list per environment; the list variable is a child of the site variable.
- Development site/list values are environment current values rather than solution defaults. `power.config.json` contains generator fallbacks plus runtime `datasetOverride`, `tableNameOverride`, and `xrmConnectionReferenceLogicalName` metadata.
- Deployment-setting files under `power-platform/alm` document the development binding and provide a placeholder-only target template. `docs/alm.md` is the deployment and regeneration runbook.
- A centered announcement banner queries SharePoint server-side for `Status eq 'Published'`, orders by `PublishDate desc`, and requests one record. It displays the announcement title, plain-text body, publish date, and optional priority with explicit loading, empty, error, and retry states.

## Validation

Run from the repository root:

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run dev -- --host localhost --port 3000
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Test-CodeAppDemoAlm.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Test-CodeAppDemoAlm.ps1 -Live
```

Lint and production build passed on 2026-08-05. An authenticated Power Apps Local Play check confirmed that the app loads one `demo_teamtasks` record from Dataverse.

The create payload was live-smoke-tested against SPDEV-Dev2 on 2026-08-05. Dataverse accepted title, description, and numeric status, generated Task ID `WM-0001002` from `WM-{SEQNUM:7}`, and the temporary record was deleted after verification. Local browser QA also confirmed required-field validation and duplicate-submit protection. The current Power Apps Local Play shell remained at `Fetching your app ...`, so the button-to-success-message path still needs a final authenticated UI check.

The status-update payload was live-smoke-tested against SPDEV-Dev2 on 2026-08-05. A temporary `WM-0001004` task was changed from Not Started (`123450000`) to In Progress (`123450001`), read back successfully, and deleted after verification. Lint and production build passed. The latest authenticated Local Play shell returned `We could not retrieve your app`, so the exact browser button-to-success-message path remains blocked by the host shell.

The full task-edit payload was live-smoke-tested against SPDEV-Dev2 on 2026-08-05. Temporary task `WM-0001005` saved a new title, description, and In UAT status (`123450002`) in one request, was read back successfully, and was deleted after verification.

The delete path was live-smoke-tested against SPDEV-Dev2 on 2026-08-05. Temporary task `WM-0001006` was deleted and a follow-up read returned HTTP 404, confirming that the record no longer existed. Lint and production build passed. The authenticated Local Play shell remained at `Fetching your app ...`, so the exact visible confirmation-to-success flow could not be observed.

The SharePoint connection was discovered and generated against site `https://spdevdarren.sharepoint.com/sites/CodeAppDemo` and list ID `e63b3d1f-685e-4406-b459-b2540cc52526`. Microsoft Graph confirmed the list schema and the Draft, Published, and Archived Status choices before generation.

The latest-announcement slice passed lint and production build on 2026-08-05. Authenticated Power Apps Local Play loaded the live SharePoint and Dataverse connections and displayed `Sample Launch checklist reminder` as the latest Published announcement; browser inspection confirmed the banner and task workspace are centered and accessible.

The portable SharePoint ALM slice passed static and live validation on 2026-08-05. The published app metadata contains both environment-variable overrides and Dataverse dependencies on both definitions; the bound SharePoint connection reports `Connected`. A managed `CodeAppDemo` export produced deployment settings with blank values for both variables and the connection reference, confirming that development current values are not packaged as target defaults. The final rendered-frame recheck was blocked because an unrelated Edge extension panel had browser automation locked; the prior authenticated announcement UI proof remains the latest rendered acceptance result.

## Blockers and next steps

- Dataverse calls require the authenticated Power Apps Local Play URL printed by Vite; direct localhost rendering does not provide the Power Apps data bridge.
- Verify selection styling and option-set status labels with additional representative records.
- Add user-visible error and retry states so a failed or stalled Dataverse request does not leave an indefinite spinner.
- Decide whether announcements with a future Publish date or a past Expiration date should be hidden; the current acceptance criteria filter only on Published status and choose the greatest Publish date.

## Environment requirements

- Node.js and npm.
- Power Platform CLI authenticated to the configured environment.
- Access to the Dataverse `demo_teamtasks` table.
- A connected SharePoint Online connector with access to the CodeAppDemo site and Announcements list.
- Target environments require their own SharePoint connection, site URL, and Announcements list GUID; solution import settings bind them to the portable components.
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
- Wired the New Task form to Dataverse creation with controlled fields, validation, duplicate-submit protection, success/error feedback, and post-create local list updates.
- Confirmed the Task ID column is an application-required autonumber (`WM-{SEQNUM:7}`), live-tested the create payload, and deleted the generated `WM-0001002` smoke-test record.
- Added a selected-task status editor with generated Choice options, unchanged-state protection, duplicate-submit protection, success/error feedback, and selected-record synchronization.
- Live-tested the status update payload against temporary task `WM-0001004`, verified the saved Choice value, and deleted the record after validation.
- Delivered the task-status update slice through pull request #5.
- Expanded the selected-task editor to update title, description, and status atomically while retaining required-field, unchanged-state, duplicate-submit, and feedback behavior.
- Live-tested the full edit payload against temporary task `WM-0001005`, verified all three saved values, and deleted the record after validation.
- Delivered the task-detail editing slice through pull request #6.
- Added inline confirmed task deletion with double-submit protection, selection cleanup, persistent success feedback, and recoverable failure behavior.
- Live-tested deletion against temporary task `WM-0001006` and verified the record returned HTTP 404 afterward.
- Delivered the confirmed task-deletion slice through pull request #7.
- Added the CodeAppDemo SharePoint Announcements list as a generated Power Apps data source using the existing SPDEV-Dev2 SharePoint connection.
- Delivered the SharePoint Announcements connection through pull request #8.
- Added a centered latest-announcement banner backed by a server-side Published-status filter and descending Publish-date query, with accessible loading, empty, error/retry, and success states.
- Verified the feature in authenticated Power Apps Local Play against the live SharePoint list; it selected `Sample Launch checklist reminder` and retained the centered responsive task layout.
- Delivered the latest Published announcement slice through pull request #9.
- Created solution-owned SharePoint connection reference `demo_CodeAppDemoSharePoint` in SPDEV-Dev2 and bound it to the existing development SharePoint connection.
- Created linked Data source environment variables `demo_CodeAppDemo_Site` and `demo_CodeAppDemo_Announcements` in the `CodeAppDemo` solution, with development current values and no solution defaults.
- Regenerated the `announcements` app data source with environment-variable overrides while preserving its generated service contract.
- Added ALM deployment settings, a target template, static/live validation, and a deployment runbook.
- Published the regenerated app into the `CodeAppDemo` solution, exported a managed solution, and verified generated deployment settings require target values for both variables and the connection reference.
- Validation: static ALM passed; live SPDEV-Dev2 ALM passed; `npm.cmd run lint` passed; `npm.cmd run build` passed; the configured SharePoint connection reports `Connected`.
- Rendered recheck boundary: the published Power Apps host loaded, but an unrelated open Edge extension panel blocked inspection of the inner app frame.
- Delivered the portable SharePoint ALM slice through pull request #10.
- Recommended next action: add Dataverse load error/retry handling, then define whether Publish and Expiration dates should control announcement visibility.

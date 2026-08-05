# Application lifecycle management

The Code App Demo solution owns the portable SharePoint configuration used by the app:

- Connection reference: `demo_CodeAppDemoSharePoint`
- Site data-source environment variable: `demo_CodeAppDemo_Site`
- Announcements list data-source environment variable: `demo_CodeAppDemo_Announcements`

The list variable is a child of the site variable. Both variables use Dataverse environment-variable type `100000004` (`Data source`). Their development values are stored as environment current values, not solution defaults, so an exported solution does not silently point a target environment back to the development SharePoint site.

`power.config.json` retains the development site and list GUID only as local generator fallbacks. At runtime, `datasetOverride` and `tableNameOverride` resolve the target environment-variable values, and `xrmConnectionReferenceLogicalName` resolves the solution connection reference.

## Regenerate the app binding

Authenticate Power Platform CLI to the development environment, then run from the repository root:

```powershell
npx.cmd power-apps add-data-source `
  --api-id shared_sharepointonline `
  --connection-ref demo_CodeAppDemoSharePoint `
  --solution-id 6e55662f-9f90-f111-b8da-6045bdd3abfb `
  --dataset '@envvar:demo_CodeAppDemo_Site' `
  --resource-name '@envvar:demo_CodeAppDemo_Announcements' `
  --non-interactive
```

Do not add the same physical list first with `--connection-id`; that creates a second hard-coded data source. If `announcements` already exists, remove it with `npx.cmd power-apps delete-data-source --api-id shared_sharepointonline --data-source-name announcements --force --non-interactive` before regenerating.

## Validate

Static repository validation:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Test-CodeAppDemoAlm.ps1
```

Static plus live SPDEV-Dev2 validation (requires an Azure CLI login that can read Dataverse):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/Test-CodeAppDemoAlm.ps1 -Live
```

## Deploy to another environment

1. Create a SharePoint Online connection in the target environment using an identity authorized for the target site.
2. Copy `power-platform/alm/deployment-settings.target.template.json` outside source control and replace all three placeholders.
3. Import the managed solution with the completed settings file:

   ```powershell
   pac.cmd solution import `
     --path .\artifacts\CodeAppDemo_managed.zip `
     --settings-file .\artifacts\deployment-settings.target.json `
     --publish-changes
   ```

4. Confirm the imported connection reference is bound and both environment variables have current values.
5. Run the live validator against the target Dataverse URL, then perform an authenticated Power Apps UI smoke test.

The target SharePoint site must contain an Announcements list with the columns expected by `AnnouncementsModel`. A connection reference selects the authenticated connector connection; environment variables select the site and list. Neither mechanism provisions the SharePoint list itself.

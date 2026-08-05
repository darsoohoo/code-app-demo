# Code App Demo

A Power Apps code app for managing team tasks in Dataverse and displaying the latest Published announcement from SharePoint.

## Development

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd run build
npx.cmd power-apps run
```

Authenticated Power Apps Local Play is required for live Dataverse and SharePoint calls; plain localhost does not provide the Power Apps data bridge.

## Power Platform configuration

The app is packaged in solution `CodeAppDemo`. Its SharePoint binding uses a solution connection reference and linked data-source environment variables so the site, list, and connector connection can be supplied per environment. See [docs/alm.md](docs/alm.md) for regeneration, validation, and deployment instructions.

Current implementation and continuation details are maintained in [docs/project-handoff.md](docs/project-handoff.md).

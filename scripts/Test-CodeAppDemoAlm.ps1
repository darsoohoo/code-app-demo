[CmdletBinding()]
param(
    [switch]$Live,
    [string]$EnvironmentUrl = 'https://spdev-dev2.crm.dynamics.com'
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$contractPath = Join-Path $repositoryRoot 'power-platform/alm/sharepoint-bindings.json'
$configPath = Join-Path $repositoryRoot 'power.config.json'
$contract = Get-Content -LiteralPath $contractPath -Raw | ConvertFrom-Json
$config = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json

function Assert-Equal {
    param(
        [Parameter(Mandatory)]$Actual,
        [Parameter(Mandatory)]$Expected,
        [Parameter(Mandatory)][string]$Message
    )

    if ($Actual -ne $Expected) {
        throw "$Message Expected '$Expected', received '$Actual'."
    }
}

$sharePointReferences = @(
    $config.connectionReferences.psobject.Properties |
        Where-Object { $_.Value.id -eq $contract.connector.apiId }
)

Assert-Equal $sharePointReferences.Count 1 'The app must contain exactly one SharePoint connection reference.'
$sharePointReference = $sharePointReferences[0].Value
Assert-Equal $sharePointReference.xrmConnectionReferenceLogicalName $contract.connector.connectionReferenceLogicalName 'The app connection reference is not solution-aware.'
Assert-Equal @($sharePointReference.dataSources).Count 1 'The SharePoint reference must expose exactly one data source.'
Assert-Equal @($sharePointReference.dataSources)[0] $contract.appDataSourceName 'The SharePoint data-source name changed.'

$datasetProperty = @($sharePointReference.dataSets.psobject.Properties)
Assert-Equal $datasetProperty.Count 1 'The SharePoint reference must contain one development fallback dataset.'
$dataset = $datasetProperty[0].Value
Assert-Equal $dataset.datasetOverride.environmentVariableName $contract.environmentVariables.site.schemaName 'The site environment-variable override is missing.'
$dataSourceProperty = @($dataset.dataSources.psobject.Properties)
Assert-Equal $dataSourceProperty.Count 1 'The SharePoint dataset must contain one list.'
Assert-Equal $dataSourceProperty[0].Name $contract.appDataSourceName 'The configured SharePoint list name changed.'
Assert-Equal $dataSourceProperty[0].Value.tableNameOverride.environmentVariableName $contract.environmentVariables.announcements.schemaName 'The list environment-variable override is missing.'

Write-Output 'Static ALM validation passed.'

if (-not $Live) {
    return
}

if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw 'Azure CLI is required for live validation because it supplies the Dataverse access token.'
}

$token = (az account get-access-token --resource $EnvironmentUrl --output json | ConvertFrom-Json).accessToken
if (-not $token) {
    throw 'Azure CLI did not return a Dataverse access token.'
}

$headers = @{
    Authorization = "Bearer $token"
    Accept = 'application/json'
}

$connectionLogicalName = $contract.connector.connectionReferenceLogicalName
$connectionFilter = [uri]::EscapeDataString("connectionreferencelogicalname eq '$connectionLogicalName'")
$connectionUri = "$EnvironmentUrl/api/data/v9.2/connectionreferences?`$select=connectionreferenceid,connectionreferencelogicalname,connectorid,connectionid&`$filter=$connectionFilter"
$connections = @((Invoke-RestMethod -Method Get -Uri $connectionUri -Headers $headers).value)
Assert-Equal $connections.Count 1 'The live connection reference is missing or duplicated.'
Assert-Equal $connections[0].connectorid $contract.connector.apiId 'The live connection reference targets the wrong connector.'
if ([string]::IsNullOrWhiteSpace($connections[0].connectionid)) {
    throw 'The live connection reference is not bound to a SharePoint connection.'
}

$siteSchemaName = $contract.environmentVariables.site.schemaName
$listSchemaName = $contract.environmentVariables.announcements.schemaName
$definitionFilter = [uri]::EscapeDataString("schemaname eq '$siteSchemaName' or schemaname eq '$listSchemaName'")
$definitionUri = "$EnvironmentUrl/api/data/v9.2/environmentvariabledefinitions?`$select=environmentvariabledefinitionid,schemaname,type,parameterkey,apiid,defaultvalue,_parentdefinitionid_value&`$expand=environmentvariabledefinition_environmentvariablevalue(`$select=value,statecode)&`$filter=$definitionFilter"
$definitions = @((Invoke-RestMethod -Method Get -Uri $definitionUri -Headers $headers).value)
Assert-Equal $definitions.Count 2 'The live SharePoint data-source environment variables are missing or duplicated.'

$siteDefinition = $definitions | Where-Object { $_.schemaname -eq $siteSchemaName }
$listDefinition = $definitions | Where-Object { $_.schemaname -eq $listSchemaName }
Assert-Equal $siteDefinition.type $contract.environmentVariables.site.type 'The site variable has the wrong type.'
Assert-Equal $siteDefinition.parameterkey $contract.environmentVariables.site.parameterKey 'The site variable has the wrong parameter key.'
Assert-Equal $listDefinition.type $contract.environmentVariables.announcements.type 'The list variable has the wrong type.'
Assert-Equal $listDefinition.parameterkey $contract.environmentVariables.announcements.parameterKey 'The list variable has the wrong parameter key.'
Assert-Equal $listDefinition._parentdefinitionid_value $siteDefinition.environmentvariabledefinitionid 'The list variable is not linked to the site variable.'

foreach ($definition in @($siteDefinition, $listDefinition)) {
    Assert-Equal $definition.apiid $contract.connector.apiId.ToLowerInvariant() "The $($definition.schemaname) API ID is incorrect."
    if ($null -ne $definition.defaultvalue) {
        throw "$($definition.schemaname) must use an environment current value, not a solution default."
    }

    $currentValues = @($definition.environmentvariabledefinition_environmentvariablevalue | Where-Object { $_.statecode -eq 0 })
    Assert-Equal $currentValues.Count 1 "$($definition.schemaname) must have exactly one active current value."
    if ([string]::IsNullOrWhiteSpace($currentValues[0].value)) {
        throw "$($definition.schemaname) has an empty current value."
    }
}

$solutionId = $contract.solution.id
$objectIds = @(
    $connections[0].connectionreferenceid,
    $siteDefinition.environmentvariabledefinitionid,
    $listDefinition.environmentvariabledefinitionid
)
$objectClauses = $objectIds | ForEach-Object { "objectid eq $_" }
$componentFilter = [uri]::EscapeDataString("_solutionid_value eq $solutionId and (" + ($objectClauses -join ' or ') + ')')
$componentUri = "$EnvironmentUrl/api/data/v9.2/solutioncomponents?`$select=objectid,componenttype&`$filter=$componentFilter"
$components = @((Invoke-RestMethod -Method Get -Uri $componentUri -Headers $headers).value)
Assert-Equal $components.Count 3 'One or more ALM components are not members of the CodeAppDemo solution.'

Write-Output 'Live ALM validation passed.'

$Root = "D:\bem-algerie"

$Subjects = @(
"arabic",
"mathematics",
"french",
"english",
"physics",
"science",
"history-geography",
"islamic",
"civic",
"tamazight"
)

New-Item -ItemType Directory -Force -Path $Root | Out-Null

foreach ($Folder in @("css","js","data","exams","corrections")) {
    New-Item -ItemType Directory -Force -Path (Join-Path $Root $Folder) | Out-Null
}

foreach ($Year in 2000..2026) {
    foreach ($Subject in $Subjects) {
        New-Item -ItemType Directory -Force -Path "$Root\exams\$Year\$Subject" | Out-Null
        New-Item -ItemType Directory -Force -Path "$Root\corrections\$Year\$Subject" | Out-Null
    }
}

Write-Host ""
Write-Host "Structure creee avec succes dans D:\bem-algerie" -ForegroundColor Green
Write-Host "Annees: 2000 a 2026"
Write-Host "Matieres: $($Subjects.Count)"
Pause

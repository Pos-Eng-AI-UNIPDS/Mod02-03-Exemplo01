# Aplicação segura do pacote na cópia local do repositório original.
# Uso: .\aplicar-branch.ps1 -Repositorio 'C:\Pós\Mod02-03-Exemplo01'
param(
  [Parameter(Mandatory = $true)]
  [string]$Repositorio
)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path $Repositorio).Path
$source = $PSScriptRoot
$branch = 'feat/recomendacao-filmes'

if (-not (Test-Path (Join-Path $repo '.git'))) { throw 'O destino não é a raiz de um repositório Git.' }
$dirty = @(git -C $repo status --porcelain)
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível consultar o status do Git.' }
if ($dirty.Count -gt 0) { throw 'O repositório tem alterações locais. Faça commit/stash antes de aplicar.' }
$existingBranch = @(git -C $repo branch --list $branch)
if ($existingBranch.Count -gt 0) { throw "A branch $branch já existe localmente. Use outro diretório ou renomeie-a." }

& git -C $repo switch main
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível trocar para main.' }
& git -C $repo switch -c $branch
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível criar a branch.' }

$obsolete = @(
  'data/products.json',
  'src/controller/ProductController.js',
  'src/service/ProductService.js',
  'src/view/ProductView.js',
  'src/view/templates/product-card.html',
  'src/view/templates/past-purchase.html',
  'demo.png'
)
foreach ($relative in $obsolete) {
  $target = Join-Path $repo ($relative.Replace('/', [IO.Path]::DirectorySeparatorChar))
  if (Test-Path $target) { Remove-Item -LiteralPath $target -Force }
}

$items = @('package.json', 'index.html', 'style.css', 'README.md', 'GUIA_COMPARACAO.md', 'refs.txt', '.vscode', 'data', 'src', 'tests')
foreach ($item in $items) {
  $sourcePath = Join-Path $source $item
  $targetPath = Join-Path $repo $item
  if (Test-Path $sourcePath -PathType Container) {
    # Copia o CONTEÚDO, evitando criar data/data ou src/src se a pasta já existir.
    New-Item -Path $targetPath -ItemType Directory -Force | Out-Null
    Get-ChildItem -Path $sourcePath -Recurse -File | ForEach-Object {
      $relative = $_.FullName.Substring($sourcePath.Length).TrimStart('\', '/')
      $destination = Join-Path $targetPath $relative
      New-Item -Path (Split-Path $destination -Parent) -ItemType Directory -Force | Out-Null
      Copy-Item -LiteralPath $_.FullName -Destination $destination -Force
    }
  } else {
    Copy-Item -LiteralPath $sourcePath -Destination $targetPath -Force
  }
}

# O lock original contém o pacote TensorFlow.js. Mantemos as versões e atualizamos só o nome.
$lockPath = Join-Path $repo 'package-lock.json'
if (Test-Path $lockPath) {
  $lockText = [IO.File]::ReadAllText($lockPath)
  $lockText = $lockText.Replace('"ecommerce-recomendations-with-ml"', '"recomendacao-filmes-tensorflowjs"')
  [IO.File]::WriteAllText($lockPath, $lockText)
}

& git -C $repo add -A
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar os arquivos com git add.' }
& git -C $repo commit -m 'feat: adaptar sistema de recomendacao de produtos para filmes'
if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar o commit.' }
Write-Host "`nBranch criada e commitada: $branch" -ForegroundColor Green
Write-Host "Arquivos prontos. Para publicar: git -C `"$repo`" push -u origin $branch"
Write-Host "Para testar: cd `"$repo`"; npm install; npm test; npm start"

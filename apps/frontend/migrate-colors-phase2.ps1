# Semantic Color Migration Script - Phase 2
# Catches remaining instances

$files = Get-ChildItem -Path "src" -Include *.tsx,*.ts,*.jsx,*.js -Recurse

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $original = $content
    
    # Additional text colors that were missed
    $content = $content -replace 'text-gray-200\b', 'text-muted-foreground/40'
    $content = $content -replace 'hover:text-gray-200\b', 'hover:text-muted-foreground/40'
    
    # Additional background colors
    $content = $content -replace 'bg-gray-200\b', 'bg-muted'
    $content = $content -replace 'hover:bg-gray-200\b', 'hover:bg-muted'
    
    # Additional border colors  
    $content = $content -replace 'border-gray-200/60\b', 'border-border/60'
    $content = $content -replace 'border-gray-200/50\b', 'border-border/50'
    
    # Remaining indigo colors
    $content = $content -replace 'bg-indigo-200\b', 'bg-primary/30'
    $content = $content -replace 'hover:bg-indigo-200\b', 'hover:bg-primary/30'
    
    # Additional hover states for gray
    $content = $content -replace 'hover:bg-gray-200/50\b', 'hover:bg-muted/50'
    
    # Specific patterns in class strings
    $content = $content -replace 'shadow-indigo-500/5\b', 'shadow-primary/5'
    $content = $content -replace 'shadow-indigo-500/20\b', 'shadow-primary/20'
    $content = $content -replace 'shadow-indigo-200\b', 'shadow-primary/20'
    $content = $content -replace 'focus:ring-indigo-500\b', 'focus:ring-primary'
    $content = $content -replace 'focus:ring-indigo-500/20\b', 'focus:ring-primary/20'
    $content = $content -replace 'focus:border-indigo-500\b', 'focus:border-primary'
    
    # Only write if content changed
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Updated: $($file.FullName)"
    }
}

Write-Host "`nPhase 2 migration complete!"

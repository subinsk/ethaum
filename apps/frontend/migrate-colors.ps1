# Semantic Color Migration Script
# This script replaces hardcoded Tailwind colors with semantic CSS variables

$files = Get-ChildItem -Path "src" -Include *.tsx,*.ts,*.jsx,*.js -Recurse

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $original = $content
    
    # Text colors
    $content = $content -replace 'text-gray-900\b', 'text-foreground'
    $content = $content -replace 'text-gray-800\b', 'text-foreground'
    $content = $content -replace 'text-gray-700\b', 'text-card-foreground'
    $content = $content -replace 'text-gray-600\b', 'text-muted-foreground'
    $content = $content -replace 'text-gray-500\b', 'text-muted-foreground'
    $content = $content -replace 'text-gray-400\b', 'text-muted-foreground'
    $content = $content -replace 'text-indigo-600\b', 'text-primary'
    $content = $content -replace 'text-indigo-700\b', 'text-primary'
    $content = $content -replace 'text-green-600\b', 'text-success'
    $content = $content -replace 'text-green-700\b', 'text-success'
    $content = $content -replace 'text-red-600\b', 'text-destructive'
    $content = $content -replace 'text-blue-600\b', 'text-info'
    $content = $content -replace 'text-purple-600\b', 'text-accent'
    $content = $content -replace 'text-yellow-400\b', 'text-warning'
    
    # Background colors
    $content = $content -replace 'bg-white\b', 'bg-card'
    $content = $content -replace 'bg-gray-50\b', 'bg-background'
    $content = $content -replace 'bg-gray-100\b', 'bg-muted'
    $content = $content -replace 'bg-gray-900\b', 'bg-foreground'
    $content = $content -replace 'bg-indigo-50\b', 'bg-primary/10'
    $content = $content -replace 'bg-indigo-100\b', 'bg-primary/20'
    $content = $content -replace 'bg-indigo-600\b', 'bg-primary'
    $content = $content -replace 'bg-indigo-700\b', 'bg-primary'
    $content = $content -replace 'bg-green-50\b', 'bg-success/10'
    $content = $content -replace 'bg-green-100\b', 'bg-success/20'
    $content = $content -replace 'bg-green-600\b', 'bg-success'
    $content = $content -replace 'bg-red-50\b', 'bg-destructive/10'
    $content = $content -replace 'bg-red-600\b', 'bg-destructive'
    $content = $content -replace 'bg-blue-100\b', 'bg-info/20'
    $content = $content -replace 'bg-blue-600\b', 'bg-info'
    $content = $content -replace 'bg-purple-100\b', 'bg-accent/20'
    $content = $content -replace 'bg-purple-600\b', 'bg-accent'
    $content = $content -replace 'bg-yellow-100\b', 'bg-warning/20'
    $content = $content -replace 'bg-orange-100\b', 'bg-warning/20'
    $content = $content -replace 'bg-amber-100\b', 'bg-warning/20'
    
    # Border colors
    $content = $content -replace 'border-gray-100\b', 'border-border/50'
    $content = $content -replace 'border-gray-200\b', 'border-border'
    $content = $content -replace 'border-gray-300\b', 'border-input'
    $content = $content -replace 'border-indigo-100\b', 'border-primary/20'
    $content = $content -replace 'border-indigo-300\b', 'border-primary/50'
    $content = $content -replace 'border-indigo-600\b', 'border-primary'
    $content = $content -replace 'border-green-100\b', 'border-success/20'
    $content = $content -replace 'border-green-200\b', 'border-success/30'
    $content = $content -replace 'border-red-100\b', 'border-destructive/20'
    $content = $content -replace 'border-amber-200\b', 'border-warning/30'
    
    # Hover states
    $content = $content -replace 'hover:text-gray-900\b', 'hover:text-foreground'
    $content = $content -replace 'hover:text-gray-700\b', 'hover:text-card-foreground'
    $content = $content -replace 'hover:text-gray-600\b', 'hover:text-muted-foreground'
    $content = $content -replace 'hover:text-indigo-600\b', 'hover:text-primary'
    $content = $content -replace 'hover:text-indigo-700\b', 'hover:text-primary'
    $content = $content -replace 'hover:text-red-600\b', 'hover:text-destructive'
    $content = $content -replace 'hover:bg-gray-50\b', 'hover:bg-muted/50'
    $content = $content -replace 'hover:bg-gray-100\b', 'hover:bg-muted'
    $content = $content -replace 'hover:bg-gray-800\b', 'hover:bg-foreground/90'
    $content = $content -replace 'hover:bg-indigo-50\b', 'hover:bg-primary/10'
    $content = $content -replace 'hover:bg-indigo-100\b', 'hover:bg-primary/20'
    $content = $content -replace 'hover:bg-indigo-700\b', 'hover:bg-primary/90'
    $content = $content -replace 'hover:bg-red-50\b', 'hover:bg-destructive/10'
    $content = $content -replace 'hover:border-gray-300\b', 'hover:border-input'
    $content = $content -replace 'hover:border-indigo-300\b', 'hover:border-primary/50'
    
    # Hex colors in strings
    $content = $content -replace "'#4f46e5'", "'hsl(var(--primary))'"
    $content = $content -replace '"#4f46e5"', '"hsl(var(--primary))"'
    $content = $content -replace "'#94a3b8'", "'hsl(var(--muted))'"
    $content = $content -replace '"#94a3b8"', '"hsl(var(--muted))"'
    $content = $content -replace "'#10B981'", "'hsl(var(--success))'"
    $content = $content -replace '"#10B981"', '"hsl(var(--success))"'
    $content = $content -replace "'#EF4444'", "'hsl(var(--destructive))'"
    $content = $content -replace '"#EF4444"', '"hsl(var(--destructive))"'
    $content = $content -replace "'#6B7280'", "'hsl(var(--muted))'"
    $content = $content -replace '"#6B7280"', '"hsl(var(--muted))"'
    
    # Only write if content changed
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Updated: $($file.FullName)"
    }
}

Write-Host "`nMigration complete!"

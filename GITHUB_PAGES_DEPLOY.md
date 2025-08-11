# GitHub Pages Deployment

## Setup GitHub Pages Deployment

### Prerequisites
- GitHub account
- Repository for your project

### Method 1: GitHub Actions (Automated)
1. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    permissions:
      contents: read
      pages: write
      id-token: write
      
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Setup Pages
      uses: actions/configure-pages@v4
      
    - name: Upload artifact
      uses: actions/upload-pages-artifact@v3
      with:
        path: ./dist
        
    - name: Deploy to GitHub Pages
      id: deployment
      uses: actions/deploy-pages@v4
```

2. Push to GitHub
3. Go to repository Settings > Pages
4. Select "GitHub Actions" as source
5. Your app will be live at: `https://[username].github.io/[repository]`

### Method 2: gh-pages package
```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add deploy script to package.json
# "scripts": {
#   "deploy": "npm run build && gh-pages -d dist"
# }

# Deploy
npm run deploy
```

## Configuration Needed
You may need to update `vite.config.ts` for GitHub Pages:

```typescript
export default defineConfig({
  plugins: [react()],
  base: '/your-repository-name/',
  build: {
    outDir: 'dist',
  },
})
```

## Benefits
- Free hosting
- HTTPS enabled
- Custom domains supported
- Integrated with GitHub workflow

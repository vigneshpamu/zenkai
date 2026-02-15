# Zenkai Publishing Guide

## Step 1: Prepare for Publishing

### 1.1 Update package.json
Make sure these fields are correct:
- `name`: "zenkai" (already set)
- `version`: "0.1.0" (start with this)
- `author`: Your name/email
- `repository`: GitHub repo URL
- `license`: "MIT"

### 1.2 Build Everything
```bash
cd zenkai
npm run build:all
```

This creates:
- `dist/` - Library files
- `bin/` - CLI files
- `templates/` - Project templates

---

## Step 2: Create GitHub Repository

### 2.1 Initialize Git
```bash
cd /Volumes/Vignesh\ External\ Storage\ \(SSD\)/Vignesh/Projects/Zenkai

# Create main repo
git init
git add zenkai/
git commit -m "Initial commit: Zenkai v0.1.0"
```

### 2.2 Create .gitignore
```
node_modules/
dist/
*.log
.DS_Store
.env
coverage/
```

### 2.3 Push to GitHub
```bash
# Create repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/zenkai.git
git branch -M main
git push -u origin main
```

---

## Step 3: Publish to npm

### 3.1 Login to npm
```bash
npm login
# Enter your npm username, password, email
```

### 3.2 Verify What Will Be Published
```bash
npm pack --dry-run
```

This shows the files that will be included.

### 3.3 Publish
```bash
npm publish
```

For first publish, the package name "zenkai" might be taken. Options:
- Use scoped name: `@yourusername/zenkai`
- Check if name is available: `npm search zenkai`

### 3.4 Verify Publication
```bash
npm info zenkai
```

---

## Step 4: Users Can Now Use It

```bash
# Create a new project
npx zenkai awaken my-app

# Or install as dependency
npm install zenkai
```

---

## Files to Include in npm Package

The `files` field in package.json controls this:
```json
"files": [
  "dist",      // Library
  "bin",       // CLI
  "templates", // Project templates
  "README.md"
]
```

---

## What NOT to Publish

- `src/` - Source files (users get compiled `dist/`)
- `tests/` - Test files
- `examples/` - Keep in GitHub only
- `node_modules/` - Never include
- `.git/` - Git data

---

## Version Updates

Follow semantic versioning:
- `0.1.0` → `0.1.1` - Bug fixes
- `0.1.0` → `0.2.0` - New features (backward compatible)
- `0.1.0` → `1.0.0` - Breaking changes

```bash
# Update version
npm version patch  # 0.1.0 → 0.1.1
npm version minor  # 0.1.0 → 0.2.0
npm version major  # 0.1.0 → 1.0.0

# Publish new version
npm publish
```

---

## Checklist Before Publishing

- [ ] All tests pass (`npm test`)
- [ ] Build succeeds (`npm run build:all`)
- [ ] CLI works (`node bin/cli.js --help`)
- [ ] README.md is complete
- [ ] package.json has correct info
- [ ] .gitignore is set up
- [ ] LICENSE file exists

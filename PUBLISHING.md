# Publishing Guide: smart-env-validator

## Prerequisites

Before publishing, you need:

1. **NPM Account**: Create one at https://www.npmjs.com/signup
2. **GitHub Account**: Create one at https://github.com/signup
3. **Git installed**: Already done ✅
4. **NPM CLI logged in**: Run `npm login`

---

## Step 1: Update package.json

⚠️ **IMPORTANT**: Update these fields in `package.json`:

```json
"author": "Your Name <your.email@example.com>",
"repository": {
  "type": "git",
  "url": "https://github.com/YOUR_USERNAME/smart-env-validator.git"
},
"homepage": "https://github.com/YOUR_USERNAME/smart-env-validator#readme",
"bugs": {
  "url": "https://github.com/YOUR_USERNAME/smart-env-validator/issues"
}
```

Replace:
- `Your Name` with your actual name
- `your.email@example.com` with your email
- `YOUR_USERNAME` with your GitHub username

---

## Step 2: Create GitHub Repository

### Option A: Via GitHub Website (Recommended)

1. Go to https://github.com/new
2. Repository name: `smart-env-validator`
3. Description: "Production-ready environment variable validation with TypeScript support"
4. **Keep it PUBLIC**
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

### Option B: Via GitHub CLI

```bash
gh repo create smart-env-validator --public --source=. --remote=origin
```

---

## Step 3: Push to GitHub

Run these commands in your terminal:

```bash
# Add all files
git add .

# Commit
git commit -m "Initial release: v1.0.0"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/smart-env-validator.git

# Push to GitHub
git push -u origin main
```

If you get an error about branch name, try:
```bash
git branch -M main
git push -u origin main
```

---

## Step 4: Build the Package

```bash
pnpm build
```

This creates the `dist/` folder with compiled code.

---

## Step 5: Test the Package Locally (Optional but Recommended)

```bash
# Run tests
pnpm test

# Test the CLI
node dist/bin/smart-env.js --help
```

---

## Step 6: Login to NPM

```bash
npm login
```

Enter your NPM credentials when prompted.

---

## Step 7: Publish to NPM

```bash
npm publish --access public
```

✅ **Done!** Your package is now live at:
- NPM: https://www.npmjs.com/package/smart-env-validator
- GitHub: https://github.com/YOUR_USERNAME/smart-env-validator

---

## Step 8: Verify Installation

Test that others can install it:

```bash
# In a different directory
npm install smart-env-validator
```

---

## Future Updates

When you make changes and want to publish a new version:

```bash
# 1. Update version in package.json (e.g., 1.0.0 -> 1.0.1)
npm version patch  # for bug fixes
# or
npm version minor  # for new features
# or
npm version major  # for breaking changes

# 2. Build
pnpm build

# 3. Commit and push to GitHub
git add .
git commit -m "Release v1.0.1"
git push

# 4. Publish to NPM
npm publish
```

---

## Troubleshooting

### "Package name already taken"

If someone already has `smart-env-validator`, you need to:

1. **Option A**: Use a scoped package name
   ```json
   "name": "@your-username/smart-env-validator"
   ```

2. **Option B**: Choose a different name
   ```json
   "name": "smart-environment-validator"
   ```

### "You must be logged in to publish"

Run `npm login` and enter your credentials.

### "Permission denied"

Make sure you own the package name or use a scoped package.

---

## Quick Command Reference

```bash
# GitHub
git add .
git commit -m "Initial release"
git push

# NPM
npm login
npm publish --access public

# Version updates
npm version patch
npm version minor
npm version major
```

---

## What Gets Published?

Only these files (defined in `package.json` "files"):
- `dist/` - Compiled code
- `README.md` - Automatically included
- `package.json` - Automatically included
- `LICENSE` - If you have one

**NOT published** (thanks to `.npmignore`):
- `src/` - Source code
- `tests/` - Test files
- `node_modules/`
- `.env` files

---

## Success Checklist

- [ ] Updated `package.json` with your info
- [ ] Created GitHub repository
- [ ] Pushed code to GitHub
- [ ] Built the package (`pnpm build`)
- [ ] Logged into NPM (`npm login`)
- [ ] Published to NPM (`npm publish --access public`)
- [ ] Verified installation works

🎉 **Congratulations! You're now a published NPM package author!**

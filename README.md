# Secure Backup website

Source of [secure-backup-site.vercel.app](https://secure-backup-site.vercel.app), the landing page, user guide, security model, release notes and legal pages for [Secure Backup](https://github.com/abdulwalidal/secure-backup).

## Pages

| Path | File | Purpose |
|---|---|---|
| `/` | `index.html` | Product page: features, screenshots, comparison, downloads, FAQ |
| `/guide` | `guide.html` | User guide: install, back up, Google Drive, restore, recovery, troubleshooting |
| `/security` | `security.html` | Security model and limitations |
| `/changelog` | `changelog.html` | Release notes, linked to GitHub issues |
| `/privacy` | `privacy.html` | Privacy policy (linked from the Google OAuth consent screen: keep this URL stable) |
| `/terms` | `terms.html` | Terms of service |

## How it works

- Plain HTML and CSS with no framework or build step. Vercel serves the files as-is (`cleanUrls` gives extensionless URLs).
- `style.css` holds the whole design system (dark and light themes via CSS variables).
- `theme.js` applies the saved or system theme before first paint; `site.js` handles the menu, theme toggle, screenshot tabs and the download buttons.
- Download buttons detect the visitor's OS and read the latest release from the GitHub API (`/repos/abdulwalidal/secure-backup/releases/latest`), so new releases appear automatically.
- There are no inline scripts, so `vercel.json` can send a strict Content Security Policy.
- Screenshots in `images/` are captured from the real app UI.

## Local preview

```bash
npx serve .          # or: python3 -m http.server 8000
```

## Deploy

Every push to `main` deploys to Vercel automatically.

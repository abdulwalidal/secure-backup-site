# Secure Backup website

Source of [awstudios.dev/securebackup](https://awstudios.dev/securebackup), the landing page, user guide, security model, release notes and legal pages for [Secure Backup](https://github.com/abdulwalidal/secure-backup).

## Pages

| Path | File | Purpose |
|---|---|---|
| `/securebackup` | `securebackup/index.html` | Product page: features, screenshots, comparison, downloads, FAQ |
| `/securebackup/guide` | `securebackup/guide.html` | User guide: install, back up, Google Drive, restore, recovery, troubleshooting |
| `/securebackup/security` | `securebackup/security.html` | Security model and limitations |
| `/securebackup/changelog` | `securebackup/changelog.html` | Release notes, linked to GitHub issues |
| `/securebackup/privacy` | `securebackup/privacy.html` | Privacy policy (linked from the Google OAuth consent screen: keep this URL stable) |
| `/securebackup/terms` | `securebackup/terms.html` | Terms of service |

## How it works

- Everything lives in `securebackup/`, so the site is served under the `/securebackup` path. Internal links and assets use absolute `/securebackup/...` paths.
- `awstudios.dev` belongs to the main Vercel project (lockra-website). Its `vercel.json` rewrites `/securebackup/*` to this project (`secure-backup-site.vercel.app/securebackup/*`).
- This project's `vercel.json` sends `securebackup.awstudios.dev/*` to `awstudios.dev/securebackup/*` with a 308 redirect. It also redirects the old root URLs (`/privacy`, `/guide`, …) to their new paths, because the Google OAuth consent screen links to `/privacy`.
- Plain HTML and CSS with no framework or build step. Vercel serves the files as-is (`cleanUrls` gives extensionless URLs).
- `style.css` holds the whole design system (dark and light themes via CSS variables).
- `theme.js` applies the saved or system theme before first paint; `site.js` handles the menu, theme toggle, screenshot tabs and the download buttons.
- Download buttons detect the visitor's OS and read the latest release from the GitHub API (`/repos/abdulwalidal/secure-backup/releases/latest`), so new releases appear automatically.
- There are no inline scripts, so `vercel.json` can send a strict Content Security Policy.
- Screenshots in `images/` are captured from the real app UI.

## Local preview

```bash
npx serve .          # then open http://localhost:3000/securebackup
```

## Deploy

Every push to `main` deploys to Vercel automatically.

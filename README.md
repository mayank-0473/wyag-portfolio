# WYAG Portfolio

A React and Vite portfolio for the Write Yourself a Git project.

## Run locally

```sh
npm ci
npm run dev
```

## Build

```sh
npm run build
npm run preview
```

## Deploy

Every push to `main` builds and deploys the site to GitHub Pages. The build uses the repository name as its Pages base path, so project pages load JavaScript and CSS assets correctly. You can also start a deployment from the Actions tab with **Deploy portfolio to GitHub Pages** → **Run workflow**.

The page background is generated with CSS, so the site does not rely on untracked video or image files.

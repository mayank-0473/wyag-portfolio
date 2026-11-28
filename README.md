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

The repository includes a GitHub Actions workflow that builds and deploys the site to GitHub Pages on every push to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. You can also start a deployment from **Actions → Deploy portfolio to GitHub Pages → Run workflow**.

The workflow builds Vite with the repository path as its base URL, so the JavaScript, styles, background video, and poster load from the project site. The media files are tracked in `public/bg/` and included in the deployment artifact.

After deployment, the site is available at <https://mayank-0473.github.io/wyag-portfolio/>.

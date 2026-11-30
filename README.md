# MANEKO website — GitHub Pages

The website files (`index.html`, other pages, CSS, JavaScript and `assets/`) are at the repository root, matching the existing GitHub Pages setting:

- Source: Deploy from a branch
- Branch: main
- Folder: / (root)
- Website: https://pongsant.github.io/ooma_web_test/

## Publish the prepared files with GitHub Desktop

1. Select the `ooma_web_test` repository.
2. Review the website files under Changes.
3. Enter a summary such as `Add MANEKO website for GitHub Pages`.
4. Click **Commit to main**, then **Push origin**.
5. Wait for the Pages deployment to finish in GitHub Actions.

The local `maneko-demo/` directory is a separate Sites working repository. The outer repository ignores it so it is not accidentally committed as an embedded repository. Its original Git history is preserved. Deployment `.tar.gz` archives are not the website entry point; archives already committed remain in history.

## Refresh GitHub Pages after future website changes

Run from this folder:

    python3 prepare_github_pages.py

Then review, commit and push the changed root files with GitHub Desktop. The exporter copies only website content from `maneko-demo/dist/`; it does not copy Git metadata or Sites configuration. On another machine without that local working directory, the published root files can be edited directly.

## Local preview

    python3 -m http.server 4173

Open http://localhost:4173/. The contact form is a local-only demo and does not send messages.

The exporter adds a content hash to local CSS/JavaScript URLs (for example `pages.css?v=...`). When an asset changes, its URL changes too, so browsers fetch the current file after GitHub Pages deploys. A local edit still requires Commit and Push to update GitHub Pages; a successful deployment only serves the files in the pushed commit.

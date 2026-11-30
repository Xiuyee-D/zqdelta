# Site maintenance

Owner’s guide for `Xiuyee-D/zqdelta`.

## Local development

Requires Docker, Git and Node/npm. `doctor` reports missing tools.

```bash
./bin/dev doctor
./bin/dev setup
./bin/dev start
```

Preview: <http://localhost:4000/zqdelta/>. Use `restart` after configuration changes, `stop` to stop preview, and `build` to generate `_site/`. Keep `baseurl: /zqdelta`.

## Content

| Content                               | Source                             |
| ------------------------------------- | ---------------------------------- |
| About, Projects, Blog, Awards and 404 | `_pages/`                          |
| Paired project details                | `_projects/`                       |
| Bilingual blog metadata and outlines  | `_posts/`                          |
| Shared Chinese blog bodies            | `_includes/blog-content/`          |
| Publications                          | `_bibliography/publications.bib`   |
| UI text and contacts                  | `_data/i18n/`, `_data/socials.yml` |

English is the default; Chinese uses `/zh/`. Edit Chinese first, then synchronize English. Keep stable URLs and translation keys. Blog bodies remain one shared Chinese copy; only metadata and outlines are bilingual.

Projects and posts require `published: true`. Projects sort ongoing first (`status: ongoing`, no `sort_date`), then by completion month (`sort_date: "YYYY-MM"`). Blog posts sort by creation date. Use existing paired files as content templates.

Fonts, avatar derivatives and icons are committed assets. Keep generated files with their manifests, original artwork and licenses. Third-party scripts retain their original bytes, integrity values and notices: [fonts](../assets/fonts/README.md), [browser dependencies](../assets/js/third-party/README.md).

## Checks and publication

```bash
./bin/dev check --final
npm run test:links
npm run test:site
```

These check formatting, bilingual synchronization, template overrides, the production build, internal links and browser behavior. WebKit coverage does not replace Safari device testing; Linux WebKit video playback remains unverified.

After translating and formatting, use `./bin/dev translations --record`. After template edits, review `./bin/dev bundle exec al-folio upgrade overrides audit`, accept only reviewed overrides, then rerun with `--fail-on-stale`.

Pushes to `main` run site checks and CodeQL. Publishing is separate: manually run **Deploy site**, which verifies and publishes the artifact to `gh-pages`. Keep `.nojekyll` in the artifact and GitHub Pages configured to use that branch’s root.

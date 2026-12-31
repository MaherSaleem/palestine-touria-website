# Testing and publishing

Install the dependencies in the [README](../README.md). Start in the repository root. The tests run against a fresh build in Chromium. The shipped HTML and the intermediate standalone file have different PDF controls.

```sh
python project.py test
python project.py test --full --jobs 3
COURSE_HTML=dist/index.html python quick_question_test.py
```

The first command runs the journey, sequencing and learning checks. Full mode also covers exam modes, timers, saved lists, animation, accessibility and responsive layouts. Use one job if memory is limited. Logs and screenshots go under `.qa/`. Investigate any failed script there. The last command reruns just the quick question checks without a rebuild.

## Upgrading stored progress

Use known local HTML releases with synthetic browser data. Never request a learner's browser profile. To obtain a baseline for a new change, run `git show HEAD:dist/index.html > /tmp/prior-course.html` before committing. Point `PRIOR_HTML` to a compatible previous version when checking saved questions, ideas and models. The initial public snapshot has no earlier git history.

Older migration fixtures are optional and kept outside the repository. When those exact snapshots are available, run the following with absolute paths.

```sh
PRIOR_HTML=/path/to/v27.html V26_HTML=/path/to/v26.html LEGACY_HTML=/path/to/v18.html python project.py test --full --jobs 3
```

The v26 fixture enables `progress_update_test.py`. The v18 fixture exercises the earlier course structure in `course_test.py`. Report which fixtures were actually used. Confirm that old links still resolve and a partially answered exam keeps its original answer order and deadline.

## Manual release checks

- On 360 and 1280 px widths, start from a new session, read the introduction and open a lesson. Check horizontal overflow, focus, touch targets and contrast. Open a definition and use browser Back. Verify the scroll position.
- Try both answers to an ungraded quick question. Confirm that only feedback changes. Complete a lesson quiz, retry mistakes and check the next recommendation after a reload.
- Search for «الفرق بين الوقوف والتوقف». Open a comparison, browse a sign group and enlarge a diagram. Test step, pause, replay and reduced motion. Verify labels and direction against the text.
- Save and remove both a question and a lesson idea. Check the review lists after reload. Try a numbered model and a random exam. Verify immediate feedback only in the appropriate mode, exit warning, early submission and timeout. Check that skipped questions stay separate.
- Open the book from the served site. Try the first and last index links and a return link. Check Arabic shaping and diagrams on changed pages. For mobile-specific changes, add real device testing when available.

## Release on GitHub Pages

Every push to `main` starts [Publish driving course](../.github/workflows/pages.yml). The workflow installs Python and Chromium, rebuilds HTML and PDF from source, runs the three smoke tests, then builds and checks the public reader before uploading `_site/`. A failing build stops deployment. The deploy job needs Pages write and OIDC permissions. The build job only has read access to the repository.

- Keep Settings → Pages → Build and deployment → Source set to **GitHub Actions**. Use the [workflow runs](https://github.com/MaherSaleem/palestine-touria-website/actions/workflows/pages.yml) to check a commit or manually redeploy `main`.
- Before shipping, run the full checks locally, review the diff and keep the downloadable files in `dist/` current. Keep personal fixtures, credentials and logs out of git.
- After deployment, verify the published URL with the repository subpath, the XML sitemap and a static lesson, a lesson deep link and the adjacent `Theory.pdf`. Use relative asset URLs. A rebuild can change PDF metadata.
- Preserve the existing storage key. GitHub Pages and the previous hosting domain have separate browser storage. Publishing here leaves the previous site untouched.
- To roll back, revert the faulty change on `main` after checking storage compatibility. The revert triggers the same checks and deployment.

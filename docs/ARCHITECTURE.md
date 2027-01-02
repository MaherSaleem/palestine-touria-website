# Architecture and editing map

This is a static, client-side Arabic application. The HTML embeds CSS, JavaScript, fonts, illustrations and question data. Browser storage stays on the current origin. External references and the downloadable PDF are separate from the HTML.

## Build sequence

1. `build.py` parses the banks and glossary, calls `compile_course()` in `course.py`, embeds the assets and injects source files into `base.html`. It writes the intermediate standalone `Theory.html`. It uses the Python standard library.
2. Scripts share one scope. Their concatenation order is explicit in `build.py`. Keep top-level names unique and preserve initialization order. Register new JS files there. The style order is base, `routing.css`, then `readable.css`.
3. `print.py` loads the intermediate file in Chromium, applies print CSS and executes `print.js`. Lesson lengths are measured before pagination. The two-page index, PDF outline and return links use computed page numbers. PyMuPDF validates link destinations and writes `Theory.pdf`.
4. `site.py` adds the book controls at the HTML placeholders and writes both release files to `dist/`. Use `python site.py --output PATH` only when deliberately copying to another release directory.
5. `project.py` runs those steps in order. Serving uses the existing release, so rebuild after source changes.

## First file to open

| Screen or task | Files | Useful route |
| --- | --- | --- |
| Lesson progress, review search and drills | `plan.js`, `app.js`, `courseFlow.css`, `reviewFlow.css` | `#/`, `#/review` |
| Introduction and reading a lesson | `learn.js`, `draw.js`, `skills.js` | `#/intro`, `#/study/9/1` |
| Lesson order and data migration | `course.txt`, `course.py`, `course.js` | `#/study/5/1` |
| Hash navigation, Back and dialogs | `router.js`, `navigation.css` | `#/glossary?q=وقوف` |
| Sign groups, pictures, corrections | `atlas.js`, `signVectors.js`, `draw.js`, `signReview.js` | `#/signs`, `#/compare/signs` |
| Comparison questions and diagrams | `draw.js`, `numbersArt.js`, `skills.js` | `#/compare/words`, `#/compare/numbers` |
| Animated scenes and labels | `driving.js`, `trafficArt.js`, `ruleExamples.js`, `signExamples.js` | `#/scenes`, `#/study/26/3` |
| Safety, mechanical and glossary figures | `safetyArt.js`, `mechArt.js`, `pictures.js` | `#/study/34/1`, `#/glossary` |
| Personal lists and self-ratings | `bookmarks.js`, `revision.js` | `#/review/saved`, `#/review/ideas`, `#/review/final` |
| Exam setup and attempts | `models.js`, `examFlow.css` | `#/exam/setup/mock`, `#/exam/history` |
| Timers, results, exam grid and model history | `app.js`, `classic.js`, `models.js`, `models.json` | `#/exam`, `#/exam/models/1` |
| Sources and frequency | `app.js`, `scores.py`, `scores.json`, `topics.json` | `#/references/frequency` |

## The data contract

- `signs.txt`, `road.txt`, `extra.txt` and `mech.txt` contain sections beginning with a hash. A question row has eight pipe-separated fields in order — artwork key, heading, explanation, prompt, correct choice, then three distractors. Keep the four choices distinct. Shuffling changes display positions. Internal answer 0 stays correct.
- `build.py` interleaves bank sections in a legacy order. The 23 groups of six supply 138 stable IDs. The teaching order is separate. Each line of `course.txt` contains a lesson title followed by pipe-separated ideas. Each idea ends in one or more keys. A numeric key selects a question. B selects a bonus note, C a comparison, E an extra rule and T a turn example. The first key identifies a saved idea. The compiler checks coverage, duplicate keys and comparison prerequisites.
- `labels.txt` contains 144 sign names in seven groups. Asset keys start at 1. `signSource()` can substitute a vector or processed image. Use the citation mapping in `learn.js` for ministry numbers. Sign-question IDs are computed from the base bank length. A change to either ordering requires a compatibility plan.
- `glossary.txt` groups term, definition and illustration key. Its first group supplies the introduction. Sign breakdown lines in `cues.txt` follow their original examples.
- `models.json` contains 20 numbered rows of 30 stable IDs. `fixedItems()` recreates options, `mix()` builds a random exam and `start()` shuffles displayed answers. Keep published rows stable. The built-in sets are practice material.

## Persistence and navigation

`app.js` loads `ps-theory-v2`, runs `adaptProgress()` then `refreshSavedItems()` and coordinates changes from other tabs. Old links use `#/lessons/N/J`. The router resolves the original ID with `itemOf()`. Current links use `#/study/N/J`. Both URL numbers are one-based and JS indexes start at zero.

Keep `done`, `wrong`, `review`, `places`, `trials`, `bookmarks`, `ideaKeys`, `revised` and `confidence` distinct. `open` can contain a timed exam. `shortRun` stores a separate short attempt. Preserve `uid`, items, answer order, answers, cursor and absolute deadline. History rolls over. Saved questions persist independently. A changed explanation can refresh in an old attempt without changing the prompt or keyed answer.

## Drawings

Trace an example from `readingSample()` to `cardArt()`, `lessonScene()` and the per-ID function. The shared player handles play, pause, seek, reset and reduced motion. Compare the start transform with each segment and inspect intermediate positions. The neutral question view can deliberately omit a hint. Check where the same art appears in review, enlarged dialogs and print. Some comparisons have their own compact drawing.

## Search and public reader

The portable release in `dist/` works independently. To reproduce GitHub Pages, run these commands in the repository root after installing the development dependencies.

```sh
python project.py build
python discover.py
python check_pages.py
python -m http.server 8081 --bind 127.0.0.1 --directory _site
```

- `discover.py` creates the publishable `_site/` directory, including a home page with a permanent link to `guide/`. It uses the public repository subpath in canonical URLs, social metadata, JSON-LD and `sitemap.xml`. Keep `BASE` aligned with the deployed origin and prefix. The project has no control over the account-wide root robots file.
- `discover/extract.js` reads the course in an empty browser profile. Edit explanations in the main course. Keep concise SVG descriptions there and use the overrides only for artwork needing additional context. Never export saved state or test answers.
- `discover/render.js` produces standalone PNG stills from the same illustrations. Each lesson has regular HTML text, image captions, animation steps and links into the interactive app. The reader reuses the playback functions from `driving.js` and the shared `player.css`. Keep these functions together. A new player dependency needs to be available in both builds.
- Check Arabic wording, thumbnails and motion on mobile. Verify the number of images, lessons and controls in the tests when deliberately changing coverage. CI starts from a clean checkout. Publish only the generated directory.
- The sitemap can be submitted via a verified Search Console URL-prefix property. Publishing crawlable content does not guarantee discovery, ranking or citation.

### Hosted application assets

`hosted_assets.py` splits the outer stylesheet and classic script after the portable build and before structured metadata is inserted. Stable filenames use content-versioned query strings. The two local fonts are shared with the reader. The hosted script omits redundant raster data for vector-backed signs. Keep the two original images used directly in `draw.js` (63 and 64). If new code uses a raster directly, update the retention rule and check the corresponding scene. The reader still generates PNGs from the full embedded course.

Run `python check_pages.py` after generating the release. It checks all sign sources, lesson markup and question data against the standalone version and simulates an in-place update with a bookmark and a partial quiz. Deploy the whole Pages artifact together. The tracked portable HTML remains self-contained.

# Working on Palestine Touria

This is a Palestinian Arabic RTL driving course for beginners. Preserve the learner's progress, the accuracy of the rules and the ease of finding the next step.

## Start here

1. Run `git status --short`. Keep unrelated work intact. Read [the handoff](docs/HANDOFF.md) and the files relevant to the request.
2. Locate the screen with [the route and file map](docs/ARCHITECTURE.md). Read [the content guide](docs/CONTENT.md) for Arabic wording, traffic rules, questions and artwork.
3. Edit source files. The build generates `Theory.html`, `Theory.pdf` and both files in `dist/`. Changes made only to generated files disappear on rebuild.
4. Run `python project.py test` for a smoke pass. Follow [QA](docs/QA.md) for the relevant interactions, mobile checks, migration tests and full suite. Keep both tracked release files current when shipping.
5. Review `git diff --stat` and the source diff. Report what changed, tests actually run and any uncertainties. Pushing to `main` triggers deployment to GitHub Pages. Use a separate branch for review.

## Contracts to preserve

- `ps-theory-v2` is live localStorage data. Retain the key, old links, active timers, answers, ordering, scores, flags and saved items. Never fix a migration by clearing storage.
- Question IDs 0–137 and sign-question IDs 138–281 are persistent. Keep bank order, the first answer as the correct one and existing numbered model sequences. Changing bank length shifts sign IDs and needs an explicit migration.
- The 36 lessons are built from stable keys in `course.txt`. Idea counts vary. Keep the concept, its question and supporting explanation together. Review dependencies in `course.py`. A moved idea needs a saved-position check even when its question ID stays the same.
- Normal lesson entry starts at the top. Links to a specific idea, browser Back, ongoing quizzes and bookmarks retain their own targets. Use the router in `router.js`.
- Keep non-graded questions out of scores. Guided practice provides immediate feedback. Mock exams hide correctness until submission. Unanswered questions stay separate from mistakes.
- Use official Palestinian terms with a short local explanation. Use Western digits. Teach prerequisites before comparisons. Confirm laws against primary texts and record exact pages. Flag conflicts explicitly. Never infer rules from school question frequency.
- Check both the still and the moving drawing. Preserve right-hand traffic and driver-relative left/right. Verify that cues do not reveal the answer in an exam.
- Review at 360 and 1280 px. Keep RTL, useful focus outlines, accessible labels, 44 px controls and text or symbols alongside status colours.
- Do not add credentials, personal material, browser data, scraped school banks or private QA fixtures. Keep the site's public content generic.

For documentation-only edits, check local links and commands without regenerating the book. Add a regression test when fixing a repeatable bug. Do not publish a site or change repository visibility unless the owner requested it.

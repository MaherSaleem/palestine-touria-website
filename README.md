# تؤوريا الخصوصي في فلسطين

[افتح الموقع](https://mahersaleem.github.io/palestine-touria-website/) · [الدروس والشاخصات بالصور](https://mahersaleem.github.io/palestine-touria-website/guide/) · [نزّل كتاب الدراسة](https://mahersaleem.github.io/palestine-touria-website/Theory.pdf) · [شوف المراجع](https://mahersaleem.github.io/palestine-touria-website/#/references)

موقع عربي لتعلّم قواعد السياقة لفئة الخصوصي في فلسطين. ابدأ بالمقدّمة، وتعرّف على الطريق والشارع والمسلك من الرسم. بعدها امشِ على الدروس بالترتيب، أو افتح الشاخصات والمراجعة لما تحتاج ترجع لموضوع معيّن.

- 6 فصول و36 درسًا. لكل درس عدد أفكار يناسب موضوعه.
- رسومات تفاعلية، سؤال سريع، واختبار درس مع شرح الإجابة.
- 20 نموذج امتحان ثابت وامتحانات عشوائية. اختار التصحيح الفوري أو شوف النتيجة بعد التسليم.
- احفظ سؤال أو فكرة وارجعلها من المراجعة. التقدّم محفوظ في نفس المتصفّح وعلى نفس عنوان الموقع.
- كتاب PDF بفهرس قابل للضغط وأرقام صفحات للطباعة.

الموقع وسيلة دراسة مستقلة. راجع [المصادر وحدود الاعتماد عليها](docs/CONTENT.md) قبل تعديل قاعدة سير أو رقم.

## تشغيل النسخة الجاهزة

بعد تنزيل المشروع شغّل الأمر التالي من مجلّده، وافتح [الموقع محليًا](http://127.0.0.1:8080/). يكفي Python لتشغيل النسخة الجاهزة.

```sh
python project.py serve
```

## Development

Use Python 3.11+ and a virtual environment. These commands work from the repository root on Linux or macOS with Python available as `python3`. On Windows use `py -m venv .venv` then `.venv\Scripts\Activate.ps1` in PowerShell.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m playwright install chromium
python project.py test
python project.py serve
```

If Linux lacks browser libraries, Playwright provides `python -m playwright install --with-deps chromium`. Set `CHROMIUM_PATH` to select an installed browser. See [testing and publishing](docs/QA.md) for the full suite and previous-version checks.

| Task | Command |
| --- | --- |
| Rebuild the standalone HTML for a quick edit | `python build.py` |
| Build the site and indexed book | `python project.py build` |
| Rebuild and run smoke tests | `python project.py test` |
| Rebuild and run the standard full suite | `python project.py test --full` |
| Serve the last build on a different port | `python project.py serve --port 8090` |

## Project guide

Start with [AGENTS.md](AGENTS.md) for the editing checklist. See [architecture](docs/ARCHITECTURE.md), [teaching and sources](docs/CONTENT.md), [QA](docs/QA.md) and [handoff](docs/HANDOFF.md). Claude Code reads [CLAUDE.md](CLAUDE.md).

The portable version consists of [dist/index.html](dist/index.html) and [dist/Theory.pdf](dist/Theory.pdf). There is no backend or account system. Every push to `main` triggers a fresh build and smoke tests before deployment to GitHub Pages. The [public reader](docs/ARCHITECTURE.md#search-and-public-reader) adds static Arabic lesson pages and an image sitemap. See [deployment checks](docs/QA.md#release-on-github-pages) and [search monitoring](docs/SEO.md).

The [font license](license) covers Readex Pro. No project-wide open-source license has been selected. Source documents and third-party graphics retain their respective rights.

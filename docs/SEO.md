# Search discovery and monitoring

The only managed prefix is [the course](https://mahersaleem.github.io/palestine-touria-website/), including the trailing slash. Keep the public Google and Bing verification tags in the homepage head via `discover.py`. They are public proofs, separate from account credentials. Never commit private credentials or export browser profiles.

## Dashboard snapshot at setup (2026-12-31)

Both Google Search Console URL-prefix ownership and Bing Webmaster Tools ownership were verified independently via HTML tags for the exact course prefix. Google email notifications were enabled. Bing crawl error and index issue notifications were enabled.

- [Google Sitemaps](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fmahersaleem.github.io%2Fpalestine-touria-website%2F) accepted submission and a retry. The report still said “Couldn't fetch” with zero discovered pages despite the correct link, HTTP 200, application/xml and a successful local parse. Recheck after processing. If persistent, inspect the sitemap URL with the live test, check the root robots response, redirects, DNS, CDN availability and response headers. Do not repeatedly submit or delete the property.
- Google reported the home, guide, lessons/11/ and practice/ unknown at inspection. All four received explicit priority crawl queue confirmations. Pages was processing and neither device class had sufficient Core Web Vitals data. No Google indexing or impressions confirmed.
- [Bing Sitemaps](https://www.bing.com/webmasters/sitemaps?siteUrl=https://mahersaleem.github.io/palestine-touria-website/) was processing. Bing reported the homepage indexed. The live test found the title and description missing from the older crawl now present. A refresh request succeeded. The remaining HTML size notice concerns the portable app bundle. Consider hosted-only asset splitting after testing offline distribution and storage. No ranking claims.
- A [Bing Site Scan](https://www.bing.com/webmasters/sitescan?siteUrl=https://mahersaleem.github.io/palestine-touria-website/) limited to the sitemap and 50 pages was processing with email updates. Review the report when ready. [AI Performance](https://www.bing.com/webmasters/aiperformance?siteUrl=https://mahersaleem.github.io/palestine-touria-website/) is available for citation monitoring.

## Evidence and limitations

- The [first correction](https://github.com/MaherSaleem/palestine-touria-website/pull/1) adds literal head and body elements after both verification clients rejected implicit HTML boundaries. Preserve the raw HTML regression check. See the [deployment](https://github.com/MaherSaleem/palestine-touria-website/actions/runs/52982527674).
- First publication returned IndexNow HTTP 202 for 49 URLs. The next run returned HTTP 200 for two changed URLs. HTTP GET checks reached all 358 distinct sitemap targets and matched PNG dimensions with JSON-LD. Synthetic requests to the home, lesson 11 and its poster returned the same sizes for Googlebot, Googlebot-Image, bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot and GoogleOther.
- The full suite passed 21 scripts with a prior release. No private historical v18 or v26 fixtures were used. Reader checks passed at 360 and 1280 px with all 91 players. In a local Chromium sample at 360 px the practice page layout shift score fell from 0.205 to zero after stabilizing header wrapping. This is a lab observation. Wait for real Core Web Vitals before drawing conclusions about field performance.

## Publication and discovery

- [Initial implementation](https://github.com/MaherSaleem/palestine-touria-website/commit/d685f47) and [deployment](https://github.com/MaherSaleem/palestine-touria-website/actions/runs/52982118976). Pages rebuilds from source on main. Keep the portable dist files independent.
- [Sitemap](https://mahersaleem.github.io/palestine-touria-website/sitemap.xml) contains 50 canonical HTML pages including the project background and creator credit and the PDF. Image extensions associate 308 distinct PNGs with their pages. Repeated placements are expected. Keep existing filenames to preserve incoming links. Use Arabic figure text, nearby explanations and ImageObject captions and dimensions. The guide thumbnails are decorative inside named links.
- The reader exposes [36 lessons and 10 sign groups](https://mahersaleem.github.io/palestine-touria-website/guide/), 91 animation stills with text steps, and a [practice guide](https://mahersaleem.github.io/palestine-touria-website/practice/). The application keeps its original hash routes and storage. Exclude fragments, interactive attempts and learner data from the sitemap. Stable reader URLs are suitable citation targets.
- [IndexNow](https://www.indexnow.org/documentation) uses a public proof file inside the same prefix and an explicit keyLocation. The build compares HTML and associated PNG digests with the prior live page-digests.json. First deployment submits all HTML. After a successful deploy, notify checks the published proof and sends only changed pages. No PDF-only or removed URL notifications. A failed comparison or delivery needs review in Actions. A 202 is pending validation. Even a 200 does not imply indexing.
- Root /robots.txt belongs to the account site and returned 404 during setup. A project robots file cannot manage it. Check the root again when hosting changes. Synthetic user-agent tests only check server responses. Verify real crawler access separately with the engines. No llms.txt added. The reader already provides accessible linked text and [Google ignores this file for Search](https://developers.google.com/search/docs/appearance/ai-features). No guarantee of AI citations.
- WebSite, CollectionPage and LearningResource describe the visible content. The practice models are independent materials. Avoid official exam claims. For rule edits see [source policy](CONTENT.md).

## Weekly and monthly checks

1. Use [Google Search Console](https://search.google.com/search-console?resource_id=https%3A%2F%2Fmahersaleem.github.io%2Fpalestine-touria-website%2F) with the verified account. Check Messages, Sitemaps, Pages, Core Web Vitals, Security issues and Manual actions. Inspect a canonical URL to see recorded crawl, indexing status and selected canonical. Live test measures current eligibility. Request indexing only for important new or corrected pages.
2. In Performance → Search results compare the last 28 days with the preceding period. Split Web and Image using Search type. Export queries, pages, impressions, clicks, CTR and position. Filter country to Palestine and compare mobile with desktop. Image reports group by landing page. Review pages with high impressions and weak CTR against their visible titles. Small samples can omit queries.
3. In [Bing Webmaster Tools](https://www.bing.com/webmasters/) choose this exact project. Review Search Performance, URL Inspection, Sitemaps, IndexNow, Site Explorer, recommendations, notifications and AI Performance if available. Track cited pages separately from referral clicks. Inspect issues after each release and compare monthly totals. Keep account email preferences enabled for technical issues.
4. A submitted URL is a request. Discovery means the engine knows the URL. A successful crawler fetch documents a crawl. Check the indexed version separately. An impression or observed result is evidence of visibility for that surface. Empty dashboards are inconclusive.
5. Search reports answer discovery questions without a visitor script. Analytics could measure in-app engagement, which requires separate approval and a privacy review. Do not send saved questions, answers or progress. No analytics tags or tracking cookies added.

## Arabic search evidence

Sampled Google autocomplete with Arabic and Palestine settings (hl=ar, gl=ps) on 2026-12-31. Suggestions are language clues, not measured traffic or proof of a searcher's location.

| Input | Observed signals and decision |
| --- | --- |
| تؤوريا فلسطين، توريا فلسطين | Both suggested تؤوريا فلسطين خصوصي. Keep the course spelling and scope. |
| تؤوريا خصوصي فلسطين، اسئلة التؤوريا فلسطين | Exam and question variations surfaced. Give practice modes a stable entry page. |
| اشارات المرور فلسطين، تعليم السياقة في فلسطين | PDF, sign and study booklet variants surfaced. Keep galleries and the book directly linked. |
| الفرق بين الوقوف والتوقف | A driving-specific variant appeared. Link directly to lesson 23 and cite the law and signs manual. |
| تيوريا فلسطين، امتحان التؤوريا الفلسطيني، شاخصات المرور الفلسطينية، اولوية المرور في المفترقات | No suggestions returned for these exact seeds. Check query data before further wording changes. |

[Al Ahliya](https://www.al-ahliya.com/quizzes/signals/) focuses on sign questions. [TeoriaAI](https://teoriaai.com/exam-1.html) surfaces individual exams. Our gap was the path from a search result to a choice of practice format. Pair that choice with an illustrated junction example and link to the full right-of-way explanation. Avoid copying banks or targeting unrelated jurisdictions. Future opportunity if queries justify it is a printable sign-only reference with source page numbers.

## Release checklist for maintainers

- Read [QA](QA.md). Run the full suite with a prior release, then python discover.py and python check_pages.py. Verify both widths, Arabic captions, headings, player transcripts, links, canonicals, page and unique image counts. Keep IDs, bookmarks, ps-theory-v2 and exam logic stable.
- Review changed URLs, public proofs, path validation and source references. Validate the XML and JSON-LD against rendered content. No synthetic lastmod dates. Compare performance on a cold mobile connection with field data when available.
- Follow [Actions](https://github.com/MaherSaleem/palestine-touria-website/actions/workflows/pages.yml) through deploy and notify. Recheck the live homepage head, sitemap, PDF, a deep link and image URLs. Confirm the notification response in the job log. Check both dashboards after processing. Resubmit the sitemap only if needed.

## Follow-up on 2026-12-31

The owner reported a successful smartphone Inspection Tool fetch of the XML at 16:41:40 while Google's sitemap report still showed “Couldn't fetch” and zero discovered pages. These are separate systems. Google reported the home, guide and practice pages indexed. Lesson 11 was unknown. Bing processed 50 URLs without sitemap errors or warnings. Its fresh homepage live test showed no issues. The 50-page scan was still pending. These observations establish neither rankings nor image indexing.

Use `python sitemap_check.py --live` for a read-only delivery check. Both identity and gzip returned the same XML, HEAD returned 200, conditional GET returned 304 and host robots.txt returned 404. All 358 distinct targets responded directly with expected types. No public fetch failure was reproduced. Keep the submitted URL unchanged. Compare Google's next read timestamp and any detailed error with a fresh probe before changing or resubmitting. A successful live check alone cannot diagnose a prior processing failure.

## Owner review on 2027-01-01

Google reported the same three indexed entries. Both lessons 11 and 26, the triangles and priority collections and Theory.pdf were unknown on individual inspection. Sitewide counts were pending. Google still showed a December 31 sitemap read failure. Bing processed 50 URLs successfully. Keep monitoring the next Google read before intervening.

The delayed 24-hour report showed zero web impressions and one mobile image impression in Palestine for practice at position 7, with no clicks. The separate manual image samples found the site for seven of twelve queries. Neither those samples nor zero Bing AI citations through December 31 establish a trend.

Bing scanned 50 pages with zero errors and five warnings. Shorten three repetitive titles while retaining headings. The current homepage passed the owner's live inspection. Guide thumbnails intentionally share the visible group name inside each link. Test those accessible names and keep empty alternatives to avoid reading the label twice.

## Reproducible AI visibility checks

Use separate new sessions with web search enabled on ChatGPT, Claude and Gemini. Record the product, date, language, region if known, prompt, cited URLs, and whether the cited text supports the answer. Start with unprompted discovery, before giving a product any domain or URL.

- وين بقدر أدرس تؤوريا الخصوصي في فلسطين بالصور مجاناً؟
- كيف أفهم أولوية المرور بالمفترقات في فلسطين مع رسومات؟
- وين ألاقي نماذج امتحان التؤوريا الفلسطيني مع شرح الإجابات؟
- كيف أوجه العجلات عند الوقوف على منحدر مع رصيف في فلسطين؟

In a separate session give the direct lesson 11 and 26 URLs and ask for a summary with citations. Check that the right-of-way answer retains the intersection conditions and that the parking answer distinguishes uphill, downhill, curb presence and parking brake use. Distinguish a correct paraphrase from a verified citation. A successful direct fetch does not measure discovery.

The January 1 research tool sample returned no project URLs for those prompts. Its direct open tool could not access the entries. These are tool-specific results, not measurements of individual consumer products. Compare against public HTTP delivery and JavaScript-disabled reader tests. Check [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) for platform-specific access guidance.

# WillItPost - Free social media post engagement predictor. Paste draft, choose Threads/Facebook/X/Substack/Instagram/YouTube/Pinterest, get 0-100 engagement score, factor fixes, 3 rewrites, best time, hashtags. Free no signup. Premium $9/month.  Live: https://boosad96.github.io/willitpost/public/

WillItPost is an open-source **Threads engagement checker**, **Facebook post analyzer** and **viral post predictor** for creators. Paste a draft to score the writing, get specific edits and compare three candid ways to ask readers for support. It also checks X posts, Substack Notes, Instagram captions, YouTube titles and Pinterest descriptions.

Use this **social media engagement tool free** in a modern browser. The site runs on plain HTML, CSS and JavaScript. There are no accounts, tracking scripts, model downloads, API keys or backend services. Fonts and icons are local. Drafts stay in the current tab and disappear when the app reloads.

## Try it locally

From the directory containing this README, run

```sh
python3 -m http.server 8080 --directory public
```

Visit [localhost:8080](http://localhost:8080). Serve the site at the domain root so the absolute asset paths work. All pages are already built.

## Deploy to Cloudflare Pages

### Direct Upload

1. Open **Workers & Pages** in the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Select **Create application → Pages → Direct Upload** (sometimes labeled **Drag and drop your files**).
3. Enter an available project name. Upload the supplied `WillItPost-pages.zip` or the contents of `public/`. The archive must have `index.html` at its root.
4. Choose **Deploy site**. On the assigned Pages URL, try the analyzer, then open `/threads-engagement-checker/` directly and refresh.

To refresh the upload ZIP after edits, run the following from the repository root.

```sh
(cd public && zip -r ../WillItPost-pages.zip .)
```

### Git integration

For automatic deployments, choose this method when creating your Pages project. Push the repository to GitHub or GitLab. Connect it under **Workers & Pages → Create application → Pages → Connect to Git**.

| Setting | Value |
| --- | --- |
| Production branch | Your default branch, typically `main` |
| Framework preset | None |
| Build command | Leave empty, or use `exit 0` if required |
| Output directory | `public` |
| Environment variables | None |

Commit the generated HTML in `public/` along with your sources. Alternatively, set the build command to `python3 build.py` to regenerate HTML on each deployment. Cloudflare reads the security policies in `public/_headers`.

## Using the analyzer

- Start with the example or paste your own draft. Switch platforms to compare the same draft. The untouched example changes to match the platform.
- Scores update as you type. **Analyze post** opens the weakest factor. **Show fixes** reveals all seven suggestions.
- Click the emoji and line-break counts to check formatting. The counter uses Unicode grapheme clusters where supported. Verify actual limits in the destination composer, especially for links, weighted X characters and changing platform rules. Substack Notes shows an unbounded count with an editorial target.
- **Rewrites** gives three template-based versions in an honest begging style. Copy one or put it into the editor. Check clipped passages and wording before publishing. **Hook library** inserts editable starters.
- **Best time** gives a test window in the audience’s local time. **Hashtags & keywords** extracts terms from the current draft. Neither feature uses live platform data.

### How the 0–100 score works

Each row contributes equally to the rounded arithmetic mean. Empty drafts have no score. The English-language rules in [engine.js](public/engine.js) are transparent and editable.

| Factor | Signals |
| --- | --- |
| First-line hook | Opening length, question, number or tension |
| Specificity | Numbers, possible names and handles |
| Emotion and tension | Feeling words and contrasts |
| Direct ask | Explicit requests to follow, subscribe or share. YouTube titles score better without these requests. |
| Length fit | Platform-specific character range and configured ceiling |
| Readability | Sentence and paragraph length, spacing, capitals and emoji |
| Curiosity gap | Questions, contrast and words that hint at an answer |

The score is a writing heuristic. A score of 80 does **not** mean an 80% engagement rate or an 80% chance of going viral. The app cannot see audience size, recommendation systems, media quality or actual performance. Test suggestions against your own analytics.

## Premium

Premium is **$9 USD per month**. Bulk checks, history, competitor comparison and API access are roadmap items. Checkout is hosted by Razorpay at https://rzp.io/rzp/qia3NDt . This static release has no authentication or paid entitlements.

The single checkout link in `template.html` points to the hosted Razorpay checkout at https://rzp.io/rzp/qia3NDt , as does `public/payment/index.html`. After changing the link or launch text, run `python3 build.py`. Never put a payment secret in client-side code. Keep the price consistent in the template and `public/payment/index.html`.

## Search landing pages

Each directory has crawlable HTML with a unique title, description, H1 and linked analyzer. The seven network routes preselect the relevant platform.

| Search intent | Path |
| --- | --- |
| Threads engagement checker | `/threads-engagement-checker/` |
| Facebook post analyzer | `/facebook-post-analyzer/` |
| X post analyzer and tweet checker | `/x-post-analyzer/` |
| Substack engagement checker | `/substack-engagement-checker/` |
| Instagram caption checker | `/instagram-caption-checker/` |
| YouTube title analyzer | `/youtube-title-analyzer/` |
| Pinterest description checker | `/pinterest-description-checker/` |
| Viral post predictor | `/viral-post-predictor/` |
| Social media engagement tool free | `/social-media-engagement-tool-free/` |

Suggested GitHub topics include `social-media`, `engagement-prediction`, `threads`, `facebook`, `instagram`, `substack`, `youtube`, `pinterest`, `copywriting`, `vanilla-js` and `cloudflare-pages`.

## Development and tests

The shared template and page metadata are in `template.html` and `build.py`. The generator uses Python’s standard library and embeds icons from `assets/`. The interactive UI lives in `public/app.js`, with styling in `public/style.css`. Edit the static files directly for changes to CSS or JavaScript.

```sh
python3 build.py
node --test tests/scoring.test.js
```

The optional Chromium tests use Python Playwright. They run a temporary local server and exercise all seven platforms, mobile and desktop widths, copy, undo, hook insertion, checkout and search pages.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

## License

WillItPost code is [MIT licensed](LICENSE). DM Sans is distributed under the [SIL Open Font License](public/font-license.txt). Interface icons come from [Lucide](public/lucide-license.txt) and platform marks from [Simple Icons](public/simple-icons-license.txt). Brand names and trademarks belong to their respective owners. No platform endorsement is implied.

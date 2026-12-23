"""Regenerate static HTML after editing template.html, icons, or search page copy."""
from pathlib import Path
from html import escape
import re

root = Path(__file__).resolve().parent
out = root / 'public'
pages = [
    ('', 'Will your post land?', 'Free social media engagement predictor', 'Score your draft, spot weak points, and get three stronger rewrites.', 'threads'),
    ('threads-engagement-checker', 'Threads engagement checker', 'Threads engagement checker', 'Test the first line of a Thread and make the reply invitation clear. Try a small personal observation followed by a question someone can answer in one sentence.', 'threads'),
    ('facebook-post-analyzer', 'Facebook post analyzer', 'Facebook post analyzer', 'Check your Facebook post for clear context and readable paragraphs. Name the people who will benefit and give them a specific reason to pass the post along.', 'facebook'),
    ('x-post-analyzer', 'X post analyzer', 'X post analyzer and tweet checker', 'Check a short post against a standard 280-character target. Put the result before the background and leave room for a link. Verify weighted counts in X before posting.', 'x'),
    ('substack-engagement-checker', 'Substack engagement checker', 'Substack Notes engagement checker', 'Preview a Substack Note before publishing. Share one useful takeaway from your essay, then tell readers what they will receive if they subscribe.', 'substack'),
    ('instagram-caption-checker', 'Instagram caption checker', 'Instagram caption engagement checker', 'Test the opening of an Instagram caption. Let the image show the outcome and use the first line to reveal one detail missing from the photo.', 'instagram'),
    ('youtube-title-analyzer', 'YouTube title analyzer', 'YouTube title analyzer', 'Check the promise and length of your YouTube title. Put your main search term early and use the thumbnail to complement it. Save subscription requests for the video.', 'youtube'),
    ('pinterest-description-checker', 'Pinterest description checker', 'Pinterest Pin description checker', 'Check your Pin description for searchable details. Name the project, material or style and give readers one reason to save it for later.', 'pinterest'),
    ('viral-post-predictor', 'Viral post predictor', 'Viral post predictor', 'Compare two openings by changing only the first line and checking the score again. The score measures writing signals. Audience, distribution and luck also affect reach.', 'threads'),
    ('social-media-engagement-tool-free', 'Free social media engagement tool', 'Social media engagement tool free of charge', 'Check seven writing signals across seven platforms. Switch networks to compare recommended lengths and posting windows while keeping the same draft in your browser.', 'threads')
]
template = (root/'template.html').read_text()
def icon(m):
    name = m[1]
    raw = (root/'assets'/f'{name}.svg').read_text()
    return '<svg class="i" aria-hidden="true" viewBox="0 0 24 24">'+raw.split('>',2)[2].strip()
links = ''.join(f'<a href="/{slug}/">{heading}</a>' for slug, heading, *_ in pages[1:])
for slug, heading, title, description, platform in pages:
    directory = out / slug
    directory.mkdir(exist_ok=True)
    html = template.replace('TITLE', escape(title)+' | WillItPost').replace('DESCRIPTION',escape(description))
    html = html.replace('PLATFORM', platform).replace('LINKS',links)
    html = html.replace('HEADING', heading if slug else 'Will your post <span>land?</span>').replace('VARIANT', 'guide' if slug else 'home')
    html=(html.replace('href="/','href="../').replace('href="mark.svg"','href="../mark.svg"').replace('href="font.woff2"','href="../font.woff2"').replace('href="style.css"','href="../style.css"').replace('src="engine.js"','src="../engine.js"').replace('src="app.js?v=2"','src="../app.js?v=2"').replace('href="./"','href="../"') if slug else html.replace('href="/','href="'));(directory/'index.html').write_text(re.sub(r'@([a-z0-9-]+)@',icon,html))

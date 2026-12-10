# HCC Lab Website

Official website for the Human Centered Computing Lab (HCC Lab), Seoul National University.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS
- GitHub Pages via GitHub Actions

## Main Routes

| Route | Description |
| --- | --- |
| `/` | Homepage |
| `/people` | Current members and alumni |
| `/bongwon` | Faculty profile page for Prof. Bongwon Suh |
| `/publications` | Publications list |
| `/seminar` | Lab seminar archive |
| `/news` | News archive |
| `/memories` | Lab memories gallery |

## Contribution Workflow

All lab members should work through a fork and pull request.

Workflow:

```text
Fork -> Clone -> Create branch -> Edit -> Push to your fork -> Open PR -> Homepage manager reviews -> Merge
```

### 1. Fork the repository

On GitHub, click **Fork** on:

[`snuhcc/snuhcc.github.io`](https://github.com/snuhcc/snuhcc.github.io)

### 2. Clone your fork

```bash
git clone https://github.com/<your-github-id>/snuhcc.github.io.git
cd snuhcc.github.io
npm install
```

Optional but recommended:

```bash
git remote add upstream https://github.com/snuhcc/snuhcc.github.io.git
git fetch upstream
```

### 3. Create a branch

```bash
git checkout -b update/short-description
```

Examples:

- `update/hana-profile`
- `update/seminar-2026-07`
- `fix/news-typo`

### 4. Run locally

```bash
npm run dev
```

Open:

[`http://localhost:3000`](http://localhost:3000)

### 5. Commit and push

```bash
git add .
git commit -m "update: short description"
git push origin update/short-description
```

### 6. Open a pull request

Open a PR from your forked branch to:

- base repository: `snuhcc/snuhcc.github.io`
- base branch: `master`

### 7. Review and merge

The homepage manager / maintainer reviews the PR and decides whether to merge it into `master`.

Lab members should not push directly to `master`.

## Common Edit Locations

### 1. Member Profile

Edit:

- `src/data/members.json`

Photos:

- `public/images/people/`

Main fields:

| Field | Meaning |
| --- | --- |
| `name` | Full name |
| `email` | SNU email |
| `title` | One of `Professor`, `Postdoctoral Researcher`, `Ph.D. Student`, `Master's Student`, `Undergraduate Intern` (must match exactly — it decides the section on /people) |
| `photo` | Profile image path |
| `url` | Personal website, GitHub, Google Scholar, LinkedIn, etc. |

If a member wants to link their GitHub profile, put it in `url`.

Example:

```json
{
  "name": "[ name ]",
  "email": "[ email ]",
  "title": "Ph.D. Student",
  "photo": "/images/people/[ file-name ].jpeg",
  "url": "https://github.com/[ github-id ]"
}
```

Photo recommendation:

- square crop
- around 400x400 or larger
- `.jpg`, `.jpeg`, or `.png`

### 2. Faculty Profile Page

Professor profile page data is stored in:

- `src/data/facultyProfiles.json`

Current route:

- `/bongwon`

If you need to update the professor page contents, edit that JSON file.

### 3. Seminar

Edit:

- `src/data/seminars.json`

Slides:

- `public/seminars/`

Main fields:

| Field | Meaning |
| --- | --- |
| `date` | Seminar date in `YYYY-MM-DD` |
| `title` | Seminar title |
| `presenter` | Presenter name |
| `tags` | Topic tags shown on the page |
| `semester` | Internal grouping info from previous data |
| `slides` | PDF path or `null` |

Example:

```json
{
  "date": "2026-07-15",
  "title": "[ seminar title ]",
  "presenter": "[ presenter name ]",
  "tags": ["LLM", "HAI"],
  "semester": "2026 Summer",
  "slides": "/seminars/[ file-name ].pdf"
}
```

If you add a PDF:

1. put the file in `public/seminars/`
2. reference it as `/seminars/file-name.pdf`

### 4. Publications

Publication data lives in:

- `src/data/publications.json`

Publications are **not crawled automatically** anymore — the monthly OpenAlex
sync was removed because it kept adding talk recordings, duplicates and
mangled author names. Each member adds their own papers by hand.

Only list papers where at least one author besides Prof. Suh is (or was) a
lab member in `src/data/members.json`.

Add a new paper near the top of the `publications` array (newest year first):

```json
{
  "id": "https://doi.org/10.1145/xxxxxxx.xxxxxxx",
  "title": "Full Paper Title",
  "year": 2026,
  "venue": "Proceedings of the 2026 CHI Conference on Human Factors in Computing Systems",
  "authors": ["Member Name", "Co-author Name", "Bongwon Suh"],
  "doi": "https://doi.org/10.1145/xxxxxxx.xxxxxxx",
  "url": "https://doi.org/10.1145/xxxxxxx.xxxxxxx",
  "openAccess": true,
  "type": "proceedings-article"
}
```

- `id` must be unique — use the DOI URL (or arXiv URL) if the paper has no OpenAlex ID
- write author names exactly as on the paper, in English (match `members.json` spelling)
- `type`: `proceedings-article`, `journal-article`, or `preprint`
- optional fields: `pdf`, `teaserImage`, `teaserAlt`, `award`, `projectPage`

Each entry renders as: teaser on the left (or a "Coming soon" box), then the
title (links to the DOI), authors, a short venue line such as `CHI 2026 ·
Extended Abstract`, and `DOI | PDF` links.

#### PDFs

```bash
node scripts/fetch-pdfs.mjs --year 2026   # or --all, or no flag for 2014+
```

- looks up an open-access PDF (ACL Anthology, arXiv, OpenAlex OA locations,
  Semantic Scholar) and saves it to `public/papers/<year>-<slug>.pdf`
- files above 10 MB are linked to their source URL instead of being committed
- ACM DL blocks scripted downloads; for ACM open-access papers `pdf` is set to
  `https://dl.acm.org/doi/pdf/<doi>` so the PDF button still opens the paper
- the script never overwrites an existing `pdf` value — to host a paper the
  script could not fetch, drop the author version into `public/papers/` and
  set `"pdf": "/papers/<file>.pdf"` by hand

#### Teaser images

```bash
node scripts/generate-teasers.mjs --year 2026   # needs poppler + the pdf field
```

- crops the first figure out of the PDF (via its "Figure 1" caption), falls
  back to the largest raster image on the first pages
- writes `public/images/publications/<year>-<slug>.webp` (max 800×500) and
  sets `teaserImage` / `teaserAlt`
- when no figure can be found the entry is left without a teaser and the page
  shows "Coming soon" — add an image by hand in that case
  (`--fallback` uses a first-page crop instead)
- hand-picked `teaserImage` values are never overwritten unless `--force`
- requires poppler: `brew install poppler` (macOS) / `apt-get install poppler-utils`

Manual teaser example:

```json
{
  "id": "https://openalex.org/W7167931870",
  "pdf": "/papers/2026-who-is-shopping-with-you.pdf",
  "teaserImage": "/images/publications/2026-who-is-shopping-with-you.webp",
  "teaserAlt": "Teaser figure of the shopping agents paper"
}
```

### 5. News

Edit:

- `src/data/news.json`

If a lab member wants to promote an award, talk, press mention, graduation, or other update, add a manual item to the `news` array.

Example:

```json
{
  "id": "[ short-id ]",
  "date": "2026-07",
  "type": "talk",
  "text": "[ short news text ]",
  "url": "https://example.com"
}
```

Notes:

- use `YYYY-MM` format for `date`
- add new items near the top
- paper-acceptance news (e.g. `chi2026-papers`) is written by hand too — add or
  update the item when you add papers to `publications.json`

### 6. Homepage Research Snapshot / Word Cloud

The homepage word cloud content comes from:

- `src/data/keywords.json`

It is a static file now (it used to be regenerated by the publication sync).
Edit the `subjectAreas` / `keywords` counts by hand if you want to change the cloud.

## Deployment

Pushing to `master` triggers GitHub Actions deployment to GitHub Pages.

GitHub Pages should be configured to deploy from GitHub Actions, not from committed static export files.

## PR Guidelines

- keep PRs focused on one task
- do not reformat unrelated files
- preview locally before opening a PR
- use clear commit messages
- use clear PR titles such as:
  - `update: member profile`
  - `update: add seminar entry`
  - `fix: revise publication teaser image paths`

## Contact

Graduate School of Convergence Science and Technology, Seoul National University  
Prof. Bongwon Suh — bongwon@snu.ac.kr

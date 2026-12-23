# Rakesh Katti

The site builds static HTML from Markdown with Node 24. It needs no database or CMS.

## Edit in VS Code

Open the folder containing this README. Run `npm ci` once and `npm run dev` to preview at [localhost:3000](http://localhost:3000). Save a file, then refresh the page. You can also use the VS Code Markdown preview.

| To edit | Open |
| --- | --- |
| Introduction and About | `content/pages/home.md` and `content/pages/about.md` |
| Page titles and lead paragraphs | `content/pages/` |
| Projects | `content/projects/` |
| Experiments | `content/lab/` |
| Posts | `content/writing/` |
| Accent colors, layout and mobile styles | `public/site.css` |
| Navigation, cards and subscription links | `src/views.mjs` |

Lower `order` numbers show up first. The homepage shows the first three projects and the three most recent updates. A project or experiment with both `date` and `update` appears in Lately. Each published article appears automatically. For a domain that is still parked, keep its `domain` label and add `url` only when it works.

## Write a post

Create `content/writing/my-new-post.md`. Use a short, stable filename with lowercase words and hyphens.

```md
---
title: My new post
date: 2026-12-23
draft: true
---
Write in Markdown here.
```

Remove `draft: true` when ready. It excludes an item from the built site. This is a public repository, so keep private drafts off GitHub. Dates sort posts and do not schedule them. Add images in `public/images/` and reference them with `![Description](/images/example.png)`. The three imported articles keep their original Hashnode canonical URLs. Omit `original` for new posts.

## Publish

Run `npm test` and `npm run build` to check the site locally. The generated directory is `dist/`. The workspace setting `git.postCommitCommand` asks VS Code Source Control to push after a commit. This applies only when you open this folder as your workspace. Command-line commits still need `git push`. Use an account with permission to push to this repo.

The `journal-preview` branch runs checks and uploads the built site as an artifact. Only a successful build on `main` can deploy to GitHub Pages. For initial setup select **Settings → Pages → GitHub Actions** as the source. The default project address is `https://rakeshkatti.github.io/rakeshkatti.com/`. To switch to a custom domain, configure the domain in Pages, verify DNS and HTTPS, set the Actions repository variable `SITE_URL` to its full HTTPS address and rerun the workflow. Keep the existing blog subdomain intact.

The build creates `rss.xml` from published posts. The default email link lets readers take the feed to Feedrabbit. Reader accounts stay there. To use a hosted Kit signup instead, set the Actions variable `NEWSLETTER_URL` to the public form URL. Configure delivery in the newsletter service separately. Never put an API key in this setting.

The desktop illustration uses `public/bengaluru.svg` and `public/bengaluru-night.svg` when available. The build draws the skyline in `src/skyline.mjs` for any missing asset. Mobile layouts do not request either image.

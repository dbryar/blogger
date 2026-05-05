# blogger - Hugo Resume and Blog Framework

A self-hosted Hugo site for managing your resume, tailoring job applications with AI assistance, and blogging. It is aimed at engineers and technical professionals who want full control over their personal brand.

The short version: edit your resume JSON, run one script per job application, let an AI agent tailor the content, and host the result on Firebase.

## Quick Start

Prerequisites:

- [Hugo extended](https://gohugo.io/installation/) v0.146.0 or newer.
- [Node.js](https://nodejs.org/) v18 or newer.
- [Git](https://git-scm.com/).

Clone the repo:

```sh
git clone --recurse-submodules <your-repo-url>
cd blogger
```

Set your tracking email before using `newjob.sh`:

```sh
export RESUME_EMAIL=you@gmail.com
# or
export RESUME_EMAIL=yourname@yourdomain.com
```

Run locally:

```sh
hugo serve
```

Open http://localhost:1313. The starter site uses the fictional Alex Taylor resume so you can see a complete example before replacing it with your own data.

## Your Resume

The main resume lives in `data/resume.json`. It follows the [JSON Resume](https://jsonresume.org/) standard, which stores your resume as structured data instead of a Word document.

Replace the example content with your own details. The key sections are `basics`, `work`, `education`, `skills`, `projects`, `certificates`, and `volunteer`.

View the rendered public resume at http://localhost:1313/resume/public/ while `hugo serve` is running.

## Applying for Jobs

`scripts/newjob.sh` is the core workflow script. It hashes a job URL, copies your base resume, creates a private Hugo page, writes an AI prompt, and can optionally invoke Claude or Codex CLI.

Examples:

```sh
./scripts/newjob.sh "https://jobs.example.com/company/roles/12345"
./scripts/newjob.sh "https://jobs.example.com/company/roles/12345" claude
./scripts/newjob.sh "https://jobs.example.com/company/roles/12345" codex
```

Email tracking works like this:

- Gmail addresses become `you+abc123@gmail.com`.
- Custom-domain addresses become `abc123@yourdomain.com`.

After the agent runs, preview the tailored page at `/resume/abc123/` and use `content/resume/abc123/resume.txt` when an ATS needs plain text.

## Blog and Portfolio

Create a blog post:

```sh
hugo new content/posts/YYYY/MM/index.md
```

Create a portfolio entry:

```sh
hugo new content/portfolio/my-project.md -k portfolio
```

Draft content with `draft: true` stays out of production builds but can be previewed with `hugo serve --buildDrafts`.

## Firebase Hosting

Create a Firebase project, then replace the placeholders in `.firebaserc`, `firebase-config.template.js`, `static/assets/js/firebase.js`, `.github/workflows/firebase-hosting-merge.yml`, and `storage.cors.json`.

For the first deploy:

```sh
firebase login
firebase deploy --only hosting
```

After that, pushes to `main` can deploy automatically through GitHub Actions once the service-account secret is configured.

## Claude Code Integration

The repo includes `CLAUDE.md`, `AGENTS.md`, and `.claude/` instruction files so agent tools can follow the same workflow and locale rules.

`newjob.sh` writes a prompt to `content/resume/{hash}/prompt.md`. Edit the prompt template in `scripts/newjob.sh` if you want a different tone or stronger tailoring instructions.

## Customisation

Edit `hugo.toml` to change the site name, base URL, author details, and social links. Replace `static/assets/images/avatar.jpg` with your own square photo. Add CSS in `assets/` or `static/assets/css/` as needed.

Build for deployment with:

```sh
hugo --minify
```

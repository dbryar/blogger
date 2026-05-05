---
title: "Getting Started with JSON Resume"
date: 2026-01-10T10:00:00+10:00
tags: ["resume", "json-resume", "career"]
summary: "JSON Resume is an open standard for storing your resume as structured data. Here is how to get the most out of it in this framework."
draft: false
---

## What is JSON Resume?

[JSON Resume](https://jsonresume.org/) is an open standard that stores your resume as a single JSON file. Instead of wrestling with word processors and PDF formatting, you maintain one authoritative data file and let the renderer handle the presentation.

The benefits for a job search are significant:

- **One source of truth** - your full career history lives in `data/resume.json`.
- **Easy tailoring** - create job-specific variants without touching the original.
- **Machine-readable** - AI tools can read and tailor your resume directly from the JSON.
- **Version controlled** - every change is tracked in git.

## The Schema

JSON Resume defines sections for everything you would put on a traditional resume. The key ones are:

| Section | Purpose |
|---|---|
| `basics` | Name, contact info, summary, social links |
| `work` | Employment history with highlights per role |
| `education` | Degrees and institutions |
| `skills` | Grouped lists of technologies and capabilities |
| `projects` | Personal and open-source work |
| `certificates` | Certifications with issuer and date |
| `volunteer` | Community involvement |

## Tips for Strong Highlights

The `highlights` array in each work entry becomes the bullet points on your resume. These are the lines recruiters and hiring managers read first. Make them:

- **Outcome-focused** - "Reduced deployment time from 45 minutes to 8 minutes" is stronger than "Improved deployment pipeline".
- **Quantified where possible** - numbers make achievements concrete.
- **Ordered by relevance** - put the strongest highlights first; `newjob.sh` lets you reorder them per application.

## Keeping Your Resume Up To Date

The best time to update your resume is right after you finish something significant - a project launch, a performance review, or a certification. Add the highlight to `data/resume.json` while the details are fresh.

Run `hugo serve` any time to see how it renders.

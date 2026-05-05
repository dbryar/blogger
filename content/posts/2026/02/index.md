---
title: "Using AI to Tailor Job Applications"
date: 2026-02-14T10:00:00+10:00
tags: ["career", "ai-tools", "job-search"]
summary: "The newjob.sh script in this framework lets you run an AI agent to tailor your resume for a specific role in minutes. Here is how it works and how to get the best results."
draft: false
---

## The Problem with Generic Resumes

A resume that tries to appeal to everyone ends up compelling to no one. Every role has different priorities - one team cares about system design experience, another about front-end polish, another about leadership. Your resume should speak directly to what each role values most.

The traditional approach of maintaining separate Word documents per application is error-prone and time-consuming. This framework takes a different approach.

## How newjob.sh Works

The script takes a job posting URL and does the following:

1. Generates a short hash from the URL, such as `abc123`.
2. Creates a copy of your base resume at `data/abc123.json`.
3. Scaffolds a Hugo page at `content/resume/abc123/`.
4. Writes a detailed AI agent prompt at `content/resume/abc123/prompt.md`.
5. Optionally runs Claude or Codex CLI to execute the tailoring automatically.

The hash-based URL (`/resume/abc123/`) keeps each application private while giving you a unique shareable link per employer.

## Running It

```sh
export RESUME_EMAIL=you@gmail.com
./scripts/newjob.sh "https://jobs.example.com/company/roles/12345"
./scripts/newjob.sh "https://jobs.example.com/company/roles/12345" claude
```

## What the Agent Does

The prompt instructs the agent to:

- Fetch and analyse the job posting.
- Read your base `data/resume.json`.
- Reorder and rewrite highlights to match the role's priorities.
- Adjust your summary to speak to the company and position.
- Keep everything truthful; this is tailoring emphasis, not inventing experience.
- Generate a `resume.txt` file for pasting into ATS forms.

## Getting Good Results

A few things improve agent output:

- **Keep your base resume comprehensive** - the agent can only emphasise what is already there.
- **Review before submitting** - the agent produces a strong first draft, but you know your experience better than it does.
- **Use the resume.txt** - many application forms have a text field where you can paste a machine-readable resume.

## Email Tracking

Each tailored resume uses a unique email address so you can track which employer contacts which application:

- Gmail: `you+abc123@gmail.com`.
- Custom domain: `abc123@yourdomain.com`.

When a recruiter emails you, the address tells you which application they are responding to.

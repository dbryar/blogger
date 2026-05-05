#!/bin/bash

set -euo pipefail

# Script to create customised resume scaffolding for job postings.
# Usage: ./scripts/newjob.sh "https://jobs.example.com/company/roles/123" [codex|claude]

if [ $# -eq 0 ]; then
    echo "Usage: $0 <job_url> [codex|claude]"
    echo "Example: $0 'https://jobs.example.com/company/roles/123'"
    echo "Example: $0 'https://jobs.example.com/company/roles/123' codex"
    exit 1
fi

if [ $# -gt 2 ]; then
    echo "Usage: $0 <job_url> [codex|claude]"
    exit 1
fi

RESUME_EMAIL="${RESUME_EMAIL:?Set RESUME_EMAIL before running (e.g. export RESUME_EMAIL=you@gmail.com)}"
EMAIL_USER="${RESUME_EMAIL%@*}"
EMAIL_DOMAIN="${RESUME_EMAIL#*@}"

JOB_URL="$1"
AGENT_TOOL="${2:-}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BLOG_DIR="$(dirname "$SCRIPT_DIR")"

if [ -n "$AGENT_TOOL" ]; then
    case "$AGENT_TOOL" in
        codex|claude)
            ;;
        *)
            echo "Error: unsupported tool '$AGENT_TOOL'. Expected 'codex' or 'claude'."
            exit 1
            ;;
    esac
fi

echo "Processing job URL: $JOB_URL"

HASH=$(node "$SCRIPT_DIR/hash-url.js" "$JOB_URL")
if [ $? -ne 0 ] || [ -z "$HASH" ]; then
    echo "Error: Failed to generate hash for URL."
    exit 1
fi

echo "Generated hash: $HASH"

if [ "$EMAIL_DOMAIN" = "gmail.com" ]; then
    TRACKING_EMAIL="${EMAIL_USER}+${HASH}@gmail.com"
else
    TRACKING_EMAIL="${HASH}@${EMAIL_DOMAIN}"
fi

echo "Tracking email: $TRACKING_EMAIL"

RESUME_DATA_FILE="$BLOG_DIR/data/$HASH.json"
RESUME_CONTENT_DIR="$BLOG_DIR/content/resume/$HASH"
PROMPT_FILE="$RESUME_CONTENT_DIR/prompt.md"
PROMPT_COMMAND="Read content/resume/$HASH/prompt.md and complete the task."

run_agent_tool() {
    local tool="$1"

    if [ ! -f "$PROMPT_FILE" ]; then
        echo "Error: prompt file not found: $PROMPT_FILE"
        exit 1
    fi

    case "$tool" in
        codex)
            if ! command -v codex >/dev/null 2>&1; then
                echo "Error: codex command not found on PATH."
                exit 1
            fi
            echo "Executing prompt with Codex CLI..."
            (cd "$BLOG_DIR" && codex exec "$PROMPT_COMMAND")
            ;;
        claude)
            if ! command -v claude >/dev/null 2>&1; then
                echo "Error: claude command not found on PATH."
                exit 1
            fi
            echo "Executing prompt with Claude CLI..."
            (cd "$BLOG_DIR" && claude -p "$PROMPT_COMMAND")
            ;;
    esac
}

print_prompt_instructions() {
    echo "Agent prompt file created. To customise your resume manually:"
    echo "=================================="
    echo "Use this prompt with your agent:"
    echo "  $PROMPT_COMMAND"
    echo ""
    echo "Or run this script with a CLI tool:"
    echo "  $0 '$JOB_URL' codex"
    echo "  $0 '$JOB_URL' claude"
    echo "=================================="
}

if [ -f "$RESUME_DATA_FILE" ] || [ -d "$RESUME_CONTENT_DIR" ]; then
    echo "Resume for this job already exists:"
    [ -f "$RESUME_DATA_FILE" ] && echo "   Data: $RESUME_DATA_FILE"
    [ -d "$RESUME_CONTENT_DIR" ] && echo "   Content: $RESUME_CONTENT_DIR"
    echo "   URL: http://localhost:1313/resume/$HASH/"

    if [ -n "$AGENT_TOOL" ]; then
        run_agent_tool "$AGENT_TOOL"
    fi

    exit 0
fi

TEMP_JOB_FILE=$(mktemp)
trap 'rm -f "$TEMP_JOB_FILE"' EXIT

echo "Fetching job posting content..."

if ! curl -s -L -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" "$JOB_URL" > "$TEMP_JOB_FILE"; then
    echo "Error: Failed to fetch job posting."
    exit 1
fi

if [ ! -s "$TEMP_JOB_FILE" ]; then
    echo "Error: No content retrieved from job posting."
    exit 1
fi

echo "Job content fetched successfully."

echo "Creating Hugo content file..."
hugo new "resume/$HASH/_index.md" -k resume
if [ $? -ne 0 ]; then
    echo "Error: Failed to create Hugo content file."
    exit 1
fi

echo "Created content file: content/resume/$HASH/_index.md"

echo "Creating agent prompt file..."
cat > "$PROMPT_FILE" <<'EOF'
# Resume Customisation Task

## Instructions
Please follow the instructions in the project's AGENTS.md, CLAUDE.md, and .claude/instructions.md files exactly. Pay special attention to locale-specific requirements and context updates.

## Task Overview
Customise the base resume for a specific job posting by analysing the job requirements and strategically tailoring the resume content.

## Job Information
**Job URL:** JOB_URL_PLACEHOLDER

## Steps to Complete

1. **Read Project Instructions**
   - Read `AGENTS.md` for project-specific guidelines.
   - Read `CLAUDE.md` for project-specific guidelines.
   - Read `.claude/instructions.md` for detailed instructions.
   - Follow all locale and context requirements exactly.

2. **Analyse Job Posting**
   - Use your available command line, browser, or web fetch tools to read the job posting at: JOB_URL_PLACEHOLDER.
   - Identify key requirements, skills, technologies, and qualifications.
   - Note the company culture, role responsibilities, and preferred experience.
   - Extract keywords and phrases that should be emphasised.

3. **Read Base Resume**
   - Read the base resume at `data/resume.json`.
   - Understand the full scope of experience, skills, and accomplishments.

4. **Customise Resume Data**
   - Modify `data/HASH_PLACEHOLDER.json` to create a tailored version.
   - Emphasise relevant experience that matches job requirements.
   - Reorder work highlights to prioritise relevant achievements.
   - Adjust the summary to align with the role and company.
   - Highlight matching skills mentioned in the job posting.
   - Reorder or emphasise projects that demonstrate relevant capabilities.
   - Remove or de-emphasise less relevant content to keep focus sharp.
   - Maintain JSON Resume schema compliance.
   - Keep all content truthful but strategically focused.
   - Set the contact email to `TRACKING_EMAIL_PLACEHOLDER`.

5. **Generate Markdown Resume**
   - Read the finalised `data/HASH_PLACEHOLDER.json`.
   - Convert it to a clean, human-readable markdown document.
   - Write the output to `content/resume/HASH_PLACEHOLDER/resume.txt`.
   - Structure the markdown as follows and omit any empty section:
     ```
     # Full Name

     Email | Phone | Location | LinkedIn | GitHub

     ## Summary

     <summary text>

     ## Experience

     ### Job Title - Company Name (Start - End)

     - highlight one
     - highlight two

     ## Skills

     **Category:** skill, skill, skill

     ## Projects

     ### Project Name

     <description> | <url if present>

     ## Education

     ### Degree - Institution (Year)

     ## Certifications

     - Certification Name (Issuer, Year)
     ```
   - Keep the tone professional.
   - The `.txt` extension is intentional so an LLM can read it directly instead of parsing a PDF.

6. **Quality Assurance**
   - Ensure the customised resume directly addresses the job requirements.
   - Verify JSON syntax is valid.
   - Confirm all content remains accurate and professional.
   - Confirm `content/resume/HASH_PLACEHOLDER/resume.txt` exists and is well-formed markdown.
   - Test the resume displays correctly at: http://localhost:1313/resume/HASH_PLACEHOLDER/.

## Success Criteria
- Resume content is strategically aligned with the job posting requirements.
- Key skills and experience from the job posting are prominently featured.
- JSON structure remains valid and complete.
- All content is truthful and professional.
- `resume.txt` exists as clean markdown suitable for LLM ingestion.
- Resume renders correctly on the website.

## Context Requirements
Remember to update your working context and follow all project-specific instructions throughout this task.
EOF

if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' "s|JOB_URL_PLACEHOLDER|$JOB_URL|g" "$PROMPT_FILE"
    sed -i '' "s|HASH_PLACEHOLDER|$HASH|g" "$PROMPT_FILE"
    sed -i '' "s|TRACKING_EMAIL_PLACEHOLDER|$TRACKING_EMAIL|g" "$PROMPT_FILE"
else
    sed -i "s|JOB_URL_PLACEHOLDER|$JOB_URL|g" "$PROMPT_FILE"
    sed -i "s|HASH_PLACEHOLDER|$HASH|g" "$PROMPT_FILE"
    sed -i "s|TRACKING_EMAIL_PLACEHOLDER|$TRACKING_EMAIL|g" "$PROMPT_FILE"
fi

echo "Created prompt file: content/resume/$HASH/prompt.md"

echo "Copying base resume data..."
cp "$BLOG_DIR/data/resume.json" "$RESUME_DATA_FILE"
if [ $? -ne 0 ]; then
    echo "Error: Failed to copy base resume data."
    exit 1
fi

echo "Created data file: data/$HASH.json"

if [ -n "$AGENT_TOOL" ]; then
    run_agent_tool "$AGENT_TOOL"
else
    print_prompt_instructions
fi

echo ""
echo "Job URL:        $JOB_URL"
echo "Hash:           $HASH"
echo "Tracking email: $TRACKING_EMAIL"
echo "Data file:      data/$HASH.json"
echo "Content:        content/resume/$HASH/_index.md"
echo "Preview:        http://localhost:1313/resume/$HASH/"

# Project Instructions

## Primary Instructions Location

The detailed instructions for this project are located in `@/.claude/instructions.md`. ALWAYS read that file at the start of any task.

**CRITICAL LOCALE REMINDER**

- ALWAYS use Australian English: organise (not organize), realise (not realize), optimisation (not optimization)
- Use 'ou' spellings: colour, favour, honour
- Use 'ise' endings: organise, realise, recognise, modernise, customise
- Exception: American English in code contexts (color, center in CSS/HTML)
- In adition to the language rules specified it is _mandatory_ to follow the `@/.claude/locale.md` instructions when recording dates, times, and units
- NEVER use an em dash (`—`) when writing blog content, use a hyphen or semicolon instead

## Project Type: Hugo Blog

This is a Hugo static site generator blog project.

### Toolchain

- **Hugo**: v0.146.0+ required (local dev uses v0.154.2, CI uses v0.154.2)
- **Theme**: [hugo-coder](https://github.com/luizdepra/hugo-coder.git) via git submodule at `themes/hugo-coder/`
- **Deployment**: Firebase Hosting via GitHub Actions (`.github/workflows/firebase-hosting-merge.yml`)

### Hugo v0.146.0+ Layout Conventions

Hugo v0.146.0 introduced breaking changes to layout directory naming:

- `layouts/partials/` is now `layouts/_partials/`
- `layouts/shortcodes/` is now `layouts/_shortcodes/`
- `layouts/_default/` templates moved to `layouts/` root

Hugo still resolves project-level overrides from **both** `partials/` and `_partials/`. This project keeps its custom partials in `layouts/partials/` for readability. Hugo merges these with the theme's `_partials/` automatically.

**Do NOT create a `_partials` symlink pointing to `partials/`** - this shadows the theme's `_partials/` directory and prevents Hugo from finding theme partials like `head.html`.

### Hugo Commands

- `hugo serve` - Start local development server (usually on http://localhost:1313)
- `hugo` - Build the static site to the `public/` directory
- `hugo new posts/my-post.md` - Create a new blog post
- `hugo new content posts/my-post.md` - Alternative command for creating content

### Project Structure

- `content/` - Blog posts and pages
- `layouts/` - Hugo templates (project-level overrides)
- `layouts/partials/` - Custom partials (overrides theme's `_partials/`)
- `static/` - Static assets (CSS, JS, images)
- `themes/hugo-coder/` - Theme (git submodule; do not edit directly)
- `hugo.toml` - Hugo configuration
- `public/` - Generated static site (do not edit directly)

### Theme Management

Update the theme submodule with:

```sh
git submodule update --remote themes/hugo-coder
```

**Never** use `git checkout` inside the submodule directory. Always run Hugo commands from the project root.

### Development Workflow

1. Make changes to content or templates
2. Run `hugo serve` to preview changes locally
3. Build with `hugo` when ready to deploy
4. The `public/` directory contains the deployable site

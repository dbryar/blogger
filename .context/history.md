## 2026-05-05T13:34:20Z - Disable boilerplate Firebase auto deploy

- Request: disable the GitHub workflow because the repo is still boilerplate, add README instructions to re-enable auto deploy, then commit and push to `main`.
- Task Summary: switched the Firebase Hosting workflow to manual dispatch only, documented the re-enable steps in `README.md`, and preserved existing local script updates for inclusion in the commit.
- Outcome Report:
  - Major changes implemented: disabled automatic deploys from `main` by replacing the workflow trigger with `workflow_dispatch`.
  - Minor updates applied: added README guidance covering the Firebase placeholders, required GitHub secret, and the trigger change needed to restore auto deploy.
  - Overall improvements/updates: the boilerplate repo will no longer attempt broken deploys until project-specific Firebase configuration is completed.
  - Scratchpad: `.context/scratchpad/disable-github-workflow.md`.

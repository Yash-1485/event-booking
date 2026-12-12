---
trigger: always_on
description: Enforces conventional commit structure and AI co-authorship trailers for all git commits.
---

# Git Commit Rules

## When & How to Commit

1. **Explicit Approval Only**: Only commit changes when the user explicitly asks to commit—never commit automatically or unprompted.
2. **Review All Changes Since Last Commit**: If more than one change has been made since the last commit, inspect all modified, added, and untracked files (e.g., via `git status` and `git diff`) and commit accordingly so the commit message(s) accurately reflect all changes.
3. **Narrative & Logical Commits**: Use Git to narrate the development journey—craft clear, descriptive messages that explain the *why* and progression of the work, and suggest committing at logical milestones (executing `git commit` only after explicit approval).

## Commit Message Format

```text
<type>: <concise summary>

<brief description of the changes and how AI was used, if applicable>

Co-authored-by: Antigravity <AI@users.noreply.github.com>
```

## Guidelines

1. **Subject Line**: Use Conventional Commits format (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, etc.) followed by a clear, imperative summary.
2. **Body**: Leave one blank line after the subject, then briefly describe the changes (and note any AI assistance, such as generating boilerplate, writing tests, or debugging).
3. **AI Co-authorship**: For every commit where an AI tool was used (for generating boilerplate, writing code/tests, debugging, etc.), you must add the AI as a co-author.
   - At the end of your commit message, add **two empty lines**, followed by the `Co-authored-by:` trailer:
     `Co-authored-by: <AI Tool Name> <AI@users.noreply.github.com>`
   - Pass `--cleanup=verbatim` to `git commit` so Git preserves both empty lines instead of collapsing them into one.

## Example

```bash
git commit -m "feat: Implement user registration endpoint

Used an AI assistant to generate the initial boilerplate for the controller and service, then manually added validation logic.

Co-authored-by: Antigravity <AI@users.noreply.github.com>"
```
# SNA Teleprompter

Minimal prompt viewer for recording a small single-speaker Shona dataset.

The app loads prompts from `data/shona-prompts.csv` and shows one line at a time with the filename to save as.

To install dependencies:

```bash
bun install
```

To start a development server:

```bash
bun dev
```

To build:

```bash
bun build
```

Keyboard shortcuts:

- `Space`: next prompt
- `ArrowLeft`: previous prompt

The current implementation does not persist progress. The prompt pack also has a Markdown mirror at `data/shona-prompts.md` for manual review and editing.

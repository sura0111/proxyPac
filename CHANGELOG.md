## [0.3.0] - 2026-12-14

### Added
- Bypass list: hosts listed in Settings always connect directly, whichever PAC is active (#5). `example.com` also covers its subdomains; wildcards like `*.local` work too.
- Toolbar badge: the extension icon shows the active PAC's initial in its tag colour, `OFF` on sites in the bypass list, and nothing for System Default.

### Fixed
- Pasting multi-line code into the PAC editor no longer splits it into separate blocks.
- A PAC can be saved even when its proxy server is unreachable; only broken PAC scripts block saving.
- Removed a duplicate copy of prosemirror-model that triggered a tiptap warning in the editor.

## [0.2.6] - 2026-12-14

### Fixed
- Text editor: the caret no longer jumps to the end on every keystroke when the PAC contains `&`, `<` or `>` (#8).
- Editing the active PAC is now saved without switching to System Default first; renaming it keeps it active (#9).

### Changed
- Upgraded dependencies (vite, vitest, eslint, stylelint, vuetify, tiptap and others); removed unused `tiptap` v1 and `@tiptap/starter-kit`.

## [0.2.5] - 2026-05-26

### Added
- PAC validity check — verify whether the current PAC configuration is correct.
- Display the user's global (public) IP address.

## [0.2.4] - 2026-05-25

### Added
- BirdProxies referral link.

### Changed
- Upgraded dependencies.

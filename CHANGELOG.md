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

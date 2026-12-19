# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- CI uses Bun 1.5.0 and its built-in linter and formatter instead of Biome.
- Type-check with stable TypeScript 7.1.2 (`tsc`) instead of the native preview.
- Refresh the development dependencies, including Pi 1.10.0 and Vitest 5.1.2. The extension entry point and peer ranges are unchanged.

## [0.1.1] - 2026-09-24

### Changed

- Refresh dependencies: @biomejs/biome 2.5.14, vitest 5.0.1, typescript 7.0.2, @types/node 26.6.2, @typescript/native-preview 7.0.0-dev.20260707.2
- Migrate peer dependencies from @mariozechner/pi-* to @earendil-works/pi-* (0.87.1)
- Update engines.node to >=22.19.0
- Add CI pipeline with Bun 1.4.2 (matrix: ubuntu/macos × node 22/24)
- Update development instructions to use Bun

## [0.1.0] - 2026-05-07

### Added

- Initial release. Native Anthropic code_execution policy extension for the pi coding agent. Injects `code_execution_20250825` into anthropic-messages requests when `PI_ANTHROPIC_CODE_EXECUTION` is enabled.

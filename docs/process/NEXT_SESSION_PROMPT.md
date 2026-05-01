# Next Session Prompt

Use this file and the active handoff as the source of truth for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md)
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice:
  [fakeContentGenerator.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/fakeContentGenerator.ts)
  with direct test surface
  [fakeContentGenerator.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/fakeContentGenerator.test.ts)
  and new core-local helper
  [fakeResponses.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/fakeResponses.ts)
  plus the dependent type import in
  [recordedResponseSnapshots.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/recordedResponseSnapshots.ts)
  and generated resume docs under
  [docs/process](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process)
- hypothesis: keep fake content-generator playback behavior and prototype
  restoration in `fakeContentGenerator.ts` while extracting only the shared fake
  response union and newline-delimited response parser into a core-local helper
- previous kept code slice:
  [recordingContentGenerator.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/recordingContentGenerator.ts)
  split recorded response serialization and snapshot construction into
  [recordedResponseSnapshots.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/recordedResponseSnapshots.ts)
- previous kept code slice:
  [sessionSummaryUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sessionSummaryUtils.ts)
  split session filename sorting and the minimum-message threshold into
  [sessionSummaryFiles.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sessionSummaryFiles.ts)
- previous kept code slice:
  [topicTool.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/topicTool.ts)
  split topic update LLM/display formatting into
  [topicToolFormatting.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/topicToolFormatting.ts)
- previous kept code slice:
  [jit-context.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/jit-context.ts)
  split JIT context delimiter constants and block formatting into
  [jitContextFormatting.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/jitContextFormatting.ts)
- previous kept code slice:
  [language-detection.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/language-detection.ts)
  split LSP language identifier map and lookup into
  [languageIdentifiers.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/languageIdentifiers.ts)
- previous kept code slice:
  [systemEncoding.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/systemEncoding.ts)
  split Windows code-page encoding mapping into
  [windowsCodePageEncoding.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/windowsCodePageEncoding.ts)
- previous kept code slice:
  [checkpointUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/checkpointUtils.ts)
  split checkpoint display-name formatting into
  [checkpointDisplay.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/checkpointDisplay.ts)
- previous kept code slice:
  [safeJsonStringify.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/safeJsonStringify.ts)
  split circular-reference JSON replacement into
  [circularJsonReplacer.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/circularJsonReplacer.ts)
- previous kept code slice:
  [compatibility.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/compatibility.ts)
  split startup warning typing and warning-list construction into
  [compatibilityWarnings.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/compatibilityWarnings.ts)
- previous kept code slice:
  [terminalColors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/terminalColors.ts)
  split the ANSI palette table and palette fallback lookup into
  [terminalColorPalette.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/terminalColorPalette.ts)
- previous kept code slice:
  [fileUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/fileUtils.ts)
  split tool-output filename sanitization and path construction into
  [toolOutputPaths.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/toolOutputPaths.ts)
- previous kept code slice:
  [markdownTable.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/markdownTable.ts)
  split Markdown table cell stringification and escaping into
  [markdownTableCells.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/markdownTableCells.ts)
- previous kept code slice:
  [textUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/textUtils.ts)
  split safe literal/template replacement into
  [textReplacement.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/textReplacement.ts)
- previous kept code slice:
  [paths.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/paths.ts)
  split at-command path escaping and unescaping into
  [pathEscaping.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/pathEscaping.ts)
- previous kept code slice:
  [paths.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/paths.ts)
  split `resolveToRealPath()` sanitization and symlink-aware resolution into
  [realpathResolution.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/realpathResolution.ts)
- previous kept code slice:
  [paths.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/paths.ts)
  split the sizeable `shortenPath()` truncation algorithm into
  [pathShortening.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/pathShortening.ts)
- previous kept code slice:
  [fileDiscoveryService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/fileDiscoveryService.ts)
  split filter option defaults/merging and combined-filter selection into
  [fileDiscoveryOptions.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/fileDiscoveryOptions.ts)
- previous kept code slice:
  [ask-user.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/ask-user.ts)
  split multiline answer display formatting into
  [askUserDisplay.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/askUserDisplay.ts)
- previous kept code slice:
  [write-todos.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/write-todos.ts)
  split todo list formatting and success message construction into
  [writeTodosFormatting.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/writeTodosFormatting.ts)
- previous kept code slice:
  [googleQuotaErrors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/googleQuotaErrors.ts)
  split duration parsing, Cloud Code domain matching, and validation help-link
  extraction into
  [googleQuotaErrorDetails.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/googleQuotaErrorDetails.ts)
- previous kept code slice:
  [googleErrors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/googleErrors.ts)
  split duplicate-comma JSON sanitizing and sanitized parsing into
  [googleApiErrorJson.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/googleApiErrorJson.ts)
- previous kept code slice:
  [envExpansion.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/envExpansion.ts)
  split Windows `%VAR%` preprocessing and defined-env filtering into
  [envExpansionHelpers.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/envExpansionHelpers.ts)
- previous kept code slice:
  [ignorePathUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/ignorePathUtils.ts)
  split ignore-library relative path formatting into
  [ignorePathFormatting.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/ignorePathFormatting.ts)
- previous kept code slice:
  [ignorePatterns.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/ignorePatterns.ts)
  split glob-pattern extension parsing into
  [ignorePatternExtensions.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/ignorePatternExtensions.ts)
- previous kept code slice:
  [getFolderStructure.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/getFolderStructure.ts)
  split folder-structure rendering and truncation-summary formatting into
  [folderStructureFormatter.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/folderStructureFormatter.ts)
- previous kept code slice:
  [trackerService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/trackerService.ts)
  split dependency graph circularity checking into
  [trackerDependencyValidation.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/trackerDependencyValidation.ts)
- previous kept code slice:
  [worktreeService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/worktreeService.ts)
  split standalone worktree helper functions into
  [worktreeUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/worktreeUtils.ts)
- previous kept code slice:
  [terminalSerializer.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/terminalSerializer.ts)
  split ANSI palette/RGB color conversion into
  [terminalColors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/terminalColors.ts)
- previous kept code slice:
  [chatRecordingService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/chatRecordingService.ts)
  split API-history tool-result parts map construction into
  [chatRecordingToolResults.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/chatRecordingToolResults.ts)
- previous kept code slice:
  [sessionUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/sessionUtils.ts)
  split `PartListUnion` normalization into
  [partListNormalization.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/partListNormalization.ts)
- previous kept code slice:
  [storageMigration.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/storageMigration.ts)
  split safe migration target checks into
  [storageMigrationTarget.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/storageMigrationTarget.ts)
- previous kept code slice:
  [environmentContext.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/environmentContext.ts)
  split workspace directory context formatting into
  [environmentContextFormat.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/environmentContextFormat.ts)
- previous kept code slice:
  [diffOptions.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diffOptions.ts)
  split unified-diff patch-line stat accumulation into
  [diffPatchStats.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diffPatchStats.ts)
- previous kept code slice:
  [omissionPlaceholderDetector.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/omissionPlaceholderDetector.ts)
  split placeholder normalization into
  [omissionPlaceholderNormalization.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/omissionPlaceholderNormalization.ts)
- previous kept code slice:
  [thoughtUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/thoughtUtils.ts)
  split bold-subject parsing and description formatting into
  [thoughtParsing.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/thoughtParsing.ts)
- previous kept code slice:
  [diff-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diff-utils.ts)
  split diff context range typing and merging into
  [diffContextRanges.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diffContextRanges.ts)
- previous kept code slice:
  [memory.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/memory.ts)
  split memory section labels, ordering, trimming, and filtering into
  [memorySections.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/memorySections.ts)
- previous kept code slice:
  [injectionService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/injectionService.ts)
  split injection record typing and source-filtered text collection into
  [injectionRecords.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/injectionRecords.ts)
- previous kept code slice:
  [fastAckHelper.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/fastAckHelper.ts)
  split import-free fast-ack text and prompt helpers into
  [fastAckText.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/fastAckText.ts)
- previous kept code slice:
  [tokenCalculation.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/tokenCalculation.ts)
  split token-estimation heuristics into
  [tokenEstimation.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/tokenEstimation.ts)
- previous kept code slice:
  [textUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/textUtils.ts)
  split Unicode-safe truncation behavior into
  [textTruncation.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/textTruncation.ts)
- previous kept code slice:
  [a2a-errors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/a2a-errors.ts)
  split import-free A2A error cause-chain classification into
  [a2a-error-classification.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/a2a-error-classification.ts)
- previous kept code slice:
  [partUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/partUtils.ts)
  split text-append behavior into
  [partTextAppend.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/partTextAppend.ts)
- previous kept code slice:
  [markdownUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/markdownUtils.ts)
  split import-free Markdown table helpers into
  [markdownTable.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/markdownTable.ts)
- previous kept code slice:
  [secure-browser-launcher.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/secure-browser-launcher.ts)
  split URL validation and browser launch-spec construction into
  [browserLaunchSpec.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/browserLaunchSpec.ts)
- previous kept code slice:
  [compositeStrategy.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/routing/strategies/compositeStrategy.ts)
  split import-free composite decision metadata finalization into
  [compositeStrategyHelpers.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/routing/strategies/compositeStrategyHelpers.ts)
- previous kept code slice:
  [projectRegistry.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/projectRegistry.ts)
  split path/slug marker helpers into
  [projectRegistryPaths.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/projectRegistryPaths.ts)
- previous kept code slice:
  [fileUtils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/fileUtils.ts)
  split BOM detection and Unicode buffer decoding into
  [unicodeEncoding.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/unicodeEncoding.ts)
- previous kept code slice:
  [fsErrorMessages.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/fsErrorMessages.ts)
  split Node filesystem error-code mapping into
  [nodeFsErrorMessages.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/nodeFsErrorMessages.ts)
- previous kept code slice:
  [shell-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/shell-utils.ts)
  split executable access checks and PATH candidate expansion from
  `resolveExecutable()`
- previous kept code slice:
  [shell-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/shell-utils.ts)
  split Windows shell configuration selection into
  `getWindowsShellConfiguration()`
- previous kept process slice:
  [closeout-assist.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/closeout-assist.js),
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js),
  [pre-commit-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit-slice.js),
  [pre-commit.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit.js),
  and
  [close-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/close-slice.js)
  replaced nested Node subprocess calls with in-process shared functions for
  closeout and pre-commit checks
- previous kept code slice:
  [models.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/models.ts)
  split `getDisplayString()` fallback display mapping into
  `getLegacyDisplayString()`
- previous kept process slice:
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js)
  compacted generated process docs and rotated the detailed handoff history into
  [docs/process/archive](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/archive)
- previous kept process slice:
  [workflow.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/workflow.js)
  hardened docs workflow command execution against false-positive sandbox
  `EPERM` from Node child-process calls
- previous kept code slice:
  [storage.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/storage.ts)
  split custom plans-dir resolution and containment into
  `resolveCustomPlansDir()`

## Next Step

- the `fakeContentGenerator.ts` response parser helper split is closed after the
  kept commit
- next candidate should come from a fresh rerank and be re-probed immediately
  before editing
- avoid the routing model-resolution helper extraction unless the
  `config/config.ts` to routing strategy cycle is addressed first
- do not open `glob.ts`, `sessionSummaryService.ts`, or `retry.ts` while their
  focused tests fail before collection
- continue leaving `.artifacts/autoresearch/**` and `.codex` unstaged unless a
  future task explicitly owns those sidecars

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`

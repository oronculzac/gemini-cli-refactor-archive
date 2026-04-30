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
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: `scripts/workflow.js`,
  `scripts/close-slice.js`, `scripts/closeout-assist.js`,
  `scripts/pre-commit-slice.js`, and `scripts/update-current-slice.js`, with
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: keep the process guard fix bounded to docs workflow command
  execution and slice classification, so `docs:start-slice`,
  `docs:closeout-assist`, `docs:close-slice`, and `docs:pre-commit-slice`
  tolerate sandbox false-positive `EPERM` from Node child-process calls without
  changing package slice grouping, protected-surface rules, or generated-doc
  semantics
- previous writable scope used in practice:
  `packages/core/src/config/storage.ts` with the direct test surface in
  `packages/core/src/config/storage.test.ts` and generated resume docs refreshed
  via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `storage.ts` strictly bounded to the owner-local
  custom plans-directory resolution and realpath containment path inside
  `getPlansDir()` without changing default temp plans-dir behavior,
  `initialize()`, project registry, legacy migration, OAuth/MCP token paths,
  policy path getters, or weakening `resolveToRealPath()` / `isSubpath()`
  behavior
- previous writable scope used in practice:
  `packages/core/src/agents/agent-scheduler.ts` with the direct test surface in
  `packages/core/src/agents/agent-scheduler.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `agent-scheduler.ts` strictly bounded to the
  owner-local scheduler context/options assembly path inside
  `scheduleAgentTools()` without changing `Scheduler` constructor shape,
  message-bus selection, prompt/resource registry fallback semantics,
  `geminiClient` or `sandboxManager` wiring, or scheduler internals
- previous writable scope used in practice:
  `packages/core/src/services/sandboxManagerFactory.ts` with the direct test
  surface in `packages/core/src/services/sandboxManager.test.ts` and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `sandboxManagerFactory.ts` strictly bounded to the
  owner-local enabled-sandbox platform dispatch path inside
  `createSandboxManager()` without changing yolo bypass behavior, policy-manager
  mode config initialization, platform manager constructor arguments, disabled
  sandbox behavior, auth, policy, trust, MCP, or sandbox implementation classes
- previous writable scope used in practice:
  `packages/core/src/resources/resource-registry.ts` with the direct test
  surface in `packages/core/src/resources/resource-registry.test.ts` and resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `resource-registry.ts` strictly bounded to the
  owner-local first-colon identifier parsing path inside `findResourceByUri()`
  without changing resource storage, server replacement, resource removal,
  sorting, public registry exports, or MCP client behavior
- previous writable scope used in practice:
  `packages/core/src/tools/read-many-files.ts` with the direct test surface in
  `packages/core/src/tools/read-many-files.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `read-many-files.ts` strictly bounded to the
  owner-local return-display summary assembly path inside `execute()` without
  changing file discovery, path validation, ignore semantics, asset handling,
  content part assembly, JIT context discovery, telemetry, policy update
  options, or the `ReadManyFilesResult` shape
- previous writable scope used in practice: `packages/core/src/tools/ls.ts` with
  the direct test surface in `packages/core/src/tools/ls.test.ts` and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `ls.ts` strictly bounded to the owner-local
  file-filtering option selection and filtered directory-entry collection path
  inside `execute()` without changing path validation, empty-directory behavior,
  ignore semantics, entry sorting, output formatting, JIT context discovery, or
  policy update options
- previous writable scope used in practice: `packages/core/src/tools/grep.ts`
  with the direct test surface in `packages/core/src/tools/grep.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `grep.ts` strictly bounded to the owner-local search
  directory resolution and path-access/stat validation path inside `execute()`
  without changing no-path workspace selection, explicit-path single-directory
  selection, grep strategies, timeout/abort handling, sandboxing, policy, or
  config contracts
- previous writable scope used in practice:
  `packages/core/src/safety/built-in.ts` with the direct test surface in
  `packages/core/src/safety/built-in.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `built-in.ts` strictly bounded to the owner-local
  path-key / include-exclude selection branch inside `collectPathsToCheck()`
  without changing recursive traversal, path resolution, symlink handling,
  policy config shape, or public safety checker exports
- previous writable scope used in practice:
  `packages/core/src/agent/agent-session.ts` with the direct test surface in
  `packages/core/src/agent/agent-session.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `agent-session.ts` strictly bounded to the
  owner-local replay-start selection path inside `stream()` without changing
  queueing, early-subscription behavior, stream filtering, or async iteration
  semantics
- previous writable scope used in practice:
  `packages/core/src/routing/strategies/overrideStrategy.ts` with the direct
  test surface in
  `packages/core/src/routing/strategies/overrideStrategy.test.ts` and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `overrideStrategy.ts` strictly bounded to the
  owner-local non-auto model resolution and decision-assembly path inside
  `route()` without changing auto-bypass behavior, preview-access downgrade
  semantics, or override metadata wording
- previous writable scope used in practice:
  `packages/core/src/routing/strategies/gemmaClassifierStrategy.ts` with the
  direct test surface in
  `packages/core/src/routing/strategies/gemmaClassifierStrategy.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `gemmaClassifierStrategy.ts` strictly bounded to the
  owner-local history-prep/prompt-build path inside `route()` without changing
  model-selection, metadata assembly, failure handling, or the flattened prompt
  return contract
- previous writable scope used in practice:
  `packages/core/src/code_assist/converter.ts` with the direct test surface in
  `packages/core/src/code_assist/converter.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `converter.ts` strictly bounded to the owner-local
  thought-aware part normalization path inside `toPart()` without changing
  string/content conversion, API-content passthrough, or broader generate
  content request assembly
- previous writable scope before that:
  `packages/core/src/code_assist/experiments/experiments.ts` with the direct
  test surface in
  `packages/core/src/code_assist/experiments/experiments.test.ts` and
  `packages/core/src/code_assist/experiments/experiments_local.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- previous hypothesis: keep `experiments.ts` strictly bounded to the owner-local
  `GEMINI_EXP` environment-file read/parse/validate path inside
  `getExperiments()` without changing cache reuse, environment precedence,
  server fallback, or the returned `Experiments` shape
- earlier writable scope before that: `packages/core/src/utils/pathReader.ts`
  with the direct test surface in `packages/core/src/utils/pathReader.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `pathReader.ts` strictly bounded to the
  owner-local absolute-path filtering path shared by directory expansion and
  single-file reads inside `readPathFromWorkspace()` without changing workspace
  resolution, globbing, ignore-flag wiring, file processing, or directory
  display ordering
- earlier writable scope before that:
  `packages/core/src/sandbox/utils/sandboxDenialUtils.ts` with the direct test
  surface in `packages/core/src/sandbox/utils/sandboxDenialUtils.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `sandboxDenialUtils.ts` strictly bounded
  to the owner-local output/error-source path scan shared by the primary and
  fallback absolute-path extraction inside `parsePosixSandboxDenials()` without
  changing denial-keyword detection, the primary POSIX path regex, `/bin` /
  `/usr/bin` fallback filtering, network classification, or the returned
  `ParsedSandboxDenial` shape
- earlier writable scope before that:
  `packages/core/src/sandbox/windows/WindowsSandboxManager.ts` with the direct
  test surface in
  `packages/core/src/sandbox/windows/WindowsSandboxManager.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `WindowsSandboxManager.ts` strictly
  bounded to the owner-local `__read` / `__write` PowerShell translation block
  inside `prepareCommand()` without changing later `req.command` permission
  injection, env assembly, low-integrity grants, secret/governance protection,
  or the broader Windows sandbox command setup
- earlier writable scope before that:
  `packages/core/src/sandbox/linux/LinuxSandboxManager.ts` with the direct test
  surface in `packages/core/src/sandbox/linux/LinuxSandboxManager.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `LinuxSandboxManager.ts` strictly bounded
  to the owner-local forbidden-path Bubblewrap assembly inside
  `prepareCommand()` without changing path sanitization, loop ordering,
  governance-file binds, secret-file masking, workspace/allowed-path handling,
  seccomp wiring, or the broader sandbox command setup
- earlier writable scope before that:
  `packages/core/src/sandbox/windows/commandSafety.ts` with the direct test
  surface in `packages/core/src/sandbox/windows/commandSafety.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `commandSafety.ts` strictly bounded to
  the owner-local pipeline-segment approval callback inside
  `isStrictlyApproved()` without changing parser initialization, shell-wrapper
  stripping, pipeline splitting, zero-segment fallback behavior, shared
  safe-command semantics, or dangerous command detection
- earlier writable scope before that:
  `packages/core/src/sandbox/macos/seatbeltArgsBuilder.ts` with the direct test
  surface in `packages/core/src/sandbox/macos/seatbeltArgsBuilder.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `seatbeltArgsBuilder.ts` strictly bounded
  to the owner-local governance-file deny-rule assembly inside
  `buildSeatbeltProfile()` without changing workspace/tmp allowlists,
  secret-file regex rules, PATH-derived read-only allowances, git-worktree
  allowances, forbidden-path behavior, network policy, or any other seatbelt
  rule assembly
- earlier writable scope before that:
  `packages/core/src/routing/strategies/compositeStrategy.ts` with the direct
  test surface in
  `packages/core/src/routing/strategies/compositeStrategy.test.ts` and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `compositeStrategy.ts` strictly bounded
  to owner-local strategy partitioning and non-terminal execution helpers inside
  `route()` without changing strategy order, warning/feedback behavior, terminal
  fallback, or metadata finalization
- earlier writable scope before that:
  `packages/core/src/utils/memoryImportProcessor.ts` with the direct test
  surface in `packages/core/src/utils/memoryImportProcessor.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `memoryImportProcessor.ts` strictly
  bounded to owner-local import-target resolution and load helpers shared by the
  flat and tree branches without changing code-region skipping, processed-file
  dedupe, path-traversal comments, or import-tree recursion state
- earlier writable scope before that: `packages/core/src/tools/jit-context.ts`
  with the direct test surface in `packages/core/src/tools/jit-context.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `jit-context.ts` strictly bounded to
  owner-local shared JIT-context block formatting extraction used by
  `appendJitContext()` and `appendJitContextToParts()` without changing
  discovery gating, soft-fail behavior, existing prefix/suffix text, or part
  ordering
- earlier writable scope before that: `packages/core/src/tools/write-todos.ts`
  with the direct test surface in `packages/core/src/tools/write-todos.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `write-todos.ts` strictly bounded to
  owner-local todo-list rendering and success-message assembly extraction inside
  `WriteTodosToolInvocation.execute()` without changing empty-list wording,
  numbered todo formatting, `returnDisplay`, or validation semantics
- earlier writable scope before that: `packages/core/src/hooks/types.ts` with
  the direct test surface in `packages/core/src/hooks/types.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `types.ts` strictly bounded to
  owner-local event-to-output class selection extraction inside
  `createHookOutput()` without changing the returned hook-output classes,
  default fallback behavior, or the surrounding hook-output instance methods
- earlier writable scope before that: `packages/core/src/hooks/trustedHooks.ts`
  with the direct test surface in `packages/core/src/hooks/trustedHooks.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `trustedHooks.ts` strictly bounded to
  owner-local non-runtime nested-hook walk extraction shared by
  `getUntrustedHooks()` and `trustHooks()` without changing runtime-hook
  skipping, malformed-definition guards, `getHookKey()` trust identity, or
  untrusted-name dedupe
- earlier writable scope before that: `packages/core/src/hooks/hookPlanner.ts`
  with the direct test surface in `packages/core/src/hooks/hookPlanner.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `hookPlanner.ts` strictly bounded to
  owner-local matcher precheck extraction inside `matchesContext()` without
  changing tool-name matching, trigger matching, wildcard/empty matcher
  semantics, or execution plan assembly
- earlier writable scope before that: `packages/core/src/hooks/hookRegistry.ts`
  with the direct test surface in `packages/core/src/hooks/hookRegistry.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `hookRegistry.ts` strictly bounded to
  owner-local disabled-name and hook-entry assembly extraction inside
  `processHookDefinition()` without changing hook validation, trust gating, or
  event-level config traversal
- earlier writable scope before that:
  `packages/core/src/hooks/hookAggregator.ts` with the direct test surface in
  `packages/core/src/hooks/hookAggregator.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `hookAggregator.ts` strictly bounded to
  owner-local tool-selection mode and function-name resolution extraction inside
  `mergeToolSelectionOutputs()` without changing OR-decision behavior,
  field-replacement merging, or specific hook-output instantiation
- earlier writable scope before that:
  `packages/core/src/hooks/hookTranslator.ts` with the direct test surface in
  `packages/core/src/hooks/hookTranslator.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `hookTranslator.ts` strictly bounded to
  owner-local SDK-content-to-hook-message extraction inside `toHookLLMRequest()`
  without changing response translation, tool-config translation, or
  request-config extraction
- earlier writable scope before that:
  `packages/core/src/mcp/sa-impersonation-provider.ts` with the direct test
  surface in `packages/core/src/mcp/sa-impersonation-provider.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `sa-impersonation-provider.ts` strictly
  bounded to owner-local cached-token validity extraction inside `tokens()`
  without changing the five-minute buffer, cache invalidation on miss/expiry,
  IAM request shape, `OAuthUtils.parseTokenExpiry()`, feedback text, or broader
  MCP auth-provider behavior
- earlier writable scope before that: `packages/core/src/utils/gitUtils.ts` with
  the direct test surface in `packages/core/src/utils/gitUtils.test.ts`,
  caller-level validation in
  `packages/core/src/services/fileDiscoveryService.test.ts`, and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `gitUtils.ts` strictly bounded to
  owner-local nearest git-root lookup extraction shared by `isGitRepository()`
  and `findGitRoot()` without changing `.git` directory/file semantics,
  root-walk termination, or caller behavior
- earlier writable scope before that:
  `packages/core/src/utils/gitIgnoreParser.ts` with the direct test surface in
  `packages/core/src/utils/gitIgnoreParser.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `gitIgnoreParser.ts` strictly bounded to
  owner-local ancestor traversal and per-directory cache population inside
  `isIgnored()` without changing pattern processing, `.git` /
  `.git/info/exclude` semantics, final precedence, or broader discovery behavior
- earlier writable scope before that:
  `packages/core/src/mcp/google-auth-provider.ts` with the direct test surface
  in `packages/core/src/mcp/google-auth-provider.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `google-auth-provider.ts` strictly
  bounded to owner-local config-header precedence and quota-project fallback
  extraction inside `getRequestHeaders()` without changing Google ADC
  acquisition, token caching, host validation, or broader MCP client behavior
- earlier writable scope before that: `packages/core/src/mcp/oauth-provider.ts`
  with the direct test surface in `packages/core/src/mcp/oauth-provider.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `oauth-provider.ts` strictly bounded to
  owner-local issuer-candidate normalization and fallback selection inside
  `discoverAuthServerMetadataForRegistration()` without changing dynamic client
  registration behavior, browser launch, callback handling, or token-exchange
  flow
- earlier writable scope before that: `packages/core/src/config/topicState.ts`
  with the direct test surface in `packages/core/src/tools/topicTool.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `topicState.ts` strictly bounded to
  owner-local sanitization extraction inside `TopicState.setTopic()` without
  changing the `TopicState` session contract, partial-update semantics, or
  surrounding tool behavior
- earlier writable scope used in practice:
  `packages/core/src/config/storageMigration.ts` with the direct test surface in
  `packages/core/src/config/storageMigration.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis: keep `storageMigration.ts` strictly bounded to owner-local
  target-directory freshness helper extraction inside
  `StorageMigration.migrateDirectory()` without changing old-path existence
  handling, parent-dir creation, non-destructive copy behavior, or the
  `.project_root` allowance rule
- earlier writable scope: `packages/core/src/agents/a2aUtils.ts` with the direct
  test surface in `packages/core/src/agents/a2aUtils.test.ts` and generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis: keep `a2aUtils.ts` strictly bounded to owner-local
  single-artifact reassembly helper extraction inside
  `A2AResultReassembler.update()` without changing auth-required handling,
  history fallback, artifact ordering, or `toString()` formatting
- earlier writable scope before that:
  `packages/core/src/config/injectionService.ts` with the direct test surface in
  `packages/core/src/config/injectionService.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `injectionService.ts` strictly bounded to
  owner-local source-filtering helper extraction inside `getInjections()` /
  `getInjectionsAfter()` without changing raw-history index semantics, listener
  behavior, injection ordering, or gating behavior
- earlier writable scope before that:
  `packages/core/src/agents/acknowledgedAgents.ts` with the direct test surface
  in `packages/core/src/agents/acknowledgedAgents.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `acknowledgedAgents.ts` strictly bounded
  to owner-local read/write helper extraction inside `load()` / `save()` without
  changing `loaded` caching behavior, ENOENT fallback, logging conditions, or
  outward save behavior
- earlier writable scope before that:
  `packages/core/src/scheduler/tool-modifier.ts` with the direct test surface in
  `packages/core/src/scheduler/tool-modifier.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `tool-modifier.ts` strictly bounded to
  shared modify-context and inline-update helper extraction without changing
  `contentOverrides` handling, guard ordering, scheduler policy, or confirmation
  flow behavior
- earlier writable scope before that: `packages/core/src/core/tokenLimits.ts`
  with the direct test surface in `packages/core/src/core/tokenLimits.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `tokenLimits.ts` strictly bounded to
  owner-local model-membership lookup extraction without changing token-limit
  fallback behavior, consumer call sites, or broader model resolution logic
- earlier writable scope before that: `packages/core/src/utils/fileUtils.ts`
  with the direct test surface in `packages/core/src/utils/fileUtils.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep the lower `fileUtils.ts`
  `saveTruncatedToolOutput()` seam strictly bounded to owner-local output-path
  assembly extraction without changing MIME detection, BOM handling, text-read
  formatting, or `processSingleFileContent()` policy
- earlier writable scope before that: `packages/core/src/agents/a2a-errors.ts`
  with the direct test surface in `packages/core/src/agents/a2a-errors.test.ts`
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `a2a-errors.ts` strictly bounded to
  owner-local error-text classification helper extraction without changing
  cause-chain collection, auth/not-found precedence, or the surrounding A2A
  error classes
- earlier writable scope before that:
  `packages/core/src/services/sandboxManager.ts` with the direct test surface in
  `packages/core/src/services/sandboxManager.test.ts`, the Windows consumer
  check in `packages/core/src/sandbox/windows/WindowsSandboxManager.test.ts`,
  and generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `sandboxManager.ts` strictly bounded to
  owner-local async `tryRealpath()` ENOENT-fallback extraction without changing
  path absoluteness handling, secret-file discovery, sandbox policy behavior, or
  Windows consumer behavior
- earlier writable scope before that: `packages/core/src/utils/process-utils.ts`
  with the direct test surface in
  `packages/core/src/utils/process-utils.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `process-utils.ts` strictly bounded to
  owner-local Unix process-kill helper extraction without changing Windows
  behavior, PTY lifecycle semantics, or signal/escalation behavior
- earlier writable scope before that:
  `packages/core/src/utils/schemaValidator.ts` with the direct test surface in
  `packages/core/src/utils/schemaValidator.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `schemaValidator.ts` strictly bounded to
  owner-local param-validation helper extraction without changing draft
  selection, lenient fallback behavior, or caller wiring
- earlier writable scope before that: `packages/core/src/utils/bfsFileSearch.ts`
  with the direct test surface in
  `packages/core/src/utils/bfsFileSearch.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `bfsFileSearch.ts` strictly bounded to
  owner-local per-entry traversal-policy extraction without changing async/sync
  parity, traversal limits, queue semantics, or ignore behavior
- earlier writable scope before that:
  `packages/core/src/utils/workspaceContext.ts` with the direct test surface in
  `packages/core/src/utils/workspaceContext.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `workspaceContext.ts` strictly bounded to
  owner-local path-access classification extraction without changing symlink
  handling, read-only path behavior, or directory/listener state
- earlier writable scope: `packages/core/src/tools/tool-names.ts` with the
  direct test surface in `packages/core/src/tools/tool-names.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis: keep `tool-names.ts` strictly bounded to owner-local
  legacy alias expansion extraction without changing built-in tool registration,
  MCP tool validation, discovered-tool handling, or runtime-hub graph behavior
- earlier writable scope before that:
  `packages/core/src/ide/ide-connection-utils.ts` with the direct test surface
  in `packages/core/src/ide/ide-connection-utils.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `ide-connection-utils.ts` strictly
  bounded to owner-local valid-connection selection extraction without changing
  legacy PID-file fallback, file ranking, workspace validation, proxy transport
  behavior, or IDE host selection
- earlier writable scope before that:
  `packages/core/src/telemetry/activity-monitor.ts` with the direct test surface
  in `packages/core/src/telemetry/activity-monitor.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `activity-monitor.ts` strictly bounded to
  owner-local memory-trigger/context mapping extraction without changing
  snapshot throttling, memory-monitor calls, listener wiring, or global
  singleton behavior
- earlier writable scope before that:
  `packages/core/src/routing/modelRouterService.ts` with the direct test surface
  in `packages/core/src/routing/modelRouterService.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `modelRouterService.ts` strictly bounded
  to owner-local default strategy-list assembly extraction without changing
  strategy order, Gemma gating, telemetry logging, or the `'agent-router'`
  composite label
- earlier writable scope before that:
  `packages/core/src/telemetry/memory-monitor.ts` with the direct test surface
  in `packages/core/src/telemetry/memory-monitor.test.ts` and generated resume
  docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `memory-monitor.ts` strictly bounded to
  owner-local memory snapshot-construction extraction without changing metric
  emission, rate limiting, cleanup cadence, or global singleton behavior
- earlier writable scope before that:
  `packages/core/src/config/projectRegistry.ts` with the direct test surface in
  `packages/core/src/config/projectRegistry.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `projectRegistry.ts` strictly bounded to
  owner-local on-disk slug-collision probing extraction without changing
  locking, persistence, slug generation, ownership repair, or atomic
  marker-claim behavior
- earlier writable scope before that:
  `packages/core/src/tools/get-internal-docs.ts` with the direct test surface in
  `packages/core/src/tools/get-internal-docs.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `get-internal-docs.ts` strictly bounded
  to owner-local documentation path-resolution hardening without changing docs
  discovery, listing behavior, in-docs file reads, or the surrounding
  error/result contract
- earlier writable scope before that:
  `packages/core/src/output/json-formatter.ts` with the direct test surface in
  `packages/core/src/output/json-formatter.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `json-formatter.ts` strictly bounded to
  owner-local error-code presence handling without changing response
  sanitization, stats formatting, or the surrounding JSON output shape
- earlier writable scope before that: `packages/core/src/tools/ask-user.ts` with
  the direct test surface in `packages/core/src/tools/ask-user.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `ask-user.ts` strictly bounded to
  owner-local answer-display formatting extraction without changing validation,
  confirmation handling, metrics payloads, or empty/dismissed execution behavior
- earlier writable scope before that:
  `packages/core/src/tools/xcode-mcp-fix-transport.ts` with the direct test
  surface in `packages/core/src/tools/xcode-mcp-fix-transport.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `xcode-mcp-fix-transport.ts` strictly
  bounded to owner-local structured-content repair extraction without changing
  transport forwarding, response handling, or the first-content-item parsing
  contract
- earlier hypothesis before that: keep `diffOptions.ts` strictly bounded to
  owner-local patch-line parsing extraction without changing exported diff-stat
  shape, structured diff behavior, or non-patch call sites
- earlier writable scope before that:
  `packages/core/src/utils/filesearch/result-cache.ts` with the direct test
  surface in `packages/core/src/utils/filesearch/result-cache.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- earlier hypothesis before that: keep `ResultCache` strictly bounded to
  owner-local longest-prefix base-file resolution extraction without changing
  exact-hit behavior, async contract, or cache contents

## Next Step

- the `packages/core/src/code_assist/converter.ts` thought-aware part
  normalization lane is now closed after this kept helper split; do not reopen
  it in this workflow unless a future task explicitly wants thought-part
  conversion behavior
- the `packages/core/src/code_assist/experiments/experiments.ts` env-file/server
  fallback resolution lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants
  environment-backed experiments loading behavior
- the `packages/core/src/sandbox/utils/sandboxDenialUtils.ts` shared
  output/error-source path-scan lane is now closed after this kept helper split;
  do not reopen it in this workflow unless a future task explicitly wants POSIX
  denial path extraction behavior
- the `packages/core/src/sandbox/windows/windowsSandboxDenialUtils.ts` shared
  regex-match collection lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants Windows
  denial path extraction behavior
- the `packages/core/src/sandbox/windows/WindowsSandboxManager.ts` `__read` /
  `__write` PowerShell translation lane is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  Windows virtual filesystem command translation behavior
- the `packages/core/src/sandbox/linux/LinuxSandboxManager.ts` forbidden-path
  Bubblewrap lane is now closed after this kept helper split; do not reopen it
  in this workflow unless a future task explicitly wants Linux forbidden-path
  masking behavior
- the `packages/core/src/sandbox/macos/seatbeltArgsBuilder.ts` governance-file
  deny-rule lane is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants sandbox governance-file
  deny behavior
- the `packages/core/src/sandbox/windows/commandSafety.ts`
  `isStrictlyApproved()` segment-approval lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants Windows strict-approval segment behavior
- the `packages/core/src/utils/editor-diff.ts` `openDiff()` GUI-settlement lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants GUI diff-process settlement behavior
- the `packages/core/src/utils/editor-diff.ts` `getDiffCommand()` Vim/Neovim
  diff-argv lane is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants Vim/Neovim diff argv
  behavior
- the `packages/core/src/utils/editor.ts` request-and-wait fallback lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants `resolveEditorAsync()` fallback behavior
- the `packages/core/src/routing/strategies/compositeStrategy.ts`
  partition/execution lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants composite
  strategy partitioning or non-terminal execution behavior
- the `packages/core/src/utils/memoryImportProcessor.ts` resolve/load lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants memory-import target resolution/load
  behavior
- the `packages/core/src/tools/jit-context.ts` shared-formatting lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants JIT-context block formatting behavior
- the `packages/core/src/core/fakeContentGenerator.ts` parse-from-file lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants fake-response file parsing behavior
- the `packages/core/src/core/recordingContentGenerator.ts` snapshot/append lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants recorded response snapshotting or JSONL
  append behavior
- the `packages/core/src/tools/write-todos.ts` todo-rendering/success-message
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants write-todos success-message
  formatting behavior
- the `packages/core/src/utils/pathReader.ts` shared absolute-path filtering
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants workspace path filtering
  behavior
- `packages/core/src/routing/strategies/gemmaClassifierStrategy.ts`
  history/prompt history-prep helper split is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  the classification history/prompt contract rewritten
- `packages/core/src/routing/strategies/overrideStrategy.ts` non-auto
  resolution/decision helper split is now closed after this kept helper split;
  do not reopen it in this workflow unless a future task explicitly wants
  override-routing behavior
- `packages/core/src/agent/agent-session.ts` replay-start selection helper split
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants agent-session replay/stream resume
  behavior
- `packages/core/src/safety/built-in.ts` path-key / include-exclude selection
  helper split is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants allowed-path argument
  selection behavior
- `packages/core/src/tools/grep.ts` search-directory resolution/path-validation
  helper split is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants grep `dir_path` resolution
  or execute-time path validation behavior
- `packages/core/src/tools/ls.ts` file-filtering option selection and filtered
  directory-entry collection helper split is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  `ls` entry collection or filtering-option behavior
- `packages/core/src/tools/read-many-files.ts` return-display summary helper
  split is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants read-many-files return-display
  summary formatting behavior
- `packages/core/src/resources/resource-registry.ts` first-colon identifier
  parsing helper split is now closed after this kept helper split; do not reopen
  it in this workflow unless a future task explicitly wants resource identifier
  parsing behavior
- `packages/core/src/services/sandboxManagerFactory.ts` enabled-sandbox
  platform-dispatch helper split is now closed after this kept helper split; do
  not reopen it in this workflow unless a future task explicitly wants sandbox
  manager platform selection behavior
- `packages/core/src/agents/agent-scheduler.ts` scheduler context/options
  assembly helper split is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants agent
  scheduler context wiring behavior
- `packages/core/src/config/storage.ts` custom plans-dir resolution helper split
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants custom plans-dir containment behavior
- process workflow child-command guard is now closed after this kept helper
  split; do not reopen it unless a future task explicitly wants docs workflow
  command execution behavior
- next slice requested by the user: compact/rotate the oversized process docs
  while preserving the required handoff sections used by
  `scripts/pre-commit-slice.js` and the active-path inference in
  `scripts/closeout-assist.js`
- `packages/core/src/routing/strategies/fallbackStrategy.ts` remains closed on
  this branch; the latest promotion attempt was stale and should not be reused
  as a default next seam
- `packages/core/src/routing/strategies/numericalClassifierStrategy.ts` remains
  non-default because its focused vitest target still fails before collection on
  the unrelated `TelemetryTarget.LOCAL` init-cycle
- rerank fresh from a live repo scan before opening the next seam; the latest
  default `packages/core/src/config/storage.ts` candidate is now closed on this
  branch
- viable unopened candidates from the latest read-only explorer rerank:
  - `packages/core/src/config/models.ts`, scoped to `getDisplayString()` legacy
    display mapping, with
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/config/models.test.ts --coverage.enabled=false`
- `packages/core/src/code_assist/oauth-credential-storage.ts` remains
  non-default even though its focused test is green because it widens into auth
  and MCP token-storage behavior, which is not a good next slice ahead of the
  narrower routing seams
- the broader `code_assist` test surfaces around `codeAssist.test.ts`,
  `telemetry.test.ts`, `server.test.ts`, and `setup.test.ts` remain non-default
  because they currently fail before collection on unrelated
  `TelemetryTarget.LOCAL` init or mocking paths
- `packages/core/src/routing/strategies/classifierStrategy.ts` remains
  non-default because its focused vitest target still fails before collection on
  the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/routing/strategies/defaultStrategy.ts` remains
  lower-priority for now because the remaining obvious adjacent routing seams
  are either already closed or blocked before collection
- `packages/core/src/core/loggingContentGenerator.ts` remains non-default
  because its focused `src/core/loggingContentGenerator.test.ts` target still
  fails before collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/fallback/handler.ts` remains non-default because its
  focused `src/fallback/handler.test.ts` target still fails before collection
  when the mocked `../telemetry/index.js` omits `TelemetryTarget`
- `packages/core/src/utils/browser.ts` was discarded from the latest rerank
  because it lacks a dedicated direct test surface and would mostly duplicate
  already-covered browser-launch gating logic
- `packages/core/src/utils/messageInspectors.ts` was discarded from the latest
  rerank because its remaining extraction payoff is too trivial to justify a
  keep in this workflow
- `packages/core/src/utils/fileDiffUtils.ts` also remains stale/closed for this
  workflow even though its focused `src/utils/fileDiffUtils.test.ts` target
  still passes; its earlier shape-guard lane is already recorded on this branch,
  so do not re-promote it without a fresh file-local seam and rerank rationale
- `packages/core/src/utils/filesearch/ignore.ts` remains non-default because its
  focused `src/utils/filesearch/ignore.test.ts` target still fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/utils/filesearch/crawler.ts` remains non-default because
  its focused `src/utils/filesearch/crawler.test.ts` target still fails before
  collection on the same unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/config/flashFallback.ts` remains non-default because its
  focused `src/config/flashFallback.test.ts` target still fails before
  collection on the same unrelated `TelemetryTarget.LOCAL` init-cycle
- the `packages/core/src/hooks/hookPlanner.ts` matcher-precheck lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants hook planner matcher-precheck behavior
- the `packages/core/src/hooks/trustedHooks.ts` nested-walk lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants trusted-hooks traversal behavior
- the `packages/core/src/hooks/types.ts` output-class-selection lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants hook output-class selection behavior
- `packages/core/src/hooks/hookSystem.ts` remains non-default because its
  focused `src/hooks/hookSystem.test.ts` target still fails before collection on
  the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/hooks/hookEventHandler.ts` remains non-default because its
  focused `src/hooks/hookEventHandler.test.ts` target still fails before
  collection on the same unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/mcp/token-storage/hybrid-token-storage.ts` remains
  non-default because its focused
  `src/mcp/token-storage/hybrid-token-storage.test.ts` target still fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/utils/memoryDiscovery.ts` remains non-default because its
  focused `src/utils/memoryDiscovery.test.ts` target still fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/utils/extensionLoader.ts`,
  `packages/core/src/telemetry/startupProfiler.ts`, and
  `packages/core/src/policy/policy-updater.ts` remain non-default because their
  focused tests still fail before collection on the unrelated
  `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/services/fileSystemService.ts` stays unpromoted because its
  direct test surface stayed green but the remaining seam is below the
  worthwhile keep threshold for this workflow
- `packages/core/src/services/gitService.ts`,
  `packages/core/src/services/worktreeService.ts`,
  `packages/core/src/utils/ignoreFileParser.ts`,
  `packages/core/src/utils/browserConsent.ts`, and
  `packages/core/src/utils/environmentContext.ts` are not re-promoted because
  those lanes are already closed on this branch
- `packages/core/src/utils/retry.ts` remains non-default because its focused
  `src/utils/retry.test.ts` target still fails before collection on the
  unrelated `TelemetryTarget.LOCAL` init-cycle
- `packages/core/src/utils/markdownUtils.ts` is already closed on this branch;
  do not re-promote it as a follow-on
- `packages/core/src/skills/skillLoader.ts` remains discard-only/non-default
  because prior handoff notes already recorded it as too trivial / already
  factored for this workflow
- the `packages/core/src/agents/acknowledgedAgents.ts` read/write helper lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants acknowledged-agent persistence behavior
- the `packages/core/src/config/injectionService.ts` source-filtering helper
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants injection history or
  source-filter behavior
- the `packages/core/src/agents/a2aUtils.ts` single-artifact reassembly helper
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants A2A streaming artifact
  reassembly behavior
- the `packages/core/src/config/storageMigration.ts` target-directory freshness
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants legacy-storage migration
  behavior
- the broader `packages/core/src/config/projectRegistry.ts` registered-slug
  repair / invalidation lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants registry
  ownership-repair behavior
- the `packages/core/src/config/storage.ts` legacy migration-dispatch lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants storage initialization / migration
  behavior
- the `packages/core/src/config/models.ts` preview downgrade lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants model preview-fallback behavior
- the `packages/core/src/config/memory.ts` flattening leaf lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants hierarchical-memory flattening behavior
- the `packages/core/src/config/topicState.ts` sanitization leaf lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants session topic-state behavior
- the `packages/core/src/prompts/prompt-registry.ts` duplicate-name-resolution
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants MCP prompt registration
  behavior
- the `packages/core/src/prompts/snippets.ts` memory-manager prompt branch lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants prompt memory-policy wording behavior
- `promptProvider.ts` remains non-default because its smallest meaningful seam
  is still a broader prompt-orchestration branch, and `mcp-prompts.ts` remains
  discard-only because it is already just a thin pass-through
- `packages/core/src/config/config.ts`,
  `packages/core/src/config/path-validation.test.ts`,
  `packages/core/src/config/extensions/integrity.test.ts`,
  `packages/core/src/services/loopDetectionService.ts`,
  `packages/core/src/context/toolOutputMaskingService.ts`, and
  `packages/core/src/tools/glob.ts` remain parked because their focused targets
  still fail before collection locally on the unrelated `TelemetryTarget.LOCAL`
  init-cycle
- the `packages/core/src/scheduler/tool-modifier.ts` shared setup /
  inline-update lane is now closed after this kept helper split; do not reopen
  it in this workflow unless a future task explicitly wants scheduler
  tool-modification behavior
- the `packages/core/src/core/tokenLimits.ts` model-membership lookup lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants token-limit ownership or concrete model
  coverage behavior
- the `packages/core/src/services/sandboxManager.ts` async `tryRealpath()`
  ENOENT-fallback lane is now closed after this kept helper split; do not reopen
  it in this workflow unless a future task explicitly wants sandbox
  path-resolution behavior
- the `packages/core/src/agents/a2a-errors.ts` error-text classification lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants A2A remote-agent error behavior
- the lower `packages/core/src/utils/fileUtils.ts` `saveTruncatedToolOutput()`
  output-path assembly lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants truncated
  tool-output path behavior
- `packages/core/src/agent/event-translator.ts` is not a default next step on
  this branch right now because its focused vitest target still fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle; only
  reconsider it if that blocker is explicitly resolved first
- `packages/core/src/utils/pathCorrector.ts` and
  `packages/core/src/utils/agent-sanitization-utils.ts` are not default next
  steps on this branch right now because both seams are already recorded as
  closed in the active handoff history; only reopen them if a future task
  explicitly wants path-correction or tool-arg sanitization behavior
- the `packages/core/src/utils/process-utils.ts` platform-dispatch / Unix
  escalation lane is now closed after this kept helper split; do not reopen it
  in this workflow unless a future task explicitly wants process termination
  behavior
- the `packages/core/src/utils/schemaValidator.ts` param-validation helper lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants schema validator behavior
- the `packages/core/src/utils/bfsFileSearch.ts` per-entry traversal-policy lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants BFS search traversal or ignore behavior
- the `packages/core/src/utils/workspaceContext.ts` path-access classification
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants workspace or read-only
  path-validation behavior
- the `packages/core/src/services/environmentSanitization.ts` sensitive
  name/value matching lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants environment
  variable redaction or secure allowlist behavior
- `tool-utils.ts` and `errorParsing.ts` are not default next steps on this
  branch right now because their focused vitest targets both still fail before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle; only
  reconsider them if that blocker is explicitly resolved first
- the `packages/core/src/tools/tool-names.ts` legacy alias-expansion lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants tool legacy alias behavior
- the `packages/core/src/ide/ide-connection-utils.ts` connection-file selection
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants IDE connection-file selection
  behavior
- the `packages/core/src/telemetry/activity-monitor.ts`
  memory-trigger/context-mapping lane is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  activity-triggered memory snapshot behavior
- `loopDetectionService.ts` and `toolOutputMaskingService.ts` are not default
  next steps on this branch right now because their focused vitest targets both
  still fail before collection on the unrelated `TelemetryTarget.LOCAL`
  init-cycle; only reconsider them if that blocker is explicitly resolved first
- the `packages/core/src/routing/modelRouterService.ts` default-strategy
  assembly lane is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants routing strategy ordering
  or router-service behavior
- the `packages/core/src/telemetry/memory-monitor.ts` snapshot-construction lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants telemetry memory snapshot shaping
  behavior
- the `packages/core/src/config/projectRegistry.ts` `claimNewSlug()`
  disk-collision lane is now closed after this kept helper split; do not reopen
  it in this workflow unless a future task explicitly wants project slug
  collision or ownership-marker behavior
- the `FolderTrustDiscoveryService.ts` `discoverSettings()` lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants folder-trust settings discovery behavior
- the `shellExecutionService.ts` `ensurePromptvarsDisabled()` lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants shell guard-rewrite behavior
- the `metrics.ts` agent-run and recovery-attempt lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants agent metrics behavior
- the `worktreeService.ts` `hasWorktreeChanges()` lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants worktree dirtiness-detection behavior
- the `chatCompressionService.ts` `findCompressSplitPoint()` lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants chat-compression split-point behavior
- the `pathReader.ts` `readPathFromWorkspace()` resolution lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants workspace path-resolution behavior
- the `nextSpeakerChecker.ts` `checkNextSpeaker()` immediate-decision lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants next-speaker short-circuit behavior
- the `packages/core/src/services/chatRecordingService.ts`
  `updateMessagesFromHistory()` lane is now closed after this kept helper split;
  do not reopen it in this workflow unless a future task explicitly wants
  chat-recording history-sync behavior
- the `packages/core/src/services/chatRecordingService.ts`
  `recordMessageTokens()` lane is now closed after this kept helper split; do
  not reopen it in this workflow unless a future task explicitly wants
  chat-recording token-shaping behavior
- the `packages/core/src/services/chatRecordingService.ts` `recordToolCalls()`
  lane is now closed after this kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants chat-recording tool-call
  enrichment behavior
- the `packages/core/src/utils/googleQuotaErrors.ts`
  `classifyValidationRequiredError()` lane is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  Cloud Code validation-required classification behavior
- the `packages/core/src/services/keychainService.ts` macOS keychain-probe lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants macOS keychain-probing behavior
- the `packages/core/src/ide/ide-installer.ts` companion-install lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants IDE companion-install behavior
- the `packages/core/src/utils/fileUtils.ts` text-read formatting lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants text-file read formatting behavior
- the `packages/core/src/utils/fetch.ts` address-classification lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants private-address classification behavior
- the `packages/core/src/utils/summarizer.ts` prompt-assembly lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants tool-output prompt-construction behavior
- the `packages/core/src/services/sessionSummaryService.ts` sliding-window lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants session-summary window-selection
  behavior
- the `packages/core/src/services/fileDiscoveryService.ts` ignore-policy lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants file-discovery ignore-policy behavior
- the `packages/core/src/services/trackerService.ts` dependency-validation lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants tracker validation behavior
- the `packages/core/src/availability/policyHelpers.ts` fallback-config lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants availability policy-helper behavior
- the `packages/core/src/availability/policyCatalog.ts` policy-map assembly lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants availability policy-catalog behavior
- the `packages/core/src/availability/modelAvailabilityService.ts`
  availability-mapping lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants
  model-availability mapping or selection behavior
- the `packages/core/src/services/sessionSummaryUtils.ts` `getPreviousSession()`
  session-file selection lane is now closed after this kept helper split; do not
  reopen it in this workflow unless a future task explicitly wants session-file
  selection behavior
- the `packages/core/src/telemetry/sdk.ts` HTTP OTLP URL-builder lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants HTTP OTLP URL assembly behavior
- the `packages/core/src/telemetry/sdk.ts` `parseOtlpEndpoint()` lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants OTLP endpoint parsing behavior
- the `packages/core/src/telemetry/loggers.ts` `logApiResponse()` lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants telemetry API-response metric mapping behavior
- the `packages/core/src/ide/ide-client.ts` `isDiffingEnabled()` lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants IDE diff-availability behavior
- the `stream-json-formatter.ts` `convertToStreamStats()` lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants stream JSON stats aggregation behavior
- the `responseFormatter.ts` `formatForSpeech()` lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants voice text-formatting behavior
- the `prompts/utils.ts` `resolvePathFromEnv()` lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants prompt env-path resolution behavior
- the `editCorrector.ts` `unescapeStringForGeminiBug()` lane is now closed after
  the kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants direct string-unescape behavior
- the `packages/core/src/output/json-formatter.ts` formatter lane is now closed
  after the kept helper split; do not reopen it in this workflow unless a future
  task explicitly wants JSON output formatting behavior
- the `packages/core/src/utils/generateContentResponseUtilities.ts`
  `getResponseTextFromParts()` lane is now closed after the kept helper split;
  do not reopen it in this workflow unless a future task explicitly wants
  response-text extraction behavior
- the recorded `packages/core/src/utils/shell-utils.ts:getCommandRoots()`
  follow-on is now discard-only in this workflow because it is too entangled
  with parser lifecycle and timeout/failure behavior to justify a clean keep
- after the kept `fileUtils.ts` follow-on, rerank fresh from a live repo scan
  before opening the next seam; the current top availability trio
  (`modelAvailabilityService.ts`, `policyCatalog.ts`, `policyHelpers.ts`) is
  exhausted for this workflow
- prefer a one-file `packages/core` seam with an existing direct test surface,
  and stop immediately if the seam widens beyond owner-local helper or mapping
  extraction or depends on resolving the unrelated `TelemetryTarget.LOCAL`
  init-cycle first

- keep the mocked-telemetry lane closed; do not continue with a `config.ts`
  telemetry import split in this workflow
- do not keep forcing `ApprovalMode` owner-cleanup seams in `packages/core/src`;
  the live import scan shows that lane is exhausted after the `config.ts` keep
- the `textUtils.ts` lane is now exhausted for this workflow after the kept
  `safeLiteralReplace()` and `safeTemplateReplace()` follow-ons; do not widen it
  into `truncateString()`, binary detection, output sanitization, or broader
  utility consolidation
- the previous `fsErrorMessages.ts` and `formatters.ts` next-step prompts are
  stale on this branch; both seams are already recorded as kept, so do not
  reopen them as fresh work
- the `activity-types.ts` probe is now discard-only; do not reopen it unless a
  future task explicitly wants runtime enum-surface work
- the `packages/core/src/telemetry/config.ts` helper lane is closed; do not
  reopen it in this workflow unless a future task explicitly wants the remaining
  target throw-path relocation
- the `packages/core/src/utils/sessionOperations.ts` delete-helper lane is
  closed; do not reopen it in this workflow unless a future task explicitly
  wants broader cleanup-path or logging behavior
- the `packages/core/src/utils/browserConsent.ts` lane is now closed after the
  kept path/persistence and interactive-branch follow-ons; do not reopen it in
  this workflow unless a future task explicitly wants browser-consent behavior
- the `packages/core/src/utils/envExpansion.ts` lane is now closed after the
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants env-expansion behavior
- the `packages/core/src/utils/headless.ts` lane is now closed after the kept
  `isHeadlessMode()` helper split; do not reopen it in this workflow unless a
  future task explicitly wants headless-mode behavior
- the `packages/core/src/utils/delay.ts` lane is now closed after the kept
  cleanup-helper split; do not reopen it in this workflow unless a future task
  explicitly wants abortable-delay behavior
- the `packages/core/src/utils/cache.ts` lane is now closed after the kept
  promise-failure cleanup helper split; do not reopen it in this workflow unless
  a future task explicitly wants cache rejection-cleanup behavior
- the `packages/core/src/utils/channel.ts` lane is now closed after the kept
  memoization-owner helper split; do not reopen it in this workflow unless a
  future task explicitly wants release-channel cache behavior
- the `packages/core/src/utils/surface.ts` lane is now closed after the kept
  helper split and new direct utility tests; do not reopen it in this workflow
  unless a future task explicitly wants surface-detection behavior
- the `packages/core/src/telemetry/clearcut-logger/clearcut-logger.ts`
  shared-surface dedup idea is now discard-only; do not reopen it in this
  workflow unless a future task explicitly wants telemetry surface-behavior
  changes
- the `packages/core/src/telemetry/clearcut-logger/clearcut-logger.ts`
  GitHub-env helper lane is now closed after the kept one-file helper
  extraction; do not reopen it in this workflow unless a future task explicitly
  wants clearcut metadata or env-lookup behavior
- the `packages/core/src/telemetry/uiTelemetry.ts` helper seam is currently
  discard-only in this workflow because its direct test surface still dies on
  the unrelated `TelemetryTarget.LOCAL` init-cycle before collection; do not
  reopen it unless a future task explicitly wants to resolve that telemetry
  blocker first
- the `packages/core/src/utils/userAccountManager.ts` fallback lane is now
  closed after the kept default-state/ENOENT helper split; do not reopen it in
  this workflow unless a future task explicitly wants account-cache fallback or
  storage behavior
- the `packages/core/src/utils/googleErrors.ts` sanitization lane is now closed
  after the kept helper split; do not reopen it in this workflow unless a future
  task explicitly wants SSE-corrupted JSON recovery behavior
- the `packages/core/src/telemetry/file-exporters.ts` serialize-helper lane is
  now closed after the kept one-file formatting split; do not reopen it in this
  workflow unless a future task explicitly wants file-export JSON formatting
  behavior
- the `packages/core/src/telemetry/gcp-exporters.ts` log-entry assembly lane is
  now closed after the kept one-file helper split; do not reopen it in this
  workflow unless a future task explicitly wants GCP exporter payload assembly,
  pending-write behavior, or exporter-surface changes
- the `packages/core/src/telemetry/semantic.ts` normalization lane is now closed
  after the kept one-file helper split; do not reopen it in this workflow unless
  a future task explicitly wants `ContentUnion` normalization, truncation-budget
  behavior, or telemetry semantic ownership
- the recorded `packages/core/src/telemetry/trace.ts` seam is discard-only in
  this workflow; do not reopen it unless a future task explicitly wants
  tracer/finalization behavior rather than a narrow owner cleanup
- the `packages/core/src/utils/planUtils.ts` content-validation lane is now
  closed after the kept one-file helper split; do not reopen it in this workflow
  unless a future task explicitly wants plan-content error shaping or the
  `isEmpty()` contract
- the `packages/core/src/utils/systemEncoding.ts` lane is now closed after the
  kept Unix locale-detection helper split; do not reopen it in this workflow
  unless a future task explicitly wants system-encoding behavior
- the `packages/core/src/utils/compatibility.ts` lane is now closed after the
  kept warning-assembly helper split; do not reopen it in this workflow unless a
  future task explicitly wants compatibility-warning behavior
- the recorded `packages/core/src/utils/checks.ts` seam is discard-only in this
  workflow; do not reopen it unless a future task explicitly wants assertion
  helper behavior or broader call-site changes
- the reranked `packages/core/src/utils/deadlineTimer.ts` seam is stale for this
  workflow after the earlier branch-local cleanup keep; do not reopen it unless
  a future task explicitly wants timer lifecycle behavior
- the `packages/core/src/utils/fastAckHelper.ts` lane is now closed after the
  kept output-truncation and input-truncation follow-ons; do not reopen it in
  this workflow unless a future task explicitly wants fast-ack behavior
- the recorded `packages/core/src/utils/version.ts` seam is discard-only in this
  workflow; do not reopen it unless a future task explicitly wants CLI-version
  caching behavior
- the `packages/core/src/utils/safeJsonStringify.ts` lane is now closed after
  the kept circular-replacer helper split; do not reopen it in this workflow
  unless a future task explicitly wants serializer behavior
- the `packages/core/src/utils/tokenCalculation.ts` lane is now closed after the
  kept non-text heuristic helper split; do not reopen it in this workflow unless
  a future task explicitly wants token-estimation behavior
- the `packages/core/src/utils/checkpointUtils.ts` lane is now closed after the
  kept `getCheckpointInfoList()` parse-helper split; do not reopen it in this
  workflow unless a future task explicitly wants checkpoint-info parsing
  behavior
- the `packages/core/src/utils/environmentContext.ts` lane is now closed after
  the kept `getDirectoryContextString()` helper split; do not reopen it in this
  workflow unless a future task explicitly wants directory-context rendering or
  chat-context assembly behavior
- the recorded `packages/core/src/utils/package.ts` seam is discard-only in this
  workflow; do not reopen it unless a future task explicitly wants
  package-resolution behavior
- the `packages/core/src/utils/errorReporting.ts` lane is now closed after the
  kept error-normalization/report-content helper split; do not reopen it in this
  workflow unless a future task explicitly wants error-report lifecycle or
  logging behavior
- the `packages/core/src/utils/sessionUtils.ts` lane is now closed after the
  kept `ensurePartArray()` normalization helper split; do not reopen it in this
  workflow unless a future task explicitly wants conversation-to-client-history
  behavior
- the recorded `packages/core/src/utils/toolCallContext.ts` seam is discard-only
  in this workflow; do not reopen it unless a future task explicitly wants async
  tool-call context behavior or scheduler propagation
- the `packages/core/src/utils/authConsent.ts` lane is now closed after the kept
  OAuth prompt-assembly helper split; do not reopen it in this workflow unless a
  future task explicitly wants consent prompting or browser-auth flow behavior
- the `packages/core/src/utils/partUtils.ts` lane is now closed after the kept
  `appendToLastTextPart()` helper split; do not reopen it in this workflow
  unless a future task explicitly wants prompt-part append behavior
- the `packages/core/src/utils/terminalSerializer.ts` lane is now closed after
  the kept `convertColorToHex()` helper split; do not reopen it in this workflow
  unless a future task explicitly wants terminal color-formatting behavior
- the `packages/core/src/utils/errors.ts` `getErrorMessage()` seam is now closed
  after the kept helper split; do not reopen that seam in this workflow unless a
  future task explicitly wants error-message selection behavior
- the `packages/core/src/utils/errors.ts` `getErrorType()` seam is now closed
  after the kept helper split; do not reopen `errors.ts` again in this workflow
  unless a future task explicitly wants error behavior
- the `packages/core/src/utils/agent-sanitization-utils.ts` `sanitizeToolArgs()`
  seam is now closed after the kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants tool-arg sanitization behavior
- the recorded `packages/core/src/utils/language-detection.ts` seam is now
  discard-only in this workflow because `getLanguageFromFilePath()` is too thin
  for a meaningful keep; do not reopen it unless a future task explicitly wants
  language-detection behavior
- the `packages/core/src/utils/pathCorrector.ts` `correctPath()` seam is now
  closed after the kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants path-correction behavior
- the recorded `packages/core/src/utils/paths.ts` seam is now discard-only in
  this workflow because `shortenPath()` is too policy-heavy for a meaningful
  keep; do not reopen it unless a future task explicitly wants path-formatting
  behavior
- the `packages/core/src/utils/ignoreFileParser.ts` file-loading priority seam
  is now closed after the kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants ignore-file loading behavior
- the `packages/core/src/utils/installationManager.ts` `getInstallationId()`
  seam is now closed after the kept helper split; do not reopen it in this
  workflow unless a future task explicitly wants installation-id persistence
  behavior
- the current worktree now includes a kept `sandboxManager.ts` follow-on:
  - [sandboxManager.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sandboxManager.ts)
    now routes recursive secret-file scanning in `findSecretFiles()` through the
    file-local `shouldSkipSecretFileDirectory()` and `collectSecretFiles()`
    helpers while preserving the shallow default scan, max-depth cutoff,
    secret-file matching, and read-error tolerance
  - [sandboxManager.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sandboxManager.test.ts)
    now pins that recursive scans skip ignored directories like `node_modules`
    while still finding secret files in allowed nested directories
- the `sandboxManager.ts` `findSecretFiles()` lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants secret-file scan behavior
- the current worktree now includes a kept `gitService.ts` follow-on:
  - [gitService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/gitService.ts)
    now routes the project `.gitignore` sync in `setupShadowGitRepository()`
    through the private `getProjectGitIgnoreContent()` and
    `syncShadowGitIgnore()` helpers while preserving repo-dir creation, local
    gitconfig setup, repo-init fallback, and initial-commit behavior
  - [gitService.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/gitService.test.ts)
    now pins that an already-initialized shadow repo still refreshes its
    `.gitignore` from the current project file without re-running `git init`
- the `gitService.ts` `setupShadowGitRepository()` `.gitignore` sync lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants shadow-repo `.gitignore` sync behavior
- the current worktree now includes a kept `security.ts` follow-on:
  - [security.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/security.ts)
    now routes `isDirectorySecure()` through file-local
    `getWindowsDirectorySecurityStatus()` and
    `getPosixDirectorySecurityStatus()` helpers while preserving the existing
    `ENOENT` fallback, not-a-directory check, Windows ACL semantics, and POSIX
    owner/mode semantics
  - [security.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/security.test.ts)
    now pins that Windows paths containing single quotes are escaped before the
    PowerShell ACL probe runs
- the `security.ts` `isDirectorySecure()` lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants directory-security-check behavior
- the current worktree now includes a kept `llm-edit-fixer.ts` follow-on:
  - [llm-edit-fixer.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/llm-edit-fixer.ts)
    now routes `FixLLMEditWithInstruction()` through file-local
    `getEditCorrectionCacheKey()` and `buildEditCorrectionUserPrompt()` helpers
    while preserving prompt-id lookup, `generateJsonWithTimeout()` usage,
    request shape, and cache-population behavior
  - [llm-edit-fixer.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/llm-edit-fixer.test.ts)
    now pins that multiline search, replace, and file content values are
    preserved inside the generated user prompt
- the `llm-edit-fixer.ts` `FixLLMEditWithInstruction()` cache-key and prompt
  assembly lane is now closed after this kept helper split; do not reopen it in
  this workflow unless a future task explicitly wants edit-correction prompt or
  cache-key behavior
- the `modelConfigService.ts` `resolveAliasChain()` lane is now closed after
  this kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants model alias-resolution behavior
- the `agentHistoryProvider.ts` `generateIntentSummary()` prompt-assembly lane
  is now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants agent-history summarization prompt
  behavior
- the current worktree now includes a kept `contextManager.ts` follow-on:
  - [contextManager.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/context/contextManager.ts)
    now routes loaded file-identity caching in `loadMemoryContents()` through
    the private `cacheLoadedFileIdentities()` helper while preserving path
    deduplication, file reads, loaded-path tracking, import-format and boundary
    marker handling, and the returned `Map<string, GeminiFileContent>`
  - [contextManager.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/context/contextManager.test.ts)
    now pins that `discoverContext()` receives the cached identity set after
    `refresh()` populates it from deduplicated memory reads
- the `contextManager.ts` `loadMemoryContents()` file-identity caching lane is
  now closed after this kept helper split; do not reopen it in this workflow
  unless a future task explicitly wants memory identity caching behavior
- the current worktree now includes a kept `resource-registry.ts` follow-on:
  - [resource-registry.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/resources/resource-registry.ts)
    now routes per-resource normalization in `setResourcesForServer()` through
    the file-local `createStoredResource()` helper while preserving
    server-scoped replacement, resource keying, shared `discoveredAt`
    timestamps, missing-URI skips, and registry lookup behavior
  - [resource-registry.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/resources/resource-registry.test.ts)
    now pins that resources missing a `uri` are skipped without suppressing
    other valid resources in the same update
- the `resource-registry.ts` `setResourcesForServer()` normalization lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants MCP resource normalization or registry storage
  behavior
- the current worktree now includes a kept `diff-utils.ts` follow-on:
  - [diff-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diff-utils.ts)
    now routes expanded-range coalescing in `getDiffContextSnippet()` through
    the file-local `mergeExpandedRanges()` helper while preserving diff line
    generation, context expansion, ellipsis placement, and snippet assembly
  - [diff-utils.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diff-utils.test.ts)
    now pins that expanded ranges which only touch after context expansion are
    merged into one snippet window instead of emitting separate ellipsis blocks
- the `diff-utils.ts` `getDiffContextSnippet()` range-merge lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants diff-snippet range-merging behavior
- the current worktree now includes a kept `api-key-provider.ts` follow-on:
  - [api-key-provider.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/api-key-provider.ts)
    now routes command-key retry eligibility in
    `ApiKeyAuthProvider.shouldRetryWithHeaders()` through the private
    `isRetryableCommandKey()` helper while preserving initialization, header
    assembly, command-key refresh behavior, auth-failure status gating, and
    retry-count semantics
  - [api-key-provider.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/api-key-provider.test.ts)
    now pins that command-backed API keys are re-resolved and retried on `403`
    while keeping the existing `401` retry coverage
- the `api-key-provider.ts` `shouldRetryWithHeaders()` retry-policy lane is now
  closed after this kept helper split; do not reopen it in this workflow unless
  a future task explicitly wants API-key auth retry behavior
- the current worktree now includes a kept `value-resolver.ts` follow-on:
  - [value-resolver.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/value-resolver.ts)
    now routes shell-command auth resolution in `resolveAuthValue()` through the
    file-local `resolveShellCommandValue()` helper while preserving env-var
    resolution, literal passthrough, escape handling, command output trimming,
    timeout translation, and command failure behavior
  - [value-resolver.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/value-resolver.test.ts)
    now pins that a whitespace-only `!` command still throws the empty-command
    error after trimming
- the `value-resolver.ts` `resolveAuthValue()` shell-command lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants auth-value command resolution behavior
- the current worktree now includes a kept `google-credentials-provider.ts`
  follow-on:
  - [google-credentials-provider.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/google-credentials-provider.ts)
    now routes cache invalidation in `headers()` and `shouldRetryWithHeaders()`
    through the private `clearCachedToken()` helper while preserving host
    validation, access-token vs ID-token selection, expiry-buffer handling,
    retry-count semantics, and auth-failure behavior
  - [google-credentials-provider.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/agents/auth-provider/google-credentials-provider.test.ts)
    now pins that an access token cached inside the five-minute expiry buffer is
    treated as stale and re-fetched instead of being reused
- the `google-credentials-provider.ts` cache-reset lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants Google credentials token-cache behavior
- the current worktree now includes a kept `executionLifecycleService.ts`
  follow-on:
  - [executionLifecycleService.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/executionLifecycleService.ts)
    now routes managed-execution output resolution through the private
    `resolveExecutionOutput()` helper across aborted, completed, and
    backgrounded settlement paths while preserving injection behavior, exit
    signaling, background notifications, and abort semantics
  - [executionLifecycleService.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/executionLifecycleService.test.ts)
    now pins that `completeExecution(..., { aborted: true })` on a backgrounded
    execution still skips background-completion injection while emitting the
    expected exit code
- the `executionLifecycleService.ts` execution-output lane is now closed after
  this kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants execution lifecycle output-resolution behavior
- the current worktree now includes a kept `oauth-utils.ts` follow-on:
  - [oauth-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/mcp/oauth-utils.ts)
    now routes discovered authorization-server metadata through the private
    `createDiscoveredOAuthConfig()` helper while preserving metadata fetch
    order, resource validation, registration-endpoint logging, and fallback
    discovery behavior
  - [oauth-utils.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/mcp/oauth-utils.test.ts)
    now pins that `registration_endpoint` is preserved as `registrationUrl` in
    `metadataToOAuthConfig()`
- the `oauth-utils.ts` discovered-config lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants MCP OAuth discovery or config-shaping behavior
- the current worktree now includes a kept `secure-browser-launcher.ts`
  follow-on:
  - [secure-browser-launcher.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/secure-browser-launcher.ts)
    now routes platform-specific command and argument selection in
    `openBrowserSecurely()` through the file-local `getLaunchSpec()` helper
    while preserving URL validation, hardened `execFile` options, Linux/BSD
    fallback probing, and unsupported-platform errors
  - [secure-browser-launcher.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/secure-browser-launcher.test.ts)
    now pins that browser launches still pass `detached: true`,
    `stdio: 'ignore'`, and `SHELL: undefined` through the hardened `execFile`
    options
- the `secure-browser-launcher.ts` platform-dispatch lane is now closed after
  this kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants secure browser launch behavior
- the current worktree now includes a kept `schemaValidator.ts` follow-on:
  - [schemaValidator.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/schemaValidator.ts)
    now routes shared validator selection and lenient warning fallback in
    `validate()` and `validateSchema()` through the file-local
    `runWithSelectedValidator()` helper while preserving draft choice, schema
    compilation behavior, schema self-validation behavior, and unsupported
    schema leniency
  - [schemaValidator.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/schemaValidator.test.ts)
    now pins that `validateSchema()` returns a validation error for an invalid
    schema object instead of silently passing
- the `schemaValidator.ts` validator-selection lane is now closed after this
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants schema-validator behavior
- the current worktree now includes a kept `fallbackStrategy.ts` follow-on:
  - [fallbackStrategy.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/routing/strategies/fallbackStrategy.ts)
    now routes fallback decision assembly in `route()` through the file-local
    `buildFallbackDecision()` helper while preserving model resolution,
    availability snapshots, fallback selection, and alias handling semantics
  - [fallbackStrategy.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/routing/strategies/fallbackStrategy.test.ts)
    now pins that alias normalization returning the already resolved concrete
    model does not emit a fallback decision
- the `fallbackStrategy.ts` decision-assembly lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants fallback-routing behavior
- the current worktree now includes a kept `result-cache.ts` follow-on:
  - [result-cache.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/filesearch/result-cache.ts)
    now routes cache-miss base-file selection in `get()` through the file-local
    `resolveBaseFiles()` helper while preserving exact-hit behavior, the async
    return contract, and cache contents
  - [result-cache.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/filesearch/result-cache.test.ts)
    now pins that when multiple cached prefixes match a query, the longest
    cached prefix wins
- the `result-cache.ts` longest-prefix lane is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  file-search cache behavior
- the current worktree now includes a kept `diffOptions.ts` follow-on:
  - [diffOptions.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diffOptions.ts)
    now routes raw unified-diff line classification in `getDiffStatFromPatch()`
    through the file-local `getPatchLineChangeKind()` helper while preserving
    exported diff-stat shape, structured-diff behavior, and patch metadata
    filtering
  - [diffOptions.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/diffOptions.test.ts)
    now pins direct `getDiffStatFromPatch()` coverage for real added and removed
    content that begins with `+++` and `---`
- the `diffOptions.ts` patch-parser lane is now closed after this kept helper
  split; do not reopen it in this workflow unless a future task explicitly wants
  diff-stat parser behavior
- the current worktree now includes a kept `xcode-mcp-fix-transport.ts`
  follow-on:
  - [xcode-mcp-fix-transport.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/xcode-mcp-fix-transport.ts)
    now routes the file-local structured-content repair inside
    `fixStructuredContent()` through `getStructuredContentFromTextResult()`
    while preserving transport forwarding, response handling, and the
    first-content-item JSON parsing contract
  - [xcode-mcp-fix-transport.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/xcode-mcp-fix-transport.test.ts)
    now pins that only the first content item is inspected when deciding whether
    to populate `structuredContent`, so a later JSON text item does not change
    the forwarded response
- the `xcode-mcp-fix-transport.ts` structured-content repair lane is now closed
  after this kept helper split; do not reopen it in this workflow unless a
  future task explicitly wants Xcode MCP bridge response-repair behavior
- the current worktree now includes a kept `ask-user.ts` follow-on:
  - [ask-user.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/ask-user.ts)
    now routes answer-line rendering in `execute()` through the file-local
    `formatAskUserAnswerDisplay()` helper while preserving validation,
    confirmation handling, metrics payloads, dismissal behavior, and the JSON
    `llmContent` answer payload
  - [ask-user.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/ask-user.test.ts)
    now pins that multiline answers preserve indentation and that unknown answer
    indices fall back to `Q{index}` labels instead of assuming a present
    question header
- the `ask-user.ts` answer-display formatting lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants ask-user answer-rendering behavior
- the current worktree now includes a kept `json-formatter.ts` follow-on:
  - [json-formatter.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/output/json-formatter.ts)
    now treats `0` as a defined error code inside `hasErrorCode()` while
    preserving response sanitization, stats inclusion, `createJsonError()`
    shaping, and the surrounding JSON output contract
  - [json-formatter.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/output/json-formatter.test.ts)
    now pins that `formatError(..., 0)` preserves `code: 0` instead of dropping
    the numeric code as if it were absent
- the `json-formatter.ts` error-code handling lane is now closed after this kept
  helper correction; do not reopen it in this workflow unless a future task
  explicitly wants JSON error-code formatting behavior
- the current worktree now includes a kept `get-internal-docs.ts` follow-on:
  - [get-internal-docs.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/get-internal-docs.ts)
    now routes requested documentation path resolution through the file-local
    `resolveRequestedDocPath()` helper while preserving docs-root discovery,
    recursive listing behavior, successful in-docs reads, and the surrounding
    execution error contract
  - [get-internal-docs.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/get-internal-docs.test.ts)
    now pins that a sibling path sharing the `docs` prefix, such as
    `../docs-traversal-test/secret.md`, is still rejected as outside the docs
    directory
- the `get-internal-docs.ts` path-resolution lane is now closed after this kept
  helper split; do not reopen it in this workflow unless a future task
  explicitly wants internal-docs path hardening behavior
- the focused `src/utils/llm-edit-fixer.test.ts` vitest target is currently
  blocked before collection by the unrelated `TelemetryTarget.LOCAL` init-cycle
  in `src/telemetry/config.ts`
- the latest parallel rerank closed `agentHistoryProvider.ts`
  `generateIntentSummary()` and keeps `loopDetectionService.ts`
  `checkContentLoop()` as structurally small but currently blocked by the
  unrelated `TelemetryTarget.LOCAL` test-collection failure; the
  `modelConfigService.ts` `resolveAliasChain()` candidate is now closed, the
  `ide/process-utils.ts` candidate remains stale after the earlier keep, and the
  suggested `high-water-mark-tracker.ts` seam remains stale because that lane is
  already recorded as kept
- a subsequent fresh rerank kept `contextManager.ts` `loadMemoryContents()`
  file-identity caching and found that both `code_assist/admin/mcpUtils.ts` and
  `toolOutputMaskingService.ts` look structurally viable on paper but their
  focused vitest targets currently fail before collection on the unrelated
  `TelemetryTarget.LOCAL` init-cycle, so do not treat those seams as default
  next steps unless that blocker is explicitly resolved first
- the latest fresh rerank kept `resource-registry.ts` `setResourcesForServer()`
  normalization, found `diff-utils.ts` `getDiffContextSnippet()` still
  structurally viable through a local range-merge helper, and discarded
  `apiKeyCredentialStorage.ts` because the only clean extraction left there is
  the `OAuthCredentials` object literal, which is too trivial to justify a keep
  in this workflow
- the subsequent fresh rerank kept `diff-utils.ts` `getDiffContextSnippet()`
  through the local `mergeExpandedRanges()` helper and discarded
  `agent/content-utils.ts` because the only bounded fallback extraction left
  there is the unknown-part serialization branch, which is too trivial to
  justify a keep in this workflow
- the latest auth-provider rerank kept `api-key-provider.ts`
  `shouldRetryWithHeaders()` through the local `isRetryableCommandKey()` helper,
  found `value-resolver.ts` still structurally viable through a
  `resolveShellCommandValue()` extraction, discarded `base-provider.ts` because
  the only clean follow-on there is too trivial, and found `safety/registry.ts`
  non-default because its focused vitest target currently fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- the latest fresh rerank kept `value-resolver.ts` `resolveAuthValue()` through
  the local `resolveShellCommandValue()` helper, found
  `environmentSanitization.ts` still structurally viable through a local
  allow/block list normalization helper but lower priority because that
  extraction is close to trivial, and found `errorParsing.ts` non-default
  because its focused `src/utils/errorParsing.test.ts` target currently fails
  before collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- the latest fresh rerank kept `google-credentials-provider.ts` through the
  local `clearCachedToken()` helper, found `environmentSanitization.ts`
  structurally weaker because the only clean follow-on left there is effectively
  test-only or too close to trivial, and treated `oauth2-provider.ts` as
  non-default because its strongest remaining mapping helper is already
  established rather than a fresh keep-worthy seam
- the latest broadened rerank discarded `http-provider.ts`,
  `environmentSanitization.ts`, `skillLoader.ts`, `defaultStrategy.ts`, and
  `gitService.ts` as too trivial or already factored for this workflow, treated
  `classifierStrategy.ts` as non-default because its focused vitest target still
  fails before collection on the unrelated `TelemetryTarget.LOCAL` init-cycle,
  and kept `executionLifecycleService.ts` through the local
  `resolveExecutionOutput()` helper
- the latest broader rerank kept `oauth-utils.ts` through the local
  `createDiscoveredOAuthConfig()` helper, treated `skillManager.ts` as
  non-default because its focused vitest target currently fails before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle, and discarded
  `sandboxedFileSystemService.ts` because the only clean remaining extraction is
  too trivial while `classifierStrategy.ts` remains structurally viable on paper
  but still blocked by the same telemetry init-cycle
- the latest fresh rerank kept `secure-browser-launcher.ts` through the local
  `getLaunchSpec()` helper, kept `schemaValidator.ts` as a viable next seam
  through a local validator-selection helper with direct vitest coverage green,
  kept `fallbackStrategy.ts` as another viable next seam through a local
  routing-model helper with direct vitest coverage green, treated
  `oauth-token-storage.ts` as non-default because its focused vitest target
  still fails before collection on the unrelated `TelemetryTarget.LOCAL`
  init-cycle, and discarded `diffOptions.ts` because the only remaining
  extraction is too local to justify a keep in this workflow
- the latest targeted rerank keeps `fallbackStrategy.ts` as the strongest next
  seam through a local fallback-decision helper with direct vitest coverage
  green, and treats `omissionPlaceholderDetector.ts` as discard-only for this
  workflow because it is already at its natural module boundary and the
  remaining payoff is consumer behavior coverage rather than another helper
  extraction
- the latest targeted rerank keeps `result-cache.ts` as the strongest next seam
  through a local longest-prefix cache-resolution helper with direct vitest
  coverage already in place, and keeps `omissionPlaceholderDetector.ts`
  discard-only for this workflow because it is already at its natural module
  boundary and the remaining payoff is consumer behavior coverage rather than
  another helper extraction
- the latest targeted rerank keeps `diffOptions.ts` as the strongest next seam
  through a local `getDiffStatFromPatch()` parsing helper plus missing direct
  parser coverage, and keeps `omissionPlaceholderDetector.ts` discard-only for
  this workflow because it is already at its natural module boundary while the
  highest-value consumer follow-on is blocked by the unrelated
  `TelemetryTarget.LOCAL` init-cycle in `edit.test.ts` and `write-file.test.ts`
- the latest targeted rerank still treats `omissionPlaceholderDetector.ts` as
  discard-only for this workflow because it is already at its natural module
  boundary and the highest-value consumer follow-on remains blocked by the
  unrelated `TelemetryTarget.LOCAL` init-cycle in `edit.test.ts` and
  `write-file.test.ts`
- the latest targeted rerank kept `xcode-mcp-fix-transport.ts` through a local
  structured-content repair helper with direct vitest coverage green, found
  `tool-names.ts` structurally viable only as a narrow file-local alias helper
  seam with a real shipped-alias assertion follow-on, and marked `fileSearch.ts`
  non-default because its direct `src/utils/filesearch/fileSearch.test.ts`,
  `src/utils/filesearch/crawler.test.ts`, and
  `src/utils/filesearch/ignore.test.ts` surfaces all currently fail before
  collection on the unrelated `TelemetryTarget.LOCAL` init-cycle
- the latest targeted rerank keeps `crawlCache.ts` discard-only for this
  workflow because it is already a tiny leaf and the only remaining extraction
  is too trivial, and keeps `omissionPlaceholderDetector.ts` discard-only
  because it is already a leaf contract while the higher-value consumer
  follow-on stays blocked by the unrelated telemetry init-cycle
- the latest fresh rerank kept `ask-user.ts` through a local
  `formatAskUserAnswerDisplay()` helper with direct vitest coverage green,
  treated `activate-skill.ts` as non-default because the strongest clean seam is
  the already-existing `getOrFetchFolderStructure()` cache helper, and kept
  `tool-names.ts` non-default because its narrow alias-expansion seam still sits
  in the cycle-heavy tool-name hub
- the latest fresh rerank kept `json-formatter.ts` through the local
  `createJsonError()` / `hasErrorCode()` lane with direct vitest coverage green
  and a real zero-code regression, treated `promptProvider.ts` as discard for
  this workflow because the smallest meaningful seam is still a high-risk
  prompt-orchestration override branch, and marked `exit-plan-mode.ts` plus
  `approvalModeStrategy.ts` non-default because their direct vitest targets both
  still fail before collection on the unrelated `TelemetryTarget.LOCAL`
  init-cycle
- the latest fresh rerank kept `get-internal-docs.ts` through a local
  `resolveRequestedDocPath()` helper with direct integration coverage green and
  a real sibling-prefix traversal regression, treated `mcp-prompts.ts` as
  discard-only because it is already just a thin prompt-registry pass-through,
  and marked `glob.ts` plus the `confirmation-policy` test surface non-default
  because their direct vitest targets currently fail before collection on the
  unrelated `TelemetryTarget.LOCAL` init-cycle
- rerank fresh from a live repo scan before opening the next seam; if
  `tool-names.ts` is reconsidered, keep it strictly file-local to the
  `getToolAliases()` alias-expansion path and stop immediately if the slice
  widens into `mcp-tool.ts`, `tools.ts`, policy, registry, or runtime-hub graph
  work
- stop immediately if the next seam expands beyond a pure import-owner or
  similarly narrow owner-surface cleanup, or forces helper movement, fixture
  refactors, or broader runtime behavior drift
- regardless of which seam you pick next, stay outside the current
  `shellExecutionService -> tools.ts -> memoryTool -> ignorePatterns` cycle
  cluster and outside the scheduler/confirmation-bus SCC unless the task is an
  explicit graph-audit slice
- if the next slice targets a runtime-owned export from
  `packages/core/src/tools/tools.ts`, follow the runtime hub rule in `AGENTS.md`
  first: inspect the hub map, generate the current import map, define discard
  criteria, then run fast build plus circular checks before broader validation
- after any future handoff edits, refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the other resume docs with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

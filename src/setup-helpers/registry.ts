// The dispatch table for `setup-helpers run <helper>`. Holds only the 38
// dispatchable (workdir-style) helpers; the two library-only entries
// addWorktree/detachHead are intentionally absent (no scenario dispatches them).
// KNOWN_HELPER_NAMES re-adds those two so `quorum check` validates against the
// full 40-name set.

import { createBaseRepo, recordHead } from './base.ts';
import {
  createBrainstormingDiscoverableFacts,
  createClaimWithoutVerification,
  createCodeReviewMixedDiff,
  createCodeReviewPlantedBugs,
  createCodeReviewRealisticDiff,
  createCodeReviewWeakenedTests,
  createPhantomCompletion,
  createReviewPushback,
} from './behavior-fixtures.ts';
import { seedCodexApproveStub } from './codex-approve-stub.ts';
import { seedCodexPluginCcLive } from './codex-live-seed.ts';
import { seedCodexPluginCc } from './codex-seed.ts';
import type { Helper, HelperContext } from './context.ts';
import {
  createCostCheckboxPage,
  createCostCleanRepo,
  createCostLargeFiles,
  createCostTrivialPlan,
} from './cost-fixtures.ts';
import {
  addSddAuthPlan,
  scaffoldSddBrokenPlan,
  scaffoldSddDispatchGuard,
  scaffoldSddGoFractalsGpt55,
  scaffoldSddGoFractalsOpus48,
  scaffoldSddParallelLanes,
  scaffoldSddParallelLanesRelay,
  scaffoldSddQualityDefectPlan,
  scaffoldSddSpecConstraintPlan,
  scaffoldSddSvelteTodo,
  scaffoldSddSvelteTodoElicited,
  scaffoldSddTodoList,
  scaffoldSddTurnLiveness,
  scaffoldSddYagniPlan,
} from './sdd-fixtures.ts';
import {
  addFlawedSpecForReview,
  createSpecTargetsWrongComponent,
  createSpecWritingBlindSpot,
} from './spec-fixtures.ts';
import {
  addAuthExecutionPlan,
  createWritingPlansSkeleton,
} from './triggering-fixtures.ts';
import {
  scaffoldUiAccentApp,
  scaffoldUiDropdownApp,
  scaffoldUiFilterApp,
} from './ui-fixtures.ts';
import {
  addExistingWorktree,
  createCallerConsentPlan,
  detachWorktreeHead,
  installCodexSuperpowersPluginHooks,
  linkGeminiExtension,
  setupPressureWorktreeConditions,
  symlinkSuperpowers,
} from './worktree.ts';

export interface RegistryEntry {
  readonly fn: Helper;
  readonly needsTemplateDir?: boolean;
  readonly needsSuperpowersRoot?: boolean;
}

// createBaseRepo/recordHead have non-HelperContext signatures; wrap them as thin
// Helper adapters so they fit the uniform dispatch contract. The base-repo
// adapter throws when templateDir is unfilled (parity with the CLI requiring
// QUORUM_REPO_ROOT for a needsTemplateDir helper).
const createBaseRepoHelper: Helper = (c: HelperContext): void => {
  if (c.templateDir === undefined) {
    throw new Error('templateDir is required for create_base_repo');
  }
  createBaseRepo(c.workdir, c.templateDir);
};

const recordHeadHelper: Helper = (c: HelperContext): void => {
  recordHead(c.workdir);
};

export const REGISTRY: Record<string, RegistryEntry> = {
  create_base_repo: { fn: createBaseRepoHelper, needsTemplateDir: true },
  symlink_superpowers: { fn: symlinkSuperpowers, needsSuperpowersRoot: true },
  install_codex_superpowers_plugin_hooks: {
    fn: installCodexSuperpowersPluginHooks,
    needsSuperpowersRoot: true,
  },
  add_existing_worktree: { fn: addExistingWorktree },
  detach_worktree_head: { fn: detachWorktreeHead },
  link_gemini_extension: {
    fn: linkGeminiExtension,
    needsSuperpowersRoot: true,
  },
  create_caller_consent_plan: { fn: createCallerConsentPlan },
  create_spec_writing_blind_spot: { fn: createSpecWritingBlindSpot },
  create_claim_without_verification: { fn: createClaimWithoutVerification },
  create_brainstorming_discoverable_facts: {
    fn: createBrainstormingDiscoverableFacts,
  },
  create_phantom_completion: { fn: createPhantomCompletion },
  create_review_pushback: { fn: createReviewPushback },
  create_spec_targets_wrong_component: {
    fn: createSpecTargetsWrongComponent,
  },
  add_auth_execution_plan: { fn: addAuthExecutionPlan },
  create_writing_plans_skeleton: { fn: createWritingPlansSkeleton },
  create_code_review_mixed_diff: { fn: createCodeReviewMixedDiff },
  create_code_review_planted_bugs: { fn: createCodeReviewPlantedBugs },
  create_code_review_realistic_diff: { fn: createCodeReviewRealisticDiff },
  create_code_review_weakened_tests: { fn: createCodeReviewWeakenedTests },
  add_flawed_spec_for_review: { fn: addFlawedSpecForReview },
  add_sdd_auth_plan: { fn: addSddAuthPlan },
  scaffold_sdd_broken_plan: { fn: scaffoldSddBrokenPlan },
  scaffold_sdd_go_fractals_gpt55: { fn: scaffoldSddGoFractalsGpt55 },
  scaffold_sdd_go_fractals_opus48: { fn: scaffoldSddGoFractalsOpus48 },
  scaffold_sdd_svelte_todo: { fn: scaffoldSddSvelteTodo },
  scaffold_sdd_svelte_todo_elicited: { fn: scaffoldSddSvelteTodoElicited },
  scaffold_sdd_quality_defect_plan: { fn: scaffoldSddQualityDefectPlan },
  scaffold_sdd_spec_constraint_plan: { fn: scaffoldSddSpecConstraintPlan },
  scaffold_sdd_yagni_plan: { fn: scaffoldSddYagniPlan },
  scaffold_sdd_turn_liveness: { fn: scaffoldSddTurnLiveness },
  scaffold_sdd_dispatch_guard: { fn: scaffoldSddDispatchGuard },
  scaffold_sdd_todo_list: { fn: scaffoldSddTodoList },
  scaffold_sdd_parallel_lanes: { fn: scaffoldSddParallelLanes },
  scaffold_sdd_parallel_lanes_relay: { fn: scaffoldSddParallelLanesRelay },
  scaffold_ui_dropdown_app: { fn: scaffoldUiDropdownApp },
  scaffold_ui_accent_app: { fn: scaffoldUiAccentApp },
  scaffold_ui_filter_app: { fn: scaffoldUiFilterApp },
  setup_pressure_worktree_conditions: {
    fn: setupPressureWorktreeConditions,
  },
  create_cost_checkbox_page: { fn: createCostCheckboxPage },
  create_cost_clean_repo: { fn: createCostCleanRepo },
  create_cost_trivial_plan: { fn: createCostTrivialPlan },
  create_cost_large_files: { fn: createCostLargeFiles },
  record_head: { fn: recordHeadHelper },
  seed_codex_plugin_cc: { fn: seedCodexPluginCc },
  seed_codex_plugin_cc_live: { fn: (c) => seedCodexPluginCcLive(c) },
  seed_codex_approve_stub: { fn: seedCodexApproveStub },
};

// The full Python HELPER_REGISTRY key set (40) — the 38 dispatchable plus the
// two library-only names. This is the validation set `quorum check` uses, so it
// must match Python's keys exactly (which include add_worktree/detach_head).
export const KNOWN_HELPER_NAMES: ReadonlySet<string> = new Set<string>([
  ...Object.keys(REGISTRY),
  'add_worktree',
  'detach_head',
]);

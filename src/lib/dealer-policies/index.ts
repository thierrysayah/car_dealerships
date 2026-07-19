import type {
  ModerationStatus,
  PublicationPolicy,
  PublicationSource,
  VehicleStatus,
} from "@/types/enums";

/*
  Centralized dealership publication-policy service (spec §14, §17, §33).
  This is the single source of truth for how a publish/submit action resolves
  under each policy. It is PURE — no I/O — so it is fully unit-tested and reused
  by every route/page instead of being duplicated. The server applies the result;
  the browser's requested status is never trusted.
*/

export type PolicyActor = "dealer_user" | "platform_admin";

export type PublicationIntent =
  | "save_draft"
  | "submit_for_review"
  | "publish"
  | "publish_with_override";

export interface OverrideContext {
  /** Platform-wide flag: ALLOW_ADMIN_PUBLICATION_OVERRIDE. */
  allowedByPlatform: boolean;
  /** Does this specific admin hold the privileged override permission? */
  hasPrivilege: boolean;
  /** Platform-wide flag: REQUIRE_PUBLICATION_OVERRIDE_REASON. */
  reasonRequired: boolean;
  reason?: string | null;
}

export interface ResolveInput {
  policy: PublicationPolicy;
  actor: PolicyActor;
  intent: PublicationIntent;
  override?: OverrideContext;
}

export interface ResolvedAction {
  status: VehicleStatus;
  moderationStatus: ModerationStatus;
  /** Non-null only when the listing becomes public through this action. */
  publicationSource: PublicationSource | null;
  /** True when this action directly publishes (sets published_by / published_at). */
  publishes: boolean;
  /** True when this action must write an audit_log record. */
  requiresAudit: boolean;
  /** Reason to persist in publication_override_reason (override path only). */
  overrideReason?: string;
}

export class PolicyError extends Error {
  constructor(
    message: string,
    readonly code:
      | "override_not_permitted"
      | "override_reason_required"
      | "not_allowed",
  ) {
    super(message);
    this.name = "PolicyError";
  }
}

// --- Predicates (named exactly per spec §33) ---

export function canDealerUserPublishDirectly(policy: PublicationPolicy): boolean {
  return policy === "direct_publish";
}

export function canAdminPublishDirectly(policy: PublicationPolicy): boolean {
  return policy === "direct_publish" || policy === "moderate_dealer_submissions";
}

export function requiresModeration(
  policy: PublicationPolicy,
  actor: PolicyActor,
): boolean {
  if (policy === "direct_publish") return false;
  if (policy === "moderate_all_inventory") return true;
  // moderate_dealer_submissions: dealer users are moderated, admins are not.
  return actor === "dealer_user";
}

export function canUsePublicationOverride(
  policy: PublicationPolicy,
  ctx: Pick<OverrideContext, "allowedByPlatform" | "hasPrivilege">,
): boolean {
  return (
    policy === "moderate_all_inventory" &&
    ctx.allowedByPlatform &&
    ctx.hasPrivilege
  );
}

const DRAFT: ResolvedAction = {
  status: "draft",
  moderationStatus: "not_required",
  publicationSource: null,
  publishes: false,
  requiresAudit: false,
};

const SUBMIT: ResolvedAction = {
  status: "pending_review",
  moderationStatus: "pending",
  publicationSource: null,
  publishes: false,
  requiresAudit: false,
};

/**
 * Resolve what a publication action should do on the server.
 * Throws PolicyError when the requested action is not permitted.
 */
export function resolveDealerPublicationAction(input: ResolveInput): ResolvedAction {
  const { policy, actor, intent, override } = input;

  if (intent === "save_draft") return DRAFT;
  if (intent === "submit_for_review") return SUBMIT;

  if (intent === "publish_with_override") {
    if (actor !== "platform_admin") {
      throw new PolicyError(
        "Only platform administrators may use a publication override.",
        "override_not_permitted",
      );
    }
    if (!override || !canUsePublicationOverride(policy, override)) {
      throw new PolicyError(
        "Publication override is not permitted for this policy or user.",
        "override_not_permitted",
      );
    }
    const reason = override.reason?.trim();
    if (override.reasonRequired && !reason) {
      throw new PolicyError(
        "A written reason is required for a publication override.",
        "override_reason_required",
      );
    }
    return {
      status: "active",
      moderationStatus: "approved",
      publicationSource: "admin_override",
      publishes: true,
      requiresAudit: true,
      overrideReason: reason || undefined,
    };
  }

  // intent === "publish"
  if (actor === "dealer_user") {
    if (canDealerUserPublishDirectly(policy)) {
      return {
        status: "active",
        moderationStatus: "not_required",
        publicationSource: "dealer_direct",
        publishes: true,
        requiresAudit: false,
      };
    }
    // Dealer users cannot bypass moderation; a publish intent becomes a submission.
    return SUBMIT;
  }

  // actor === "platform_admin"
  if (canAdminPublishDirectly(policy)) {
    return {
      status: "active",
      moderationStatus: "not_required",
      publicationSource: "admin_direct",
      publishes: true,
      requiresAudit: false,
    };
  }
  // moderate_all_inventory: admin publish without override still requires moderation.
  return SUBMIT;
}

import { describe, expect, it } from "vitest";
import {
  canAdminPublishDirectly,
  canDealerUserPublishDirectly,
  canUsePublicationOverride,
  PolicyError,
  requiresModeration,
  resolveDealerPublicationAction,
} from "./index";

const override = {
  allowedByPlatform: true,
  hasPrivilege: true,
  reasonRequired: true,
  reason: "Trusted dealer, time-sensitive listing",
};

describe("predicates", () => {
  it("dealer direct publish only under direct_publish", () => {
    expect(canDealerUserPublishDirectly("direct_publish")).toBe(true);
    expect(canDealerUserPublishDirectly("moderate_dealer_submissions")).toBe(false);
    expect(canDealerUserPublishDirectly("moderate_all_inventory")).toBe(false);
  });

  it("admin direct publish under direct_publish and moderate_dealer_submissions", () => {
    expect(canAdminPublishDirectly("direct_publish")).toBe(true);
    expect(canAdminPublishDirectly("moderate_dealer_submissions")).toBe(true);
    expect(canAdminPublishDirectly("moderate_all_inventory")).toBe(false);
  });

  it("moderation requirement by policy and actor", () => {
    expect(requiresModeration("direct_publish", "dealer_user")).toBe(false);
    expect(requiresModeration("moderate_dealer_submissions", "dealer_user")).toBe(true);
    expect(requiresModeration("moderate_dealer_submissions", "platform_admin")).toBe(false);
    expect(requiresModeration("moderate_all_inventory", "platform_admin")).toBe(true);
  });

  it("override only under moderate_all_inventory with privilege + platform flag", () => {
    expect(
      canUsePublicationOverride("moderate_all_inventory", {
        allowedByPlatform: true,
        hasPrivilege: true,
      }),
    ).toBe(true);
    expect(
      canUsePublicationOverride("moderate_all_inventory", {
        allowedByPlatform: false,
        hasPrivilege: true,
      }),
    ).toBe(false);
    expect(
      canUsePublicationOverride("direct_publish", {
        allowedByPlatform: true,
        hasPrivilege: true,
      }),
    ).toBe(false);
  });
});

describe("direct_publish", () => {
  it("dealer user publishes directly, source dealer_direct", () => {
    const r = resolveDealerPublicationAction({
      policy: "direct_publish",
      actor: "dealer_user",
      intent: "publish",
    });
    expect(r).toMatchObject({
      status: "active",
      moderationStatus: "not_required",
      publicationSource: "dealer_direct",
      publishes: true,
    });
  });

  it("admin publishes directly, source admin_direct", () => {
    const r = resolveDealerPublicationAction({
      policy: "direct_publish",
      actor: "platform_admin",
      intent: "publish",
    });
    expect(r.publicationSource).toBe("admin_direct");
    expect(r.status).toBe("active");
  });
});

describe("moderate_dealer_submissions", () => {
  it("dealer user cannot bypass review — publish becomes a submission", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_dealer_submissions",
      actor: "dealer_user",
      intent: "publish",
    });
    expect(r).toMatchObject({
      status: "pending_review",
      moderationStatus: "pending",
      publicationSource: null,
      publishes: false,
    });
  });

  it("admin may publish directly", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_dealer_submissions",
      actor: "platform_admin",
      intent: "publish",
    });
    expect(r.status).toBe("active");
    expect(r.publicationSource).toBe("admin_direct");
  });

  it("admin may submit for moderation", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_dealer_submissions",
      actor: "platform_admin",
      intent: "submit_for_review",
    });
    expect(r.status).toBe("pending_review");
  });
});

describe("moderate_all_inventory", () => {
  it("dealer-user listings require moderation", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_all_inventory",
      actor: "dealer_user",
      intent: "publish",
    });
    expect(r.status).toBe("pending_review");
  });

  it("admin publish without override still requires moderation", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_all_inventory",
      actor: "platform_admin",
      intent: "publish",
    });
    expect(r.status).toBe("pending_review");
    expect(r.moderationStatus).toBe("pending");
  });

  it("authorized admin override publishes with audit + source admin_override", () => {
    const r = resolveDealerPublicationAction({
      policy: "moderate_all_inventory",
      actor: "platform_admin",
      intent: "publish_with_override",
      override,
    });
    expect(r).toMatchObject({
      status: "active",
      publicationSource: "admin_override",
      publishes: true,
      requiresAudit: true,
    });
    expect(r.overrideReason).toContain("Trusted dealer");
  });

  it("override requires a reason when mandated", () => {
    expect(() =>
      resolveDealerPublicationAction({
        policy: "moderate_all_inventory",
        actor: "platform_admin",
        intent: "publish_with_override",
        override: { ...override, reason: "   " },
      }),
    ).toThrowError(PolicyError);
  });

  it("unauthorized user cannot override", () => {
    expect(() =>
      resolveDealerPublicationAction({
        policy: "moderate_all_inventory",
        actor: "platform_admin",
        intent: "publish_with_override",
        override: { ...override, hasPrivilege: false },
      }),
    ).toThrowError(PolicyError);

    expect(() =>
      resolveDealerPublicationAction({
        policy: "moderate_all_inventory",
        actor: "dealer_user",
        intent: "publish_with_override",
        override,
      }),
    ).toThrowError(PolicyError);
  });
});

import { describe, expect, it } from "vitest";

import { buildNetwork, stepActivation } from "@/components/three/network-data";
import { FORMS } from "@/lib/forms/definitions";
import { emptyValues, parseSubmission, validateFields } from "@/lib/forms/schema";
import { queuesForStaff, QUEUE_IDS } from "@/lib/workflow";

describe("who can open which queue", () => {
  it("gives administrators and the executive every queue", () => {
    expect(queuesForStaff({ isAdmin: true, active: true, department: "technology" })).toEqual(QUEUE_IDS);
    expect(queuesForStaff({ isAdmin: false, active: true, department: "executive" })).toEqual(QUEUE_IDS);
  });
  it("limits the CRO's department to skilled individuals and resources", () => {
    expect(queuesForStaff({ isAdmin: false, active: true, department: "resources" })).toEqual([
      "skilled_individual",
      "resource",
    ]);
  });
  it("keeps business records from technology staff", () => {
    expect(queuesForStaff({ isAdmin: false, active: true, department: "technology" })).toEqual([]);
  });
  it("removes all access from deactivated staff, administrators included", () => {
    expect(queuesForStaff({ isAdmin: true, active: false, department: "executive" })).toEqual([]);
  });
});

describe("form rules", () => {
  it("routes each form to the queue of the same name", () => {
    for (const id of QUEUE_IDS) expect(FORMS[id].id).toBe(id);
  });
  it("refuses a customer request without consent", () => {
    const form = FORMS.customer_request;
    const values = {
      ...emptyValues(form),
      full_name: "Rudo M",
      email: "rudo@example.com",
      phone: "+263 77 123 4567",
      contact_method: "Email",
      skill_required: "Electrical",
      description: "Rewire a small office",
      need_type: "One-off task",
      location: "Harare",
      timing: "Flexible",
    };
    expect(() => parseSubmission(form, values)).toThrow();
    const ok = { ...values, consent_privacy: true, consent_contact: true, consent_request: true };
    expect(parseSubmission(form, ok)["skill_required"]).toBe("Electrical");
  });
  it("explains a bad email in words", () => {
    const field = FORMS.contact.steps[0]?.fields.find((f) => f.name === "email");
    expect(field).toBeDefined();
    if (!field) return;
    expect(validateFields([field], { email: "not-an-email" })["email"]).toBe("Enter a valid email address.");
    expect(validateFields([field], { email: "a@b.co" })).toEqual({});
  });
  it("drops answers the form does not define", () => {
    const form = FORMS.partnership;
    const parsed = parseSubmission(form, {
      organisation: "Acme",
      contact_person: "T Moyo",
      role: "Director",
      email: "t@acme.co.zw",
      proposal: "Share warehouse space",
      consent_privacy: true,
      status: "verified",
    });
    expect("status" in parsed).toBe(false);
  });
});

describe("activation network", () => {
  it("spreads warmth along links and never leaves 0..1", () => {
    const layout = buildNetwork(40);
    const activation = new Float32Array(40);
    activation[0] = 1;
    for (let i = 0; i < 30; i += 1) stepActivation(activation, layout.edges, 0.05, () => 0);
    const warmed = Array.from(activation).filter((value) => value > 0.01).length;
    expect(warmed).toBeGreaterThan(1);
    expect(Math.max(...activation)).toBeLessThanOrEqual(1);
    expect(Math.min(...activation)).toBeGreaterThanOrEqual(0);
  });
});

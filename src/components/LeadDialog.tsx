import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState, type FormEvent } from "react";
import { trpc } from "@/providers/trpc";
import { isStaticPreview } from "@/lib/assets";

export type LeadKind = "personal" | "teams";

type LeadDialogProps = {
  open: boolean;
  kind: LeadKind;
  plan: string;
  onOpenChange: (open: boolean) => void;
};

const DEMO_STORAGE_KEY = "momento-pages-demo-entries";

function readDemoEntries() {
  try {
    const value = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveDemoEntry(kind: LeadKind, values: Record<string, unknown>) {
  const id = crypto.randomUUID();
  const entries = readDemoEntries();
  entries.push({ id, kind, values, createdAt: new Date().toISOString() });
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(entries));
  return id;
}

function deleteDemoEntry(id: string) {
  const entries = readDemoEntries().filter((entry) => entry?.id !== id);
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(entries));
}

export function LeadDialog({ open, kind, plan, onOpenChange }: LeadDialogProps) {
  const [complete, setComplete] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [submittedPlan, setSubmittedPlan] = useState(plan);
  const [demoEntryId, setDemoEntryId] = useState("");
  const [staticError, setStaticError] = useState("");
  const circleSignup = trpc.leads.createCircleSignup.useMutation({
    onSuccess: () => setComplete(true),
  });
  const teamEnquiry = trpc.leads.createTeamEnquiry.useMutation({
    onSuccess: () => setComplete(true),
  });

  useEffect(() => {
    if (open) {
      setComplete(false);
      setSubmittedEmail("");
      setSubmittedPlan(plan);
      setDemoEntryId("");
      setStaticError("");
      circleSignup.reset();
      teamEnquiry.reset();
    }
    // Reset only when a new dialog session opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, kind, plan]);

  const isPending = circleSignup.isPending || teamEnquiry.isPending;
  const mutationError = staticError || circleSignup.error || teamEnquiry.error;

  const submitPersonal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStaticError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    setSubmittedEmail(email);
    const requestedPlan = String(data.get("plan") || "Free");
    const selectedPlan = (["Free", "Momento Plus", "Momento Family"].includes(requestedPlan) ? requestedPlan : "Free") as "Free" | "Momento Plus" | "Momento Family";
    setSubmittedPlan(selectedPlan);
    const payload = {
      name: String(data.get("name") || ""),
      email,
      circleName: String(data.get("circleName") || ""),
      plan: selectedPlan,
      consent: data.get("consent") === "on",
    };
    if (isStaticPreview) {
      try {
        setDemoEntryId(saveDemoEntry("personal", payload));
        setComplete(true);
      } catch {
        setStaticError("This browser could not save the demo entry. Check your storage settings and try again.");
      }
      return;
    }
    circleSignup.mutate(payload);
  };

  const submitTeam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStaticError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    setSubmittedEmail(email);
    const payload = {
      name: String(data.get("name") || ""),
      email,
      company: String(data.get("company") || ""),
      employeeCount: Number(data.get("employeeCount")),
      message: String(data.get("message") || ""),
      consent: data.get("consent") === "on",
    };
    if (isStaticPreview) {
      try {
        setDemoEntryId(saveDemoEntry("teams", payload));
        setComplete(true);
      } catch {
        setStaticError("This browser could not save the demo entry. Check your storage settings and try again.");
      }
      return;
    }
    teamEnquiry.mutate(payload);
  };

  const clearDemo = () => {
    if (demoEntryId) deleteDemoEntry(demoEntryId);
    setDemoEntryId("");
    setComplete(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="lead-dialog">
          <div className="dialog-topline">
            <span>Momento</span>
            <Dialog.Close className="dialog-close" aria-label="Close dialog">Close</Dialog.Close>
          </div>

          {complete ? (
            <div className="dialog-success" role="status">
              <span className="success-mark" aria-hidden="true">✓</span>
              <Dialog.Title>
                {isStaticPreview ? "Your demo entry is saved in this browser." : kind === "personal" ? "Your sign-up is in." : "Your enquiry is in."}
              </Dialog.Title>
              <Dialog.Description>
                {isStaticPreview
                  ? `Nothing was sent to Momento. The entry for ${submittedEmail} is stored only on this device.`
                  : kind === "personal"
                    ? `Your ${submittedPlan} plan has been registered for ${submittedEmail}.`
                    : `Your team details have been saved with ${submittedEmail} as the contact.`}
              </Dialog.Description>
              {isStaticPreview && <button type="button" className="text-button demo-clear" onClick={clearDemo}>Clear this demo entry</button>}
              <Dialog.Close className="form-submit success-close">Done</Dialog.Close>
            </div>
          ) : (
            <>
              <Dialog.Title>{kind === "personal" ? "Start your circle." : "Let’s talk about your team."}</Dialog.Title>
              <Dialog.Description>
                {isStaticPreview
                  ? "GitHub Pages demo. Details are stored only in this browser and are not sent to Momento."
                  : kind === "personal"
                    ? "Register your plan and tell us what to call your circle."
                    : "Share the essentials. Your enquiry will be saved for the Momento team."}
              </Dialog.Description>

              {kind === "personal" ? (
                <form className="lead-form" onSubmit={submitPersonal}>
                  <div className="form-field">
                    <label htmlFor="personal-name">Your name</label>
                    <input id="personal-name" name="name" autoComplete="name" required maxLength={120} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="personal-email">Email</label>
                    <input id="personal-email" name="email" type="email" autoComplete="email" required maxLength={320} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="circle-name">Circle name</label>
                    <input id="circle-name" name="circleName" required maxLength={120} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="plan">Plan</label>
                    <select id="plan" name="plan" defaultValue={plan} key={plan}>
                      <option value="Free">Free — €0/month</option>
                      <option value="Momento Plus">Momento Plus — €4.99/month</option>
                      <option value="Momento Family">Momento Family — €9.99/month</option>
                    </select>
                  </div>
                  <label className="consent-field">
                    <input type="checkbox" name="consent" required />
                    <span>{isStaticPreview ? "I understand this demo stores these details only in this browser." : "Momento may store these details to register my plan and contact me about onboarding."}</span>
                  </label>
                  {mutationError && <p className="form-error" role="alert">{staticError || "This could not be saved. Check your details and try again."}</p>}
                  <button type="submit" className="form-submit" disabled={isPending}>
                    {isPending ? "Saving your sign-up…" : isStaticPreview ? "Save demo sign-up" : "Register my circle"}
                  </button>
                </form>
              ) : (
                <form className="lead-form" onSubmit={submitTeam}>
                  <div className="form-field">
                    <label htmlFor="team-name">Your name</label>
                    <input id="team-name" name="name" autoComplete="name" required maxLength={120} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="team-email">Work email</label>
                    <input id="team-email" name="email" type="email" autoComplete="email" required maxLength={320} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="company">Company</label>
                    <input id="company" name="company" autoComplete="organization" required maxLength={160} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="employee-count">Number of employees</label>
                    <input id="employee-count" name="employeeCount" type="number" inputMode="numeric" min="10" max="500" defaultValue="50" required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="team-message">What would you like to automate? <span>Optional</span></label>
                    <textarea id="team-message" name="message" rows={3} maxLength={2000} />
                  </div>
                  <label className="consent-field">
                    <input type="checkbox" name="consent" required />
                    <span>{isStaticPreview ? "I understand this demo stores these details only in this browser." : "Momento may store these details to respond to my team enquiry."}</span>
                  </label>
                  {mutationError && <p className="form-error" role="alert">{staticError || "This could not be saved. Check your details and try again."}</p>}
                  <button type="submit" className="form-submit" disabled={isPending}>
                    {isPending ? "Saving your enquiry…" : isStaticPreview ? "Save demo enquiry" : "Submit team enquiry"}
                  </button>
                </form>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

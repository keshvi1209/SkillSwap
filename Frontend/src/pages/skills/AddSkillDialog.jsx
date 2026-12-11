import { useEffect, useRef, useState } from "react";
import BrandButton from "../../components/brand/BrandButton";
import BrandDialog from "../../components/brand/BrandDialog";
import { REQUESTS_CHANGED } from "../../lib/navigation";
import { errorMessage, useNotify } from "../../lib/notify";
import api from "../../services/api";
import SkillFields from "./SkillFields";
import { cleanList, emptySkill, validateSkill } from "./skillForm";

const COPY = {
  teach: {
    eyebrow: "You can teach",
    title: "Add a skill you can teach",
    lead: "Learners find it on your profile and book a session from your open times.",
    submit: "Add skill",
    done: "Added to what you teach",
  },
  learn: {
    eyebrow: "You want to learn",
    title: "Add something to learn",
    lead: "We use it to find people who teach it, and to rank your matches.",
    submit: "Add to my list",
    done: "Added to what you want to learn",
  },
};

/** The form itself; mounted only while the dialog is open, so it starts empty each time. */
function AddSkillForm({ kind, onClose, onSaved }) {
  const notify = useNotify();
  const [form, setForm] = useState(emptySkill);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const formRef = useRef(null);
  const copy = COPY[kind];

  // After a failed submit, take the person to the first thing that needs fixing.
  useEffect(() => {
    if (attempts === 0) return;
    formRef.current?.querySelector('[aria-invalid="true"], fieldset[aria-describedby] input')?.focus();
  }, [attempts]);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validateSkill(form, kind);
    setErrors(found);
    if (Object.keys(found).length) {
      setAttempts((n) => n + 1);
      return;
    }
    setIsSaving(true);
    try {
      const languages = cleanList(form.languages);
      const tags = cleanList(form.tags);
      if (kind === "teach") {
        const data = new FormData();
        data.append("skill", form.skill.trim());
        data.append("experience", String(Number(form.experience)));
        data.append("description", form.description.trim());
        data.append("proficiency", form.proficiency);
        data.append("mode", form.mode);
        languages.forEach((lang) => data.append("languages", lang));
        tags.forEach((tag) => data.append("tags", tag));
        form.certificates.forEach((file) => data.append("certificates", file));
        await api.post("/canteachskills", data, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.post("/tolearnskills", {
          skill: form.skill.trim(),
          proficiency: form.proficiency,
          mode: form.mode,
          languages,
          tags,
        });
      }
      notify.success(copy.done);
      // Refreshes the side panel's skill count and setup checklist.
      window.dispatchEvent(new Event(REQUESTS_CHANGED));
      onSaved(kind);
      onClose();
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't save the skill. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 border-b border-ls-line p-6 pe-14">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ls-primary">{copy.eyebrow}</p>
        <h2 className="mt-1.5 font-display text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ls-ink">
          {copy.title}
        </h2>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ls-ink-2">{copy.lead}</p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <SkillFields kind={kind} form={form} errors={errors} set={set} withFiles={kind === "teach"} autoFocus />
      </div>
      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-ls-line p-4">
        <BrandButton variant="ghost" onClick={onClose}>
          Cancel
        </BrandButton>
        <BrandButton type="submit" isLoading={isSaving} disabled={isSaving}>
          {copy.submit}
        </BrandButton>
      </footer>
    </form>
  );
}

/** Add a skill you teach (`kind="teach"`) or one you want to learn (`kind="learn"`). `kind` null closes it. */
export default function AddSkillDialog({ kind, onClose, onSaved }) {
  return (
    <BrandDialog isOpen={Boolean(kind)} onClose={onClose} title={kind ? COPY[kind].title : "Add a skill"} size="lg">
      {kind && <AddSkillForm key={kind} kind={kind} onClose={onClose} onSaved={onSaved} />}
    </BrandDialog>
  );
}

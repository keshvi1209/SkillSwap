import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Banner } from "@astryxdesign/core/Banner";
import BrandButton from "../../components/brand/BrandButton";
import { AppPage, PageIntro } from "../../components/brand/AppPage";
import { MODE_OPTIONS, PROFICIENCY_OPTIONS, normalizeOption } from "../../components/skills/options";
import { errorMessage, useNotify } from "../../lib/notify";
import api from "../../services/api";
import { TeachCard } from "./MySkillCards";
import SkillFields from "./SkillFields";
import { cleanList, validateSkill } from "./skillForm";

/**
 * Edit a skill you teach. The form on the left, and on the right the card as
 * learners will see it, updating as you type.
 */
export default function EditSkillPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const formRef = useRef(null);

  useEffect(() => {
    api
      .get(`/editcanteachskills/${id}`)
      .then(({ data }) =>
        setForm({
          skill: data.skill ?? "",
          experience: data.experience === undefined || data.experience === null ? "" : String(data.experience),
          description: data.description ?? "",
          proficiency: normalizeOption(data.proficiency, PROFICIENCY_OPTIONS),
          mode: normalizeOption(data.mode, MODE_OPTIONS),
          languages: cleanList(data.languages),
          tags: cleanList(data.tags),
          // Not edited here, but sent back so saving doesn't wipe it.
          availability: data.availability ?? null,
        }),
      )
      .catch((error) =>
        setLoadError(error.response?.status === 404 ? "This skill no longer exists." : "We couldn't load this skill."),
      );
  }, [id]);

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
    const found = validateSkill(form, "teach");
    setErrors(found);
    if (Object.keys(found).length) {
      setAttempts((n) => n + 1);
      return;
    }
    setIsSaving(true);
    try {
      await api.put(`/savecanteachskills/${id}`, {
        ...form,
        skill: form.skill.trim(),
        description: form.description.trim(),
        experience: Number(form.experience),
        languages: cleanList(form.languages),
        tags: cleanList(form.tags),
      });
      notify.success("Saved. Your profile shows the change now.");
      navigate("/app");
    } catch (error) {
      notify.error(errorMessage(error, "Couldn't save your changes."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppPage>
      <PageIntro back={{ to: "/app", label: "My skills" }} eyebrow="You can teach" title={form?.skill.trim() || "Edit skill"}>
        Changes show on your public profile as soon as you save.
      </PageIntro>

      {loadError ? (
        <Banner
          status="error"
          title={loadError}
          endContent={
            <BrandButton to="/app" size="sm" variant="secondary">
              Back to my skills
            </BrandButton>
          }
        />
      ) : !form ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,800px)_380px] xl:gap-12">
          <div className="h-[560px] animate-pulse rounded-ls-panel bg-ls-mist" />
          <div className="h-72 animate-pulse rounded-ls-card bg-ls-mist" />
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,800px)_380px] xl:gap-12">
          <form
            ref={formRef}
            onSubmit={submit}
            noValidate
            className="rounded-ls-panel border border-ls-line bg-ls-card shadow-ls-card"
          >
            <div className="p-6 sm:p-8">
              <SkillFields kind="teach" form={form} errors={errors} set={set} />
              <p className="mt-6 text-[14px] text-ls-ink-2">
                Learners book this in your open times, which you set on the Availability page.
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-ls-line p-4">
              <BrandButton to="/app" variant="ghost">
                Cancel
              </BrandButton>
              <BrandButton type="submit" isLoading={isSaving} disabled={isSaving}>
                Save changes
              </BrandButton>
            </div>
          </form>

          {/* Live preview, so changes can be judged the way a learner reads them. */}
          <aside aria-label="Preview" className="flex flex-col gap-3 lg:sticky lg:top-24">
            <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ls-ink-2">How learners see it</p>
            <TeachCard as="div" skill={{ ...form, skill: form.skill.trim() || "Your skill" }} />
            <p className="text-[14px] leading-relaxed text-ls-ink-2">
              On your profile the card also has a button to book a session.
            </p>
          </aside>
        </div>
      )}
    </AppPage>
  );
}

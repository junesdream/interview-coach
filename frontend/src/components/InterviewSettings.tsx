import { useId } from "react";
import CommitInput from "@/components/CommitInput";
import SegmentedField from "@/components/SegmentedField";
import SelectField from "@/components/SelectField";
import TextUploadField from "@/components/TextUploadField";
import type { InterviewConfig, Options } from "@/lib/api";
import { cardClass } from "@/lib/ui";

const COMMON_ROLES = [
  "Python Backend Developer",
  "Frontend Developer",
  "Full-Stack Developer",
  "Data Engineer",
  "Data Scientist",
  "DevOps Engineer",
  "Mobile Developer",
  "QA Engineer",
  "Product Manager",
];

type Props = {
  options: Options;
  config: InterviewConfig;
  resetKey: number;
  onChange: (patch: Partial<InterviewConfig>) => void;
};

export default function InterviewSettings({ options, config, resetKey, onChange }: Props) {
  // the sidebar can exist twice (desktop + mobile sheet), so the id must be unique
  const listId = useId();
  return (
    <section className={`${cardClass} space-y-4`}>
      <h2 className="heading-glow font-heading text-lg font-bold">Interview setup</h2>
      <SelectField
        label="Interview type"
        value={config.interview_type}
        options={options.interview_types}
        onChange={(v) => onChange({ interview_type: v })}
      />
      <SegmentedField
        label="Seniority"
        value={config.seniority}
        options={options.seniorities}
        onChange={(v) => onChange({ seniority: v })}
      />
      <SelectField
        label="Interviewer tone"
        value={config.style}
        options={options.tones}
        onChange={(v) => onChange({ style: v })}
      />

      {/* datalist: suggestions, but free text is still allowed */}
      <CommitInput
        label="Role"
        value={config.role}
        key={`role-${resetKey}`}
        list={listId}
        placeholder="Python Backend Developer"
        onCommit={(v) => onChange({ role: v })}
      />
      <datalist id={listId}>
        {COMMON_ROLES.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      <TextUploadField
        label="Job description (optional)"
        value={config.job_description}
        key={`jd-${resetKey}`}
        placeholder="Paste the job ad here"
        onCommit={(v) => onChange({ job_description: v })}
      />

      <TextUploadField
        label="Your CV (optional)"
        value={config.cv}
        key={`cv-${resetKey}`}
        placeholder="Paste your CV here"
        onCommit={(v) => onChange({ cv: v })}
      />
    </section>
  );
}

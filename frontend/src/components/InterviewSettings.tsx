import CommitInput from "@/components/CommitInput";
import SelectField from "@/components/SelectField";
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
  return (
    <section className={`${cardClass} space-y-4`}>
      <h2 className="text-xl font-semibold">Interview</h2>
      <SelectField
        label="Interview type"
        value={config.interview_type}
        options={options.interview_types}
        onChange={(v) => onChange({ interview_type: v })}
      />
      <SelectField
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
        list="common-roles"
        placeholder="e.g. Python Backend Developer"
        onCommit={(v) => onChange({ role: v })}
      />
      <datalist id="common-roles">
        {COMMON_ROLES.map((r) => (
          <option key={r} value={r} />
        ))}
      </datalist>

      <CommitInput
        label="Job description (optional)"
        value={config.job_description}
        key={`jd-${resetKey}`}
        multiline
        placeholder="Paste the job ad here"
        onCommit={(v) => onChange({ job_description: v })}
      />
    </section>
  );
}

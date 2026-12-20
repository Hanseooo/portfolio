// app/experience/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getExperienceLedger } from "@/lib/content/collection-projections";
import { PageFamilyFrame, CompactMasthead } from "@/components/frames";
import { RecordContinuation } from "@/components/evidence";
import ExperienceCareerRecord from "@/components/routes/ExperienceCareerRecord";

export const metadata: Metadata = pageMetadata({
  title: "Experience",
  description:
    "Experience of Hans Amoguis — AI Solutions Development Intern at Eskwelabs, volunteer software developer at DurianPy, and freelance full-stack developer.",
  path: "/experience",
});

export default function ExperiencePage() {
  const { totalCount, records } = getExperienceLedger();

  return (
    <PageFamilyFrame
      masthead={
        <CompactMasthead
          section="experience"
          parentLabel="Home"
          parentHref="/"
          title="Experience"
          subtitle="Complete professional history."
          metadata={
            <span>{totalCount} roles</span>
          }
        />
      }
      continuation={
        <RecordContinuation
          parent={{ label: "← Home", href: "/" }}
        />
      }
    >
      <div data-motion-target="career-ledger">
        {records.map((record) => (
          <ExperienceCareerRecord
            key={record.id}
            record={record}
          />
        ))}
      </div>
    </PageFamilyFrame>
  );
}

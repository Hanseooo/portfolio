// app/projects/page.tsx
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getProjectCollection } from "@/lib/content/collection-projections";
import { PageFamilyFrame, CompactMasthead } from "@/components/frames";
import { RecordContinuation } from "@/components/evidence";
import ProjectCatalogueRecord from "@/components/routes/ProjectCatalogueRecord";
import GitHubPanel from "@/components/sections/GitHubPanel";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Selected full-stack and AI product engineering projects by Hans Amoguis, including PlanTrace (a plan consistency checker for city LGUs), Le Doux, Clarift, and SimplyNote.",
  path: "/projects",
});

export default function ProjectsPage() {
  const { totalCount, records } = getProjectCollection();

  return (
    <PageFamilyFrame
      masthead={
        <CompactMasthead
          section="projects"
          parentLabel="Home"
          parentHref="/"
          title="Projects"
          subtitle={`${totalCount} selected projects — full-stack and AI product engineering.`}
          metadata={
            <span>{totalCount} projects</span>
          }
        />
      }
      continuation={
        <RecordContinuation
          parent={{ label: "← Home", href: "/" }}
        />
      }
    >
      {/* Equal-rank ruled bands — source order, no card grid */}
      <div data-motion-target="catalogue-list">
        {records.map((record, idx) => (
          <ProjectCatalogueRecord
            key={record.slug}
            record={record}
            isAlternate={idx % 2 !== 0}
          />
        ))}
      </div>

      {/* The catalogue is a selection; everything else is on GitHub. */}
      <div className="mt-16 md:mt-24">
        <GitHubPanel />
      </div>
    </PageFamilyFrame>
  );
}

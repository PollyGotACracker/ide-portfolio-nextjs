"use client";

import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogStickyHeader,
  DialogTitle,
} from "@/components/Dialog";
import Project, { DateRange } from "@/features/portfolio/Project";
import ProjectTypeTag from "@/components/ProjectTypeTag";
import { ProjectType } from "@/types/Data";

export default function ProjectDialog({ project }: { project: ProjectType }) {
  const router = useRouter();
  return (
    <Dialog open={true} onOpenChange={() => router.back()}>
      <DialogContent
        data-search-project=""
        className="sm:max-w-4xl max-h-[90dvh] flex flex-col rounded-none border-2 p-0 gap-0"
        showCloseButton={false}
      >
        <DialogStickyHeader>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <DialogTitle>{project.title}</DialogTitle>
            <ProjectTypeTag type={project.type} />
            <DateRange startAt={project.start_at} endAt={project.end_at} />
          </div>
        </DialogStickyHeader>
        <div className="scrollbar overflow-y-auto min-h-0 min-w-0 flex-1 px-3 pb-3 sm:px-6 sm:pb-6">
          <Project data={project} hasStyle={false} hasTitle={false} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

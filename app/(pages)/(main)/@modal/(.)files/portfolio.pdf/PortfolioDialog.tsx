"use client";

import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogStickyHeader,
  DialogTitle,
} from "@/components/Dialog";
import { FILES } from "@/constants/label";

export default function PortfolioDialog({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <Dialog open={true} onOpenChange={() => router.back()}>
      <DialogContent
        className="sm:max-w-4xl max-h-[90dvh] flex flex-col rounded-none border-2 p-0 gap-0"
        showCloseButton={false}
      >
        <DialogStickyHeader>
          <DialogTitle>{FILES.PORTFOLIO.label}</DialogTitle>
        </DialogStickyHeader>
        <div
          className="scrollbar overflow-y-auto min-h-0 min-w-0 flex-1 p-3 sm:p-6"
          data-portfolio-document
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

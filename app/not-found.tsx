import Status from "@/components/Status";
import GoHomeButton from "@/components/GoHomeButton";
import MainLayout from "@/components/layouts/MainLayout";
import { MESSAGES } from "@/constants/string";

export default function NotFoundPage() {
  return (
    <MainLayout>
      <Status status={404} message={MESSAGES.PAGE_NOT_FOUND}>
        <GoHomeButton />
      </Status>
    </MainLayout>
  );
}

import PortfolioDocument from "@/features/portfolio/PortfolioDocument";
import PortfolioDialog from "./PortfolioDialog";

export default function Page() {
  return (
    <PortfolioDialog>
      <PortfolioDocument />
    </PortfolioDialog>
  );
}

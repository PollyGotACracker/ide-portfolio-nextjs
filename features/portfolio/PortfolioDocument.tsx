import Main from "./Main";
import Projects from "./Projects";
import Experiences from "./Experiences";
import Trainings from "./Trainings";
import PinnedRepos from "./PinnedRepos";

export default function PortfolioDocument() {
  return (
    <>
      <Main scroller={false} document />
      <Experiences />
      <Projects />
      <Trainings />
      <PinnedRepos document />
    </>
  );
}

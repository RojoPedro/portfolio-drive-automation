import Hero from "@/components/sections/Hero";
import BestStuff from "@/components/sections/BestStuff";
import VerticalCarousel from "@/components/sections/VerticalCarousel";
import Footer from "@/components/sections/Footer";
import { getProjects, getTopProjects } from "@/data/projects";

export default async function Home() {
  const [projects, top] = await Promise.all([getProjects(), getTopProjects()]);

  return (
    <main className="relative w-full">
      <Hero projects={projects} />
      <BestStuff topProjects={top} />
      <VerticalCarousel projects={projects} />
      <Footer />
    </main>
  );
}

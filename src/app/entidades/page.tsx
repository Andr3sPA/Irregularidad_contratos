import { PublicSection } from "@/components/public-section";
import { publicSections } from "@/lib/public-sections";

const section = publicSections[1];
export const metadata = { title: section.title };

export default function Page() {
  return <PublicSection section={section} />;
}

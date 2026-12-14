import AboutPage from "@/components/main/About";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover our coffee house story, small-batch Arabica roasting craft, and warm cafe atmosphere.",
};

export default function page() {
  return (
    <div>
      <AboutPage />
    </div>
  );
}

import ContactPage from "@/components/main/Contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Reservations",
  description:
    "Reserve a table, inquire about private coffee tastings, or reach out to our coffee house team.",
};

export default function page() {
  return (
    <div>
      <ContactPage />
    </div>
  );
}

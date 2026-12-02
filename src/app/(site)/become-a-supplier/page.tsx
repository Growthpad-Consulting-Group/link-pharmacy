import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata = { title: "Become a supplier" };

const sections: LegalSection[] = [
  { heading: "Who we work with", body: [
    "Link Pharmacy works with manufacturers, wholesalers and distributors of medicines, health and wellbeing products, personal care and medical devices. We look for suppliers who share our commitment to quality, safety and patient care.",
  ] },
  { heading: "What we look for", body: [
    "We review every supplier against the same standards: valid licences and registrations, good manufacturing and storage practice, product quality and safety records, and reliable delivery. Products must also meet the regulations that apply in the country where they are sold.",
  ] },
  { heading: "How to apply", body: [
    "Send us your company name, the products or ranges you supply, your licence or registration details, and a contact person for your business. Our buying team will review your application and reply to let you know the next steps.",
  ] },
  { heading: "What happens next", body: [
    "If your products are a good fit, we will ask for samples, product information and any certificates we need. Suppliers we take on are asked to agree to our supplier terms before any order is placed.",
  ] },
  { heading: "Ethical sourcing", body: [
    "We expect every supplier to treat its workers fairly, follow the law and meet the standards set out in our supplier code of conduct. We may review suppliers from time to time to make sure these standards are kept.",
  ] },
];

export default function Page() {
  return (
    <LegalPage
      title="Become a supplier"
      intro="Interested in supplying products to Link Pharmacy? Tell us about your range and how it can help our customers."
      sections={sections}
    />
  );
}

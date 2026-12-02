import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata = { title: "Social responsibility" };

const sections: LegalSection[] = [
  { heading: "Caring for our communities", body: [
    "We want every neighbourhood we serve to have easy access to trusted pharmacy and health care. We support local health days, community events and health education, and we work with local partners to reach people who need extra help.",
  ] },
  { heading: "Health education", body: [
    "Our pharmacists and clinicians share practical advice on everyday health, medicines and prevention through our health blog, in-store conversations and events. We aim to make clear information easy for everyone to understand.",
  ] },
  { heading: "Responsible products", body: [
    "We choose the products we sell with care. We check that medicines and health products are licensed, and we work with suppliers who meet our standards for quality, safety and ethical sourcing.",
  ] },
  { heading: "Protecting the environment", body: [
    "We look for ways to reduce waste across our branches and clinics, including packaging, deliveries and day-to-day operations. We are working to make our practices more sustainable over time.",
  ] },
  { heading: "Our people", body: [
    "We invest in the training and wellbeing of our staff, and we aim to be a fair and inclusive employer. We encourage our team to raise concerns openly so that we can keep improving.",
  ] },
  { heading: "Get involved", body: [
    "If you have an idea for a community partnership or health event, or you would like to talk to us about our social responsibility work, contact our customer care team and tell us what you have in mind.",
  ] },
];

export default function Page() {
  return (
    <LegalPage
      title="Social responsibility"
      intro="Looking after our customers, our people and the communities we serve, every day."
      sections={sections}
    />
  );
}

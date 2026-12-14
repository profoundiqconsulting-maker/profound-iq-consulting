import { Accessibility } from "lucide-react";
import {
  LegalPageLayout,
  legalLinkClass,
  type LegalSection,
} from "@/components/LegalPageLayout";

const sections: LegalSection[] = [
  {
    id: "commitment",
    title: "Our commitment",
    summary:
      "Learning and guidance should be reachable by everyone. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at the AA level across our public website and learner journeys.",
    blocks: [
      {
        type: "paragraph",
        text: "Profound IQ Consulting builds learning, assessment, and guidance services for diverse learners, schools, and organisations. Accessibility is part of that mission: people using keyboards, screen readers, magnification, voice control, or reduced-motion settings should be able to complete the same journeys — applying, assessing, learning, paying, and contacting us — with equal ease.",
      },
      {
        type: "paragraph",
        text: "Our target standard is WCAG 2.2 level AA. We treat this statement as a living commitment: it describes both what currently works and where known limitations remain, and we update it as improvements ship.",
      },
    ],
  },
  {
    id: "measures",
    title: "What we do today",
    summary:
      "Key journeys use semantic structure, visible focus, labelled controls, a skip link, and text that survives resizing and zoom. Contact, assessment, and course forms are built to be completed by keyboard alone.",
    blocks: [
      {
        type: "list",
        items: [
          "Structure and navigation — pages use landmarks (header, main, navigation), a single main heading, logical heading order, and a \"Skip to main content\" link on public pages.",
          "Keyboard support — interactive elements are real links and buttons with visible focus indicators; dialogs such as the cookie banner trap and restore focus, and forms can be completed without a mouse.",
          "Forms and errors — every field has a visible label, required fields are identified, hints are programmatically associated, and errors are announced and moved into focus rather than indicated by colour alone.",
          "Text and contrast — body copy is set at comfortable sizes with generous line height, colours are chosen against the navy/cream palette with contrast in mind, and layouts reflow at 200% zoom and on small screens without horizontal scrolling of reading content.",
          "Images and media — meaningful images carry descriptive alternative text and decorative images are hidden from assistive technologies; icon-only controls have accessible names.",
          "Motion — animations are CSS-driven and honoured alongside prefers-reduced-motion settings where animation is used.",
        ],
      },
    ],
  },
  {
    id: "limitations",
    title: "Known limitations",
    summary:
      "Some complex outputs are not yet fully accessible: chart-heavy dashboards depend on visualisations, generated PDF reports and certificates have limited document structure, and third-party services (such as Paystack checkout) are outside our control. Accessible alternatives are available on request.",
    blocks: [
      {
        type: "list",
        items: [
          "Data visualisations — some dashboard charts (for example assessment radars and analytics summaries) convey information primarily through graphics. The underlying scores and guidance are also presented as text on the page, but a full data-table alternative is not yet available for every chart.",
          "Downloaded documents — PDF reports and certificates generated on request have basic text structure but may not meet full tagged-PDF standards. If you need a report in an accessible format, contact us and we will provide the content in an alternative form.",
          "Third-party services — payment checkout (Paystack), social platforms you share to, and linked external sites are operated by third parties and outside our accessibility control, though we choose providers with accessibility in mind.",
          "Legacy or embedded content — older documents, some embedded media, and complex interactive widgets may not yet meet WCAG 2.2 AA in full. We prioritise fixes by learner impact.",
        ],
      },
      {
        type: "paragraph",
        text: "We review this list as we test. If you encounter a barrier that is not listed here, please tell us — your report becomes part of our remediation backlog.",
      },
    ],
  },
  {
    id: "feedback",
    title: "Feedback and help",
    summary:
      "Tell us about any accessibility problem and we will work with you on an alternative way to complete your task — for example, staff-assisted assessment or reports in a different format.",
    blocks: [
      {
        type: "paragraph",
        text: "We welcome feedback on the accessibility of this website. When you contact us, it helps to describe the page or journey, what you were trying to do, the assistive technology or browser you used, and what happened. We will respond and, wherever possible, provide the information or complete the task with you in an accessible way (for example by email, phone, WhatsApp, or an alternative document format).",
      },
    ],
  },
  {
    id: "testing",
    title: "How we test and improve",
    summary:
      "We check key journeys with keyboard-only navigation and assistive-technology passes, and fix issues in priority order. This statement is reviewed at least annually or when major journeys change.",
    blocks: [
      {
        type: "list",
        items: [
          "Keyboard-only walkthroughs of primary journeys: browsing, assessment completion, course lessons and quizzes, checkout hand-off, and contact.",
          "Screen-reader and zoom/reflow checks on public pages and learner workspace, using browser accessibility tooling during development.",
          "Design-system rules — shared components for navigation, forms, dialogs, and this legal layout carry focus, labelling, and contrast behaviour so new pages inherit accessible patterns.",
        ],
      },
      {
        type: "paragraph",
        text: "Accessibility is a continuing process rather than a one-time certification, and we do not claim independent WCAG certification. This statement was prepared on the \"Last updated\" date shown above and will be revised as known limitations are resolved.",
      },
    ],
  },
];

export default function AccessibilityStatement() {
  return (
    <LegalPageLayout
      currentPath="/accessibility"
      eyebrow="Trust and transparency"
      icon={Accessibility}
      title="Accessibility Statement"
      intro="How Profound IQ Consulting makes its website and learner journeys usable for everyone — including the honest list of what is not there yet."
      summary="We aim for WCAG 2.2 AA: keyboard-friendly journeys, visible focus, labelled forms, readable text, and meaningful alternative text. Some chart-heavy dashboards, generated PDFs, and third-party services have known limitations — tell us about any barrier and we will find an accessible way through."
      lastUpdated="12 December 2026"
      sections={sections}
      contactHeading="Report an accessibility problem"
      contactIntro={
        <>
          Email{" "}
          <a href="mailto:admin@profoundiqconsulting.com" className={legalLinkClass}>
            admin@profoundiqconsulting.com
          </a>
          , WhatsApp{" "}
          <a href="https://wa.me/254727374055" className={legalLinkClass}>
            +254 727 374 055
          </a>
          , or use the{" "}
          <a href="/contact" className={legalLinkClass}>
            contact page
          </a>{" "}
          — please include the page address and what you were trying to do.
        </>
      }
    />
  );
}


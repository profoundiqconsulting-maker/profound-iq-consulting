import { ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import {
  LegalPageLayout,
  legalLinkClass,
  type LegalSection,
} from "@/components/LegalPageLayout";

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are and what this policy covers",
    summary:
      "Profound IQ Consulting (Kenya) runs this website and decides how account, learning, assessment, and payment records are used. This policy explains what we collect, why, and the choices you have.",
    blocks: [
      {
        type: "paragraph",
        text: "This Privacy Policy applies to profoundiqconsulting.com and the services offered through it: professional and pre-university courses, CareerPath and other assessments, KJSEA subject and pathway tools, psychometric testing, reports and certificates, inquiries, and newsletter communications.",
      },
      {
        type: "paragraph",
        text: "For personal data processed through these services, Profound IQ Consulting acts as the data controller. If you use this website through your school or employer, that organisation may also determine how your data is used for its own purposes.",
      },
    ],
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    summary:
      "We collect what you give us (account details, assessment answers, messages), what your learning generates (progress, quiz scores), and limited technical records needed to run and secure the site. We never ask for or store your full card details.",
    blocks: [
      {
        type: "list",
        items: [
          <>Account details — your name, email address, and profile choices when you register or subscribe to the newsletter.</>,
          <>Assessment and learning records — your responses and scores for CareerPath, KJSEA, and psychometric assessments; course lesson completion, reflections, quiz attempts, and progress.</>,
          <>Inquiries and messages — what you send through the contact form (name, email, category, message) and any follow-up correspondence, stored with a ticket reference.</>,
          <>Payment records — transaction references, amounts, stage status, and receipts needed to confirm access. Payments are processed by Paystack; we do not request or store your full card number, PIN, or other sensitive payment credentials.</>,
          <>Reports and certificates — reports you generate or download, certificate references, and verification lookups made with those references.</>,
          <>Technical and security records — sign-in sessions, security and audit logs, and first-party product analytics such as assessment starts, report downloads, and course activity (see the Cookie Policy).</>,
        ],
      },
    ],
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    summary:
      "Your information is used to provide the service you asked for — accounts, courses, assessments, reports, certificates, payments, and support — and to keep the platform secure and relevant.",
    blocks: [
      {
        type: "list",
        items: [
          "To create and secure your account, remember your progress, and deliver courses, lessons, quizzes, and staged module access.",
          "To generate the assessment reports, pathway recommendations, and certificates you request, and to suggest relevant next steps.",
          "To reconcile payments, confirm staged-payment access, issue receipts, and make paid reports or certificates available.",
          "To respond to inquiries and support requests, and to send communications you have asked for (for example newsletter confirmation and updates).",
          "To understand aggregate usage through first-party analytics, maintain security, prevent abuse, and improve our services.",
        ],
      },
      {
        type: "paragraph",
        text: "We process personal data under the Kenya Data Protection Act, 2019 — typically because processing is necessary to provide the service you requested, with your consent (for example newsletter signup or optional analytics), for our legitimate interests in running a secure learning platform, or to meet legal obligations.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    summary:
      "You pay through Paystack's secure checkout. We receive a payment reference and status — never your card number.",
    blocks: [
      {
        type: "paragraph",
        text: "Payments are processed through Paystack. Profound IQ Consulting does not request or store your full card number, PIN, or other sensitive payment credentials on this website. Transaction references and payment status may be retained to confirm access, receipts, staged course payments, and report or certificate availability. Paystack processes your payment information under its own terms and privacy policy.",
      },
    ],
  },
  {
    id: "cookies-and-similar",
    title: "Cookies and similar technologies",
    summary:
      "We use one essential sign-in cookie and browser storage for progress and drafts, plus optional first-party analytics that only run with your consent. There are no advertising trackers.",
    blocks: [
      {
        type: "paragraph",
        text: (
          <>
            Essential cookies and browser storage maintain your session, save
            assessment drafts and course progress on your device, and remember
            your privacy choices. Optional analytics help us understand
            journeys such as assessment starts and course sharing. The{" "}
            <Link href="/cookies" className={legalLinkClass}>
              Cookie Policy
            </Link>{" "}
            lists what is stored, why, and how to control it.
          </>
        ),
      },
    ],
  },
  {
    id: "sharing",
    title: "Who we share information with",
    summary:
      "We share data only with the providers needed to run the service, with people you choose to share a report or certificate with, and where the law requires it. We do not sell personal data.",
    blocks: [
      {
        type: "list",
        items: [
          "Service providers — payment processing (Paystack), email delivery, hosting, and other technical providers that process information under their own terms so we can deliver the service. We aim to disclose only what each provider needs.",
          "People and platforms you choose — when you download, email, forward, or share a report or certificate, the recipient or social platform receives what is needed for that action. Shared links and verification references can be looked up by anyone who has them, so treat them like confidential documents.",
          "Verification lookups — certificate and report references may be checked through our public verification service, which confirms recorded completion facts.",
          "Legal and safety — where disclosure is required by law, to protect users and the platform, or to establish and defend our rights.",
        ],
      },
      {
        type: "paragraph",
        text: "We do not sell personal data, and we do not use it for third-party advertising.",
      },
    ],
  },
  {
    id: "international-transfers",
    title: "Where data is processed",
    summary:
      "Some providers may process data outside Kenya. Where that happens, we rely on the provider's terms and safeguards for the transfer.",
    blocks: [
      {
        type: "paragraph",
        text: "Profound IQ Consulting is based in Kenya, but some service providers may host or process data in other countries. Where personal data is transferred internationally, we rely on contractual and technical safeguards offered by those providers and on the protections required by the Kenya Data Protection Act, 2019.",
      },
    ],
  },
  {
    id: "retention",
    title: "How long we keep information",
    summary:
      "We keep account, learning, assessment, and transaction records while you use the service and for as long as needed for records, security, and legal obligations. You may ask us to delete data where the law allows.",
    blocks: [
      {
        type: "paragraph",
        text: "We retain account, transaction, learning, assessment, and audit information for as long as reasonably necessary to provide services, maintain records, resolve disputes, protect the platform, and meet applicable obligations. You may contact us to request an account review or deletion where applicable; some transaction and security records may need to be retained for legal or fraud-prevention reasons.",
      },
    ],
  },
  {
    id: "security",
    title: "How we protect information",
    summary:
      "Sign-in sessions use httpOnly cookies, and we apply rate limiting, audit records, and access controls. Keep your password private and tell us about activity you do not recognise.",
    blocks: [
      {
        type: "list",
        items: [
          "Session controls — sign-in cookies are httpOnly, so browser scripts cannot read them, and sessions can be ended by signing out.",
          "Rate limiting, audit records, and security monitoring to protect accounts and detect misuse.",
          "Access controls so personal records are only available to authorised staff and to you through your account.",
        ],
      },
      {
        type: "paragraph",
        text: "No online service can guarantee perfect security. You are responsible for keeping your password and active sessions secure and for reporting activity you do not recognize.",
      },
    ],
  },
  {
    id: "your-rights",
    title: "Your rights and choices",
    summary:
      "You can access, correct, or delete your personal data, manage preferences in your account, and withdraw consent for optional processing. Some transaction records must be retained by law.",
    blocks: [
      {
        type: "paragraph",
        text: "Subject to applicable law, you may ask us to:",
      },
      {
        type: "list",
        items: [
          "Confirm what personal data we hold about you and provide a copy.",
          "Correct inaccurate or incomplete data.",
          "Delete your data, or restrict or object to certain processing.",
          "Withdraw consent for optional processing such as newsletter email or analytics cookies (browser storage choices are covered in the Cookie Policy).",
          "Provide data you supplied to us in a portable format, where applicable.",
        ],
      },
      {
        type: "paragraph",
        text: "You may review or update available account details, notification preferences, saved progress, and sharing choices through the platform, or send any request to the contact address below. We may need to verify your identity before acting on a request, and some transaction and security records may need to be retained.",
      },
    ],
  },
  {
    id: "children-and-learners",
    title: "School-age learners",
    summary:
      "Junior and KJSEA tools are for school-age learners. We encourage guardian or teacher involvement, and guardians may contact us about a learner's records.",
    blocks: [
      {
        type: "paragraph",
        text: "Our junior portal and KJSEA tools are designed for school-age learners, typically used alongside a parent, guardian, or teacher. Assessment levels and pathways entered there form part of the learner record on this platform. If you are a parent or guardian with questions or a request about a learner's data, contact us using the details below and we will help. Please do not submit another person's data — including a child's — unless you are authorised to do so.",
      },
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    summary:
      "When this policy changes, we post the new version here with a new date. Continued use after a change means the updated policy applies.",
    blocks: [
      {
        type: "paragraph",
        text: "We may update this Privacy Policy as our services and legal obligations change. The updated version will be posted on this page with a new \"Last updated\" date, and the version shown here is the one in effect. Where a change is material, we will highlight it on this page. Specific terms shown during a transaction, assessment, course, or organisation request may also apply.",
      },
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPageLayout
      currentPath="/privacy"
      eyebrow="Trust and transparency"
      icon={ShieldCheck}
      title="Privacy Policy"
      intro="How Profound IQ Consulting handles information across transformational learning, assessments, reports, certificates, payments, and support."
      summary="We collect only what we need to run your account, courses, assessments, and payments. Card details are handled by Paystack, analytics are first-party with no ad trackers, and you can ask us to see, correct, or delete your data at any time."
      lastUpdated="12 December 2026"
      sections={sections}
      contactIntro={
        <>
          For privacy questions, account requests, or clarification about a
          report or certificate, contact{" "}
          <a href="mailto:admin@profoundiqconsulting.com" className={legalLinkClass}>
            admin@profoundiqconsulting.com
          </a>{" "}
          or WhatsApp{" "}
          <a href="https://wa.me/254727374055" className={legalLinkClass}>
            +254 727 374 055
          </a>
          . If you are not satisfied with our response, you may also contact
          the Office of the Data Protection Commissioner (Kenya).
        </>
      }
    />
  );
}

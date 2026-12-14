import { FileText } from "lucide-react";
import { Link } from "wouter";
import {
  LegalPageLayout,
  legalLinkClass,
  type LegalSection,
} from "@/components/LegalPageLayout";

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Accepting these terms",
    summary:
      "Using this website means you agree to these Terms of Service. If you do not agree, please do not use the platform.",
    blocks: [
      {
        type: "paragraph",
        text: "These Terms of Service govern access to and use of Profound IQ Consulting's website, courses, assessments, psychometric services, reports, certificates, and support services. By creating an account, enrolling, completing an assessment, or otherwise using the platform, you agree to these terms and to our Privacy Policy and Cookie Policy.",
      },
      {
        type: "paragraph",
        text: "You must be 18 years or older to register and pay on your own behalf. School-age learners may use junior and KJSEA features with a parent, guardian, or teacher involved. If you use the platform on behalf of an organisation or learner, you confirm you are authorised to do so.",
      },
    ],
  },
  {
    id: "accounts",
    title: "Accounts and access",
    summary:
      "Keep your account details accurate and your password private. You are responsible for activity on your account; tell us promptly about anything you do not recognise.",
    blocks: [
      {
        type: "list",
        items: [
          "Provide accurate information when registering, enrolling, or submitting records such as KJSEA levels.",
          "Keep your credentials secure and do not share your account. Activity carried out through your account is treated as yours.",
          "Some features require registration or authenticated access. We may limit or suspend access where needed to protect users, services, or platform integrity.",
        ],
      },
    ],
  },
  {
    id: "courses",
    title: "Courses and learning materials",
    summary:
      "Course pages describe structure, pricing, payment stages, and completion requirements before you enrol. Materials are for your personal learning — please do not copy or redistribute them.",
    blocks: [
      {
        type: "paragraph",
        text: "Course pages describe the learning experience, structure, pricing, payment stages, and completion requirements. Some courses use staged payments: each stage unlocks a group of modules, and access to later modules depends on the required stage being paid (or the course being free or fully paid).",
      },
      {
        type: "paragraph",
        text: "Course materials are provided for personal learning and professional development and remain our intellectual property or that of our licensors. You may not copy, resell, redistribute, or present platform materials as your own without written permission.",
      },
    ],
  },
  {
    id: "assessments",
    title: "Assessments, psychometrics, and reports",
    summary:
      "Our assessments support reflection, guidance, and development conversations. They are not medical, clinical, legal, financial, or employment determinations.",
    blocks: [
      {
        type: "paragraph",
        text: "Assessment and psychometric outputs — including CareerPath profiles, KJSEA pathway guidance, and leadership reports — are designed to support reflection, learning, coaching, and development conversations. They are based on the responses you provide and are not medical, legal, financial, employment, or other professional determinations, and should not be treated as a substitute for qualified advice or independent judgment by you, your school, or your organisation.",
      },
    ],
  },
  {
    id: "certificates",
    title: "Certificates and verification",
    summary:
      "Certificates are issued only when the stated lesson, quiz, payment, and completion conditions are met. A certificate confirms recorded completion — it does not guarantee a job, promotion, or admission.",
    blocks: [
      {
        type: "paragraph",
        text: "Completion certificates are issued only when the stated course, assessment, payment, and completion conditions are satisfied. Certificate references may be checked through the public verification service. A certificate confirms the recorded completion criteria; it does not guarantee employment, promotion, admission, or a particular outcome. We may correct or revoke a certificate issued in error or through misuse.",
      },
    ],
  },
  {
    id: "payments",
    title: "Prices, payments, and refunds",
    summary:
      "Prices and payment stages are shown before checkout and payments are processed by Paystack. For refunds, contact us with your transaction reference and we will review your request.",
    blocks: [
      {
        type: "paragraph",
        text: "Prices and payment stages are shown before checkout. Payments are processed by Paystack, and access or report availability may depend on successful payment verification. Any refund or cancellation request should be directed to Profound IQ Consulting with the relevant transaction reference so it can be reviewed under the applicable purchase terms and the law. Approved refunds are returned through the original payment method where possible.",
      },
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    summary:
      "Use the platform lawfully and honestly. Misuse — including impersonation, credential sharing, automated abuse, or interfering with security — may lead to suspension.",
    blocks: [
      {
        type: "list",
        items: [
          "Do not use the platform unlawfully, fraudulently, or to mislead others about your identity, qualifications, scores, or completion status.",
          "Do not share accounts or credentials, attempt unauthorised access, probe or overload our systems, or use automated tools to abuse the service or circumvent payment and access controls.",
          "Do not upload or submit content that is unlawful, infringes others' rights, or contains confidential information you are not authorised to share.",
          "We may investigate suspected misuse and limit, suspend, or terminate access where needed to protect users, services, or platform integrity.",
        ],
      },
    ],
  },
  {
    id: "user-content",
    title: "Content you submit",
    summary:
      "You keep rights in what you submit, and give us permission to store and process it to deliver the service. Only submit data you are authorised to share.",
    blocks: [
      {
        type: "paragraph",
        text: "If you submit notes, inquiries, reflections, KJSEA levels, or other content, you retain your underlying rights while granting the permissions needed to store, display, process, and deliver the requested service. Do not submit confidential information — yours or anyone else's, including a child's — that you are not authorized to share.",
      },
    ],
  },
  {
    id: "sharing",
    title: "Sharing and organisations",
    summary:
      "When you share a report or certificate, you choose the recipient and are responsible for making sure the purpose and recipient are appropriate.",
    blocks: [
      {
        type: "paragraph",
        text: "When you email, forward, or share a report or certificate, you direct us to make the requested information available to the selected recipient or platform. You are responsible for confirming that the recipient and purpose are appropriate and that you have authority to share the information. If you access the platform through a school or employer, that organisation may also receive reports or progress information connected to your participation.",
      },
    ],
  },
  {
    id: "availability",
    title: "Availability and changes",
    summary:
      "We work to keep the platform useful and secure, but features and content may change. The date on this page shows the current version of these terms.",
    blocks: [
      {
        type: "paragraph",
        text: "We aim to keep the platform useful and secure, but features, schedules, course content, integrations, and availability may change, and maintenance or service interruptions may occur. We may update these terms as the service develops. The updated version will be posted on this page with a new \"Last updated\" date; continued use after a change means the updated terms apply.",
      },
    ],
  },
  {
    id: "liability",
    title: "Liability",
    summary:
      "Guidance outputs are informational. To the extent permitted by Kenyan law, we are not liable for decisions made based on assessment results — but nothing in these terms excludes liability that cannot be excluded by law.",
    blocks: [
      {
        type: "paragraph",
        text: "To the maximum extent permitted by applicable law, Profound IQ Consulting is not liable for decisions, outcomes, or losses arising from reliance on assessments, reports, pathway guidance, or course content. Nothing in these terms excludes or limits liability for fraud, gross negligence, death, or personal injury caused by negligence, or any other liability that cannot lawfully be excluded or limited under Kenyan law.",
      },
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    summary:
      "These terms are governed by the laws of Kenya. Please contact us first about any dispute so we can try to resolve it together.",
    blocks: [
      {
        type: "paragraph",
        text: (
          <>
            These terms are governed by the laws of Kenya. If a dispute
            arises, please contact us first using the details below so we can
            attempt to resolve it. For information about how your data is
            handled, read our{" "}
            <Link href="/privacy" className={legalLinkClass}>
              Privacy Policy
            </Link>
            .
          </>
        ),
      },
    ],
  },
];

export default function TermsOfService() {
  return (
    <LegalPageLayout
      currentPath="/terms"
      eyebrow="Service terms"
      icon={FileText}
      title="Terms of Service"
      intro="The terms that govern access to Profound IQ Consulting's courses, assessments, reports, certificates, payments, and support services."
      summary="Use the platform lawfully, keep your account secure, and treat assessments as guidance rather than professional determinations. Prices and payment stages are shown before you pay, certificates confirm recorded completion only, and questions about a transaction should include its reference."
      lastUpdated="12 December 2026"
      sections={sections}
      contactIntro={
        <>
          Questions about these terms, a transaction, a course, or an account
          can be sent to{" "}
          <a href="mailto:admin@profoundiqconsulting.com" className={legalLinkClass}>
            admin@profoundiqconsulting.com
          </a>{" "}
          or WhatsApp{" "}
          <a href="https://wa.me/254727374055" className={legalLinkClass}>
            +254 727 374 055
          </a>
          . We will use the information provided to review and respond to the
          request.
        </>
      }
    />
  );
}


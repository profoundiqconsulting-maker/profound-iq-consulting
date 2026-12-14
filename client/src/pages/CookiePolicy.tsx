import { Cookie } from "lucide-react";
import { Link } from "wouter";
import {
  LegalPageLayout,
  legalLinkClass,
  type LegalSection,
} from "@/components/LegalPageLayout";

const sections: LegalSection[] = [
  {
    id: "what-we-store",
    title: "Cookies and browser storage, in plain terms",
    summary:
      "Cookies are small files a website saves in your browser; local storage works similarly. We use them to keep you signed in, save your progress, and — only with your consent — run first-party analytics. There are no advertising trackers.",
    blocks: [
      {
        type: "paragraph",
        text: "This policy covers the cookies and similar browser storage used on profoundiqconsulting.com. \"Cookies\" below includes HTTP cookies and equivalent technologies such as local storage, which several of our features use to remember progress on your device.",
      },
      {
        type: "list",
        items: [
          "Essential storage keeps the site working — your sign-in session, assessment drafts, course progress, and your privacy choices. It is always active because core features depend on it.",
          "Analytics storage is optional and first-party. With your consent it helps us understand aggregate journeys — for example assessment starts, report downloads, course sharing, and payment completions — so we can improve the learning experience.",
          "We do not use advertising cookies, cross-site tracking pixels, or data brokers, and we never sell information collected through cookies or storage.",
        ],
      },
    ],
  },
  {
    id: "your-choice",
    title: "Your choice",
    summary:
      "When you first visit, a banner lets you accept all storage or customise analytics on or off. Essential storage always stays on because sign-in and saved progress need it. You can change your mind by clearing this site's storage and reloading.",
    blocks: [
      {
        type: "paragraph",
        text: "On your first visit you will see a privacy choices banner. You can accept everything, or customise: essential cookies are always active, and the analytics switch is yours to turn on or off. Your choice is saved on your device and respected on later visits.",
      },
      {
        type: "paragraph",
        text: "To choose again, clear this site's cookies and site data in your browser settings, then reload the page — the banner will appear again. You can also block or delete cookies in your browser at any time, but blocking essential storage may sign you out and prevent drafts and progress from being saved on that device.",
      },
    ],
  },
  {
    id: "essential-cookies",
    title: "Essential cookies and storage",
    summary:
      "These keep you signed in securely (httpOnly session cookie), remember your privacy choices, and save work-in-progress on your device. They cannot be switched off without breaking core features.",
    blocks: [
      {
        type: "table",
        caption: "Essential cookies and storage used on this website",
        headers: ["Name", "Purpose", "Type and duration"],
        rows: [
          [
            <code key="n1" className="font-semibold">app_session_id</code>,
            "Sign-in session cookie. Keeps you signed in across pages and confirms your identity to secure account features.",
            "HTTP cookie · First-party · httpOnly (scripts cannot read it) · Secure and SameSite=None on HTTPS · Up to 1 year, ending sooner when you sign out",
          ],
          [
            <code key="n2" className="font-semibold">profound-iq-cookie-consent</code>,
            "Remembers your banner choice (essential on; analytics on or off) so we do not ask on every visit.",
            "Local storage · First-party · Until you clear site data",
          ],
          [
            <code key="n3" className="font-semibold">piq-assessment-draft</code>,
            "Saves an in-progress assessment or CareerPath draft on your device so a refresh or interruption does not lose your answers.",
            "Local storage · First-party · Until the assessment is submitted, cleared, or site data is cleared",
          ],
          [
            <code key="n4" className="font-semibold">piq-course-progress-…</code>,
            "Remembers course progress details (such as completed lessons and quiz scores) on your device while you learn.",
            "Local storage · First-party · Until course completion, clearing on the device, or site data is cleared",
          ],
          [
            <code key="n5" className="font-semibold">careerpath-assessment, piq-active-portal, piq-recent-searches</code>,
            "Small convenience records: a saved CareerPath attempt, the portal you last used, and your recent header searches.",
            "Local storage · First-party · Until replaced, cleared, or site data is cleared",
          ],
        ],
      },
      {
        type: "paragraph",
        text: "Because essential storage powers sign-in and saved progress, the site cannot fully function with it disabled. If you block it, you may be signed out repeatedly and lose unsaved drafts on that device.",
      },
    ],
  },
  {
    id: "analytics",
    title: "Optional analytics",
    summary:
      "With your consent we record first-party events (such as assessment starts and report downloads) on our own systems to improve the platform. No ad networks are involved.",
    blocks: [
      {
        type: "paragraph",
        text: "When analytics consent is on, we record product events on our own servers — for example assessment starts and completions, payment completions, report downloads, course activity, and voluntary sharing events — to understand how journeys perform and where learners get stuck. These records are aggregated for product improvement and are not sold or shared with advertisers.",
      },
      {
        type: "paragraph",
        text: "If you turn analytics off in the banner, we store that choice and do not run optional analytics for that browser. Essential security and transaction records (such as sign-in and payment verification logs) still apply because they are required to operate your account safely; see the Privacy Policy for details.",
      },
    ],
  },
  {
    id: "third-parties",
    title: "Third-party cookies",
    summary:
      "Our own pages set no third-party tracking cookies. When you pay with Paystack or follow an external link, that provider's own cookies may apply under its policy.",
    blocks: [
      {
        type: "list",
        items: [
          "Payments — checkout is handled by Paystack, which may set its own cookies during payment under its own terms and privacy policy.",
          "External links — when you choose to share to a social platform or open a link such as WhatsApp, you leave our website and that service's cookies and policies apply.",
          "Downloads — files such as PDF reports and certificates are generated by us and downloaded directly; downloading does not involve third-party trackers.",
        ],
      },
    ],
  },
  {
    id: "managing",
    title: "Managing cookies in your browser",
    summary:
      "Every major browser lets you view, block, or delete cookies and site data. Blocking essential storage may affect sign-in and saved progress.",
    blocks: [
      {
        type: "list",
        items: [
          "View and delete — open your browser's privacy or security settings, choose cookies/site data for this site, and remove individual entries or all of them.",
          "Block — most browsers can block all cookies or third-party cookies only. Expect sign-in and progress-saving features to stop working if essential storage is blocked.",
          "Private browsing — incognito/private windows discard storage when closed, which also discards assessment drafts and progress saved only on that device.",
        ],
      },
      {
        type: "paragraph",
        text: (
          <>
            For how we handle the personal data behind these technologies, see
            our{" "}
            <Link href="/privacy" className={legalLinkClass}>
              Privacy Policy
            </Link>
            .
          </>
        ),
      },
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    summary:
      "If we change what is stored or how choices work, we update this page and its date. The banner will reflect any new optional categories.",
    blocks: [
      {
        type: "paragraph",
        text: "We may update this Cookie Policy when storage practices change. The updated version will be posted here with a new \"Last updated\" date. If we introduce new optional categories, we will ask for your consent for them through the banner before enabling them.",
      },
    ],
  },
];

export default function CookiePolicy() {
  return (
    <LegalPageLayout
      currentPath="/cookies"
      eyebrow="Trust and transparency"
      icon={Cookie}
      title="Cookie Policy"
      intro="What cookies and browser storage Profound IQ Consulting uses, why, and how you stay in control — written in plain language."
      summary="Essential storage keeps you signed in and saves your progress; optional first-party analytics run only with your consent. There are no advertising trackers, and you can revisit your choice any time by clearing this site's storage."
      lastUpdated="12 December 2026"
      sections={sections}
      contactIntro={
        <>
          Questions about this policy or your stored choices can be sent to{" "}
          <a href="mailto:admin@profoundiqconsulting.com" className={legalLinkClass}>
            admin@profoundiqconsulting.com
          </a>{" "}
          or WhatsApp{" "}
          <a href="https://wa.me/254727374055" className={legalLinkClass}>
            +254 727 374 055
          </a>
          .
        </>
      }
    />
  );
}


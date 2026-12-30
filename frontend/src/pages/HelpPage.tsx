import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle, FileText, Search } from "lucide-react";

import { AlertBanner } from "../components/ui/AlertBanner";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";

type HelpTopic = "ALL" | "Scheme Eligibility" | "Documents" | "Application Process" | "Technical Issues";

const POPULAR_TOPICS: HelpTopic[] = [
  "ALL",
  "Scheme Eligibility",
  "Documents",
  "Application Process",
  "Technical Issues",
];

const FAQS: { topic: Exclude<HelpTopic, "ALL">; question: string; answer: string }[] = [
  {
    topic: "Application Process",
    question: "Is NagrikSetu an official government website?",
    answer:
      "No. NagrikSetu is an independent informational preparation guide and is not affiliated with or endorsed by the Government of India or Government of Maharashtra.",
  },
  {
    topic: "Application Process",
    question: "Can I submit an official scheme application here?",
    answer:
      "No. NagrikSetu helps you understand eligibility conditions and prepare documents. Official applications must be submitted on the official government portal linked on each scheme page.",
  },
  {
    topic: "Scheme Eligibility",
    question: "What if I do not know my exact household income or details?",
    answer:
      "Select \"I don't know\". NagrikSetu never replaces missing details with guesses or zero; those criteria remain marked as needing more detail.",
  },
  {
    topic: "Documents",
    question: "How do document prerequisites work?",
    answer:
      "On the Document Checklist page, expand \"Learn how to get them\" to see which certificate must be obtained first and its issuing authority (where cited by an official source).",
  },
  {
    topic: "Technical Issues",
    question: "Should I enter Aadhaar numbers, bank account numbers, or OTPs?",
    answer:
      "Never enter Aadhaar, PAN, bank account numbers, passwords, or OTPs. NagrikSetu never asks for or stores real identity or banking credentials.",
  },
];

export function HelpPage() {
  const [activeTopic, setActiveTopic] = useState<HelpTopic>("ALL");
  const visibleFaqs =
    activeTopic === "ALL" ? FAQS : FAQS.filter((item) => item.topic === activeTopic);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Help & Support", to: "/help" },
        ]}
      />

      {/* Light Header Banner matching Panel 9 */}
      <header className="bg-[#EEF4F8] border border-[#E2E8F0] rounded-md px-6 py-7 sm:px-8 sm:py-8 relative overflow-hidden">
        <div className="relative z-10 space-y-1 max-w-2xl">
          <h1 id="page-title" tabIndex={-1} className="text-2xl sm:text-3xl font-bold text-[#18344F] m-0">
            Help &amp; Support
          </h1>
          <p className="text-sm sm:text-base text-[#334155] m-0">
            We&apos;re here to help you understand scheme criteria and required documents.
          </p>
        </div>

        {/* Subtle geometric architectural silhouette accent matching Panel 9 */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 90"
          className="hidden sm:block absolute right-6 bottom-0 w-44 h-20 text-[#CBD5E1] opacity-60 pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M10 88V46h28v42M38 36h18v52M56 26h108v62M72 26V14l38-10 38 10v12M86 88V58a24 24 0 0 1 48 0v30M164 40h22v48M186 52h24v36" />
        </svg>
      </header>

      <Link to="/demo" className="inline-flex items-center gap-2 text-sm font-semibold text-[#146C3B] underline">
        Try a synthetic demo case <ArrowRight className="size-4" aria-hidden />
      </Link>

      {/* Support entry points */}
      <section aria-label="Support options" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-md shadow-xs p-5 text-center space-y-1.5">
          <span className="inline-flex w-10 h-10 items-center justify-center rounded-full bg-[#EDF5FB] text-[#18344F] mx-auto">
            <Search className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-[#18344F] m-0">Scheme search</h2>
          <Link to="/schemes" className="text-sm font-semibold text-[#146C3B] underline">Browse the catalogue</Link>
          <p className="text-xs text-[#5B6875] m-0">Find an entry and its official source.</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-md shadow-xs p-5 text-center space-y-1.5">
          <span className="inline-flex w-10 h-10 items-center justify-center rounded-full bg-[#EDF5FB] text-[#1E4E79] mx-auto">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-[#18344F] m-0">Document checklist</h2>
          <Link to="/documents" className="text-sm font-semibold text-[#146C3B] underline">See what to prepare</Link>
          <p className="text-xs text-[#5B6875] m-0">Review documents and the issuing offices.</p>
        </div>

        <a
          href="#faq-section"
          className="bg-white border border-[#E2E8F0] hover:border-[#168447] rounded-md shadow-xs p-5 text-center space-y-1.5 no-underline transition-colors block"
        >
          <span className="inline-flex w-10 h-10 items-center justify-center rounded-full bg-[#ECF7F1] text-[#168447] mx-auto">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-bold text-[#18344F] m-0">FAQs</h2>
          <p className="text-xs sm:text-sm text-[#5B6875] m-0">Find answers to common questions</p>
        </a>
      </section>

      {/* Popular Topics Filter Pills matching Panel 9 */}
      <section aria-labelledby="popular-topics-heading" className="space-y-3">
        <h2 id="popular-topics-heading" className="text-base font-bold text-[#18344F] m-0">
          Popular Topics
        </h2>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TOPICS.map((topic) => {
            const active = activeTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTopic(topic)}
                className={`px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full border cursor-pointer transition-colors ${
                  active
                    ? "bg-[#18344F] text-white border-[#18344F]"
                    : "bg-white text-[#18344F] border-[#CBD5E1] hover:border-[#18344F]"
                }`}
              >
                {topic === "ALL" ? "All Topics" : topic}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered FAQ Accordion */}
      <section id="faq-section" aria-labelledby="faq-heading" className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
        <h2 id="faq-heading" className="text-lg font-bold text-[#18344F] px-5 py-4 m-0 border-b border-[#E2E8F0]">
          Frequently Asked Questions {activeTopic !== "ALL" ? `· ${activeTopic}` : ""}
        </h2>
        <div className="divide-y divide-[#E2E8F0] ns-faq">
          {visibleFaqs.map((faq) => (
            <details key={faq.question} className="group px-5 py-4">
              <summary className="flex items-center justify-between gap-3 text-sm font-semibold text-[#18344F]">
                <span>{faq.question}</span>
                <span aria-hidden="true" className="text-lg leading-none text-[#168447] group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-sm text-[#5B6875] mt-2 mb-0 leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <AlertBanner variant="info" title="Independent information service">
        NagrikSetu is not affiliated with or endorsed by the Government of India or Government of Maharashtra. It does
        not approve benefits or submit official applications.
      </AlertBanner>

      <div className="flex justify-end">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-11 bg-[#168447] hover:bg-[#116B3A] text-white text-sm font-semibold rounded-sm no-underline"
        >
          <span>Start finding schemes</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

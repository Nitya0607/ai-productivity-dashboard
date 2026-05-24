import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Prodify.',
};

export default function PrivacyPage() {
  return (
    <article className="space-y-6">
      <header className="space-y-2 border-b border-slate-100 pb-4">
        <h1 className="text-[22px] font-medium text-slate-900 tracking-tight leading-none">
          Privacy Policy
        </h1>
        <p className="text-[12px] text-slate-400 font-medium uppercase tracking-wider">
          Last Updated: May 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">1. Information We Collect</h2>
        <p>
          To deliver our productivity dashboard features, we collect and store the following data inside a secure PostgreSQL database hosted on Supabase:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Account credentials: your email address and display name (provided during sign-up).</li>
          <li>Productivity items: task titles, descriptions, due dates, priority tags, and completion timestamps.</li>
          <li>Habit charts: habit names, chosen icons, weekday target arrays, streaking logs, and calendar entries.</li>
          <li>Reflections: journal entry text and word counts.</li>
          <li>AI summaries: generated morning briefings and AI mood analysis metrics.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900 border-l-2 border-indigo-500 pl-3 bg-slate-50 p-3 rounded-r-[6px]">
          2. Sharing Data with Third Parties (Google Gemini API)
        </h2>
        <p className="font-normal text-slate-700">
          We leverage Google's Gemini API to compute summaries, mood sentiment, task suggestions, and priority coaching. When you trigger these features, task titles and written journal text are sent to the Gemini API. 
        </p>
        <p>
          To maintain strict privacy, <strong>we never transmit your email, display name, or any personal account identifiers</strong> to Google. Content is sent strictly identified by an anonymous database user UUID only.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">3. Data Retention and Erasure</h2>
        <p>
          We respect your right to be forgotten. If you delete your account under the Settings menu:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>All associated database rows (tasks, habits, journals, entries) are cascaded and deleted immediately.</li>
          <li>Your core user registration is wiped from the Supabase auth schema.</li>
          <li>Any background server cache and log variables are permanently purged within 30 days of account deletion.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">4. Your Privacy Rights</h2>
        <p>
          You retain complete ownership and control of your productivity data. You have the right to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Access & View</strong>: View all stored records directly on your dashboard.</li>
          <li><strong>Export</strong>: Download a complete JSON file archive of your entire account history under the Data menu.</li>
          <li><strong>Delete</strong>: Purge your entire profile and database presence permanently at any time.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">5. Cookies and Trackers</h2>
        <p>
          We employ exactly one first-party session cookie set by Supabase for authentication purposes. This cookie is strictly configured with the <strong>HttpOnly</strong> and <strong>SameSite=Lax</strong> directives to block cross-site scripting (XSS) and cross-site request forgery (CSRF) attempts. 
        </p>
        <p>
          We do not use any third-party marketing, analytics, or behavioral tracking cookies.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">6. Privacy Contacts</h2>
        <p>
          For privacy inquiries or technical questions regarding your rights, please reach out to us at{' '}
          <a href="mailto:privacy@prodify.app" className="text-indigo-600 hover:underline">
            privacy@prodify.app
          </a>.
        </p>
      </section>
    </article>
  );
}

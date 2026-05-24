import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for Prodify.',
};

export default function TermsPage() {
  return (
    <article className="space-y-6">
      <header className="space-y-2 border-b border-slate-100 pb-4">
        <h1 className="text-[22px] font-medium text-slate-900 tracking-tight leading-none">
          Terms of Service
        </h1>
        <p className="text-[12px] text-slate-400 font-medium uppercase tracking-wider">
          Last Updated: May 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">1. Service Description</h2>
        <p>
          Prodify is an AI-powered personal productivity dashboard designed to help you manage tasks, track habits, and log daily journal reflections. AI capabilities such as daily briefings, task suggestions, mood insights, and focus recommendations are powered by advanced machine learning models.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">2. Acceptable Use Policy</h2>
        <p>
          By creating an account, you agree to use Prodify solely for personal, lawful productivity management. You must not:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Engage in illegal activities or upload any content that violates applicable local, state, national, or international laws.</li>
          <li>Abuse, spam, or attempt to manipulate the daily AI features, API calls, or rate limits.</li>
          <li>Upload or submit automated, scripted, or malicious inputs engineered to compromise or reverse-engineer the dashboard services.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900 border-l-2 border-indigo-500 pl-3 bg-slate-50 p-3 rounded-r-[6px]">
          3. AI Processing Consent & Disclosure
        </h2>
        <p className="font-normal text-slate-700">
          Your task titles, descriptions, and written journal content are transmitted to the Google Gemini API to enable our core AI-powered widgets. By enabling or requesting AI briefings, focus recommendations, journal reflections, or task suggestions, <strong>you explicitly consent to this processing and data transmission.</strong>
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">4. Data Storage & Security</h2>
        <p>
          Your dashboard inputs, habit completion tables, streaks, and journaling history are stored securely in a dedicated Supabase PostgreSQL database. The application employs row-level security (RLS) policies to isolate your data.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">5. Account Suspension & Termination</h2>
        <p>
          We reserve the right to suspend or permanently delete accounts that violate these Terms of Service, abuse AI features, or engage in suspicious API utilization patterns, without prior warning or liability.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">6. AI Limitations & Disclaimer</h2>
        <p>
          Prodify provides AI-generated suggestions, prioritization logic, and sentiment reflections. <strong>AI outputs may be inaccurate, hallucinated, or incomplete.</strong> These features do not constitute professional mental health, career, financial, or medical advice.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-[15px] font-medium text-slate-900">7. Governing Law</h2>
        <p>
          These Terms of Service are governed by and construed in accordance with the laws of <strong>India</strong>. Any legal disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts located in India.
        </p>
      </section>
    </article>
  );
}

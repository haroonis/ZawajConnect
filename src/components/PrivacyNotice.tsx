import React from 'react';
import { SITE } from '../site';

const H: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="text-lg font-bold text-emerald-950 mt-8 mb-2">{children}</h2>
);

const PrivacyNotice: React.FC = () => (
  <article className="max-w-3xl mx-auto bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 text-sm sm:text-base text-stone-700 leading-relaxed">
    <h1 className="text-2xl sm:text-3xl font-bold text-emerald-950 mb-2">Privacy notice</h1>
    <p className="text-stone-500 text-sm">How {SITE.businessName} uses your personal information.</p>

    <H>Who we are</H>
    <p>
      {SITE.businessName} is the data controller for the details you give us. Contact us at{' '}
      <a className="text-emerald-700 underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
      {SITE.icoRegistration && <> ICO registration number: {SITE.icoRegistration}.</>}
    </p>

    <H>What we collect</H>
    <p>Your name, age, gender, email address, city and country, marital status, your bio, your partner preferences, your chosen plan and consultation time. We also collect your <strong>religious beliefs</strong> (sect and level of practice). This is “special category” data under UK GDPR.</p>

    <H>Why, and our lawful basis</H>
    <p>We use your details to hold your consultation and to find and introduce suitable matches. Our lawful bases are <strong>contract</strong> (providing the service you asked for) and, for your religious beliefs, your <strong>explicit consent</strong> (UK GDPR Article 9(2)(a)), which you give when you apply. You can withdraw consent at any time by emailing us; we will then delete your application.</p>

    <H>Who can see it</H>
    <p>Only our matchmaking team. We never publish your profile or share it with another member without your agreement. We do not sell your data.</p>
    <p>Your data is stored by our hosting provider, Cloudflare, in a database restricted to the European Union. If you use the optional “inspiration” button for your bio, the keywords you type are sent to Google (Gemini) to create a draft; do not include anything you would not want shared.</p>

    <H>How long we keep it</H>
    <p>For as long as your plan is active, and then for up to 12 months in case you return, unless you ask us to delete it sooner. Your password is stored only as a secure one-way hash.</p>

    <H>Your rights</H>
    <p>You can ask to see, correct, export or delete your data, or object to how we use it. Email us and we will reply within one month. If you are unhappy, you can complain to the Information Commissioner’s Office (ico.org.uk).</p>
  </article>
);

export default PrivacyNotice;

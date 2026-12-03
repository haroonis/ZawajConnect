import React from 'react';
import { SiteFooter, SiteNav } from '../components/Layout';
import { SITE } from '../site';

const H: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="text-[28px] mt-10 mb-2">{children}</h2>;

const Privacy: React.FC = () => (
  <>
    <SiteNav />
    <main className="max-w-[720px] mx-auto px-6 py-14 text-[17px] leading-relaxed">
      <p className="kicker mb-2">Privacy notice</p>
      <h1 className="text-[clamp(38px,5vw,52px)] mb-4">How we look after your information</h1>
      <p className="text-soft">Your trust matters more to us than anything. This notice explains what we collect, why, and the choices you have.</p>
      <H>Who we are</H>
      <p>{SITE.name} is the data controller for the details you give us. Contact us at <a className="link" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.{SITE.icoRegistration && <> ICO registration number: {SITE.icoRegistration}.</>}</p>
      <H>What we collect</H>
      <p>Your name, age, gender, email address, phone number if you give it, town or city and country, marital history, who in your family you would like involved, your introduction in your own words, what you hope for in a spouse, your chosen service and consultation time. We also collect your <strong className="font-medium">religious beliefs</strong> (tradition and practice), which is “special category” data under UK GDPR.</p>
      <H>Why, and our lawful basis</H>
      <p>We use your details to hold your consultation and to find, and introduce you to, suitable families. Our lawful bases are <strong className="font-medium">contract</strong> (providing the service you ask for) and, for your religious beliefs, your <strong className="font-medium">explicit consent</strong> (UK GDPR Article 9(2)(a)), which you give when you apply. You can withdraw consent at any time by emailing us, and we will delete your application.</p>
      <H>Who can see it</H>
      <p>Only our matchmaking team. We never publish your profile. We share details with another family only when you have agreed to an introduction, and only what you agree to share. We do not sell your data.</p>
      <p className="mt-3">Your details are stored by our hosting provider, Cloudflare, in a database restricted to the European Union. If you use the optional “inspiration” feature for your introduction, the keywords you type are sent to Google (Gemini) to create a draft; please do not include anything you would not want shared.</p>
      <p className="mt-3">While you apply, your answers (but never your password) are saved in your own browser so you can return to them. They are cleared once you send your application.</p>
      <H>How long we keep it</H>
      <p>For as long as your service is active, and then for up to 12 months in case you return, unless you ask us to delete it sooner. Your password is stored only in a protected, one-way form.</p>
      <H>Your rights</H>
      <p>You can ask to see, correct, export or delete your data, or object to how we use it. Email us and we will reply within one month. If you are unhappy with how we have handled your information, you can complain to the Information Commissioner’s Office at ico.org.uk.</p>
    </main>
    <SiteFooter />
  </>
);

export default Privacy;

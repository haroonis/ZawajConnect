import React from 'react';
import { PLANS } from '../../shared/plans';
import { Ornament, Room } from '../components/Art';
import { SiteFooter, SiteNav } from '../components/Layout';
import { go } from '../router';
import { SITE } from '../site';

const Begin: React.FC<{ label?: string }> = ({ label = 'Begin a private application' }) => (
  <a href="/apply" onClick={(e) => { e.preventDefault(); go('/apply'); }} className="btn">{label}</a>
);

const STEPS = [
  ['I', 'A private application', 'Share your story in confidence, at your own pace. Nothing is ever published or shown to other members.'],
  ['II', 'A personal consultation', 'A private video call with our matchmaker, with your parents or wali present if you wish.'],
  ['III', 'Families meet at home', 'When we find a suitable match, we introduce the families and help arrange the first meeting at home.'],
];

const PROMISES = [
  ['Complete discretion', 'No public profiles and no browsing. Only our team sees your details.'],
  ['Family at the heart', 'Parents and guardians are welcome at every stage, as you wish.'],
  ['Considered introductions', 'A few well-chosen matches, never a list of strangers.'],
];

const FAQ = [
  ['Who is Zawaj Connect for?', 'Muslim men and women aged 18 and over who are seeking marriage, and families who want to help them. We are based in the UK.'],
  ['Is my information private?', 'Yes. Your details are seen only by our matchmaking team and are never published. We share your profile with another family only when you agree to an introduction. You can ask us to delete your application at any time.'],
  ['Can my parents or wali be involved?', 'Yes, and we encourage it. You choose who is involved when you apply, and they are welcome at your consultation and at every introduction.'],
  ['When do I pay?', 'Nothing is payable when you apply. After your consultation, if you would like to go ahead, we send a private invoice for the service you choose.'],
  ['What happens at the consultation?', 'A relaxed, private video call of about 45 minutes. We get to know you, your values and what you hope for in a spouse, and answer any questions you or your family have.'],
  ['How are families introduced?', 'We speak to both families first, share only what each agrees to, and then help arrange a first meeting at home, so it is comfortable and properly chaperoned.'],
];

const Home: React.FC = () => (
  <>
    <SiteNav />
    <main>
      <section className="max-w-[1180px] mx-auto px-[max(5vw,20px)] pt-10 pb-16 md:pt-20 md:pb-24 grid gap-10 md:grid-cols-[1.05fr_.95fr] md:items-center">
        <div>
          <h1 className="text-[clamp(44px,6.4vw,78px)]">
            Introductions made <em className="text-brass">at home,</em> among family.
          </h1>
          <p className="text-[19px] text-soft max-w-[44ch] mt-6 mb-9">
            A private matchmaking service for Muslim families. We take the time to know you and your family, then arrange
            discreet introductions to be continued where they belong: at home, with the people who love you.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Begin />
            <a href="#approach" className="link">How we work</a>
          </div>
        </div>
        <Room className="w-full max-w-[520px] justify-self-center" />
      </section>

      <section className="bg-deep text-on-deep text-center px-6 py-16">
        <Ornament className="w-16 h-3.5 mx-auto mb-6 text-brass-light" />
        <p className="font-display italic font-medium text-[clamp(24px,3vw,34px)] leading-snug max-w-[30ch] mx-auto mb-3">
          “And He placed between you affection and mercy.”
        </p>
        <p className="text-[14px] tracking-[.08em] text-brass-light">QUR’AN 30:21</p>
      </section>

      <section id="approach" className="max-w-[1180px] mx-auto px-[max(5vw,20px)] py-20 scroll-mt-4">
        <h2 className="text-[clamp(34px,4vw,48px)] mb-3">Our approach</h2>
        <p className="text-soft max-w-[52ch] mb-12">Unhurried, discreet and personal. Every introduction is considered, and families are part of the journey from the start.</p>
        <ol className="grid md:grid-cols-3 border-t border-line">
          {STEPS.map(([n, t, d], i) => (
            <li key={n} className={`py-8 border-b border-line md:border-b-0 md:px-8 ${i === 0 ? 'md:pl-0' : ''} ${i < 2 ? 'md:border-r' : ''}`}>
              <span className="font-display text-[42px] leading-none text-brass">{n}</span>
              <h3 className="text-[28px] mt-3 mb-2">{t}</h3>
              <p className="text-soft">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-paper2 px-[max(5vw,20px)] py-14">
        <div className="max-w-[1180px] mx-auto grid gap-7 md:grid-cols-3">
          {PROMISES.map(([t, d]) => (
            <div key={t} className="border-l border-brass pl-5">
              <h3 className="text-[24px] mb-1">{t}</h3>
              <p className="text-soft text-[16px]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="services" className="max-w-[1180px] mx-auto px-[max(5vw,20px)] py-20 scroll-mt-4">
        <h2 className="text-[clamp(34px,4vw,48px)] mb-3">Services</h2>
        <p className="text-soft max-w-[56ch] mb-12">A single fee for the length of your service. Nothing is payable when you apply: we confirm your choice together after your consultation.</p>
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.title} className={`bg-card border p-7 flex flex-col ${p.popular ? 'border-deep ring-1 ring-deep' : 'border-line'}`}>
              {p.popular && <span className="kicker mb-3">Most chosen</span>}
              <h3 className="text-[30px]">{p.title}</h3>
              <p className="font-display text-[40px] leading-none my-3">£{p.price}</p>
              <p className="text-soft text-[16px] mb-5">{p.description}</p>
              <ul className="mt-auto border-t border-line pt-4 space-y-2 text-[16px]">
                {p.features.map((f) => <li key={f} className="flex gap-3"><span className="text-brass">—</span>{f}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="questions" className="bg-paper2 px-[max(5vw,20px)] py-20 scroll-mt-4">
        <div className="max-w-[820px] mx-auto">
          <h2 className="text-[clamp(34px,4vw,48px)] mb-8">Questions</h2>
          <div className="border-t border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-line py-5">
                <summary className="flex justify-between gap-6 cursor-pointer list-none font-display text-[24px] font-medium">
                  {q}<span className="text-brass transition-transform group-open:rotate-45 text-[26px] leading-none">+</span>
                </summary>
                <p className="text-soft mt-3 max-w-[62ch]">{a}</p>
              </details>
            ))}
          </div>
          <p className="text-soft mt-8 text-[16px]">Something else? Email us at <a className="link" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
        </div>
      </section>

      <section className="text-center px-6 py-24">
        <Ornament className="w-16 h-3.5 mx-auto mb-6 text-brass" />
        <h2 className="text-[clamp(34px,4vw,48px)] mb-3">Begin quietly, in your own time.</h2>
        <p className="text-soft mb-8">The application takes about fifteen minutes, and your progress is saved on this device as you go.</p>
        <Begin />
      </section>
    </main>
    <SiteFooter />
  </>
);

export default Home;

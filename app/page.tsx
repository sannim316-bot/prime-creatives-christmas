
'use client';

import Logo from '@/components/logo';
import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCircle2,
  Mail,
  Sparkles,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading') return;

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'We could not send your message. Please try again.'
        );
      }

      setStatus('success');
      setMessage(
        'Your little Christmas something is on its way. Please check your inbox.'
      );
      setName('');
      setEmail('');
    } catch (error) {
      setStatus('error');
      setMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    }
  }

  return (
    <main>
      {/* NAVIGATION */}
      <nav className="nav wrap">
        <a
          className="brand"
          href="#home"
          aria-label="Prime Creatives home"
        >
          <Logo width={160} height={65} />
        </a>

        <div className="nav-right">
          <span className="nav-note">A SEASONAL NOTE</span>
          <a className="nav-link" href="#message">
            The message <ArrowRight size={15} />
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero wrap" id="home">
        <motion.div
          className="hero-copy"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.13 } },
          }}
        >
          <motion.div className="eyebrow" variants={fadeUp}>
            <span className="eyebrow-line" /> A LITTLE SOMETHING, JUST FOR YOU
          </motion.div>

          <motion.h1 variants={fadeUp}>
            A season to<br />
            <em>celebrate.</em>
          </motion.h1>

          <motion.p className="hero-lede" variants={fadeUp}>
            The best things we create are the connections we make. This season,
            we wanted to pause, say thank you, and send a little warmth your way.
          </motion.p>

          <motion.a className="primary-button" href="#send" variants={fadeUp}>
            Receive your message <ArrowRight size={17} />
          </motion.a>

          <motion.div className="hero-footnote" variants={fadeUp}>
            <span className="tiny-dot" /> A personal note from PRIME CREATIVES
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-art"
          initial={{ opacity: 0, scale: 0.94, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{
            duration: 0.9,
            ease: [0.2, 0.8, 0.2, 1],
            delay: 0.2,
          }}
        >
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />

          <div className="art-card">
            <span className="art-kicker">THE PRIME CREATIVES</span>
            <div className="art-star">✳</div>
            <div className="art-script">
              With<br />
              gratitude.
            </div>
            <div className="art-rule" />
            <span className="art-small">
              CREATE. CONNECT.<br />
              CURATE POSSIBILITIES.
            </span>
          </div>

          <span className="art-index">01 / 01</span>
          <span className="art-stamp">
            SEASON<br />
            OF JOY
          </span>
        </motion.div>

        <a href="#message" className="scroll-cue">
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={14} />
        </a>
      </section>

     

      {/* EMAIL FORM */}
      <section className="send-section" id="send">
        <div className="wrap send-grid">
          <motion.div
            className="send-copy"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <div className="section-label light">
              <span></span> / YOUR LITTLE SOMETHING
            </div>

            <h2>
              Let a little<br />
              <em>warmth</em> find you.
            </h2>

            <p>
              Leave your details and we&apos;ll send your personal Christmas
              message straight to your inbox. No noise, no sales pitch — just a
              heartfelt note from our team.
            </p>

            <div className="privacy-note">
              <Check size={14} /> Your details are only used to send this
              message.
            </div>
          </motion.div>

          <motion.div
            className="form-panel"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <div className="form-top">
              <div className="form-icon">
                <Mail size={20} />
              </div>
              <span>THE CHRISTMAS NOTE</span>
            </div>

            <h3>
              Where should we<br />
              send your message?
            </h3>

            <p className="form-sub">Just two little details.</p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="name">YOUR NAME</label>

              <input
                id="name"
                name="name"
                autoComplete="given-name"
                placeholder="How should we address you?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={80}
              />

              <label htmlFor="email">EMAIL ADDRESS</label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={254}
              />

              <button
                className="submit-button"
                type="submit"
                disabled={status === 'loading'}
              >
                {status === 'loading'
                  ? 'Sending your message…'
                  : 'Send me the message'}
                <ArrowRight size={17} />
              </button>
            </form>

            <AnimatePresence mode="wait">
              {message && (
                <motion.div
                  key={status}
                  className={`feedback ${status}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="status"
                >
                  {status === 'success' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Sparkles size={18} />
                  )}
                  <span>{message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="form-bottom">
              MADE WITH CARE BY PRIME CREATIVES <span>✳</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer wrap">
        <a
          className="brand footer-brand"
          href="#home"
          aria-label="Prime Creatives home"
        >
          <Logo width={130} height={65} />
        </a>

        <p>Create. Connect. Curate Possibilities.</p>

        <span className="copyright">
          © {new Date().getFullYear()} PRIME CREATIVES
        </span>
      </footer>
    </main>
  );
}

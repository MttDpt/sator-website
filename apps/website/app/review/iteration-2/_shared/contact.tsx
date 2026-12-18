'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
export default function Contact({ email, logo = false, tone, arrow = true, reveal = false }: { email: string; logo?: boolean; tone?: 'light' | 'dark'; arrow?: boolean; reveal?: boolean }) {
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(email); setStatus('Email copied'); }
    catch { setStatus('Copy unavailable. Please use Contact to open your email app.'); }
  }
  const label = <>{arrow && <svg className="contact-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>}<span className="contact-label"><span>Contact</span><span aria-hidden="true">Contact</span></span></>;
  const mark = <img src="/logo/sator-mark-black.svg" width="173" height="286" alt="" />;
  if (logo) return <div className="contact-group logo-contact">
    <button className="contact-logo" type="button" aria-label="Contact SATOR Studio" aria-expanded={open} onClick={() => setOpen(!open)} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>{mark}</button>
    {open && <div className="contact-popover" onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}><Contact email={email} /></div>}
  </div>;
  if (reveal) return <RevealContact email={email} tone={tone} />;
  return <div className="contact-group" data-tone={tone}>
    {email ? <><a className="contact-button" href={`mailto:${email}`}>{label}</a><button className="copy-button" type="button" onClick={copy}>Copy email</button></> : <button className="contact-button" type="button" onClick={() => setStatus('Contact details will be available soon.')}>{label}</button>}
    <span className="contact-status" role="status">{status}</span>
  </div>;
}

type ContactState = 'rest' | 'email' | 'copied' | 'failed';

function RevealContact({ email, tone }: { email: string; tone?: 'light' | 'dark' }) {
  const [mode, setMode] = useState<ContactState>('rest');
  const button = useRef<HTMLButtonElement>(null);

  const changeMode = useCallback((next: ContactState) => {
    setMode(next);
  }, []);

  useEffect(() => {
    if (mode === 'rest') return;
    const timer = setTimeout(() => changeMode('rest'), mode === 'email' ? 7000 : 1800);
    const outside = (event: PointerEvent) => {
      if (mode === 'email' && !button.current?.contains(event.target as Node)) changeMode('rest');
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', outside);
    };
  }, [mode, changeMode]);

  async function activate() {
    if (mode === 'rest') {
      changeMode('email');
      return;
    }
    if (mode !== 'email') return;
    try {
      await navigator.clipboard.writeText(email);
      changeMode('copied');
    } catch {
      const field = document.createElement('textarea');
      field.value = email;
      field.style.cssText = 'position:fixed;opacity:0';
      document.body.append(field);
      field.select();
      try {
        changeMode(document.execCommand('copy') ? 'copied' : 'failed');
      } catch {
        changeMode('failed');
      } finally {
        field.remove();
        button.current?.focus({ preventScroll: true });
      }
    }
  }

  const confirmation = mode === 'copied' ? 'Email copied' : mode === 'failed' ? 'Copy unavailable' : '';
  return <div className="contact-group" data-tone={tone} onKeyDown={event => { if (event.key === 'Escape') changeMode('rest'); }}>
    <button ref={button} className="contact-button" type="button" data-state={mode} onPointerDown={event => { event.currentTarget.dataset.input = 'pointer'; }} onKeyDown={event => { event.currentTarget.dataset.input = 'keyboard'; }} aria-label={mode === 'email' ? `Copy ${email} to the clipboard` : undefined} aria-expanded={mode === 'email'} onClick={activate}>
      <span key={mode} className="contact-swap">
        {mode === 'rest' ? <span className="contact-text">Contact</span> : mode === 'email' ? <>
          <span className="contact-text contact-address">{email}</span>
          <svg className="contact-copy" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="8" y="8" width="13" height="13" rx="2" />
            <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          </svg>
        </> : <span className="contact-text">{confirmation}</span>}
      </span>
    </button>
    <span className="contact-announcement" role="status">{confirmation}</span>
  </div>;
}

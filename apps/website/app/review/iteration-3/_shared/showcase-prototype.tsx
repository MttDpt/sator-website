import { readFile } from 'node:fs/promises';
import path from 'node:path';
import ShowcaseWebsite from './showcase-website';
import '../../iteration-2/_shared/iteration-2.css';
import './iteration-3.css';

export default async function ShowcasePrototype({ layout, wordmarkOnly, responsive = false }: { layout?: 'trio' | 'phone-a' | 'phone-b' | 'phone-c' | 'phone-d'; wordmarkOnly?: boolean; responsive?: boolean } = {}) {
  const about = (await readFile(path.resolve(process.cwd(), '../../assets/studio.txt'), 'utf8')).trim();
  const email = process.env.SATOR_CONTACT_EMAIL?.trim() || 'info@sator.design';
  return <ShowcaseWebsite layout={layout} wordmarkOnly={wordmarkOnly} responsive={responsive} about={about} email={email} />;
}

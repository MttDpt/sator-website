// Widescreen renders (ws-) switch to their 9:16 portrait crops (pt-, assets/images/portrait) on portrait phones.
export const PORTRAIT_MEDIA = '(max-width: 700px) and (orientation: portrait)';
type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & { name: string };
export default function RenderImage({ name, ...img }: Props) {
  return <picture>
    <source media={PORTRAIT_MEDIA} srcSet={`/images/${name.replace(/^ws-/, 'pt-')}.webp`} width="1440" height="2560" />
    <img src={`/images/${name}.webp`} {...img} />
  </picture>;
}

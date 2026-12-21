import { HitaruLoader, HitaruLogo, brandColors, type LogoVariant } from '@hitaru/ui';
import { Story } from './Story';

export function BrandStories() {
  return (
    <>
      <Story title="Logo" row>
        {(Object.keys(brandColors) as LogoVariant[]).map((variant) => (
          <HitaruLogo key={variant} variant={variant} size={60} />
        ))}
      </Story>
      <Story title="Loader" row>
        <HitaruLoader />
      </Story>
    </>
  );
}

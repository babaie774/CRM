import type { MetadataRoute } from 'next';

import { COMMON_TEXT } from '@/shared/constants/common-text';

/** Lets the panel be installed on a phone and opened offline (15.14). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: COMMON_TEXT.TITLE_APP,
    short_name: COMMON_TEXT.TITLE_APP,
    start_url: '/',
    display: 'standalone',
    dir: 'rtl',
    lang: 'fa',
    background_color: '#ffffff',
    theme_color: '#0f3d42',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}

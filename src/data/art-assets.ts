import coverArtUrl from '../assets/cover-art.jpg';
import eraFutureUrl from '../assets/era-future.jpg';
import eraModernUrl from '../assets/era-modern.jpg';
import eraWw2Url from '../assets/era-ww2.jpg';
import type { EraId } from './weapons';

export const COVER_ART_URL = coverArtUrl;

export const ERA_ART_URLS: Record<EraId, string> = {
  ww2: eraWw2Url,
  modern: eraModernUrl,
  future: eraFutureUrl,
};

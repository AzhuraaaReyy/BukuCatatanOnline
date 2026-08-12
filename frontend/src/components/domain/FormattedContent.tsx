/**
 * FormattedContent.tsx
 * Shared renderer for note content that displays inline images stored in IndexedDB.
 * Parses:
 *   - idb://IMAGE_ID   → loads from IndexedDB (Notion-style inline images)
 *   - data:image/...   → renders directly (legacy base64)
 *   - Plain text       → rendered as preformatted text block
 */
import { InlineImage } from './InlineImage';

interface FormattedContentProps {
  text: string;
}

export function FormattedContent({ text }: FormattedContentProps) {
  if (!text) return null;

  // Split on markdown image syntax: ![caption](url)
  // Uses [^)] to avoid greedy matching across multiple images
  const parts = text.split(/(!\[.*?\]\([^)]*\))/g);

  return (
    <div className="space-y-3">
      {parts.map((part, index) => {
        const imgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/);
        if (imgMatch) {
          const caption = imgMatch[1];
          const url = imgMatch[2];

          // idb:// reference → load from IndexedDB
          if (url.startsWith('idb://')) {
            const imgId = parseInt(url.replace('idb://', ''), 10);
            if (!isNaN(imgId)) {
              return <InlineImage key={`img-${index}`} imageId={imgId} caption={caption} />;
            }
          }

          // Legacy data: URI → render directly
          if (url.startsWith('data:image/')) {
            return (
              <div key={`img-${index}`} className="my-4 rounded-xl overflow-hidden border border-blue-100 bg-slate-900/5 p-2 max-w-2xl mx-auto shadow-sm">
                <img src={url} alt={caption} className="w-full max-h-[500px] object-contain rounded-lg" />
                {caption && <p className="text-center text-xs text-slate-500 mt-2 font-medium">📷 {caption}</p>}
              </div>
            );
          }

          return null;
        }

        if (!part.trim()) return null;
        return (
          <div key={`text-${index}`} className="whitespace-pre-wrap text-slate-700 leading-relaxed text-sm">
            {part}
          </div>
        );
      })}
    </div>
  );
}

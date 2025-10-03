
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
// Import the worker file URL via Vite so the bundled worker matches the installed pdfjs-dist version.
// The `?url` suffix tells Vite to return the resolved URL to the asset.
// Use the legacy worker build which provides a worker that can be loaded by pdfjs in browsers.
// The legacy path exists in node_modules and works better with bundlers that serve ESM modules.
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import 'pdfjs-dist/web/pdf_viewer.css';
// pdfjs-dist n'exporte pas les types, fallback sur any si pas dispo
type PDFDocumentProxy = any;
type PDFPageProxy = any;

// Use the worker that comes with the installed pdfjs-dist package to avoid version mismatch.
// This works with Vite/Rollup when referencing the file via `new URL(..., import.meta.url)`.
try {
  GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
} catch (e) {
  // Fallback to CDN if something goes wrong (should be rare).
  GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

interface PdfViewerProps {
  url: string;
  style?: React.CSSProperties;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ url, style }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let pdf: PDFDocumentProxy | null = null;
    let isMounted = true;
    const pageNum = 1;

    const renderAllPages = async (doc: PDFDocumentProxy) => {
      const container = containerRef.current;
      if (!container) return;
      // clear previous
      container.innerHTML = '';
      const numPages = doc.numPages || 0;
  for (let i = 1; i <= numPages; i++) {
        try {
          const page: PDFPageProxy = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.style.width = '100%';
          canvas.style.display = 'block';
          canvas.style.marginBottom = '12px';
          // set actual pixel size
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          container.appendChild(canvas);
          const context = canvas.getContext('2d');
          if (!context) continue;
          const renderContext = { canvasContext: context, viewport };
          const renderTask = page.render(renderContext);
          await renderTask.promise;
        } catch (e: any) {
          console.error('PDF render page error', e);
        }
      }
    };

    const loadPdf = async () => {
      try {
        setError(null);
        // Always try to fetch the resource as an ArrayBuffer and pass it to pdfjs.
        // Fetch will work for blob: URLs and ordinary http(s) URLs when CORS allows it.
        let data: ArrayBuffer | null = null;
        try {
          const resp = await fetch(url, { mode: 'cors' });
          if (!resp.ok) throw new Error(`Network error ${resp.status}`);
          data = await resp.arrayBuffer();
        } catch (fetchErr) {
          // If fetch failed, try Supabase storage download fallback for storage URLs
          console.warn('Fetch failed for PDF, will try Supabase storage fallback', fetchErr);
          const m = url.match(new RegExp('storage/v1/object/public/([^/]+)/(.+)$'));
          if (m) {
            const bucket = m[1];
            const objectPath = decodeURIComponent(m[2]);
            try {
              const { data: blobData, error } = await supabase.storage.from(bucket).download(objectPath);
              if (error) throw error;
              if (blobData) data = await blobData.arrayBuffer();
            } catch (sbErr) {
              console.error('Supabase storage download fallback failed', sbErr);
              throw sbErr;
            }
          } else {
            throw fetchErr;
          }
        }
        if (!data) throw new Error('No data retrieved for PDF');
        if (!isMounted) return;
        const loadedPdf = await getDocument({ data }).promise;
        if (!isMounted) {
          try {
            if (typeof loadedPdf?.destroy === 'function') loadedPdf.destroy();
          } catch (e) {
            console.error('Error destroying pdf after load abort', e);
          }
          return;
        }
  pdf = loadedPdf;
  // render all pages into the container so the user can scroll in fullscreen
  await renderAllPages(pdf);
      } catch (err: any) {
        console.error('Erreur chargement PDF', err);
        setError(String(err?.message || err));
      }
    };

    loadPdf();

    return () => {
      isMounted = false;
      try {
        if (pdf && typeof pdf.destroy === 'function') pdf.destroy();
      } catch (e) {
        console.error('Error destroying pdf on unmount', e);
      }
    };
  }, [url]);

  if (error) {
    return (
      <div style={{ padding: 16, ...style }} className="text-center">
        <p className="text-sm text-red-600">Impossible de charger le PDF : {error}</p>
        <div className="mt-3">
          <a href={url} target="_blank" rel="noreferrer" className="underline text-primary">Ouvrir le PDF dans un nouvel onglet</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', ...style }}>
      <div ref={containerRef} style={{ width: '100%', borderRadius: 8, background: '#fff', overflow: 'auto', height: '100%' }} />
    </div>
  );
};

export default PdfViewer;

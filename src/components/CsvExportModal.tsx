import { useState } from 'react';
import { X, Download, Copy, Check } from 'lucide-react';
import { downloadCsvFile } from '../data/navadropData';

interface CsvExportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  filename: string;
  csvContent: string;
}

export function CsvExportModal({
  open,
  onClose,
  title,
  description,
  filename,
  csvContent,
}: CsvExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(csvContent).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadCsvFile(filename, csvContent);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-soft-cream p-6 shadow-2xl border border-light-outline-variant flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="csv-modal-title"
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <h3 id="csv-modal-title" className="font-headline text-xl font-bold text-deep-charcoal">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-light-on-surface-variant">{description}</p>

        <pre className="rounded-xl bg-deep-charcoal text-soft-cream p-4 text-xs overflow-x-auto tabular-nums leading-relaxed max-h-72">
          {csvContent}
        </pre>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal font-label text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-deep" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy CSV</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-light-primary text-white font-label text-xs font-semibold hover:bg-deep-charcoal transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download {filename}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

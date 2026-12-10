import React, { useRef, useState } from 'react';
import { Camera, FileUp, AlertCircle, RotateCcw, ClipboardPaste, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '../types';
import { TRANSLATIONS } from '../i18n/translations';

interface UploadZoneProps {
  language: SupportedLanguage;
  isAnalyzing: boolean;
  onFileSelected: (file: File) => void;
  errorMessage: string | null;
  canRetry?: boolean;
  onRetry?: () => void;
}

const ACCEPTED_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.doc',
  '.xlsx',
  '.xls',
  '.pptx',
  '.ppt',
  '.csv',
  '.txt',
  '.md',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.heic',
  '.heif',
];

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

const SAMPLE_CONTRACTS: Record<SupportedLanguage, string> = {
  darija: `عقد كراء شقة سكنية:
- السومة الكرائية الشهرية: 3200 درهم، تؤدى قبل يوم 5 من كل شهر.
- تسبيق الضمان: شهران (6400 درهم) لا يسترجع إلا بعد تسليم المفاتيح ومعاينة الشقة.
- زيادة سنوية تلقائية بنسبة 8% كل عام بدون إشعار مسبق.
- في حالة فسخ العقد قبل مرور 12 شهراً، يؤدي المكتري تعويضاً يعادل كراء شهرين.
- إصلاحات السباكة والكهرباء الكبرى والصغرى على عاتق المكتري بالكامل.`,
  ar: `عقد إيجار وحدة سكنية:
- الأجرة الشهرية: 3200 درهم تُدفع قبل اليوم الخامس من كل شهر.
- مبلغ التأمين: شهران (6400 درهم) يُعاد عند انتهاء العقد وتسليم المفاتيح.
- زيادة سنوية تلقائية بنسبة 8% دون الحاجة لإخطار مسبق.
- عند إنهاء العقد قبل إتمام 12 شهراً، يلتزم المستأجر بدفع تعويض يعادل أجرة شهرين.`,
  fr: `Contrat de bail d'habitation :
- Loyer mensuel : 3 200 MAD payable avant le 5 de chaque mois.
- Dépôt de garantie : 2 mois de loyer (6 400 MAD).
- Révision automatique du loyer de 8 % chaque année sans préavis écrit.
- En cas de résiliation avant 12 mois, indemnité forfaitaire de 2 mois de loyer.`,
  en: `Residential Lease Agreement:
- Monthly rent: 3,200 MAD due before the 5th of each month.
- Security deposit: 2 months (6,400 MAD), returned after key handover inspection.
- Automatic 8% annual rent increase without prior written notice.
- Early termination before 12 months incurs a 2-month rent penalty.`,
};

export const UploadZone: React.FC<UploadZoneProps> = ({
  language,
  isAnalyzing,
  onFileSelected,
  errorMessage,
  canRetry = false,
  onRetry,
}) => {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'file' | 'text'>('file');
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSubmit = (file: File | undefined) => {
    setLocalError(null);
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setLocalError(t.fileTooLargeError);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isImage = file.type.startsWith('image/');
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!isImage && !hasValidExt && !file.type.includes('pdf') && !file.type.includes('officedocument')) {
      setLocalError(t.unsupportedFileError);
      return;
    }

    onFileSelected(file);
  };

  const submitPlainText = (rawText: string, fileName = 'document.txt') => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setLocalError(null);
    const textFile = new File([trimmed], fileName, { type: 'text/plain' });
    onFileSelected(textFile);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isAnalyzing) return;
    const dropped = e.dataTransfer.files?.[0];
    validateAndSubmit(dropped);
  };

  const displayError = localError || errorMessage;

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isAnalyzing && mode === 'file') setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl border border-dashed transition-all p-6 sm:p-10 ${
          isDragging
            ? 'border-[#dcab53] bg-[#edf2f9]'
            : 'border-[#dce2e9] bg-white hover:border-[#122d62]/50'
        } ${isAnalyzing ? 'opacity-65 pointer-events-none' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.csv,.txt,.md,image/*"
          className="hidden"
          onChange={(e) => {
            validateAndSubmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            validateAndSubmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {/* Input Mode Switcher */}
        <div className="flex justify-center mb-6">
          <div
            role="tablist"
            className="inline-flex items-center bg-[#f0f4f9] border border-[#dce2e9] rounded-xl p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              onClick={() => setMode('file')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-4 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                mode === 'file'
                  ? 'bg-white text-[#122d62] font-semibold shadow-xs border border-[#dce2e9]/80'
                  : 'text-[#545e6f] hover:text-[#0d1a32]'
              }`}
            >
              <FileUp className="w-4 h-4 text-[#dcab53]" />
              <span>{t.tabUploadFile}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              onClick={() => setMode('text')}
              className={`inline-flex items-center gap-2 min-h-[38px] px-4 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                mode === 'text'
                  ? 'bg-white text-[#122d62] font-semibold shadow-xs border border-[#dce2e9]/80'
                  : 'text-[#545e6f] hover:text-[#0d1a32]'
              }`}
            >
              <ClipboardPaste className="w-4 h-4 text-[#dcab53]" />
              <span>{t.tabPasteText}</span>
            </button>
          </div>
        </div>

        {mode === 'file' ? (
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#edf2f9] border border-[#dce2e9] flex items-center justify-center mb-4">
              <FileUp className="w-6 h-6 text-[#122d62]" />
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0d1a32] mb-2">
              {t.uploadTitle}
            </h2>
            <p className="text-sm text-[#545e6f] max-w-md mx-auto mb-6 leading-relaxed">
              {t.uploadSubtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-sm font-semibold text-[#fafcfe] bg-[#122d62] hover:bg-[#1b2f6b] rounded-2xl shadow-md shadow-[#122d62]/15 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#dcab53]/60"
              >
                <FileUp className="w-4 h-4 text-[#dcab53]" />
                <span>{t.uploadBrowse}</span>
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-sm font-semibold text-[#122d62] bg-[#edf2f9] border border-[#dce2e9] hover:border-[#dcab53] rounded-2xl transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#dcab53]/60"
              >
                <Camera className="w-4 h-4 text-[#122d62]" />
                <span>{t.uploadCamera}</span>
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => submitPlainText(SAMPLE_CONTRACTS[language], 'sample-contract.txt')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-medium text-[#122d62] bg-white border border-[#dce2e9] hover:border-[#dcab53] rounded-2xl transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-[#dcab53]" />
                <span>{t.trySampleButton}</span>
              </button>
            </div>

            <p className="text-xs text-[#545e6f] font-mono-tabular">{t.uploadFormats}</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPlainText(pastedText, 'pasted-document.txt');
            }}
            className="max-w-2xl mx-auto space-y-4"
          >
            <textarea
              rows={5}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={t.pastePlaceholder}
              className="w-full p-4 text-sm bg-[#fcfdff] border border-[#dce2e9] rounded-xl text-[#0d1a32] placeholder:text-[#545e6f]/60 focus:outline-none focus:border-[#122d62] resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  const sample = SAMPLE_CONTRACTS[language];
                  setPastedText(sample);
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-[#122d62] bg-[#edf2f9] border border-[#dce2e9] hover:border-[#dcab53] rounded-xl cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#dcab53]" />
                <span>{t.trySampleButton}</span>
              </button>

              <button
                type="submit"
                disabled={isAnalyzing || !pastedText.trim()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-[#fafcfe] bg-[#122d62] hover:bg-[#1b2f6b] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                <ClipboardPaste className="w-4 h-4 text-[#dcab53]" />
                <span>{t.analyzeTextButton}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {displayError && (
        <div
          role="alert"
          className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-red-50 border border-[#cc2827]/25 text-[#cc2827] text-sm"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{t.analyzeErrorTitle}</p>
              <p className="mt-0.5 text-[#0d1a32]/80">{displayError}</p>
            </div>
          </div>

          {!localError && canRetry && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-[#fafcfe] bg-[#122d62] hover:bg-[#1b2f6b] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#dcab53]" />
              <span>{t.retryButton}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

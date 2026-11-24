// Shared class strings so buttons and sections look the same everywhere.

const pill =
  "inline-flex h-12 max-w-full min-w-40 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,transform,box-shadow] duration-200 active:scale-[0.98]";

export const btn = {
  primary: `${pill} bg-leaf text-white hover:bg-leaf-dark`,
  outline: `${pill} border border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-paper-2`,
  whatsapp: `${pill} bg-whatsapp text-white hover:bg-[#18723f]`,
  dark: `${pill} bg-ink text-white hover:bg-ink-deep`,
};

export const section = "py-20 md:py-28";

// Reserves two lines on phones, where long titles wrap in some locales only.
export const sectionTitle = "h2 mt-5 min-h-[2lh] sm:min-h-0";

// Small section label.
export const eyebrow = "text-[15px] font-semibold text-leaf";

export const eyebrowOnDark = "text-[15px] font-semibold text-wheat";

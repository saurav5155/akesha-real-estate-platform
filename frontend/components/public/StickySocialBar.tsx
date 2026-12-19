type StickySocialBarProps = {
  instagram: string;
  facebook: string;
  whatsapp: string;
};

export function StickySocialBar({ instagram, facebook, whatsapp }: StickySocialBarProps) {
  const whatsappMessage = encodeURIComponent("Hello Akesha Real Estate, I would like to know more about your property services.");

  return (
    <nav className="sticky-social-bar" aria-label="Follow and contact Akesha Real Estate">
      <a href={`${whatsapp}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Akesha Real Estate on WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2a9.87 9.87 0 0 0-8.47 14.94L2.3 22l5.2-1.36A9.96 9.96 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.09.81.82-3.01-.2-.31a8.12 8.12 0 1 1 6.9 3.82Zm4.45-6.08c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.13 3.65.58.25 1.03.4 1.38.5.58.18 1.1.15 1.51.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/></svg>
      </a>
      <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Follow Akesha Real Estate on Instagram">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.7" r=".8" fill="currentColor" stroke="none"/></svg>
      </a>
      <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label="Follow Akesha Real Estate on Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M13.45 21v-8.2h2.76l.41-3.2h-3.17V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14A22.3 22.3 0 0 0 14.26 3c-2.46 0-4.14 1.5-4.14 4.25V9.6H7.34v3.2h2.78V21h3.33Z"/></svg>
      </a>
    </nav>
  );
}

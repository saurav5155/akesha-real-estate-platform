/** Public contact details from Website settings, with the business's defaults until they load. */
export function siteContact(settings: Record<string, string> = {}) {
  const value = (key: string, fallback: string) => settings[`public.${key}`] || fallback;
  const phone = value("contact.phone", "+91 95551 04018");
  const whatsappNumber = value("contact.whatsapp", phone).replace(/\D/g, "");
  return {
    phone,
    phoneHref: `tel:${phone.replace(/[^+\d]/g, "")}`,
    email: value("contact.email", "prince@akesha.in"),
    address: value("contact.address", "Surya Palace, Jhaichak More, Parsa, Patna, Bihar 804453"),
    instagram: value("contact.instagram", "https://www.instagram.com/akesha.in"),
    facebook: value("contact.facebook", "https://www.facebook.com/share/1EutsXaYA9/"),
    website: value("contact.website", "https://www.akesha.in"),
    legalName: value("business.legalName", "Akesha Engrossment Pvt. Ltd."),
    whatsapp: (message: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
  };
}

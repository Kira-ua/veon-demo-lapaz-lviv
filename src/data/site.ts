// Facts for the homepage — only from veon/client.json and design/concept.md (ids in comments).
export const FUTURE = "Розділ у розробці";
export const FORM_NOTE = "Онлайн-заявка з'явиться в повній версії сайту";

export const contacts = {
  // company.contacts.phones[0], K-001 — the one main number
  phone: { href: "tel:+380952017092", label: "+38 095 201 70 92" },
  // company.contacts.phones[1] — corporate line: #business and the mobile menu, labelled «Для компаній» (UX-R007)
  phoneBusiness: { href: "tel:+380686266323", label: "+38 068 626 63 23" },
  email: { href: "mailto:info@lapaz.lviv.ua", label: "info@lapaz.lviv.ua" },
  telegram: "https://t.me/+380952017092",
  whatsapp: "https://wa.me/380952017092",
  // company.contacts messengers: Viber on the main number
  viber: "viber://chat?number=%2B380952017092",
  // veon/client.json socials
  instagramLviv: "https://www.instagram.com/la_paz_centro_lviv/",
  instagramZp: "https://www.instagram.com/la_paz_centro/",
  facebookZp: "https://www.facebook.com/lapazzp/",
  // B-F002
  addressLviv: "Львів, вул. Ірини Калинець, 9, біля Політехніки",
  // Google Maps search for the Lviv address (not the client's current site)
  mapLviv: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("вул. Ірини Калинець, 9, Львів")}`,
} as const;

export const nav = [
  { href: "#directions", label: "Напрями" },
  { href: "#method", label: "Як навчаємо" },
  { href: "#prices", label: "Ціни" },
  { href: "#business", label: "Для компаній" },
  { href: "#trial", label: "Контакти" },
] as const;

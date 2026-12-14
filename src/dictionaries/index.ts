export type Locale = "uz" | "ru" | "en";

export const dictionaries = {
  uz: {
    nav: { services: "Xizmatlar", portfolio: "Ishlar", login: "Kirish" },
    hero: {
      badge: "AI • Dasturlash • Taqdimotlar",
      title: "G‘oyalarni raqamli mahsulotga aylantiramiz",
      subtitle:
        "Sun’iy intellekt yechimlari, zamonaviy veb-saytlar, Telegram botlar va professional slaydlar — barchasi bitta studiyada.",
      cta: "Ishlarni ko‘rish",
      order: "Buyurtma berish",
    },
    categories: ["Sun’iy Intellekt", "Dasturlash", "Slaydlar", "Boshqa xizmatlar"],
  },
  ru: {
    nav: { services: "Услуги", portfolio: "Работы", login: "Войти" },
    hero: {
      badge: "AI • Разработка • Презентации",
      title: "Превращаем идеи в цифровые продукты",
      subtitle:
        "Решения на базе ИИ, современные сайты, Telegram-боты и профессиональные слайды — всё в одной студии.",
      cta: "Смотреть работы",
      order: "Заказать",
    },
    categories: ["Искусственный интеллект", "Разработка", "Слайды", "Другие услуги"],
  },
  en: {
    nav: { services: "Services", portfolio: "Works", login: "Sign in" },
    hero: {
      badge: "AI • Development • Presentations",
      title: "Turning ideas into digital products",
      subtitle:
        "AI-powered solutions, modern websites, Telegram bots, and professional slide decks — all in one studio.",
      cta: "Explore works",
      order: "Order now",
    },
    categories: ["Artificial Intelligence", "Development", "Slide Decks", "Other Services"],
  },
};
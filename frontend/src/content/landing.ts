// Data for the template-driven landing pages (/[locale]/cities/[slug], /[locale]/industries/[slug]).
// Only what is unique to a city or industry lives here; shared wording is in messages/*.json under
// "landing", and the service descriptions are reused from "services". Add an entry to add a page.
import type { Locale } from "@/i18n/routing";

type L<T = string> = Record<Locale, T>;

export type City = {
  slug: string;
  name: L;
  /** "in <city>" with the right preposition and case, e.g. "στη Λεμεσό", "в Лимассоле". */
  in: L;
  intro: L;
  areas: L<string[]>;
  /** Real-world style searches; deliberately mixed languages, as people type them. */
  searches: string[];
};

export type Industry = {
  slug: string;
  /** Plural, as a heading or link: "Restaurants". */
  name: L;
  /** "for <industry>" with the right case, e.g. "для ресторанов". */
  for: L;
  intro: L;
  checklist: L<string[]>;
  searches: L<string[]>;
};

// The service is worldwide. These older pages stay online for the search traffic they get, but the
// site no longer links to them from the footer or the industry pages.
export const cities: readonly City[] = [
  {
    slug: "limassol",
    name: { en: "Limassol", el: "Λεμεσός", ru: "Лимассол" },
    in: { en: "in Limassol", el: "στη Λεμεσό", ru: "в Лимассоле" },
    intro: {
      en: "Limassol mixes locals, a large international community and tourists along the seafront. Many of them search in English or Russian, not only Greek, so your profile has to read well in all three.",
      el: "Η Λεμεσός έχει ντόπιους, μεγάλη διεθνή κοινότητα και τουρίστες σε όλο το παραλιακό μέτωπο. Πολλοί ψάχνουν στα αγγλικά ή στα ρωσικά, όχι μόνο στα ελληνικά, οπότε το προφίλ σας πρέπει να διαβάζεται σωστά και στις τρεις γλώσσες.",
      ru: "В Лимассоле живут местные, большое международное сообщество, а на набережной всегда туристы. Многие ищут на английском или русском, а не только на греческом, поэтому ваш профиль должен хорошо читаться на всех трёх языках.",
    },
    areas: {
      en: [
        "Germasogeia",
        "Agios Tychonas",
        "Mesa Geitonia",
        "Agios Athanasios",
        "Old Town",
        "Marina",
      ],
      el: [
        "Γερμασόγεια",
        "Άγιος Τύχωνας",
        "Μέσα Γειτονιά",
        "Άγιος Αθανάσιος",
        "Παλιά Πόλη",
        "Μαρίνα",
      ],
      ru: [
        "Гермасойя",
        "Агиос Тихонас",
        "Меса Гитония",
        "Агиос Афанасиос",
        "Старый город",
        "Марина",
      ],
    },
    searches: [
      "brunch Limassol marina",
      "hair salon Germasogeia",
      "οδοντίατρος Λεμεσός",
      "ресторан Лимассол у моря",
    ],
  },
  {
    slug: "nicosia",
    name: { en: "Nicosia", el: "Λευκωσία", ru: "Никосия" },
    in: { en: "in Nicosia", el: "στη Λευκωσία", ru: "в Никосии" },
    intro: {
      en: "Nicosia is the capital and the island's business centre. Students, office workers and families search on their phones at lunchtime and after work, mostly in Greek, so Greek categories and descriptions matter most here.",
      el: "Η Λευκωσία είναι η πρωτεύουσα και το επιχειρηματικό κέντρο του νησιού. Φοιτητές, εργαζόμενοι και οικογένειες ψάχνουν από το κινητό το μεσημέρι και μετά τη δουλειά, κυρίως στα ελληνικά, οπότε οι ελληνικές κατηγορίες και περιγραφές μετράνε περισσότερο.",
      ru: "Никосия — столица и деловой центр острова. Студенты, офисные работники и семьи ищут с телефона в обед и после работы, в основном на греческом, поэтому здесь особенно важны греческие категории и описания.",
    },
    areas: {
      en: ["Strovolos", "Engomi", "Aglantzia", "Lakatamia", "Latsia", "Old City"],
      el: ["Στρόβολος", "Έγκωμη", "Αγλαντζιά", "Λακατάμια", "Λατσιά", "Παλιά Λευκωσία"],
      ru: ["Строволос", "Энгоми", "Агланджа", "Лакатамия", "Лация", "Старый город"],
    },
    searches: [
      "καφετέρια Λευκωσία",
      "lunch near me Nicosia",
      "κομμωτήριο Στρόβολος",
      "physiotherapist Engomi",
    ],
  },
  {
    slug: "larnaca",
    name: { en: "Larnaca", el: "Λάρνακα", ru: "Ларнака" },
    in: { en: "in Larnaca", el: "στη Λάρνακα", ru: "в Ларнаке" },
    intro: {
      en: "Larnaca is where most visitors land, and more and more people are moving here to live. Newcomers search “near me” without knowing which places are good, so your reviews and photos decide where they go.",
      el: "Στη Λάρνακα προσγειώνονται οι περισσότεροι επισκέπτες και όλο και περισσότεροι έρχονται να μείνουν μόνιμα. Οι νεοφερμένοι ψάχνουν «κοντά μου» χωρίς να ξέρουν ποια μέρη είναι καλά, οπότε οι κριτικές και οι φωτογραφίες σας αποφασίζουν πού θα πάνε.",
      ru: "В Ларнаку прилетает большинство гостей острова, и всё больше людей переезжает сюда жить. Новички ищут «рядом со мной», не зная, какие места хорошие, поэтому ваши отзывы и фотографии решают, куда они пойдут.",
    },
    areas: {
      en: ["Finikoudes", "Mackenzie", "Aradippou", "Oroklini", "Livadia", "Old Town"],
      el: ["Φοινικούδες", "Μακένζι", "Αραδίππου", "Ορόκλινη", "Λιβάδια", "Παλιά Πόλη"],
      ru: ["Финикудес", "Маккензи", "Арадиппу", "Ороклини", "Ливадия", "Старый город"],
    },
    searches: [
      "breakfast Mackenzie beach",
      "fish tavern Larnaca",
      "κομμωτήριο Λάρνακα",
      "кафе Ларнака набережная",
    ],
  },
  {
    slug: "paphos",
    name: { en: "Paphos", el: "Πάφος", ru: "Пафос" },
    in: { en: "in Paphos", el: "στην Πάφο", ru: "в Пафосе" },
    intro: {
      en: "Paphos lives on tourism and has a large community of residents from the UK and elsewhere. Visitors choose where to eat or book from Google Maps and, more and more, by asking ChatGPT for a recommendation.",
      el: "Η Πάφος ζει από τον τουρισμό και έχει μεγάλη κοινότητα κατοίκων από τη Βρετανία και αλλού. Οι επισκέπτες διαλέγουν πού θα φάνε ή θα κλείσουν ραντεβού από το Google Maps και, όλο και συχνότερα, ζητώντας πρόταση από το ChatGPT.",
      ru: "Пафос живёт туризмом, здесь большое сообщество жителей из Великобритании и других стран. Гости выбирают, где поесть или записаться, по Google Maps и всё чаще — спрашивая совета у ChatGPT.",
    },
    areas: {
      en: ["Kato Paphos", "Chloraka", "Geroskipou", "Peyia", "Emba", "Tala"],
      el: ["Κάτω Πάφος", "Χλώρακα", "Γεροσκήπου", "Πέγεια", "Έμπα", "Τάλα"],
      ru: ["Като Пафос", "Хлорака", "Героскипу", "Пейя", "Эмба", "Тала"],
    },
    searches: [
      "meze restaurant Paphos harbour",
      "nail salon Kato Paphos",
      "κτηνίατρος Πάφος",
      "ресторан Пафос гавань",
    ],
  },
];

export const industries: readonly Industry[] = [
  {
    slug: "restaurants",
    name: { en: "Restaurants", el: "Εστιατόρια", ru: "Рестораны" },
    for: { en: "for restaurants", el: "για εστιατόρια", ru: "для ресторанов" },
    intro: {
      en: "Most people choose where to eat from the map: photos of the food, the rating, and whether you're open right now. If any of that is missing or wrong, they pick the place next door.",
      el: "Οι περισσότεροι διαλέγουν πού θα φάνε από τον χάρτη: φωτογραφίες από τα πιάτα, βαθμολογία και αν είστε ανοιχτοί αυτή τη στιγμή. Αν κάτι λείπει ή είναι λάθος, πάνε στο διπλανό.",
      ru: "Большинство выбирает, где поесть, прямо на карте: фото блюд, рейтинг и открыто ли сейчас. Если чего-то нет или информация неверна, люди идут к соседям.",
    },
    checklist: {
      en: [
        "Menu link and price range on your profile",
        "Correct hours, including holidays",
        "A booking link or a phone that answers",
        "New food and interior photos every month",
      ],
      el: [
        "Σύνδεσμος για το μενού και εύρος τιμών στο προφίλ",
        "Σωστό ωράριο, και στις αργίες",
        "Σύνδεσμος κράτησης ή τηλέφωνο που απαντά",
        "Νέες φωτογραφίες από πιάτα και χώρο κάθε μήνα",
      ],
      ru: [
        "Ссылка на меню и уровень цен в профиле",
        "Правильные часы работы, включая праздники",
        "Ссылка на бронирование или телефон, который отвечает",
        "Новые фото блюд и зала каждый месяц",
      ],
    },
    searches: {
      en: ["restaurant near me open now", "best pizza near me", "where to eat tonight with kids"],
      el: [
        "εστιατόριο κοντά μου ανοιχτό τώρα",
        "καλύτερος μεζές κοντά μου",
        "πού να φάμε απόψε με παιδιά",
      ],
      ru: ["ресторан рядом открыт сейчас", "лучшая пицца рядом", "где поужинать с детьми"],
    },
  },
  {
    slug: "cafes",
    name: { en: "Cafés", el: "Καφετέριες", ru: "Кафе" },
    for: { en: "for cafés", el: "για καφετέριες", ru: "для кафе" },
    intro: {
      en: "Cafés live on “near me” searches and quick decisions. A café gets picked because the photos look right, the hours are correct and the reviews mention the coffee.",
      el: "Οι καφετέριες ζουν από τις αναζητήσεις «κοντά μου» και τις γρήγορες αποφάσεις. Μια καφετέρια επιλέγεται επειδή οι φωτογραφίες είναι ωραίες, το ωράριο σωστό και οι κριτικές μιλάνε για τον καφέ.",
      ru: "Кафе живут за счёт запросов «рядом со мной» и быстрых решений. Кафе выбирают, потому что фото выглядят хорошо, часы работы верные, а в отзывах хвалят кофе.",
    },
    checklist: {
      en: [
        "Breakfast, brunch and takeaway options marked",
        "Photos of drinks, food and seating",
        "Wi-Fi, outdoor seating and laptop-friendly listed",
        "A reply to every review",
      ],
      el: [
        "Πρωινό, brunch και take away σημειωμένα",
        "Φωτογραφίες από ροφήματα, φαγητό και χώρο",
        "Wi-Fi, εξωτερικός χώρος και χώρος για laptop",
        "Απάντηση σε κάθε κριτική",
      ],
      ru: [
        "Отмечены завтраки, бранчи и еда навынос",
        "Фото напитков, еды и зала",
        "Указаны Wi-Fi, терраса и места для работы с ноутбуком",
        "Ответ на каждый отзыв",
      ],
    },
    searches: {
      en: ["coffee near me", "brunch open now", "quiet café to work from"],
      el: ["καφές κοντά μου", "brunch ανοιχτό τώρα", "ήσυχη καφετέρια για δουλειά"],
      ru: ["кофе рядом", "бранч открыто сейчас", "тихое кафе для работы"],
    },
  },
  {
    slug: "beauty-salons",
    name: { en: "Beauty salons", el: "Κομμωτήρια και κέντρα αισθητικής", ru: "Салоны красоты" },
    for: {
      en: "for beauty salons",
      el: "για κομμωτήρια και κέντρα αισθητικής",
      ru: "для салонов красоты",
    },
    intro: {
      en: "For a salon, the profile is the portfolio. People look at photos of the work, read reviews about the stylist and want to book in one tap.",
      el: "Για ένα κομμωτήριο, το προφίλ είναι το portfolio. Οι πελάτες κοιτάνε φωτογραφίες από τη δουλειά, διαβάζουν κριτικές για τον κομμωτή και θέλουν να κλείσουν ραντεβού με ένα πάτημα.",
      ru: "Для салона профиль — это портфолио. Люди смотрят фото работ, читают отзывы о мастере и хотят записаться в одно касание.",
    },
    checklist: {
      en: [
        "A booking link on your profile",
        "Every service listed with a price",
        "Before-and-after photos, with client consent",
        "Reviews that mention the service and the stylist",
      ],
      el: [
        "Σύνδεσμος για ραντεβού στο προφίλ",
        "Κάθε υπηρεσία με την τιμή της",
        "Φωτογραφίες πριν και μετά, με τη συγκατάθεση του πελάτη",
        "Κριτικές που αναφέρουν την υπηρεσία και τον κομμωτή",
      ],
      ru: [
        "Ссылка на онлайн-запись в профиле",
        "Все услуги с ценами",
        "Фото до и после — с согласия клиента",
        "Отзывы, в которых упоминают услугу и мастера",
      ],
    },
    searches: {
      en: ["hair salon near me", "nail salon open Saturday", "balayage near me"],
      el: ["κομμωτήριο κοντά μου", "νύχια ανοιχτά Σάββατο", "balayage κοντά μου"],
      ru: ["парикмахерская рядом", "маникюр в субботу", "балаяж рядом"],
    },
  },
  {
    slug: "clinics",
    name: { en: "Clinics", el: "Κλινικές και ιατρεία", ru: "Клиники" },
    for: { en: "for clinics", el: "για κλινικές και ιατρεία", ru: "для клиник" },
    intro: {
      en: "Patients read reviews more carefully for a clinic than for anything else. They need clear services, real opening hours and a phone number that answers.",
      el: "Οι ασθενείς διαβάζουν τις κριτικές μιας κλινικής πιο προσεκτικά από οτιδήποτε άλλο. Χρειάζονται ξεκάθαρες υπηρεσίες, πραγματικό ωράριο και τηλέφωνο που απαντά.",
      ru: "Отзывы о клинике пациенты читают внимательнее, чем о чём-либо ещё. Им нужны понятные услуги, реальные часы приёма и телефон, по которому отвечают.",
    },
    checklist: {
      en: [
        "Services and specialities listed clearly",
        "An appointment link and phone number",
        "Accessibility and parking details",
        "Calm replies to reviews that never mention patient details",
      ],
      el: [
        "Υπηρεσίες και ειδικότητες με σαφήνεια",
        "Σύνδεσμος για ραντεβού και τηλέφωνο",
        "Πληροφορίες προσβασιμότητας και στάθμευσης",
        "Ήρεμες απαντήσεις στις κριτικές, χωρίς στοιχεία ασθενών",
      ],
      ru: [
        "Чётко указаны услуги и специализации",
        "Ссылка на запись и номер телефона",
        "Информация о доступности и парковке",
        "Спокойные ответы на отзывы без данных пациентов",
      ],
    },
    searches: {
      en: ["dentist near me", "physiotherapist open today", "English-speaking doctor near me"],
      el: ["οδοντίατρος κοντά μου", "φυσιοθεραπευτής ανοιχτός σήμερα", "παιδίατρος κοντά μου"],
      ru: ["стоматолог рядом", "физиотерапевт сегодня", "русскоязычный врач рядом"],
    },
  },
  {
    slug: "shops",
    name: { en: "Shops", el: "Καταστήματα", ru: "Магазины" },
    for: { en: "for shops", el: "για καταστήματα", ru: "для магазинов" },
    intro: {
      en: "Shoppers check the map before they make the trip: is it open, do you have what they need, where can they park. A complete profile answers that before they even call.",
      el: "Οι πελάτες κοιτάνε τον χάρτη πριν ξεκινήσουν: είστε ανοιχτά, έχετε αυτό που θέλουν, πού θα παρκάρουν. Ένα πλήρες προφίλ το απαντά πριν καν τηλεφωνήσουν.",
      ru: "Покупатели смотрят на карту, прежде чем ехать: открыто ли, есть ли нужный товар, где припарковаться. Полный профиль отвечает на это ещё до звонка.",
    },
    checklist: {
      en: [
        "Product categories and the brands you stock",
        "Photos of the shop front and inside",
        "Hours, parking and delivery or pickup options",
        "Posts for new arrivals and offers",
      ],
      el: [
        "Κατηγορίες προϊόντων και μάρκες που έχετε",
        "Φωτογραφίες από τη βιτρίνα και το εσωτερικό",
        "Ωράριο, στάθμευση, παράδοση ή παραλαβή",
        "Αναρτήσεις για νέες αφίξεις και προσφορές",
      ],
      ru: [
        "Категории товаров и бренды в наличии",
        "Фото витрины и торгового зала",
        "Часы работы, парковка, доставка или самовывоз",
        "Публикации о новинках и акциях",
      ],
    },
    searches: {
      en: ["gift shop near me", "bike shop open now", "pharmacy open Sunday"],
      el: ["δώρα κοντά μου", "κατάστημα ποδηλάτων ανοιχτό τώρα", "φαρμακείο ανοιχτό Κυριακή"],
      ru: ["магазин подарков рядом", "веломагазин открыт сейчас", "аптека в воскресенье"],
    },
  },
];

export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
export const getIndustry = (slug: string) => industries.find((i) => i.slug === slug);

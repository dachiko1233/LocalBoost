// Privacy Policy and Terms, per locale. Facts here must match what the code really does:
// audits store place_id, score, issues, locale, salted IP hash and the typed name/city; Places
// details are only cached in memory; payments go through Dodo Payments; contact is WhatsApp/email.
// Have a lawyer review before relying on these texts. Bump `updated` whenever the meaning changes.
import type { Locale } from "@/i18n/routing";

export const legalEmail = "hello@rankinglocal.co";

/** A paragraph may start with a bold lead-in: "**Lead.** rest". */
export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  after?: string[];
};

export type LegalDoc = {
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
};

export type LegalKind = "privacy" | "terms";

/** ISO date of the last change in meaning, shown as "Last updated". */
export const legalUpdated: Record<LegalKind, string> = {
  privacy: "2026-12-30",
  terms: "2026-12-30",
};

export const legalLabels: Record<Locale, { updated: string; contents: string }> = {
  en: { updated: "Last updated", contents: "On this page" },
  el: { updated: "Τελευταία ενημέρωση", contents: "Σε αυτή τη σελίδα" },
  ru: { updated: "Последнее обновление", contents: "Содержание" },
};

const privacy: Record<Locale, LegalDoc> = {
  en: {
    title: "Privacy Policy",
    description:
      "What RankingLocal collects when you use the free visibility check, contact us or subscribe, why, who we share it with and how to use your GDPR rights.",
    intro:
      "This policy explains what personal data RankingLocal collects, why we collect it and what you can ask us to do with it. We keep it short and only collect what we need to run the free check and our services.",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          "RankingLocal (rankinglocal.co) helps cafés, restaurants, salons, clinics and shops around the world get found on Google Maps and in AI search. The service is operated from Cyprus by a sole trader, Dachi Maisashvili, who is the data controller for the personal data described here. You can reach us at hello@rankinglocal.co.",
        ],
      },
      {
        heading: "What we collect",
        paragraphs: ["**Free visibility check.** When you run a check we store:"],
        list: [
          "the business name and city you typed into the search;",
          "the Google place ID of the business you picked, the score we calculated and the issues we found;",
          "the language of the page and the time of the check;",
          "a salted, one-way hash of your IP address, used only to stop abuse. We do not store your IP address itself.",
        ],
        after: [
          "The business details shown in the check (address, rating, reviews, photos) come live from Google. We keep them in memory for at most 15 minutes and do not store them in our database.",
          "**When you contact us.** If you message us on WhatsApp or by email, we receive your name, phone number or email address and whatever you write to us.",
          "**When you become a client.** We agree the plan and how you pay with you directly. If you pay online, the payment is handled by Dodo Payments, which acts as merchant of record: we never see your full card details and receive only your name, email address, billing country and the status of your subscription.",
          "**When you are a client.** To do the work, we use information about your business and, where you give it, access to your Google Business Profile.",
          "**Server logs.** Our hosting provider keeps short-lived technical logs (IP address, browser, page requested, time) to keep the service secure and running.",
        ],
      },
      {
        heading: "Why we use it and our legal basis",
        list: [
          "To run the free check and show you the result: our legitimate interest in offering the check you asked for.",
          "To prevent abuse and keep the service secure, including rate limits: our legitimate interest.",
          "To reply to your messages and prepare an offer: steps you asked for before a contract, or our legitimate interest.",
          "To deliver a paid plan and bill for it: performance of our contract with you.",
          "To keep accounting and tax records: our legal obligations.",
        ],
        after: [
          "We do not use your data for automated decisions that have legal or similarly significant effects on you, and we do not sell it.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "The public website does not use advertising or analytics cookies. We use only what is strictly necessary: a cookie that remembers your language, and a secure login cookie for our own staff area. If we ever add analytics or advertising tools, we will update this policy and ask for your consent first where the law requires it.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: [
          "We share personal data only with service providers that help us run RankingLocal, and only as much as they need:",
        ],
        list: [
          "Google (Google Maps Platform / Places API): business search and details for the free check;",
          "Railway: hosting of our website, servers and database (EU West region);",
          "Resend: sending emails;",
          "Dodo Payments: checkout, billing and tax handling;",
          "WhatsApp (Meta): only if you choose to message us there.",
        ],
        after: [
          "We may also disclose data where the law requires it, for example to a tax authority or a court.",
        ],
      },
      {
        heading: "Transfers outside the EU",
        paragraphs: [
          "Some of these providers are based in, or use staff and servers in, countries outside the European Economic Area, such as the United States. Where that happens, the transfer is covered by an adequacy decision (such as the EU–US Data Privacy Framework) or by the European Commission's Standard Contractual Clauses.",
        ],
      },
      {
        heading: "How long we keep it",
        list: [
          "Free check records: up to 24 months, then deleted.",
          "Messages and enquiries that did not lead to work: up to 24 months after our last contact.",
          "Client and billing records: for as long as you are a client and afterwards for the period required by Cypriot tax and accounting law.",
          "Server logs: a few weeks, as set by our hosting provider.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "Under the GDPR you can ask us to give you a copy of your data, correct it, delete it, restrict or object to how we use it, or send it to you in a portable format. Where we rely on your consent, you can withdraw it at any time.",
          "Email hello@rankinglocal.co with your request. We will answer within one month. If you are unhappy with how we handle your data, you can complain to the Office of the Commissioner for Personal Data Protection in Cyprus (dataprotection.gov.cy) or to the authority in your own EU country.",
        ],
      },
      {
        heading: "How to ask for deletion",
        paragraphs: [
          "Email hello@rankinglocal.co from the address you used, or tell us the business name or phone number you used, and write “Please delete my data”. We will delete it from our systems, ask our providers to do the same where they hold it, and confirm by email within one month. We only keep what the law makes us keep, such as invoices.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use encrypted connections (HTTPS), hash IP addresses and passwords, limit who can access the data and keep our software up to date. No system is perfectly secure, so if we learn of a breach that puts you at risk we will tell you and the authority as the law requires.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "Our services are for businesses. We do not knowingly collect data from children under 16.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "We will update this page when our practices change and change the date at the top. If a change is significant, we will tell our clients by email.",
        ],
      },
    ],
  },
  el: {
    title: "Πολιτική Απορρήτου",
    description:
      "Ποια δεδομένα συλλέγει το RankingLocal όταν χρησιμοποιείτε τον δωρεάν έλεγχο, επικοινωνείτε μαζί μας ή εγγράφεστε, γιατί, με ποιους τα μοιραζόμαστε και πώς ασκείτε τα δικαιώματά σας βάσει GDPR.",
    intro:
      "Η πολιτική αυτή εξηγεί ποια προσωπικά δεδομένα συλλέγει το RankingLocal, γιατί τα συλλέγει και τι μπορείτε να μας ζητήσετε να κάνουμε με αυτά. Συλλέγουμε μόνο ό,τι χρειαζόμαστε για τον δωρεάν έλεγχο και τις υπηρεσίες μας.",
    sections: [
      {
        heading: "Ποιοι είμαστε",
        paragraphs: [
          "Το RankingLocal (rankinglocal.co) βοηθά καφέ, εστιατόρια, κομμωτήρια, κλινικές και καταστήματα σε όλο τον κόσμο να εμφανίζονται στους Χάρτες Google και στην αναζήτηση με τεχνητή νοημοσύνη. Την υπηρεσία λειτουργεί από την Κύπρο ελεύθερος επαγγελματίας, ο Ντάτσι Μαϊσασβίλι (Dachi Maisashvili), ο οποίος είναι ο υπεύθυνος επεξεργασίας για τα προσωπικά δεδομένα που περιγράφονται εδώ. Μπορείτε να επικοινωνήσετε μαζί μας στο hello@rankinglocal.co.",
        ],
      },
      {
        heading: "Τι συλλέγουμε",
        paragraphs: ["**Δωρεάν έλεγχος προβολής.** Όταν κάνετε έναν έλεγχο, αποθηκεύουμε:"],
        list: [
          "το όνομα της επιχείρησης και την πόλη που πληκτρολογήσατε στην αναζήτηση·",
          "το Google place ID της επιχείρησης που επιλέξατε, τη βαθμολογία που υπολογίσαμε και τα προβλήματα που βρήκαμε·",
          "τη γλώσσα της σελίδας και την ώρα του ελέγχου·",
          "ένα μονόδρομο hash (με salt) της διεύθυνσης IP σας, μόνο για την αποτροπή κατάχρησης. Δεν αποθηκεύουμε την ίδια τη διεύθυνση IP.",
        ],
        after: [
          "Τα στοιχεία της επιχείρησης που εμφανίζονται στον έλεγχο (διεύθυνση, βαθμολογία, κριτικές, φωτογραφίες) έρχονται απευθείας από τη Google. Τα κρατάμε στη μνήμη για έως 15 λεπτά και δεν τα αποθηκεύουμε στη βάση δεδομένων μας.",
          "**Όταν επικοινωνείτε μαζί μας.** Αν μας στείλετε μήνυμα στο WhatsApp ή με email, λαμβάνουμε το όνομά σας, τον αριθμό τηλεφώνου ή το email σας και ό,τι μας γράψετε.",
          "**Όταν γίνεστε πελάτης.** Συμφωνούμε μαζί σας απευθείας το πακέτο και τον τρόπο πληρωμής. Αν πληρώσετε online, την πληρωμή τη διαχειρίζεται η Dodo Payments ως έμπορος καταγραφής (merchant of record): δεν βλέπουμε ποτέ τα πλήρη στοιχεία της κάρτας σας και λαμβάνουμε μόνο το όνομα, το email, τη χώρα χρέωσης και την κατάσταση της συνδρομής σας.",
          "**Όταν είστε πελάτης.** Για να κάνουμε τη δουλειά, χρησιμοποιούμε πληροφορίες για την επιχείρησή σας και, όπου μας τη δίνετε, πρόσβαση στο Google Business Profile σας.",
          "**Αρχεία καταγραφής διακομιστή.** Ο πάροχος φιλοξενίας μας κρατά βραχύβια τεχνικά αρχεία (διεύθυνση IP, πρόγραμμα περιήγησης, σελίδα, ώρα) για την ασφάλεια και τη λειτουργία της υπηρεσίας.",
        ],
      },
      {
        heading: "Γιατί τα χρησιμοποιούμε και νομική βάση",
        list: [
          "Για να εκτελέσουμε τον δωρεάν έλεγχο και να σας δείξουμε το αποτέλεσμα: έννομο συμφέρον μας να προσφέρουμε τον έλεγχο που ζητήσατε.",
          "Για την αποτροπή κατάχρησης και την ασφάλεια της υπηρεσίας, όπως τα όρια αιτημάτων: έννομο συμφέρον μας.",
          "Για να απαντήσουμε στα μηνύματά σας και να ετοιμάσουμε προσφορά: ενέργειες που ζητήσατε πριν από τη σύναψη σύμβασης ή έννομο συμφέρον μας.",
          "Για να παρέχουμε ένα επί πληρωμή πακέτο και να το χρεώσουμε: εκτέλεση της σύμβασής μας μαζί σας.",
          "Για λογιστικά και φορολογικά αρχεία: νομικές μας υποχρεώσεις.",
        ],
        after: [
          "Δεν χρησιμοποιούμε τα δεδομένα σας για αυτοματοποιημένες αποφάσεις με νομικές ή παρόμοια σημαντικές συνέπειες και δεν τα πουλάμε.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "Ο δημόσιος ιστότοπος δεν χρησιμοποιεί cookies διαφήμισης ή στατιστικών. Χρησιμοποιούμε μόνο τα απολύτως απαραίτητα: ένα cookie που θυμάται τη γλώσσα σας και ένα ασφαλές cookie σύνδεσης για τον χώρο του προσωπικού μας. Αν προσθέσουμε ποτέ εργαλεία στατιστικών ή διαφήμισης, θα ενημερώσουμε αυτή την πολιτική και θα ζητήσουμε πρώτα τη συγκατάθεσή σας όπου το απαιτεί ο νόμος.",
        ],
      },
      {
        heading: "Με ποιους τα μοιραζόμαστε",
        paragraphs: [
          "Μοιραζόμαστε προσωπικά δεδομένα μόνο με παρόχους που μας βοηθούν να λειτουργούμε το RankingLocal και μόνο όσα χρειάζονται:",
        ],
        list: [
          "Google (Google Maps Platform / Places API): αναζήτηση και στοιχεία επιχειρήσεων για τον δωρεάν έλεγχο·",
          "Railway: φιλοξενία του ιστότοπου, των διακομιστών και της βάσης δεδομένων (περιοχή EU West)·",
          "Resend: αποστολή email·",
          "Dodo Payments: πληρωμή, χρέωση και φορολογικός χειρισμός·",
          "WhatsApp (Meta): μόνο αν επιλέξετε να μας γράψετε εκεί.",
        ],
        after: [
          "Μπορεί επίσης να γνωστοποιήσουμε δεδομένα όπου το απαιτεί ο νόμος, για παράδειγμα σε φορολογική αρχή ή δικαστήριο.",
        ],
      },
      {
        heading: "Διαβιβάσεις εκτός ΕΕ",
        paragraphs: [
          "Ορισμένοι από αυτούς τους παρόχους έχουν έδρα ή χρησιμοποιούν προσωπικό και διακομιστές σε χώρες εκτός του Ευρωπαϊκού Οικονομικού Χώρου, όπως οι ΗΠΑ. Σε αυτή την περίπτωση η διαβίβαση καλύπτεται από απόφαση επάρκειας (όπως το Πλαίσιο Προστασίας Δεδομένων ΕΕ–ΗΠΑ) ή από τις Τυποποιημένες Συμβατικές Ρήτρες της Ευρωπαϊκής Επιτροπής.",
        ],
      },
      {
        heading: "Πόσο καιρό τα κρατάμε",
        list: [
          "Αρχεία δωρεάν ελέγχων: έως 24 μήνες και μετά διαγράφονται.",
          "Μηνύματα και ερωτήματα που δεν οδήγησαν σε συνεργασία: έως 24 μήνες από την τελευταία επικοινωνία.",
          "Αρχεία πελατών και χρεώσεων: όσο είστε πελάτης και στη συνέχεια για το διάστημα που απαιτεί η κυπριακή φορολογική και λογιστική νομοθεσία.",
          "Αρχεία καταγραφής διακομιστή: λίγες εβδομάδες, όπως ορίζει ο πάροχος φιλοξενίας.",
        ],
      },
      {
        heading: "Τα δικαιώματά σας",
        paragraphs: [
          "Βάσει του GDPR μπορείτε να μας ζητήσετε αντίγραφο των δεδομένων σας, διόρθωση, διαγραφή, περιορισμό ή να αντιταχθείτε στη χρήση τους, ή να σας τα στείλουμε σε φορητή μορφή. Όπου βασιζόμαστε στη συγκατάθεσή σας, μπορείτε να την ανακαλέσετε οποτεδήποτε.",
          "Στείλτε το αίτημά σας στο hello@rankinglocal.co. Θα απαντήσουμε μέσα σε έναν μήνα. Αν δεν είστε ικανοποιημένοι, μπορείτε να υποβάλετε καταγγελία στο Γραφείο του Επιτρόπου Προστασίας Δεδομένων Προσωπικού Χαρακτήρα στην Κύπρο (dataprotection.gov.cy) ή στην αρχή της χώρας σας στην ΕΕ.",
        ],
      },
      {
        heading: "Πώς να ζητήσετε διαγραφή",
        paragraphs: [
          "Στείλτε email στο hello@rankinglocal.co από τη διεύθυνση που χρησιμοποιήσατε, ή πείτε μας το όνομα της επιχείρησης ή το τηλέφωνο που χρησιμοποιήσατε, και γράψτε «Παρακαλώ διαγράψτε τα δεδομένα μου». Θα τα διαγράψουμε από τα συστήματά μας, θα ζητήσουμε το ίδιο από τους παρόχους μας όπου τα διατηρούν και θα σας το επιβεβαιώσουμε με email μέσα σε έναν μήνα. Κρατάμε μόνο ό,τι μας υποχρεώνει ο νόμος, όπως τιμολόγια.",
        ],
      },
      {
        heading: "Ασφάλεια",
        paragraphs: [
          "Χρησιμοποιούμε κρυπτογραφημένες συνδέσεις (HTTPS), κάνουμε hash τις διευθύνσεις IP και τους κωδικούς, περιορίζουμε ποιος έχει πρόσβαση στα δεδομένα και ενημερώνουμε το λογισμικό μας. Κανένα σύστημα δεν είναι απόλυτα ασφαλές· αν μάθουμε για παραβίαση που σας θέτει σε κίνδυνο, θα ενημερώσουμε εσάς και την αρχή όπως ορίζει ο νόμος.",
        ],
      },
      {
        heading: "Παιδιά",
        paragraphs: [
          "Οι υπηρεσίες μας απευθύνονται σε επιχειρήσεις. Δεν συλλέγουμε εν γνώσει μας δεδομένα παιδιών κάτω των 16 ετών.",
        ],
      },
      {
        heading: "Αλλαγές στην πολιτική",
        paragraphs: [
          "Θα ενημερώνουμε αυτή τη σελίδα όταν αλλάζουν οι πρακτικές μας και θα αλλάζουμε την ημερομηνία στην κορυφή. Αν μια αλλαγή είναι σημαντική, θα ενημερώσουμε τους πελάτες μας με email.",
        ],
      },
    ],
  },
  ru: {
    title: "Политика конфиденциальности",
    description:
      "Какие данные собирает RankingLocal, когда вы проходите бесплатную проверку, пишете нам или оформляете подписку, зачем, кому мы их передаём и как воспользоваться правами по GDPR.",
    intro:
      "Эта политика объясняет, какие персональные данные собирает RankingLocal, зачем мы их собираем и что вы можете попросить нас с ними сделать. Мы собираем только то, что нужно для бесплатной проверки и наших услуг.",
    sections: [
      {
        heading: "Кто мы",
        paragraphs: [
          "RankingLocal (rankinglocal.co) помогает кафе, ресторанам, салонам, клиникам и магазинам по всему миру быть заметными в Google Картах и в ответах ИИ-поиска. Сервис работает на Кипре; оператор — индивидуальный предприниматель Дачи Маисашвили (Dachi Maisashvili), он же контролёр персональных данных, описанных здесь. Связаться с нами можно по адресу hello@rankinglocal.co.",
        ],
      },
      {
        heading: "Какие данные мы собираем",
        paragraphs: [
          "**Бесплатная проверка видимости.** Когда вы запускаете проверку, мы сохраняем:",
        ],
        list: [
          "название бизнеса и город, которые вы ввели в поиск;",
          "Google place ID выбранного бизнеса, рассчитанную оценку и найденные проблемы;",
          "язык страницы и время проверки;",
          "необратимый хеш вашего IP-адреса (с солью) — только для защиты от злоупотреблений. Сам IP-адрес мы не храним.",
        ],
        after: [
          "Данные о бизнесе в проверке (адрес, рейтинг, отзывы, фотографии) мы получаем напрямую от Google. Мы держим их в памяти не дольше 15 минут и не сохраняем в базе данных.",
          "**Когда вы пишете нам.** Если вы пишете в WhatsApp или по email, мы получаем ваше имя, номер телефона или email и текст сообщения.",
          "**Когда вы становитесь клиентом.** Тариф и способ оплаты мы согласуем с вами напрямую. Если вы платите онлайн, платёж обрабатывает Dodo Payments в роли продавца (merchant of record): мы никогда не видим полных данных вашей карты и получаем только ваше имя, email, страну плательщика и статус подписки.",
          "**Когда вы наш клиент.** Для работы мы используем информацию о вашем бизнесе и, если вы её предоставите, доступ к вашему профилю Google Business Profile.",
          "**Логи сервера.** Наш хостинг-провайдер хранит краткосрочные технические логи (IP-адрес, браузер, страница, время) для безопасности и стабильной работы сервиса.",
        ],
      },
      {
        heading: "Зачем мы их используем и правовое основание",
        list: [
          "Чтобы провести бесплатную проверку и показать результат — наш законный интерес предоставить проверку, которую вы запросили.",
          "Чтобы предотвращать злоупотребления и обеспечивать безопасность, включая ограничение числа запросов, — наш законный интерес.",
          "Чтобы ответить на ваши сообщения и подготовить предложение — действия по вашему запросу до заключения договора или наш законный интерес.",
          "Чтобы оказывать услуги по платному тарифу и выставлять счета — исполнение договора с вами.",
          "Чтобы вести бухгалтерский и налоговый учёт — наши обязанности по закону.",
        ],
        after: [
          "Мы не используем ваши данные для автоматизированных решений с юридическими или аналогично значимыми последствиями и не продаём их.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "Публичный сайт не использует рекламные или аналитические cookies. Мы используем только строго необходимые: cookie, запоминающий выбранный язык, и защищённый cookie входа в служебный раздел для наших сотрудников. Если мы когда-либо добавим инструменты аналитики или рекламы, мы обновим эту политику и, где этого требует закон, сначала спросим ваше согласие.",
        ],
      },
      {
        heading: "Кому мы передаём данные",
        paragraphs: [
          "Мы передаём персональные данные только поставщикам, которые помогают нам работать, и только в необходимом объёме:",
        ],
        list: [
          "Google (Google Maps Platform / Places API) — поиск и данные о бизнесе для бесплатной проверки;",
          "Railway — хостинг сайта, серверов и базы данных (регион EU West);",
          "Resend — отправка email;",
          "Dodo Payments — оплата, выставление счетов и налоги;",
          "WhatsApp (Meta) — только если вы решите написать нам там.",
        ],
        after: [
          "Мы также можем раскрыть данные, если этого требует закон, например налоговому органу или суду.",
        ],
      },
      {
        heading: "Передача за пределы ЕС",
        paragraphs: [
          "Некоторые из этих поставщиков находятся или используют сотрудников и серверы за пределами Европейской экономической зоны, например в США. В таких случаях передача основана на решении о достаточности защиты (например, EU–US Data Privacy Framework) или на Стандартных договорных условиях Европейской комиссии.",
        ],
      },
      {
        heading: "Сколько мы храним данные",
        list: [
          "Записи бесплатных проверок — до 24 месяцев, затем удаляются.",
          "Сообщения и запросы, которые не привели к сотрудничеству, — до 24 месяцев после последнего контакта.",
          "Данные клиентов и счета — пока вы наш клиент, а затем в течение срока, установленного налоговым и бухгалтерским законодательством Кипра.",
          "Логи сервера — несколько недель, в соответствии с настройками хостинг-провайдера.",
        ],
      },
      {
        heading: "Ваши права",
        paragraphs: [
          "По GDPR вы можете попросить нас предоставить копию ваших данных, исправить их, удалить, ограничить их обработку или возразить против неё, а также передать их вам в переносимом формате. Если обработка основана на вашем согласии, вы можете отозвать его в любой момент.",
          "Напишите нам на hello@rankinglocal.co. Мы ответим в течение месяца. Если вас не устраивает, как мы обращаемся с вашими данными, вы можете подать жалобу в Офис Уполномоченного по защите персональных данных Кипра (dataprotection.gov.cy) или в надзорный орган вашей страны ЕС.",
        ],
      },
      {
        heading: "Как запросить удаление",
        paragraphs: [
          "Напишите на hello@rankinglocal.co с адреса, который вы использовали, или укажите название бизнеса или телефон, которые вы использовали, и напишите «Прошу удалить мои данные». Мы удалим их из наших систем, попросим поставщиков сделать то же, где данные хранятся у них, и подтвердим по email в течение месяца. Мы сохраняем только то, что обязаны хранить по закону, например счета.",
        ],
      },
      {
        heading: "Безопасность",
        paragraphs: [
          "Мы используем зашифрованные соединения (HTTPS), хешируем IP-адреса и пароли, ограничиваем доступ к данным и обновляем программное обеспечение. Ни одна система не защищена полностью; если мы узнаем об утечке, которая создаёт риск для вас, мы сообщим вам и надзорному органу, как требует закон.",
        ],
      },
      {
        heading: "Дети",
        paragraphs: [
          "Наши услуги предназначены для бизнеса. Мы сознательно не собираем данные детей младше 16 лет.",
        ],
      },
      {
        heading: "Изменения политики",
        paragraphs: [
          "Мы обновляем эту страницу, когда меняются наши практики, и меняем дату вверху. О существенных изменениях мы сообщим клиентам по email.",
        ],
      },
    ],
  },
};

const terms: Record<Locale, LegalDoc> = {
  en: {
    title: "Terms of Service",
    description:
      "The terms for using rankinglocal.co, the free visibility check and RankingLocal's monthly local-marketing plans: billing, cancellation, responsibilities and liability.",
    intro:
      "These terms apply when you use rankinglocal.co, run the free visibility check or subscribe to one of our plans. By doing so you agree to them. Please read them; they are written to be short and plain.",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          'RankingLocal ("we", "us") helps local businesses around the world get found on Google Maps and in AI search. The service is operated from Cyprus by a sole trader, Dachi Maisashvili. Contact: hello@rankinglocal.co.',
        ],
      },
      {
        heading: "What we do",
        paragraphs: [
          "We help local businesses get found online: setting up and improving Google Business Profiles, posting updates, helping you collect and reply to genuine reviews, and improving how your business appears in AI search answers. What is included in each plan is described on our pricing section at the time you subscribe.",
        ],
      },
      {
        heading: "The free visibility check",
        paragraphs: [
          "The free check gives an estimate based on public data from Google at the moment you run it. It is for information only, may be incomplete or out of date, and is not professional advice. Please do not use automated tools to run checks in bulk or try to get around our rate limits.",
          "RankingLocal is not affiliated with, endorsed by or sponsored by Google. Google, Google Maps and Google Business Profile are trademarks of Google LLC.",
        ],
      },
      {
        heading: "No guaranteed rankings",
        paragraphs: [
          "Google, AI assistants and other platforms decide on their own what to show and in what order, and they change their systems often. We do the work carefully and tell you honestly what we see, but we cannot promise a specific position, number of reviews, calls or sales.",
        ],
      },
      {
        heading: "Plans, payment and renewal",
        list: [
          "Plans are billed monthly in advance, in euros, at the price shown when you subscribe.",
          "If you pay online, checkout and billing are handled by Dodo Payments as merchant of record, so their checkout terms also apply to the payment, and taxes are calculated at checkout.",
          "Your plan renews automatically each month until you cancel.",
          "If we change a plan's price, we will tell you at least 30 days before it applies to you. You can cancel before then.",
          "If a payment fails, we may pause work until it is settled.",
        ],
      },
      {
        heading: "Cancellation and refunds",
        paragraphs: [
          "There is no minimum term. You can cancel any time by writing to us or through the link in your billing emails. Cancellation takes effect at the end of the month you have already paid for, and we do not refund partial months, except where the law says otherwise.",
          "Our plans are meant for businesses. If you are a consumer under EU law, you have a 14-day right to withdraw from the contract. If you ask us to start work within those 14 days and then withdraw, you pay only for the work done up to that point.",
        ],
      },
      {
        heading: "Your responsibilities",
        list: [
          "You confirm that you own the business or are authorised to act for it.",
          "You give us accurate information and the access we need (for example manager access to your Google Business Profile), and you keep your own login details safe.",
          "You follow the rules of the platforms involved, such as Google's policies for Business Profiles and reviews.",
          "You are responsible for the products, services, prices and claims of your own business.",
        ],
      },
      {
        heading: "Reviews: genuine only",
        paragraphs: [
          "We only help you ask real customers for honest reviews and reply to them. We do not buy, write or fake reviews, offer incentives for positive reviews, or post reviews of competitors, and we will not do so if asked. Doing any of this can get a Business Profile suspended.",
        ],
      },
      {
        heading: "Your profile and content stay yours",
        paragraphs: [
          "You keep ownership of your Google Business Profile, your photos, texts and other content. You give us permission to use them only to provide the service. When you cancel, we hand everything back and remove our access. The content of rankinglocal.co (texts, design, logo) belongs to us.",
        ],
      },
      {
        heading: "Liability",
        paragraphs: [
          "We are not liable for losses caused by third-party platforms (for example a Google suspension, algorithm change or outage), for indirect losses such as lost profit or revenue, or for information you gave us that was wrong. Our total liability to you for any claim is limited to the fees you paid us in the 3 months before the claim.",
          "Nothing in these terms limits liability that cannot be limited by law, such as for fraud or gross negligence, or your mandatory rights as a consumer.",
        ],
      },
      {
        heading: "Suspension and termination",
        paragraphs: [
          "We may stop working with you or end your plan if you break these terms, ask us to do something against platform rules or the law, or do not pay. If we end a plan without such a reason, we will refund any month you paid for but did not receive.",
        ],
      },
      {
        heading: "Changes to these terms",
        paragraphs: [
          "We may update these terms. We will change the date at the top and, for significant changes, tell clients by email at least 30 days before they apply. Continuing to use the service after that means you accept the new terms.",
        ],
      },
      {
        heading: "Law and disputes",
        paragraphs: [
          "These terms are governed by the laws of the Republic of Cyprus, and the courts of Cyprus have jurisdiction. If you are a consumer, you keep the protection of the mandatory laws of the country where you live and may bring a claim there. Before going to court, please write to us; most issues can be solved quickly.",
        ],
      },
    ],
  },
  el: {
    title: "Όροι Χρήσης",
    description:
      "Οι όροι χρήσης του rankinglocal.co, του δωρεάν ελέγχου προβολής και των μηνιαίων πακέτων τοπικού μάρκετινγκ του RankingLocal: χρέωση, ακύρωση, υποχρεώσεις και ευθύνη.",
    intro:
      "Οι όροι αυτοί ισχύουν όταν χρησιμοποιείτε το rankinglocal.co, κάνετε τον δωρεάν έλεγχο προβολής ή εγγράφεστε σε κάποιο πακέτο μας. Κάνοντάς το, τους αποδέχεστε. Είναι γραμμένοι σύντομα και απλά· παρακαλούμε διαβάστε τους.",
    sections: [
      {
        heading: "Ποιοι είμαστε",
        paragraphs: [
          "Το RankingLocal («εμείς») βοηθά τοπικές επιχειρήσεις σε όλο τον κόσμο να εμφανίζονται στους Χάρτες Google και στην αναζήτηση με τεχνητή νοημοσύνη. Την υπηρεσία λειτουργεί από την Κύπρο ελεύθερος επαγγελματίας, ο Ντάτσι Μαϊσασβίλι (Dachi Maisashvili). Επικοινωνία: hello@rankinglocal.co.",
        ],
      },
      {
        heading: "Τι κάνουμε",
        paragraphs: [
          "Βοηθάμε τοπικές επιχειρήσεις να βρίσκονται online: δημιουργία και βελτίωση του Google Business Profile, δημοσιεύσεις, βοήθεια στη συλλογή και απάντηση γνήσιων κριτικών, και βελτίωση της εμφάνισης της επιχείρησής σας στις απαντήσεις της αναζήτησης με AI. Τι περιλαμβάνει κάθε πακέτο περιγράφεται στην ενότητα τιμών κατά τη στιγμή της εγγραφής σας.",
        ],
      },
      {
        heading: "Ο δωρεάν έλεγχος προβολής",
        paragraphs: [
          "Ο δωρεάν έλεγχος δίνει μια εκτίμηση βάσει δημόσιων δεδομένων της Google τη στιγμή που τον εκτελείτε. Είναι μόνο ενημερωτικός, μπορεί να είναι ελλιπής ή μη ενημερωμένος και δεν αποτελεί επαγγελματική συμβουλή. Μη χρησιμοποιείτε αυτοματοποιημένα εργαλεία για μαζικούς ελέγχους ή για να παρακάμψετε τα όρια αιτημάτων μας.",
          "Το RankingLocal δεν συνδέεται με τη Google, ούτε υποστηρίζεται ή χρηματοδοτείται από αυτήν. Τα Google, Google Maps και Google Business Profile είναι εμπορικά σήματα της Google LLC.",
        ],
      },
      {
        heading: "Χωρίς εγγυημένες θέσεις",
        paragraphs: [
          "Η Google, οι βοηθοί AI και άλλες πλατφόρμες αποφασίζουν μόνες τους τι θα δείξουν και με ποια σειρά, και αλλάζουν συχνά τα συστήματά τους. Κάνουμε τη δουλειά με προσοχή και σας λέμε ειλικρινά τι βλέπουμε, αλλά δεν μπορούμε να υποσχεθούμε συγκεκριμένη θέση, αριθμό κριτικών, κλήσεων ή πωλήσεων.",
        ],
      },
      {
        heading: "Πακέτα, πληρωμή και ανανέωση",
        list: [
          "Τα πακέτα χρεώνονται μηνιαία και προκαταβολικά, σε ευρώ, στην τιμή που εμφανίζεται κατά την εγγραφή.",
          "Αν πληρώσετε online, την πληρωμή και τη χρέωση τις διαχειρίζεται η Dodo Payments ως έμπορος καταγραφής, οπότε για την πληρωμή ισχύουν και οι δικοί της όροι και οι φόροι υπολογίζονται κατά την πληρωμή.",
          "Το πακέτο σας ανανεώνεται αυτόματα κάθε μήνα μέχρι να το ακυρώσετε.",
          "Αν αλλάξουμε την τιμή ενός πακέτου, θα σας ενημερώσουμε τουλάχιστον 30 ημέρες πριν ισχύσει για εσάς. Μπορείτε να ακυρώσετε πριν από τότε.",
          "Αν μια πληρωμή αποτύχει, μπορεί να σταματήσουμε προσωρινά τη δουλειά μέχρι να τακτοποιηθεί.",
        ],
      },
      {
        heading: "Ακύρωση και επιστροφές χρημάτων",
        paragraphs: [
          "Δεν υπάρχει ελάχιστη διάρκεια. Μπορείτε να ακυρώσετε οποτεδήποτε γράφοντάς μας ή μέσω του συνδέσμου στα email χρέωσης. Η ακύρωση ισχύει στο τέλος του μήνα που έχετε ήδη πληρώσει και δεν επιστρέφουμε χρήματα για μέρος μήνα, εκτός αν ο νόμος ορίζει διαφορετικά.",
          "Τα πακέτα μας απευθύνονται σε επιχειρήσεις. Αν είστε καταναλωτής κατά το δίκαιο της ΕΕ, έχετε δικαίωμα υπαναχώρησης 14 ημερών. Αν μας ζητήσετε να ξεκινήσουμε μέσα σε αυτές τις 14 ημέρες και μετά υπαναχωρήσετε, πληρώνετε μόνο τη δουλειά που έγινε μέχρι τότε.",
        ],
      },
      {
        heading: "Οι υποχρεώσεις σας",
        list: [
          "Επιβεβαιώνετε ότι είστε ιδιοκτήτης της επιχείρησης ή ότι έχετε εξουσιοδότηση να ενεργείτε για λογαριασμό της.",
          "Μας δίνετε ακριβείς πληροφορίες και την πρόσβαση που χρειαζόμαστε (για παράδειγμα πρόσβαση διαχειριστή στο Google Business Profile) και φυλάτε τα δικά σας στοιχεία σύνδεσης.",
          "Τηρείτε τους κανόνες των πλατφορμών, όπως τις πολιτικές της Google για τα Business Profiles και τις κριτικές.",
          "Είστε υπεύθυνοι για τα προϊόντα, τις υπηρεσίες, τις τιμές και τους ισχυρισμούς της επιχείρησής σας.",
        ],
      },
      {
        heading: "Κριτικές: μόνο γνήσιες",
        paragraphs: [
          "Σας βοηθάμε μόνο να ζητάτε από πραγματικούς πελάτες ειλικρινείς κριτικές και να τους απαντάτε. Δεν αγοράζουμε, δεν γράφουμε και δεν πλαστογραφούμε κριτικές, δεν προσφέρουμε ανταλλάγματα για θετικές κριτικές και δεν γράφουμε κριτικές για ανταγωνιστές, ούτε θα το κάνουμε αν μας ζητηθεί. Κάτι τέτοιο μπορεί να οδηγήσει σε αναστολή του Business Profile.",
        ],
      },
      {
        heading: "Το προφίλ και το περιεχόμενό σας παραμένουν δικά σας",
        paragraphs: [
          "Παραμένετε ιδιοκτήτης του Google Business Profile, των φωτογραφιών, των κειμένων και του υπόλοιπου περιεχομένου σας. Μας δίνετε άδεια να τα χρησιμοποιούμε μόνο για την παροχή της υπηρεσίας. Όταν ακυρώσετε, σας τα επιστρέφουμε όλα και αφαιρούμε την πρόσβασή μας. Το περιεχόμενο του rankinglocal.co (κείμενα, σχέδιο, λογότυπο) ανήκει σε εμάς.",
        ],
      },
      {
        heading: "Ευθύνη",
        paragraphs: [
          "Δεν ευθυνόμαστε για ζημίες που προκαλούν τρίτες πλατφόρμες (για παράδειγμα αναστολή από τη Google, αλλαγή αλγορίθμου ή διακοπή λειτουργίας), για έμμεσες ζημίες όπως διαφυγόντα κέρδη ή έσοδα, ή για λανθασμένες πληροφορίες που μας δώσατε. Η συνολική μας ευθύνη για οποιαδήποτε αξίωση περιορίζεται στα ποσά που μας πληρώσατε τους 3 μήνες πριν από την αξίωση.",
          "Τίποτα σε αυτούς τους όρους δεν περιορίζει ευθύνη που δεν μπορεί να περιοριστεί κατά τον νόμο, όπως για δόλο ή βαριά αμέλεια, ούτε τα αναγκαστικά σας δικαιώματα ως καταναλωτή.",
        ],
      },
      {
        heading: "Αναστολή και λήξη",
        paragraphs: [
          "Μπορεί να σταματήσουμε τη συνεργασία ή να λήξουμε το πακέτο σας αν παραβιάσετε αυτούς τους όρους, μας ζητήσετε κάτι αντίθετο με τους κανόνες των πλατφορμών ή τον νόμο, ή δεν πληρώσετε. Αν λήξουμε ένα πακέτο χωρίς τέτοιο λόγο, θα σας επιστρέψουμε τον μήνα που πληρώσατε αλλά δεν λάβατε.",
        ],
      },
      {
        heading: "Αλλαγές στους όρους",
        paragraphs: [
          "Μπορεί να ενημερώσουμε αυτούς τους όρους. Θα αλλάζουμε την ημερομηνία στην κορυφή και, για σημαντικές αλλαγές, θα ενημερώνουμε τους πελάτες με email τουλάχιστον 30 ημέρες πριν ισχύσουν. Η συνέχιση της χρήσης της υπηρεσίας μετά από αυτό σημαίνει ότι αποδέχεστε τους νέους όρους.",
        ],
      },
      {
        heading: "Δίκαιο και διαφορές",
        paragraphs: [
          "Οι όροι αυτοί διέπονται από το δίκαιο της Κυπριακής Δημοκρατίας και αρμόδια είναι τα δικαστήρια της Κύπρου. Αν είστε καταναλωτής, διατηρείτε την προστασία των αναγκαστικών διατάξεων της χώρας όπου ζείτε και μπορείτε να προσφύγετε εκεί. Πριν πάτε στο δικαστήριο, γράψτε μας· τα περισσότερα θέματα λύνονται γρήγορα.",
        ],
      },
    ],
  },
  ru: {
    title: "Условия использования",
    description:
      "Условия использования rankinglocal.co, бесплатной проверки видимости и ежемесячных тарифов RankingLocal по локальному маркетингу: оплата, отмена, обязанности и ответственность.",
    intro:
      "Эти условия действуют, когда вы пользуетесь rankinglocal.co, проходите бесплатную проверку видимости или оформляете один из наших тарифов. Делая это, вы их принимаете. Мы постарались написать их коротко и просто — пожалуйста, прочитайте.",
    sections: [
      {
        heading: "Кто мы",
        paragraphs: [
          "RankingLocal («мы») помогает местному бизнесу по всему миру быть заметным в Google Картах и в ответах ИИ-поиска. Оператор сервиса — индивидуальный предприниматель на Кипре Дачи Маисашвили (Dachi Maisashvili). Контакт: hello@rankinglocal.co.",
        ],
      },
      {
        heading: "Что мы делаем",
        paragraphs: [
          "Мы помогаем местному бизнесу находиться в интернете: настраиваем и улучшаем профиль Google Business Profile, публикуем обновления, помогаем собирать настоящие отзывы и отвечать на них, улучшаем то, как ваш бизнес показывается в ответах AI-поиска. Что входит в каждый тариф, описано в разделе цен на момент оформления.",
        ],
      },
      {
        heading: "Бесплатная проверка видимости",
        paragraphs: [
          "Бесплатная проверка даёт оценку на основе публичных данных Google на момент запуска. Она носит информационный характер, может быть неполной или устаревшей и не является профессиональной консультацией. Пожалуйста, не используйте автоматические инструменты для массовых проверок и не пытайтесь обойти наши ограничения запросов.",
          "RankingLocal не связан с Google, не одобрен и не спонсируется Google. Google, Google Maps и Google Business Profile — товарные знаки Google LLC.",
        ],
      },
      {
        heading: "Позиции не гарантируются",
        paragraphs: [
          "Google, AI-ассистенты и другие платформы сами решают, что и в каком порядке показывать, и часто меняют свои алгоритмы. Мы работаем внимательно и честно говорим, что видим, но не можем обещать конкретную позицию, количество отзывов, звонков или продаж.",
        ],
      },
      {
        heading: "Тарифы, оплата и продление",
        list: [
          "Тарифы оплачиваются ежемесячно авансом, в евро, по цене, указанной при оформлении.",
          "Если вы платите онлайн, оплату и счета обрабатывает Dodo Payments в роли продавца (merchant of record), поэтому к платежу также применяются их условия, а налоги рассчитываются при оплате.",
          "Тариф продлевается автоматически каждый месяц, пока вы его не отмените.",
          "Если мы изменим цену тарифа, мы сообщим вам минимум за 30 дней до того, как она начнёт действовать для вас. До этого вы можете отменить подписку.",
          "Если платёж не прошёл, мы можем приостановить работу до его оплаты.",
        ],
      },
      {
        heading: "Отмена и возврат средств",
        paragraphs: [
          "Минимального срока нет. Вы можете отменить подписку в любой момент, написав нам или по ссылке в письмах об оплате. Отмена вступает в силу в конце уже оплаченного месяца; за неполный месяц мы деньги не возвращаем, если закон не требует иного.",
          "Наши тарифы рассчитаны на бизнес. Если по праву ЕС вы являетесь потребителем, у вас есть 14 дней на отказ от договора. Если вы попросили начать работу в течение этих 14 дней, а затем отказались, вы оплачиваете только работу, выполненную до этого момента.",
        ],
      },
      {
        heading: "Ваши обязанности",
        list: [
          "Вы подтверждаете, что являетесь владельцем бизнеса или уполномочены действовать от его имени.",
          "Вы предоставляете точную информацию и необходимый доступ (например, доступ менеджера к профилю Google Business Profile) и сами храните свои данные для входа в безопасности.",
          "Вы соблюдаете правила платформ, например правила Google для профилей компаний и отзывов.",
          "Вы отвечаете за товары, услуги, цены и заявления своего бизнеса.",
        ],
      },
      {
        heading: "Отзывы — только настоящие",
        paragraphs: [
          "Мы помогаем только просить настоящих клиентов оставить честные отзывы и отвечать на них. Мы не покупаем, не пишем и не подделываем отзывы, не даём вознаграждение за положительные отзывы и не пишем отзывы о конкурентах — и не будем этого делать по просьбе. Такие действия могут привести к блокировке профиля компании.",
        ],
      },
      {
        heading: "Ваш профиль и контент остаются вашими",
        paragraphs: [
          "Вы остаётесь владельцем профиля Google Business Profile, фотографий, текстов и другого контента. Вы разрешаете нам использовать их только для оказания услуги. При отмене мы всё возвращаем и удаляем свой доступ. Контент rankinglocal.co (тексты, дизайн, логотип) принадлежит нам.",
        ],
      },
      {
        heading: "Ответственность",
        paragraphs: [
          "Мы не отвечаем за убытки, вызванные сторонними платформами (например, блокировкой со стороны Google, изменением алгоритма или сбоем), за косвенные убытки, такие как упущенная прибыль или выручка, а также за неверную информацию, которую вы нам предоставили. Наша общая ответственность по любой претензии ограничена суммой, которую вы заплатили нам за 3 месяца до претензии.",
          "Ничто в этих условиях не ограничивает ответственность, которую нельзя ограничить по закону, например за мошенничество или грубую небрежность, и не ограничивает ваши обязательные права как потребителя.",
        ],
      },
      {
        heading: "Приостановка и прекращение",
        paragraphs: [
          "Мы можем прекратить работу с вами или закрыть ваш тариф, если вы нарушаете эти условия, просите сделать что-то против правил платформ или закона, либо не платите. Если мы закроем тариф без такой причины, мы вернём деньги за оплаченный, но не оказанный месяц.",
        ],
      },
      {
        heading: "Изменения условий",
        paragraphs: [
          "Мы можем обновлять эти условия. Мы изменим дату вверху и о существенных изменениях сообщим клиентам по email минимум за 30 дней до их вступления в силу. Продолжая пользоваться сервисом после этого, вы принимаете новые условия.",
        ],
      },
      {
        heading: "Право и споры",
        paragraphs: [
          "Эти условия регулируются законодательством Республики Кипр, споры рассматривают суды Кипра. Если вы потребитель, за вами сохраняется защита обязательных норм страны вашего проживания, и вы можете обратиться в суд там. Прежде чем идти в суд, пожалуйста, напишите нам — большинство вопросов решается быстро.",
        ],
      },
    ],
  },
};

export const legal: Record<LegalKind, Record<Locale, LegalDoc>> = { privacy, terms };

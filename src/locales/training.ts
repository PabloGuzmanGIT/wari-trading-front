import type { Locale } from '@/locales/config';

/**
 * Textos de /training (capacitaciones). Los cursos vienen del backend
 * (/api/cursos) en es/en; /ja muestra los cursos en inglés.
 * Regla: sin fechas, instructores ni avales inventados.
 */
const es = {
  metaTitle: 'Capacitaciones en café, cacao y tostado',
  metaDescription:
    'Cursos presenciales y vivenciales en Ayacucho: cata de café, tostado, del cacao al chocolate, poscosecha, marca y giras de origen VRAEM. También programas in-company para empresas y cooperativas.',
  eyebrow: 'Capacitaciones',
  title: 'Aprende café y cacao',
  titleAccent: 'donde se procesan',
  subtitle:
    'Talleres presenciales en nuestra planta de Ayacucho y en el origen VRAEM. Práctica real con tostador, línea de cacao y productores. Programas a medida para empresas y cooperativas.',
  ctaCatalog: 'Ver cursos',
  ctaCorporate: 'Capacitación para mi empresa',

  whyTitle: 'Por qué aprender con nosotros',
  why: [
    { t: 'Planta real, no un aula', d: 'Practicas con el tostador de 5 kg y la línea de cacao donde procesamos producto para clientes.' },
    { t: 'Desde el origen', d: 'Trabajamos con café y cacao del VRAEM y conocemos la cadena desde la chacra hasta el comprador.' },
    { t: 'Grupos reducidos', d: 'Cupos limitados para que cada participante practique, no solo mire.' },
    { t: 'Certificado de participación', d: 'Cada participante que asiste recibe su certificado con código de verificación.' },
  ],

  catalogTitle: 'Cursos',
  catalogSubtitle:
    'Programas en preparación. Únete a la lista del curso que te interesa: abrimos fechas cuando hay un grupo suficiente y te avisamos primero.',
  filterAll: 'Todos',
  empty: 'Pronto publicaremos el catálogo. Déjanos tus datos abajo y te avisamos.',
  hours: 'h',
  priceFrom: 'Desde',
  priceAsk: 'Precio por confirmar',
  nextDate: 'Próxima fecha',
  noDate: 'Próxima edición: por confirmar',
  moreInfo: 'Ver curso',
  interested: 'Me interesa',

  howTitle: '¿Cómo se abre una fecha?',
  howSubtitle:
    'Cada curso lo dicta un especialista, por eso necesita un grupo mínimo. Así funciona:',
  how: [
    { t: 'Te anotas', d: 'Te sumas a la lista de interés del curso. Sin pago ni compromiso.' },
    { t: 'Publicamos una fecha', d: 'Cuando hay suficientes interesados, proponemos una fecha con cupo mínimo y fecha límite.' },
    { t: 'Separas tu cupo', d: 'Reservas con un adelanto por Yape o transferencia.' },
    { t: 'Se confirma', d: 'Al completar el cupo mínimo confirmamos el curso. Si no se llega, reprogramamos y mantienes tu cupo o te devolvemos el adelanto.' },
  ],

  corporateEyebrow: 'Empresas y cooperativas',
  corporateTitle: 'Capacitación in-company a medida',
  corporateSubtitle:
    'Diseñamos el programa según tu equipo y objetivos, en nuestra planta o en tu local. Tarifa cerrada por grupo: no depende de completar cupos.',
  corporate: [
    { t: 'Cafeterías, hoteles y restaurantes', d: 'Cata, preparación y servicio de café para tu personal.' },
    { t: 'Experiencias para equipos', d: 'Cata guiada o taller de chocolate como actividad de integración o regalo corporativo.' },
    { t: 'Cooperativas y asociaciones', d: 'Poscosecha, calidad y trazabilidad EUDR para socios productores. Puede postularse a programas como DEVIDA, Agroideas o Sierra y Selva Exportadora.' },
    { t: 'Exportadores y compradores', d: 'Programas de calidad para tus proveedores en origen.' },
  ],
  corporateCta: 'Solicitar propuesta',

  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Ya hay fechas confirmadas?', a: 'Aún no. Los cursos están en preparación y abrimos fechas cuando hay un grupo mínimo de interesados. Únete a la lista y te avisamos primero.' },
    { q: '¿Por qué hay un cupo mínimo?', a: 'Cada curso lo dicta un especialista y usa insumos y equipo de planta. El cupo mínimo permite mantener un precio accesible.' },
    { q: '¿Qué pasa si no se completa el cupo?', a: 'Reprogramamos la fecha y mantienes tu cupo, o te devolvemos el adelanto completo, como prefieras.' },
    { q: '¿Dónde son los cursos?', a: 'En nuestra planta de Ayacucho (Huamanga). Las giras de origen se realizan en fincas del VRAEM. Los programas in-company pueden ser en tu local.' },
    { q: '¿Necesito experiencia previa?', a: 'No. Los cursos iniciales están pensados para quienes empiezan; los programas a medida se adaptan al nivel del grupo.' },
    { q: '¿Emiten comprobante?', a: 'Sí, emitimos comprobante de pago por el servicio de capacitación.' },
  ],

  formTitle: 'Únete a la lista',
  formSubtitle: 'Te escribimos cuando abramos fecha. Sin compromiso.',
  formCorporateTitle: 'Solicita una propuesta para tu equipo',
  typeIndividual: 'Para mí',
  typeCorporate: 'Para mi empresa / cooperativa',
  fieldCourse: 'Curso de interés',
  courseAny: 'Aún no sé / a medida',
  fieldDate: 'Fecha',
  dateAny: 'Cualquier fecha / la próxima',
  fieldName: 'Nombre completo',
  fieldEmail: 'Correo',
  fieldWhatsapp: 'WhatsApp',
  contactHint: 'Deja al menos un correo o un WhatsApp.',
  fieldCompany: 'Empresa o cooperativa',
  fieldPeople: 'N.° aproximado de personas',
  fieldCity: 'Ciudad',
  fieldMessage: 'Cuéntanos qué buscas (opcional)',
  messagePlaceholderCorporate: 'Objetivo, perfil del equipo, fechas tentativas, lugar…',
  submit: 'Enviar',
  submitting: 'Enviando…',
  success: '¡Listo! Te escribiremos cuando abramos fecha.',
  successCorporate: '¡Gracias! Te contactaremos para preparar la propuesta.',
  error: 'No se pudo enviar. Intenta de nuevo o escríbenos por WhatsApp.',
  needContact: 'Deja un correo o un WhatsApp para poder contactarte.',
  privacy:
    'Autorizo a Wari Trading Foods a usar mis datos solo para informarme sobre este curso, conforme a la Ley N.° 29733.',
  whatsappText: 'Hola, me interesa una capacitación de Wari Trading Foods.',
  whatsappCta: 'Consultar por WhatsApp',

  detail: {
    back: 'Todas las capacitaciones',
    audience: 'Dirigido a',
    duration: 'Duración',
    format: 'Formato',
    level: 'Nivel',
    price: 'Inversión',
    learn: 'Qué aprenderás',
    syllabus: 'Temario',
    includes: 'Incluye',
    dates: 'Fechas',
    seatsProgress: 'Se confirma al completar {min} cupos · van {n}',
    confirmed: 'Confirmado',
    deadline: 'Confirmación hasta el {date}',
    deposit: 'Separa con S/ {amount}',
    seatsLeft: 'Quedan {n} cupos',
    full: 'Cupos completos',
    chooseDate: 'Quiero esta fecha',
    policy:
      'Si no se completa el cupo mínimo hasta la fecha límite, reprogramamos (mantienes tu cupo) o te devolvemos el adelanto.',
  },

  categories: {
    cafe: 'Café',
    cacao: 'Cacao',
    tostado: 'Tostado',
    marketing: 'Marketing y marca',
    origen: 'Origen',
    corporativo: 'Corporativo',
  },
  formats: { planta: 'Presencial en planta', in_company: 'En planta o in-company', gira: 'Vivencial en origen' },
  levels: { inicial: 'Inicial', intermedio: 'Intermedio', avanzado: 'Avanzado' },
  status: { en_preparacion: 'En preparación', abierto: 'Fechas abiertas', cerrado: 'Sin fechas por ahora', borrador: 'Borrador' },
};

export type TrainingDict = typeof es;

const en: TrainingDict = {
  metaTitle: 'Coffee, cocoa and roasting training',
  metaDescription:
    'Hands-on, in-person courses in Ayacucho, Peru: coffee cupping, roasting, bean-to-bar chocolate, post-harvest, branding and VRAEM origin trips. Also in-company programmes for businesses and cooperatives.',
  eyebrow: 'Training',
  title: 'Learn coffee and cocoa',
  titleAccent: 'where they are processed',
  subtitle:
    'In-person workshops at our Ayacucho plant and at origin in the VRAEM. Real practice with a roaster, a cocoa line and producers. Tailored programmes for businesses and cooperatives.',
  ctaCatalog: 'See courses',
  ctaCorporate: 'Training for my company',

  whyTitle: 'Why learn with us',
  why: [
    { t: 'A real plant, not a classroom', d: 'Practise on the 5 kg roaster and cocoa line we use to process product for clients.' },
    { t: 'From origin', d: 'We work with VRAEM coffee and cocoa and know the chain from farm to buyer.' },
    { t: 'Small groups', d: 'Limited seats so every participant gets hands-on practice.' },
    { t: 'Certificate of attendance', d: 'Every participant who attends receives a certificate with a verification code.' },
  ],

  catalogTitle: 'Courses',
  catalogSubtitle:
    'Programmes in preparation. Join the list for the course you like: we open dates once there is a large enough group and let you know first.',
  filterAll: 'All',
  empty: 'We will publish the catalogue soon. Leave your details below and we will let you know.',
  hours: 'h',
  priceFrom: 'From',
  priceAsk: 'Price to be confirmed',
  nextDate: 'Next date',
  noDate: 'Next edition: to be confirmed',
  moreInfo: 'View course',
  interested: 'I’m interested',

  howTitle: 'How is a date opened?',
  howSubtitle: 'Each course is taught by a specialist, so it needs a minimum group. Here is how it works:',
  how: [
    { t: 'Join the list', d: 'Add yourself to the course interest list. No payment, no commitment.' },
    { t: 'We publish a date', d: 'Once there are enough people, we propose a date with a minimum group size and a deadline.' },
    { t: 'Reserve your seat', d: 'Reserve with a deposit by bank transfer.' },
    { t: 'It is confirmed', d: 'When the minimum is reached the course is confirmed. If not, we reschedule and keep your seat, or refund your deposit.' },
  ],

  corporateEyebrow: 'Businesses and cooperatives',
  corporateTitle: 'Tailored in-company training',
  corporateSubtitle:
    'We design the programme around your team and goals, at our plant or at your premises. Fixed group fee: it does not depend on filling seats.',
  corporate: [
    { t: 'Cafés, hotels and restaurants', d: 'Coffee cupping, brewing and service for your staff.' },
    { t: 'Team experiences', d: 'Guided cupping or a chocolate workshop as a team-building activity or corporate gift.' },
    { t: 'Cooperatives and associations', d: 'Post-harvest, quality and EUDR traceability for member producers.' },
    { t: 'Exporters and buyers', d: 'Quality programmes for your suppliers at origin.' },
  ],
  corporateCta: 'Request a proposal',

  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Are there confirmed dates yet?', a: 'Not yet. The courses are in preparation and we open dates once a minimum group is interested. Join the list and we will tell you first.' },
    { q: 'Why is there a minimum group size?', a: 'Each course is taught by a specialist and uses plant supplies and equipment. A minimum group keeps the price affordable.' },
    { q: 'What if the minimum is not reached?', a: 'We reschedule and keep your seat, or refund your deposit in full, whichever you prefer.' },
    { q: 'Where are the courses held?', a: 'At our plant in Ayacucho (Huamanga), Peru. Origin trips take place on VRAEM farms. In-company programmes can be held at your premises.' },
    { q: 'Do I need prior experience?', a: 'No. Introductory courses are designed for beginners; tailored programmes adapt to the group’s level.' },
    { q: 'Do you issue an invoice?', a: 'Yes, we issue a payment receipt for the training service.' },
  ],

  formTitle: 'Join the list',
  formSubtitle: 'We will write to you when we open a date. No commitment.',
  formCorporateTitle: 'Request a proposal for your team',
  typeIndividual: 'For me',
  typeCorporate: 'For my company / cooperative',
  fieldCourse: 'Course of interest',
  courseAny: 'Not sure yet / tailored',
  fieldDate: 'Date',
  dateAny: 'Any date / the next one',
  fieldName: 'Full name',
  fieldEmail: 'Email',
  fieldWhatsapp: 'WhatsApp',
  contactHint: 'Leave at least an email or a WhatsApp number.',
  fieldCompany: 'Company or cooperative',
  fieldPeople: 'Approx. number of people',
  fieldCity: 'City',
  fieldMessage: 'Tell us what you are looking for (optional)',
  messagePlaceholderCorporate: 'Goal, team profile, tentative dates, venue…',
  submit: 'Send',
  submitting: 'Sending…',
  success: 'Done! We will write to you when we open a date.',
  successCorporate: 'Thank you! We will contact you to prepare the proposal.',
  error: 'Could not send. Please try again or message us on WhatsApp.',
  needContact: 'Leave an email or a WhatsApp number so we can reach you.',
  privacy:
    'I authorize Wari Trading Foods to use my data only to inform me about this course, under Peruvian Law No. 29733.',
  whatsappText: 'Hi, I am interested in a Wari Trading Foods training course.',
  whatsappCta: 'Ask on WhatsApp',

  detail: {
    back: 'All training courses',
    audience: 'Who it is for',
    duration: 'Duration',
    format: 'Format',
    level: 'Level',
    price: 'Fee',
    learn: 'What you will learn',
    syllabus: 'Syllabus',
    includes: 'Includes',
    dates: 'Dates',
    seatsProgress: 'Confirmed once {min} seats are reserved · {n} so far',
    confirmed: 'Confirmed',
    deadline: 'Confirmation by {date}',
    deposit: 'Reserve with S/ {amount}',
    seatsLeft: '{n} seats left',
    full: 'Fully booked',
    chooseDate: 'I want this date',
    policy:
      'If the minimum group is not reached by the deadline, we reschedule (you keep your seat) or refund your deposit.',
  },

  categories: {
    cafe: 'Coffee',
    cacao: 'Cocoa',
    tostado: 'Roasting',
    marketing: 'Marketing & branding',
    origen: 'Origin',
    corporativo: 'Corporate',
  },
  formats: { planta: 'In person at the plant', in_company: 'At the plant or in-company', gira: 'Hands-on at origin' },
  levels: { inicial: 'Beginner', intermedio: 'Intermediate', avanzado: 'Advanced' },
  status: { en_preparacion: 'In preparation', abierto: 'Dates open', cerrado: 'No dates for now', borrador: 'Draft' },
};

const ja: TrainingDict = {
  metaTitle: 'コーヒー・カカオ・焙煎のトレーニング',
  metaDescription:
    'ペルー・アヤクーチョでの対面・体験型コース:コーヒーのカッピング、焙煎、カカオからチョコレート、収穫後処理、ブランドづくり、VRAEM産地ツアー。企業・協同組合向けの出張研修も。',
  eyebrow: 'トレーニング',
  title: '加工の現場で',
  titleAccent: 'コーヒーとカカオを学ぶ',
  subtitle:
    'アヤクーチョの自社工場とVRAEM産地での対面ワークショップ。焙煎機、カカオライン、生産者との実践。企業・協同組合向けのオーダーメイド研修もご用意しています。',
  ctaCatalog: 'コースを見る',
  ctaCorporate: '企業向け研修',

  whyTitle: '私たちと学ぶ理由',
  why: [
    { t: '教室ではなく本物の工場', d: '顧客向けの加工に使う5kg焙煎機とカカオラインで実習します。' },
    { t: '産地から', d: 'VRAEMのコーヒーとカカオを扱い、農園からバイヤーまでのチェーンを熟知しています。' },
    { t: '少人数制', d: '全員が実際に手を動かせるよう定員を限定しています。' },
    { t: '修了証', d: '出席者全員に確認コード付きの修了証を発行します。' },
  ],

  catalogTitle: 'コース',
  catalogSubtitle: '準備中のプログラムです。興味のあるコースのリストにご登録ください。人数が集まり次第、日程を公開し、最初にお知らせします。',
  filterAll: 'すべて',
  empty: 'カタログは近日公開予定です。下のフォームからご登録いただければお知らせします。',
  hours: '時間',
  priceFrom: '料金',
  priceAsk: '料金未定',
  nextDate: '次回日程',
  noDate: '次回開催:未定',
  moreInfo: 'コース詳細',
  interested: '興味がある',

  howTitle: '日程はどう決まる?',
  howSubtitle: '各コースは専門家が担当するため、最少催行人数があります。流れは以下のとおりです:',
  how: [
    { t: 'リストに登録', d: 'コースの興味リストに登録。支払いも義務もありません。' },
    { t: '日程を公開', d: '人数が集まったら、最少人数と締切日を設定した日程を提案します。' },
    { t: '席を予約', d: '銀行振込で前金をお支払いいただき予約します。' },
    { t: '開催確定', d: '最少人数に達すると開催確定。達しない場合は日程変更(予約は維持)または前金を返金します。' },
  ],

  corporateEyebrow: '企業・協同組合',
  corporateTitle: 'オーダーメイドの出張研修',
  corporateSubtitle: 'チームと目的に合わせてプログラムを設計し、当工場または御社で実施します。グループ単位の固定料金で、定員充足は不要です。',
  corporate: [
    { t: 'カフェ・ホテル・レストラン', d: 'スタッフ向けのカッピング、抽出、サービス研修。' },
    { t: 'チーム体験', d: 'チームビルディングや企業ギフトとしてのカッピングやチョコレート作り。' },
    { t: '協同組合・生産者団体', d: '組合員向けの収穫後処理、品質、EUDRトレーサビリティ。' },
    { t: '輸出業者・バイヤー', d: '産地のサプライヤー向け品質プログラム。' },
  ],
  corporateCta: '提案を依頼する',

  faqTitle: 'よくある質問',
  faq: [
    { q: '確定した日程はありますか?', a: 'まだありません。コースは準備中で、最少人数が集まり次第日程を公開します。リストにご登録いただければ最初にお知らせします。' },
    { q: 'なぜ最少催行人数があるのですか?', a: '各コースは専門家が担当し、工場の資材と設備を使用します。最少人数を設けることで料金を抑えています。' },
    { q: '人数に達しなかった場合は?', a: '日程を変更して予約を維持するか、前金を全額返金します。お選びいただけます。' },
    { q: '会場はどこですか?', a: 'ペルー・アヤクーチョ(ワマンガ)の自社工場です。産地ツアーはVRAEMの農園で行います。出張研修は御社でも実施可能です。' },
    { q: '経験は必要ですか?', a: '不要です。入門コースは初心者向けで、オーダーメイド研修はグループのレベルに合わせます。' },
    { q: '領収書は発行されますか?', a: 'はい、研修サービスの領収書を発行します。' },
  ],

  formTitle: 'リストに登録',
  formSubtitle: '日程が決まり次第ご連絡します。義務はありません。',
  formCorporateTitle: 'チーム向けの提案を依頼',
  typeIndividual: '個人',
  typeCorporate: '企業・協同組合',
  fieldCourse: '興味のあるコース',
  courseAny: '未定/オーダーメイド',
  fieldDate: '日程',
  dateAny: 'いつでも/次回',
  fieldName: '氏名',
  fieldEmail: 'メール',
  fieldWhatsapp: 'WhatsApp',
  contactHint: 'メールまたはWhatsAppのどちらかをご記入ください。',
  fieldCompany: '会社名・団体名',
  fieldPeople: 'おおよその人数',
  fieldCity: '都市',
  fieldMessage: 'ご要望(任意)',
  messagePlaceholderCorporate: '目的、参加者のプロフィール、希望日程、会場など…',
  submit: '送信',
  submitting: '送信中…',
  success: '登録しました。日程が決まり次第ご連絡します。',
  successCorporate: 'ありがとうございます。提案の準備のためご連絡します。',
  error: '送信できませんでした。もう一度お試しいただくか、WhatsAppでご連絡ください。',
  needContact: 'ご連絡のため、メールまたはWhatsAppをご記入ください。',
  privacy: 'ペルー法第29733号に基づき、本コースに関するご案内のためにのみ私の個人情報を利用することに同意します。',
  whatsappText: 'Hi, I am interested in a Wari Trading Foods training course.',
  whatsappCta: 'WhatsAppで問い合わせ',

  detail: {
    back: 'すべてのトレーニング',
    audience: '対象',
    duration: '時間',
    format: '形式',
    level: 'レベル',
    price: '料金',
    learn: '学べること',
    syllabus: 'カリキュラム',
    includes: '含まれるもの',
    dates: '日程',
    seatsProgress: '{min}席の予約で開催確定 · 現在{n}席',
    confirmed: '開催確定',
    deadline: '確定締切:{date}',
    deposit: '前金 S/ {amount}で予約',
    seatsLeft: '残り{n}席',
    full: '満席',
    chooseDate: 'この日程を希望',
    policy: '締切日までに最少人数に達しない場合、日程変更(予約は維持)または前金を返金します。',
  },

  categories: {
    cafe: 'コーヒー',
    cacao: 'カカオ',
    tostado: '焙煎',
    marketing: 'マーケティング・ブランド',
    origen: '産地',
    corporativo: '企業向け',
  },
  formats: { planta: '工場での対面', in_company: '工場または出張', gira: '産地での体験' },
  levels: { inicial: '入門', intermedio: '中級', avanzado: '上級' },
  status: { en_preparacion: '準備中', abierto: '日程公開中', cerrado: '現在日程なし', borrador: '下書き' },
};

export const training: Record<Locale, TrainingDict> = { es, en, ja };

/** Reemplaza {clave} en un texto. */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

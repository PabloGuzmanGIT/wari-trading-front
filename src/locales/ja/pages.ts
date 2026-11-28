import { company } from "@/lib/company";
import type { PagesDict } from "@/locales/pages";

/**
 * 日本語ページテキスト（ホームと各ページ）。
 * BORRADOR: requiere revisión de un hablante nativo antes de indexar (JA_INDEXABLE).
 *
 * Misma regla que es/en: el propio工場 solo hace lo que está en company.plant;
 * 脱穀・パウダー・テンパリング・包装 siempre "提携工場で".
 */
const p = company.plant;
const s = company.stats;
const { from, to } = company.origin.corridor;

export const ja: PagesDict = {
  home: {
    hero: {
      eyebrow: "ペルー産コーヒー・カカオ",
      titleLead: "産地からの集荷と加工",
      titleAccent: "コーヒー・カカオ",
      subtitle: "VRAEM 産地、安定した品質、そして国内外の市場に対応できる供給体制。",
      primaryCta: "見積を依頼する",
      secondaryCta: "製品を見る",
      highlights: [
        { key: "origin", t: "ペルー産", d: "VRAEM・アヤクーチョ" },
        { key: "processing", t: "自社工場で加工" },
        { key: "quality", t: "品質とトレーサビリティ" },
        { key: "b2b", t: "B2B ソリューション", d: "受託加工と OEM" },
      ],
    },
    stats: {
      family: "家族でコーヒー・カカオに従事",
      founded: "会社設立",
      tons: "トン／年・コーヒー＋カカオ",
      points: "集荷拠点",
      plant: "衛生許可取得工場",
      since: "",
    },
    chain: {
      eyebrow: "供給体制",
      title: "産地から出荷まで、ひとつのオペレーションで",
      subtitle: "すべての工程を当社が管理します。自社工場で対応できない工程は提携工場で行い、お客様が他社と調整する必要はありません。",
      steps: [
        { t: "集荷ネットワーク", d: `${from} から ${to} までの ${s.collectionPoints} か所の集荷拠点で、仲買人・生産者から買い付けます。` },
        { t: "品質管理", d: "水分値、カットテスト、全ロットの保管サンプル。" },
        { t: "自社工場", d: "コーヒー・カカオの焙煎、ニブ、カカオマス、ペースト、チョコレート。" },
        { t: "提携工場", d: "脱穀、ココアパウダー、包装、大量注文。" },
        { t: "出荷", d: "EXW アヤクーチョ、リマ渡し、または提携輸出商経由で FOB カヤオ。" },
      ],
    },
    products: {
      eyebrow: "製品",
      title: "業務用のペルー産コーヒーとカカオ",
      subtitle: "産地で選別し、世界の業界ニーズに応える基準で加工しています。",
      items: [
        { slug: "coffee", t: "コーヒー", d: "パーチメント・生豆・焙煎豆" },
        { slug: "cocoa", t: "カカオ", d: "CCN-51・一般種、1 トンから" },
        { slug: "derivatives", t: "カカオ加工品", d: "ニブ、ペーストなど" },
        { slug: "derivatives", t: "焙煎コーヒー", d: "ご希望のプロファイルで焙煎" },
      ],
      spec: "仕様を見る",
      sample: "サンプルを依頼する",
    },
    maquila: {
      eyebrow: "受託加工",
      title: `${p.coffeeRoasterKgBatch} kg から受けるコーヒー・カカオの受託加工`,
      subtitle: "焙煎、ニブ、カカオマス、ペースト、チョコレートは自社工場で。脱穀、パウダー、包装は提携工場で。窓口はひとつです。",
      seal: "衛生許可取得工場",
      cta: "受託加工サービスを見る",
      figures: [
        { v: `${p.coffeeRoasterKgBatch} kg`, l: "コーヒー焙煎（1 バッチ）" },
        { v: `${p.cocoaRoasterKgBatch} kg`, l: "カカオ焙煎（1 バッチ）" },
        { v: `${p.refinerKgBatch} kg`, l: "カカオマス・チョコレート（1 バッチ）" },
      ],
    },
    origin: {
      eyebrow: "産地",
      title: "ペルー・アヤクーチョ州 VRAEM",
      subtitle: `ペルー有数の農業ポテンシャルを持ち、コーヒーとカカオの品質で知られる VRAEM で、${s.collectionPoints} か所の集荷拠点を通じて産地買付を行っています。`,
      highlights: ["高い農業生態価値", `${s.collectionPoints} か所の集荷拠点`, "ロット単位のトレーサビリティ"],
      cta: "産地について",
    },
    eudr: {
      eyebrow: "協同組合の皆様へ",
      title: "EUDR への準備はできていますか？",
      subtitle: "EU森林破壊防止規則は 2026年12月30日から適用されます。圃場の位置情報取得と、ロットごとのデューデリジェンス書類の作成を支援します。",
      cta: "無料診断を依頼する",
      more: "詳しく見る",
    },
    market: {
      eyebrow: "マーケット",
      title: "価格とマーケットノート",
      subtitle: "国際相場と現地買付価格は上部バーで毎日更新しています。毎週、市場の動きをまとめて公開します（英語）。",
      cta: "すべてのノートを見る",
      empty: "マーケットノートは近日公開予定です。",
    },
    quote: {
      title: "ご要望をお聞かせください",
      subtitle: "24–72 時間以内にご返信します。WhatsApp でのご連絡も歓迎です。",
    },
  },

  products: {
    back: "製品一覧に戻る",
    sample: "サンプルを依頼する",
    quote: "見積を依頼する",
    specTitle: "製品仕様",
    moqLabel: "最小ロット",
    coffee: {
      eyebrow: "コーヒー",
      title: "VRAEM 産パーチメント・輸出用コーヒー",
      subtitle: "標高 1,200–1,900 m で栽培された一般品・輸出グレードのコーヒー。産地ネットワークで集荷し、ロットごとに確認しています。",
      moq: "1 トンから",
      offers: [
        { t: "一般品パーチメント", d: "まとまった量で、69 kg ジュート麻袋。EXW アヤクーチョまたはリマ渡し。" },
        { t: "輸出用コーヒー（生豆）", d: "提携工場で脱穀して生豆にし、提携輸出商を通じて FOB カヤオで輸出します。" },
        { t: "スペシャルティ（ご要望に応じて）", d: "ご要望があり産地に在庫がある場合、SCA 82 点以上のロットをご用意します。" },
      ],
    },
    cocoa: {
      eyebrow: "カカオ",
      title: "CCN-51・一般種カカオ豆",
      subtitle: "発酵と水分値をロットごとに確認した VRAEM 産の乾燥カカオ豆。通年供給、ピークは5月–8月です。",
      moq: "1 トンから",
      offers: [
        { t: "CCN-51", d: "業務用に適した高収量品種。64 kg ジュート麻袋。" },
        { t: "一般種／地域ブレンド", d: "VRAEM らしいプロファイルで、カカオマスやチョコレート向け。" },
        { t: "ファインフレーバー（ご要望に応じて）", d: "産地の在庫状況とご要件によります。" },
      ],
    },
    derivatives: {
      eyebrow: "加工品",
      title: "カカオ加工品と焙煎コーヒー",
      subtitle: "自社ネットワークで集荷した豆を、衛生許可取得の自社工場で加工します。他の設備が必要な工程は提携工場で対応します。",
      items: [
        { t: "カカオニブ", d: "焙煎・脱殻済み。", moq: `${p.winnowerKgBatch} kg から`, own: true },
        { t: "カカオマス・ペースト", d: "カカオ 100%、精製済み。", moq: `${p.refinerKgBatch} kg から`, own: true },
        { t: "チョコレート・クーベルチュール", d: "ブロックまたはバルク。テンパリング・成形は提携工場で。", moq: `${p.refinerKgBatch} kg から`, own: true },
        { t: "焙煎コーヒー", d: "豆または粉、ロットごとに焙煎プロファイルを設定。", moq: `${p.coffeeRoasterKgBatch} kg から`, own: true },
        { t: "ココアパウダー・ココアバター", d: "提携工場で圧搾。", moq: "要見積", own: false },
      ],
      ownLabel: "自社工場",
      partnerLabel: "提携工場",
    },
  },

  maquila: {
    eyebrow: "受託加工",
    title: "コーヒー・カカオの受託加工：5 kg から工業規模まで",
    subtitle: "お客様のコーヒーやカカオを、衛生許可を取得した自社工場で加工します。脱穀、パウダー、包装、大量生産は提携工場と連携。窓口も責任もひとつです。",
    seal: "衛生許可取得工場",
    tableTitle: "サービス・最小ロット・納期",
    cols: { service: "サービス", min: "最小ロット", time: "目安納期*", where: "加工場所" },
    own: "自社工場",
    partner: "提携工場",
    both: "自社＋提携",
    rows: [
      { s: "サンプル・製品開発", min: "1–5 kg（有償、初回注文から差し引き）", time: "3–5 営業日", w: "own" },
      { s: "コーヒー焙煎", min: `${p.coffeeRoasterKgBatch} kg`, time: "3–5 営業日", w: "own" },
      { s: "カカオ焙煎", min: `${p.cocoaRoasterKgBatch} kg`, time: "3–5 営業日", w: "own" },
      { s: "脱殻・ニブ", min: `${p.winnowerKgBatch} kg`, time: "3–5 営業日", w: "own" },
      { s: "カカオマス・ペースト", min: `${p.refinerKgBatch} kg`, time: "5–7 営業日", w: "own" },
      { s: "チョコレート・クーベルチュール（ブロック）", min: `${p.refinerKgBatch} kg`, time: "7–10 営業日", w: "own" },
      { s: "コーヒー脱穀", min: "要見積", time: "要見積", w: "partner" },
      { s: "ココアパウダー・ココアバター", min: "要見積", time: "要見積", w: "partner" },
      { s: "テンパリング・成形・包装", min: "要見積", time: "要見積", w: "partner" },
      { s: "継続的な大量注文（週 約100 kg 超）", min: "要見積", time: "要見積", w: "both" },
    ],
    note: "* 目安納期は、原料受領とサンプル承認からの営業日数です。需要、工場の稼働状況、季節（収穫期は延びる場合があります）により変動し、最終的な納期は見積ごとに確定します。",
    equipmentTitle: "自社工場の設備",
    equipment: [
      { t: "コーヒー焙煎機", v: `1 バッチ ${p.coffeeRoasterKgBatch} kg` },
      { t: "カカオ焙煎機", v: `1 バッチ ${p.cocoaRoasterKgBatch} kg` },
      { t: "脱殻機（ウィノワー）", v: `1 バッチ ${p.winnowerKgBatch} kg` },
      { t: "カカオミル", v: "カカオマス・ペースト" },
      { t: "リファイナー", v: `1 バッチ ${p.refinerKgBatch} kg` },
    ],
    stepsTitle: "ご依頼の流れ",
    steps: [
      { t: "サンプル", d: "お客様または当社の豆でサンプルを作ります。有償で、初回注文から差し引きます。" },
      { t: "承認", d: "ご承認いただけるまで、プロファイル・粒度・レシピを調整します。" },
      { t: "製造", d: "ロットを加工し、各工程を記録して保管サンプルを保持します。" },
      { t: "納品", d: "アヤクーチョ渡し、またはリマへ発送。ブランド包装は提携工場で対応します。" },
    ],
    grainTitle: "原料がない場合は？",
    grainBody: "当社が手配します。自社ネットワークでコーヒーやカカオを集荷し、製品にしてお届けします。",
    faqTitle: "受託加工に関するご質問",
    faq: [
      { q: "注文量が自社工場の能力を超える場合は？", a: "衛生許可を取得した提携工場に振り分けます。窓口は引き続き当社で、品質の責任も当社が持ちます。" },
      { q: "原料を持ち込めますか？", a: "はい。お客様立ち会いのもとでコーヒーやカカオを計量して受け取り、記録した歩留まりとともに製品をお渡しします。" },
      { q: "工場は衛生許可を取得していますか？", a: "はい。そのため、当社を製造者としてペルー保健当局（DIGESA）に製品登録することができます。" },
      { q: "板チョコは製造できますか？", a: "自社工場ではチョコレート・クーベルチュールをブロックまたはバルクで製造します。テンパリング、板チョコの成形、包装は提携工場で行います。" },
      { q: "サンプルが有償なのはなぜですか？", a: "実際に工場を稼働させるためです。サンプル代金は全額、初回注文から差し引きます。" },
    ],
    cta: "受託加工の見積を依頼する",
  },

  privateLabel: {
    eyebrow: "OEM・プライベートブランド",
    title: "自社ブランドのコーヒー・チョコレートを立ち上げる",
    subtitle: "原料、工程、衛生許可取得工場は当社が用意し、お客様はブランドをご用意ください。小売店、カフェ、ホテル、スタートアップ、法人ギフトに最適です。",
    productsTitle: "立ち上げられる製品",
    products: [
      { t: "VRAEM シングルオリジン焙煎コーヒー", d: `豆または粉、${p.coffeeRoasterKgBatch} kg から。` },
      { t: "チョコレート・クーベルチュール", d: `板、ブロック、バルク、${p.refinerKgBatch} kg から。` },
      { t: "カカオニブ", d: `スナックや製菓材料に、${p.winnowerKgBatch} kg から。` },
      { t: "カカオマス・ペースト", d: `飲料や製菓向けに、${p.refinerKgBatch} kg から。` },
    ],
    stepsTitle: "企画から店頭まで",
    steps: [
      { t: "ヒアリング", d: "製品、ターゲット、数量、目標価格をお聞かせください。" },
      { t: "開発とサンプル", d: "焙煎プロファイルやレシピをご提案し、サンプルを製造します。" },
      { t: "製造", d: "衛生許可を取得した自社工場で製造します。" },
      { t: "包装・ラベル", d: "お客様のブランドで、提携工場にて対応します。" },
      { t: "納品", d: "アヤクーチョ渡し、またはリマへ発送。" },
    ],
    sanitaryTitle: "製品登録",
    sanitaryBody: "当社工場は衛生許可を取得しており、当社を製造者として DIGESA（ペルー保健当局）に製品登録するための要件を満たしています。",
    cta: "自社ブランドを作りたい",
  },

  origin: {
    eyebrow: "産地",
    titleLead: "VRAEM：",
    titleAccent: "コーヒーとカカオが生まれる谷",
    heroSubtitle: "VRAEM の生産者と地元の仲買人から直接買い付け、信頼できるサプライチェーンを築いています。",
    territoryEyebrow: "事業エリア",
    territoryText: `アプリマック川とエネ川の渓谷（VRAEM）で、${s.collectionPoints} か所の集荷拠点ネットワークを運営し、多くの地域コミュニティからコーヒーとカカオを受け入れています。`,
    localitiesLabel: "回廊沿いの町",
    legend: { main: "主要拠点", point: `集荷拠点（1–${s.collectionPoints}）`, corridor: "集荷回廊", rivers: "河川（アプリマック川・エネ川）" },
    title: "VRAEM：コーヒーとカカオが生まれる谷",
    subtitle: `当社の集荷ネットワークは、アプリマック川とエネ川に沿った ${from}–${to} の回廊に広がっています。地元の生産者と仲買人から直接買い付けます。`,
    mapTitle: "集荷回廊",
    mapNote: "概略図（縮尺は正確ではありません）。",
    pointsLabel: "集荷拠点",
    howTitle: "買付の方法",
    how: [
      { t: "日次価格", d: "国際相場と為替レートをもとに、毎朝価格を更新します。" },
      { t: "現金払い", d: "集荷拠点でその場で精算します。" },
      { t: "検定済みはかり", d: "すべての取引で正味重量を確認します。" },
      { t: "長期的な関係", d: `${company.familyInTradeSince}年から続く、産地での家族の経験。` },
    ],
    calendarTitle: "収穫カレンダー",
    calendar: [
      { t: "コーヒー", d: "4月–9月", detail: "標高 1,200–1,900 m" },
      { t: "カカオ", d: "通年", detail: "ピークは5月–8月" },
    ],
    cta: "豆の見積を依頼する",
  },

  about: {
    eyebrow: "会社概要",
    heroEyebrow: "Wari について",
    titleLead: "三世代にわたる",
    titleAccent: "VRAEM のコーヒーとカカオ",
    highlights: [
      { t: `${s.collectionPoints} 拠点`, d: "集荷ネットワーク" },
      { t: "コーヒー・カカオ", d: "産地から" },
      { t: "VRAEM", d: "ペルー・アヤクーチョ" },
      { t: "市場", d: "国内・海外" },
      { t: "自社工場", d: "衛生許可取得" },
    ],
    intro: `${company.foundedYear}年設立の家族経営企業です。家族は${company.familyInTradeSince}年から VRAEM でコーヒーとカカオを買い付けてきました。パーチメントコーヒー、輸出用コーヒー、カカオの集荷・販売に加え、コーヒー・カカオの受託加工と OEM を提供しています。`,
    introFacts: [
      { t: "家族経営", d: `${company.familyInTradeSince}年から` },
      { t: `最大 ${s.tonsPerYear} トン`, d: "／年" },
      { t: "提携工場", d: "脱穀、パウダー、包装、大量生産" },
    ],
    imageNote: "イメージ画像",
    title: "三世代にわたる VRAEM のコーヒーとカカオ",
    subtitle: `アヤクーチョの家族経営企業です。${company.familyInTradeSince}年の家族による買付から始まり、現在は集荷ネットワーク、自社工場、提携工場を持つ事業に成長しました。`,
    timelineTitle: "沿革",
    timeline: [
      { y: String(company.familyInTradeSince), t: "はじまり", d: "家族が渓谷でコーヒーとカカオの買付を始めます。" },
      { y: String(company.foundedYear), t: "会社設立", d: `集荷事業を正式化・拡大するため ${company.legalName} を設立。` },
      { y: "現在", t: "豆から製品へ", d: `${s.collectionPoints} か所の集荷拠点、年間最大 ${s.tonsPerYear} トン、衛生許可を取得した自社工場。` },
    ],
    visitTitle: "ご訪問",
    visitBody: "事務所・倉庫・工場はアヤクーチョの同一所在地にあります。契約前に工程をご覧になりたいバイヤー様や受託加工のお客様をお迎えします。",
    visitCta: "訪問を相談する",
  },

  quote: {
    eyebrow: "営業窓口",
    displayLead: "お問い合わせ",
    displayAccent: "Wari",
    displaySubtitle: "ご要望をお知らせください。営業担当より 24–72 時間以内にご連絡します。",
    title: "見積・サンプルのご依頼",
    subtitle: "ご用件を選ぶと、必要な項目だけをお伺いします。24–72 時間以内にご返信します（英語またはスペイン語でのご返信となります）。",
  },
};

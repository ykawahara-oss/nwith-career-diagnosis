import React, { useState, useRef, useEffect } from 'react';
import { Heart, Clock, Sparkles, Briefcase, ChevronRight, ChevronLeft, RotateCcw, Download, TrendingUp, Plus, X, BookOpen } from 'lucide-react';

// =====================================
// 既存：5問の基本診断データ
// =====================================
const QUESTIONS = [
  {
    id: 'lifestyle',
    icon: <Briefcase size={22} />,
    question: '今、どんな働き方をしていますか？',
    sub: '一番近いものを選んでください',
    options: [
      { label: '会社員・職員として働いている', tag: 'A' },
      { label: 'パート・時短勤務', tag: 'B' },
      { label: 'フリーランス・個人事業主', tag: 'B' },
      { label: '転職活動中・キャリアチェンジ検討中', tag: 'C' },
    ],
  },
  {
    id: 'time',
    icon: <Clock size={22} />,
    question: '栄養指導の活動にどれくらい時間を使えますか？',
    sub: '今の生活に無理のない範囲で',
    options: [
      { label: '平日夜と週末に少しだけ（週5〜10時間）', tag: 'A' },
      { label: '平日昼間にまとまった時間（週15〜25時間）', tag: 'B' },
      { label: '転職前提なので時間より方向性が大事', tag: 'C' },
    ],
  },
  {
    id: 'value',
    icon: <Heart size={22} />,
    question: '何を一番大切にしたいですか？',
    sub: '働き方を考える上で',
    options: [
      { label: '本業の安定を保ちながら、無理なく収入を増やしたい', tag: 'A' },
      { label: '家族との時間や自分のペースを大事にしたい', tag: 'B' },
      { label: '今の職場では限界、年収もキャリアもステップアップしたい', tag: 'C' },
    ],
  },
  {
    id: 'income',
    icon: <Sparkles size={22} />,
    question: '理想の収入アップは月どれくらい？',
    sub: '正直な気持ちで',
    options: [
      { label: '月3〜5万円くらい増えたら嬉しい', tag: 'A' },
      { label: '月10〜20万円を目指したい', tag: 'B' },
      { label: '年収ベースで100万円以上アップしたい', tag: 'C' },
    ],
  },
  {
    id: 'future',
    icon: <TrendingUp size={22} />,
    question: '3年後、どんな自分でいたいですか？',
    sub: '直感で選んでみてください',
    options: [
      { label: '本業＋副業で経済的に余裕ができている', tag: 'A' },
      { label: '自分の名前で仕事を受けられるようになっている', tag: 'B' },
      { label: '専門性を活かして転職、活躍の場が広がっている', tag: 'C' },
    ],
  },
];

// 性格診断
const PERSONALITY_QUESTIONS = [
  {
    id: 'p1',
    question: '初対面の人と話すのは...',
    options: [
      { label: 'ワクワクする！どんどん話したい', axis: 'E' },
      { label: '少し緊張する。じっくり関係を築きたい', axis: 'I' },
    ],
  },
  {
    id: 'p2',
    question: '物事を進めるとき...',
    options: [
      { label: '計画を立ててコツコツ進めたい', axis: 'P' },
      { label: '直感で動きながら調整したい', axis: 'F' },
    ],
  },
];

const PERSONALITY_TYPES = {
  EP: { name: 'リーダー型', emoji: '🌟', desc: '人と関わりながら計画的に動ける、頼れる存在' },
  EF: { name: 'インフルエンサー型', emoji: '✨', desc: '人を巻き込みながら新しい価値を生み出すタイプ' },
  IP: { name: 'スペシャリスト型', emoji: '📚', desc: '専門性を深めてコツコツ実績を積めるタイプ' },
  IF: { name: 'クリエイター型', emoji: '🎨', desc: '一人の時間を大切にしながら創造的に働けるタイプ' },
};

// 仕事カテゴリ
const JOB_CATEGORIES = [
  { id: 'guidance', icon: '🥗', name: '栄養指導系', examples: 'CHONPS、特定保健指導、企業向け健康指導、オンライン個別指導' },
  { id: 'writing', icon: '✍️', name: '執筆・発信系', examples: 'レシピ開発、記事執筆、SNS運用、書籍執筆、YouTube' },
  { id: 'teaching', icon: '🎤', name: '講師・教育系', examples: 'セミナー登壇、料理教室、企業研修、学校給食栄養士' },
  { id: 'cooking', icon: '👩‍🍳', name: '店舗・調理系', examples: '健康カフェ、惣菜店、ケータリング、調理師取得' },
  { id: 'sales', icon: '💼', name: '営業・コミュ系', examples: 'オンライン営業、健康食品メーカー営業、サプリメント販売' },
  { id: 'clinic', icon: '🏥', name: 'クリニック系', examples: '病院、クリニック、訪問栄養指導、介護施設' },
];

// 働き方
const WORK_STYLES = [
  { id: 'home', icon: '🏠', label: '在宅で働きたい' },
  { id: 'office', icon: '🏢', label: '対面・職場で働きたい' },
  { id: 'hybrid', icon: '🔄', label: '在宅と対面のハイブリッド' },
  { id: 'travel', icon: '✈️', label: 'いろんな土地で働きたい' },
  { id: 'flexible', icon: '🕐', label: '時間に縛られず柔軟に' },
];

// 🆕 指導したい対象（プリセット）
const TARGET_PRESETS = [
  { id: 'middle_women', icon: '👩‍🦱', label: '40〜50代女性（更年期世代）' },
  { id: 'low_metabolism', icon: '🍃', label: '代謝が落ちてきた人' },
  { id: 'mama', icon: '👶', label: '子育てママ' },
  { id: 'athlete', icon: '🏃‍♀️', label: 'アスリート・スポーツ愛好家' },
  { id: 'senior', icon: '👴', label: '高齢者' },
  { id: 'men', icon: '👨', label: '男性' },
  { id: 'diet', icon: '⚖️', label: 'ダイエット希望者' },
  { id: 'beauty', icon: '💄', label: '美容意識の高い女性' },
  { id: 'lifestyle_disease', icon: '🏥', label: '生活習慣病の方' },
  { id: 'youth', icon: '🧒', label: '子ども・若年層' },
];

// 🆕 指導対象 → 必須/推奨スキルのマッピング
// 学びの優先度診断で使用：選んだ対象に応じて「すぐ必要」と判定する分野
const TARGET_TO_SKILLS = {
  middle_women: ['yakuzen', 'molecular', 'psychology', 'beauty'],
  low_metabolism: ['clinical', 'molecular', 'diet', 'coaching'],
  mama: ['coaching', 'psychology', 'communication', 'writing'],
  athlete: ['sports', 'coaching', 'communication', 'molecular'],
  senior: ['clinical', 'communication', 'yakuzen', 'psychology'],
  men: ['clinical', 'sports', 'communication', 'coaching'],
  diet: ['diet', 'psychology', 'coaching', 'sns'],
  beauty: ['beauty', 'molecular', 'sns', 'writing'],
  lifestyle_disease: ['clinical', 'coaching', 'communication', 'psychology'],
  youth: ['communication', 'psychology', 'coaching', 'writing'],
};

// 🆕 NwithAcademiaの学べる分野
const NWITH_FIELDS = [
  {
    id: 'clinical',
    icon: '🏥',
    name: '臨床栄養',
    courseContent: '生活習慣病、糖尿病、腎臓病、肝臓病、がん、嚥下障害など、病態別の栄養管理。検査値の読み方、薬との相互作用、治療食の組み立て方を体系的に学べる。',
    practicalUse: [
      '病気を抱えるクライアントに自信を持って指導できる',
      'クリニックや病院での栄養相談に対応できる',
      '家族の病気にも栄養面でサポートできる',
    ],
  },
  {
    id: 'sports',
    icon: '🏃‍♀️',
    name: 'スポーツ栄養',
    courseContent: 'アスリートの目的別（増量・減量・パフォーマンス）食事戦略、競技別の栄養、補食のタイミング、サプリメントの活用法、試合期の食事計画など実践的内容。',
    practicalUse: [
      'アスリートや部活生に専門的なアドバイスができる',
      'フィットネスジムや競技チームと提携した指導が可能',
      'スポーツ系インフルエンサーや個別指導クライアント獲得に有利',
    ],
  },
  {
    id: 'communication',
    icon: '💬',
    name: 'コミュニケーション',
    courseContent: '相手に伝わる話し方、傾聴のスキル、信頼関係の築き方、難しい話を分かりやすく伝える技術。栄養指導現場で必須のコミュニケーション全般。',
    practicalUse: [
      'クライアントとの信頼関係が深まり、継続率がアップ',
      '営業や面談での提案力が上がる',
      'チーム内コミュニケーションも円滑に',
    ],
  },
  {
    id: 'coaching',
    icon: '🎯',
    name: 'コーチング',
    courseContent: '人の行動変容を引き出す質問技法、ゴール設定、モチベーション維持、抵抗への対処法。「教える」から「引き出す」への転換を学ぶ。',
    practicalUse: [
      'クライアントの行動変容率が上がる',
      '頑固な人にも自発的に変わってもらえる',
      '家族の食生活改善にも応用できる',
    ],
  },
  {
    id: 'yakuzen',
    icon: '🌿',
    name: '薬膳',
    courseContent: '体質別の食薬、季節の養生、薬膳茶、不定愁訴へのアプローチ。東洋医学の知恵を栄養指導に統合する独自カリキュラム。',
    practicalUse: [
      '更年期女性に体質に合わせたアドバイスができる',
      '冷え性・むくみ・不眠など不定愁訴へのアプローチが可能',
      '季節の養生で予防的なケアを提案できる',
      '他の管理栄養士との差別化ポイントになる',
    ],
  },
  {
    id: 'sns',
    icon: '📱',
    name: 'SNS運用',
    courseContent: 'Instagram・X・TikTok・YouTube別の運用戦略、栄養士のためのコンテンツ設計、フォロワー獲得術、収益化の仕組み。',
    practicalUse: [
      '個人ブランドを構築してファンを獲得できる',
      'SNS経由で個別指導クライアントを獲得',
      '企業案件・PR案件の依頼が来る',
    ],
  },
  {
    id: 'molecular',
    icon: '🧬',
    name: '分子栄養',
    courseContent: '細胞レベルでの栄養学、ビタミン・ミネラル・酵素の働き、オーソモレキュラー栄養療法、慢性疲労や不調へのアプローチ。',
    practicalUse: [
      '原因不明の不調を抱えるクライアントに新しい視点を提供',
      '美容・アンチエイジングの専門性を高められる',
      '高単価のパーソナル指導が可能になる',
    ],
  },
  {
    id: 'writing',
    icon: '✍️',
    name: 'ライティング',
    courseContent: '読まれる文章の構成、SEOライティング、レシピ記事の書き方、書籍企画書、SNS投稿コピー、メルマガなど栄養士の文章スキル全般。',
    practicalUse: [
      'メディアからの執筆依頼を受けられる',
      '自分でブログ・電子書籍で発信できる',
      'レシピ開発の仕事に幅が出る',
    ],
  },
  {
    id: 'diet',
    icon: '⚖️',
    name: 'ダイエット指導',
    courseContent: '科学的根拠に基づくダイエット指導、リバウンドを防ぐ食習慣、糖質制限・ファスティング等の各種メソッドの正しい知識と使い分け。',
    practicalUse: [
      'ダイエット希望者への確実な結果提供',
      'パーソナル指導の主力サービスとして展開',
      'メディアでのダイエット情報発信が説得力を持つ',
    ],
  },
  {
    id: 'psychology',
    icon: '🧠',
    name: '心理学',
    courseContent: '食行動の心理学、感情と食の関係、ストレス食い・過食への対応、自己肯定感と食習慣、認知行動療法の応用。',
    practicalUse: [
      '「わかっているけどやめられない」人の本質的な解決へ',
      '食べる罪悪感を持つクライアントへの寄り添い指導',
      '自分自身の食行動も整えられる',
    ],
  },
  {
    id: 'beauty',
    icon: '💄',
    name: '美容栄養指導',
    courseContent: '肌・髪・爪を整える栄養素、腸と美容の関係、エイジングケア栄養学、美容業界向けの栄養指導法。',
    practicalUse: [
      'エステ・美容サロンと提携した指導が可能',
      '美容意識の高い女性に刺さるコンテンツ発信',
      '高単価サービスの展開（インナービューティー）',
    ],
  },
];

// =====================================
// 収入源プリセット（電卓用）
// =====================================
const INCOME_PRESETS = [
  { id: 'chonps', icon: '🥗', name: 'CHONPS栄養指導', rateType: 'per_unit', rate: 6000, qty: 4, unitLabel: '件' },
  { id: 'tokutei', icon: '📞', name: '特定保健指導', rateType: 'per_unit', rate: 1500, qty: 10, unitLabel: '件' },
  { id: 'online', icon: '💻', name: 'オンライン個別指導', rateType: 'per_unit', rate: 4000, qty: 8, unitLabel: '件' },
  { id: 'cafe', icon: '☕', name: 'カフェアルバイト', rateType: 'hourly', rate: 1200, qty: 60, unitLabel: '時間' },
  { id: 'recipe', icon: '✍️', name: 'レシピ開発・監修', rateType: 'fixed', rate: 30000, qty: 1, unitLabel: '' },
  { id: 'sns', icon: '📱', name: 'SNS運用代行', rateType: 'fixed', rate: 20000, qty: 1, unitLabel: '' },
  { id: 'seminar', icon: '🎤', name: 'セミナー登壇', rateType: 'per_unit', rate: 10000, qty: 2, unitLabel: '回' },
  { id: 'writing', icon: '📝', name: '記事執筆', rateType: 'per_unit', rate: 5000, qty: 4, unitLabel: '本' },
  { id: 'salary_up', icon: '💼', name: '転職での月収アップ', rateType: 'fixed', rate: 50000, qty: 1, unitLabel: '' },
  { id: 'company', icon: '🏥', name: '企業健康指導', rateType: 'per_unit', rate: 8000, qty: 5, unitLabel: '件' },
];

const DEFAULT_INCOMES = {
  A: [
    { ...INCOME_PRESETS.find(p => p.id === 'chonps'), qty: 4 },
    { ...INCOME_PRESETS.find(p => p.id === 'tokutei'), qty: 10 },
    { ...INCOME_PRESETS.find(p => p.id === 'sns'), rate: 15000 },
  ],
  B: [
    { ...INCOME_PRESETS.find(p => p.id === 'chonps'), qty: 12 },
    { ...INCOME_PRESETS.find(p => p.id === 'online'), qty: 10 },
    { ...INCOME_PRESETS.find(p => p.id === 'recipe'), rate: 40000 },
  ],
  C: [
    { ...INCOME_PRESETS.find(p => p.id === 'salary_up'), rate: 100000 },
    { ...INCOME_PRESETS.find(p => p.id === 'chonps'), qty: 4 },
  ],
};

// タイプデータ
const TYPES = {
  A: {
    id: 'A',
    emoji: '🏢',
    name: '会社員×副業型',
    catchphrase: '本業を続けながら、自分のペースで月5万円の副収入',
    bgGradient: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
    description: 'あなたは「安定」と「成長」の両方を大切にしたいタイプ。本業の収入を確保しながら、空いた時間で栄養指導のスキルを活かして副収入を作るスタイルがピッタリです。',
    workStyle: [
      { icon: '🌙', title: '平日夜', desc: 'オンライン栄養指導（1回1,000〜2,000円）' },
      { icon: '📅', title: '週末', desc: 'CHONPS栄養指導（月6,000円×3〜4件）' },
      { icon: '💻', title: 'スキマ時間', desc: 'SNS発信・記事執筆（月1〜3万円）' },
    ],
    roadmap: [
      { period: '1〜2ヶ月目', focus: '基礎固め', courses: '臨床栄養 + コーチング基礎', action: '本業を続けながら、まずは知識のベースを作る' },
      { period: '3〜4ヶ月目', focus: '実践準備', courses: 'ロープレ20回 + SNS運用', action: 'CHONPS登録、SNS発信スタート' },
      { period: '5〜6ヶ月目', focus: '副業スタート', courses: '薬膳 or 分子栄養（興味分野）', action: 'CHONPS案件受託、月3〜5万円達成' },
      { period: '7〜12ヶ月目', focus: '安定化', courses: 'キャリア相談・継続学習', action: '副業月5〜8万円で安定、受講料完全回収' },
    ],
  },
  B: {
    id: 'B',
    emoji: '🏠',
    name: '在宅フリーランス型',
    catchphrase: 'CHONPS中心で、家族との時間も大切に柔軟に働く',
    bgGradient: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
    description: 'あなたは「自分らしさ」と「柔軟性」を大切にしたいタイプ。CHONPS栄養指導を軸に、在宅で自分のペースで働くスタイルがピッタリです。',
    workStyle: [
      { icon: '🏠', title: '在宅メイン', desc: 'CHONPS栄養指導（月6,000円×10〜15件）' },
      { icon: '💬', title: 'オンライン指導', desc: '個別カウンセリング（1回3,000〜5,000円）' },
      { icon: '📝', title: '案件受託', desc: 'レシピ開発・監修（月2〜5万円）' },
    ],
    roadmap: [
      { period: '1〜2ヶ月目', focus: '基礎+実践準備', courses: '臨床栄養 + 薬膳 + コーチング', action: 'アルバイト + CHONPSで経験を積み始める' },
      { period: '3〜4ヶ月目', focus: 'スキル深化', courses: '分子栄養 + ロープレ20回', action: '特定保健指導の電話支援に挑戦、コミュ力を磨く' },
      { period: '5〜6ヶ月目', focus: '発信力強化', courses: 'SNS運用 + ライティング', action: 'SNSフォロワー獲得、個人ブランド構築' },
      { period: '7〜12ヶ月目', focus: '独立準備', courses: 'キャリア相談継続', action: 'バイトを徐々に減らし、フリーランス1本へ移行' },
    ],
  },
  C: {
    id: 'C',
    emoji: '💼',
    name: '転職キャリアアップ型',
    catchphrase: 'スキルを武器に転職・昇給で年収を底上げ',
    bgGradient: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
    description: 'あなたは「成長」と「挑戦」を大切にしたいタイプ。栄養指導の実践スキルとロープレで培った言語化能力を武器に、より条件のいい職場へキャリアアップするスタイルがピッタリです。',
    workStyle: [
      { icon: '🎯', title: '専門性UP', desc: 'クリニック・専門領域への転職' },
      { icon: '💼', title: '管理職候補', desc: '指導力を評価され管理職ポジションへ' },
      { icon: '🌟', title: '独立準備', desc: '転職先で実績を積みながら独立も視野に' },
    ],
    roadmap: [
      { period: '1〜2ヶ月目', focus: '専門知識強化', courses: '臨床栄養 + 分子栄養（深掘り）', action: '転職先の希望領域を明確化、職務経歴書下書き' },
      { period: '3〜4ヶ月目', focus: '言語化能力UP', courses: 'コーチング + ロープレ20回', action: '実績の棚卸し、面接対策スタート' },
      { period: '5〜6ヶ月目', focus: '差別化スキル', courses: '薬膳 or スポーツ栄養（選択）', action: '転職活動本格開始、応募・面接' },
      { period: '7〜12ヶ月目', focus: 'キャリア定着', courses: 'キャリア相談・継続学習', action: '転職成功、新しい職場で実績作り' },
    ],
  },
};

// 計算ロジック
function calculateRowIncome(item) {
  if (item.rateType === 'fixed') return item.rate;
  return item.rate * item.qty;
}

function getRateTypeUnit(type) {
  return { per_unit: '円/件', hourly: '円/時', fixed: '円/月' }[type] || '';
}

function getRateTypeLabel(type) {
  return { per_unit: '件単価', hourly: '時給', fixed: '月額固定' }[type] || '';
}

// =====================================
// メインコンポーネント
// =====================================
export default function NwithCareerDiagnosis() {
  const [stage, setStage] = useState('start');
  
  const [basicStep, setBasicStep] = useState(0);
  const [basicAnswers, setBasicAnswers] = useState([]);
  const [personalityStep, setPersonalityStep] = useState(0);
  const [personalityAnswers, setPersonalityAnswers] = useState([]);
  const [selectedJobs, setSelectedJobs] = useState([]);
  const [wantToDo, setWantToDo] = useState('');
  const [dontWantToDo, setDontWantToDo] = useState('');
  
  // 🆕 指導したい対象（選択式+自由記述）
  const [selectedTargets, setSelectedTargets] = useState([]);
  const [targetDetail, setTargetDetail] = useState('');
  
  // 🆕 興味のある分野
  const [selectedFields, setSelectedFields] = useState([]);
  
  const [workStyles, setWorkStyles] = useState([]);
  const [otherChallenge, setOtherChallenge] = useState('');
  const [smartGoal, setSmartGoal] = useState({
    specific: '', measurable: '', achievable: '', relevant: '', timebound: '',
  });
  
  // 電卓状態
  const [incomeItems, setIncomeItems] = useState([]);
  const [showPresetMenu, setShowPresetMenu] = useState(false);
  const [showRecoverySection, setShowRecoverySection] = useState(false);
  const [calculatorInitialized, setCalculatorInitialized] = useState(false);
  
  // 🆕 学びの優先度診断用state
  // skillMatrix: { fieldId: { interest: bool, urgency: bool } }
  const [skillMatrix, setSkillMatrix] = useState({});
  const [skillMatrixInitialized, setSkillMatrixInitialized] = useState(false);
  
  // 🆕 学習プラン用state
  const [planDuration, setPlanDuration] = useState(6); // 3, 6, 12
  const [planMonths, setPlanMonths] = useState([]); // 各月の内容
  const [planInitialized, setPlanInitialized] = useState(false);
  
  const resultRef = useRef(null);

  const calculateType = () => {
    const counts = { A: 0, B: 0, C: 0 };
    basicAnswers.forEach((tag) => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
    let maxTag = 'A';
    let maxCount = 0;
    Object.entries(counts).forEach(([tag, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxTag = tag;
      }
    });
    return TYPES[maxTag];
  };

  const calculatePersonality = () => {
    const counts = { E: 0, I: 0, P: 0, F: 0 };
    personalityAnswers.forEach((axis) => {
      counts[axis] = (counts[axis] || 0) + 1;
    });
    const ei = counts.E >= counts.I ? 'E' : 'I';
    const pf = counts.P >= counts.F ? 'P' : 'F';
    return PERSONALITY_TYPES[ei + pf];
  };

  useEffect(() => {
    if (stage === 'result' && !calculatorInitialized && basicAnswers.length > 0) {
      const type = calculateType();
      const defaults = DEFAULT_INCOMES[type.id] || [];
      const itemsWithIds = defaults.map((item, idx) => ({
        ...item,
        uid: `init-${idx}-${Date.now()}`,
      }));
      setIncomeItems(itemsWithIds);
      setCalculatorInitialized(true);
    }
  }, [stage, calculatorInitialized, basicAnswers]);

  const totalMonthly = incomeItems.reduce((sum, item) => sum + calculateRowIncome(item), 0);
  const totalYearly = totalMonthly * 12;

  const addPreset = (preset) => {
    setIncomeItems([
      ...incomeItems,
      { ...preset, uid: `preset-${Date.now()}-${Math.random()}` },
    ]);
    setShowPresetMenu(false);
  };

  const addCustom = () => {
    setIncomeItems([
      ...incomeItems,
      {
        uid: `custom-${Date.now()}`,
        icon: '✏️',
        name: '',
        rateType: 'per_unit',
        rate: 0,
        qty: 1,
        unitLabel: '件',
        isCustom: true,
      },
    ]);
    setShowPresetMenu(false);
  };

  const updateItem = (uid, field, value) => {
    setIncomeItems(prev => prev.map(item =>
      item.uid === uid ? { ...item, [field]: value } : item
    ));
  };

  const removeItem = (uid) => {
    setIncomeItems(prev => prev.filter(item => item.uid !== uid));
  };

  const recoveryMonths = totalMonthly > 0 ? Math.ceil(300000 / totalMonthly) : null;

  const buildSmartGoalText = () => {
    if (!smartGoal.specific) return '';
    return `${smartGoal.timebound || '○ヶ月後'}までに、${smartGoal.specific}を達成する。具体的には${smartGoal.measurable || '○○の数値'}で測定し、まず${smartGoal.achievable || '○○'}から始める。なぜならこれは私にとって${smartGoal.relevant || '○○'}だから。`;
  };

  const handleBasicAnswer = (tag) => {
    const newAnswers = [...basicAnswers, tag];
    setBasicAnswers(newAnswers);
    if (basicStep < QUESTIONS.length - 1) {
      setBasicStep(basicStep + 1);
    } else {
      setStage('personality');
    }
  };

  const handleBasicBack = () => {
    if (basicStep > 0) {
      setBasicAnswers(basicAnswers.slice(0, -1));
      setBasicStep(basicStep - 1);
    }
  };

  const handlePersonalityAnswer = (axis) => {
    const newAnswers = [...personalityAnswers, axis];
    setPersonalityAnswers(newAnswers);
    if (personalityStep < PERSONALITY_QUESTIONS.length - 1) {
      setPersonalityStep(personalityStep + 1);
    } else {
      setStage('jobs');
    }
  };

  const toggleJob = (id) => {
    setSelectedJobs(prev => 
      prev.includes(id) ? prev.filter(j => j !== id) : [...prev, id]
    );
  };

  const toggleTarget = (id) => {
    setSelectedTargets(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const toggleField = (id) => {
    setSelectedFields(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const toggleWorkStyle = (id) => {
    setWorkStyles(prev =>
      prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]
    );
  };

  const handleRestart = () => {
    setStage('start');
    setBasicStep(0);
    setBasicAnswers([]);
    setPersonalityStep(0);
    setPersonalityAnswers([]);
    setSelectedJobs([]);
    setWantToDo('');
    setDontWantToDo('');
    setSelectedTargets([]);
    setTargetDetail('');
    setSelectedFields([]);
    setWorkStyles([]);
    setOtherChallenge('');
    setSmartGoal({ specific: '', measurable: '', achievable: '', relevant: '', timebound: '' });
    setIncomeItems([]);
    setCalculatorInitialized(false);
    setShowRecoverySection(false);
    setSkillMatrix({});
    setSkillMatrixInitialized(false);
    setPlanDuration(6);
    setPlanMonths([]);
    setPlanInitialized(false);
  };

  const handleSaveImage = async () => {
    if (!resultRef.current) return;
    try {
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      const canvas = await window.html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `NwithAcademia_キャリア診断_${calculateType().name}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('画像保存に失敗しました。スクリーンショットでも保存できます。');
    }
  };

  // ステージごとの進捗（targetsとfieldsが追加されたので調整）
  const stageProgress = {
    start: 0, basic: 12, personality: 25, jobs: 38,
    targets: 50, fields: 63, values: 72, workstyle: 82, smart: 92, result: 100,
    skill_priority: 100, skill_result: 100,
    plan_duration: 100, plan_detail: 100,
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #F5F5F5 0%, #E8F8F5 100%)',
      padding: '20px 16px',
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
    }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        <div style={{
          textAlign: 'center',
          color: '#00B79B',
          fontSize: '13px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
          marginBottom: '16px',
        }}>
          NwithAcademia キャリア診断 ✨ DEMO版
        </div>

        {stage !== 'start' && stage !== 'result' && (
          <ProgressIndicator stage={stage} stageProgress={stageProgress} />
        )}

        {/* ===== スタート画面 ===== */}
        {stage === 'start' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px 28px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '56px', marginBottom: '16px' }}>🌿</div>
            <h1 style={{
              fontSize: '26px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 12px 0',
              lineHeight: 1.4,
            }}>
              あなたの<span style={{ color: '#00B79B' }}>キャリア</span>を<br/>
              一緒に描いてみませんか？
            </h1>
            <p style={{
              color: '#6B6B6B',
              fontSize: '14px',
              lineHeight: 1.8,
              margin: '0 0 28px 0',
            }}>
              働き方診断 × 性格タイプ × 学びのロードマップ<br/>
              すべてが詰まったキャリア設計ツール
            </p>

            <div style={{
              background: '#E8F8F5',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '28px',
              textAlign: 'left',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#00B79B', marginBottom: '8px' }}>
                診断で手に入るもの
              </div>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#4A4A4A', fontSize: '13px', lineHeight: 1.9 }}>
                <li>あなたにピッタリの働き方タイプ</li>
                <li>あなたの性格タイプ（4タイプ）</li>
                <li>収入の見える化（電卓で自由にカスタマイズ可）</li>
                <li>NwithAcademiaの学びのロードマップ</li>
                <li>あなただけのSMART目標</li>
              </ul>
            </div>

            <button
              onClick={() => setStage('basic')}
              style={{
                background: '#00B79B',
                color: 'white',
                border: 'none',
                padding: '16px 40px',
                borderRadius: '30px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(0, 183, 155, 0.4)',
              }}
            >
              診断をはじめる <ChevronRight size={20} />
            </button>

            <div style={{ fontSize: '11px', color: '#999', marginTop: '16px' }}>
              所要時間 約7〜10分
            </div>
          </div>
        )}

        {/* ===== Stage 1: 基本診断 ===== */}
        {stage === 'basic' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="📋" label="ステップ1：働き方の基本診断" />
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#E8F8F5',
              color: '#00B79B',
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              marginBottom: '12px',
            }}>
              {QUESTIONS[basicStep].icon}
              Q{basicStep + 1} / {QUESTIONS.length}
            </div>
            <DotIndicator current={basicStep} total={QUESTIONS.length} />
            <h2 style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              {QUESTIONS[basicStep].question}
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 24px 0' }}>
              {QUESTIONS[basicStep].sub}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {QUESTIONS[basicStep].options.map((option, idx) => (
                <OptionButton key={idx} onClick={() => handleBasicAnswer(option.tag)}>
                  {option.label}
                </OptionButton>
              ))}
            </div>
            {basicStep > 0 && <BackButton onClick={handleBasicBack} />}
          </div>
        )}

        {/* ===== Stage 2: 性格診断 ===== */}
        {stage === 'personality' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="🧠" label="ステップ2：性格タイプ診断" />
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#E8F8F5',
              color: '#00B79B',
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              marginBottom: '12px',
            }}>
              <Sparkles size={14} />
              Q{personalityStep + 1} / {PERSONALITY_QUESTIONS.length}
            </div>
            <DotIndicator current={personalityStep} total={PERSONALITY_QUESTIONS.length} />
            <h2 style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 24px 0',
              lineHeight: 1.5,
            }}>
              {PERSONALITY_QUESTIONS[personalityStep].question}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {PERSONALITY_QUESTIONS[personalityStep].options.map((option, idx) => (
                <OptionButton key={idx} onClick={() => handlePersonalityAnswer(option.axis)}>
                  {option.label}
                </OptionButton>
              ))}
            </div>
          </div>
        )}

        {/* ===== Stage 3: 仕事カテゴリ ===== */}
        {stage === 'jobs' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="💼" label="ステップ3：興味のある仕事" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              どんな仕事に興味がありますか？
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK・気になるものをタップ
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '24px' }}>
              {JOB_CATEGORIES.map((job) => {
                const isSelected = selectedJobs.includes(job.id);
                return (
                  <button
                    key={job.id}
                    onClick={() => toggleJob(job.id)}
                    style={{
                      background: isSelected ? '#E8F8F5' : '#F5F5F5',
                      border: `2px solid ${isSelected ? '#00B79B' : 'transparent'}`,
                      borderRadius: '12px',
                      padding: '14px 16px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '28px' }}>{job.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', color: '#4A4A4A', fontSize: '14px', marginBottom: '2px' }}>
                          {job.name}
                          {isSelected && <span style={{ color: '#00B79B', marginLeft: '6px' }}>✓</span>}
                        </div>
                        <div style={{ fontSize: '11px', color: '#6B6B6B' }}>{job.examples}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <NextButton 
              onClick={() => setStage('targets')}
              disabled={selectedJobs.length === 0}
              label={selectedJobs.length === 0 ? '1つ以上選んでください' : '次へ進む'}
            />
          </div>
        )}

        {/* ===== 🆕 Stage 4: 指導したい対象 ===== */}
        {stage === 'targets' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="👥" label="ステップ4：指導したい対象" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              どんな人に栄養指導したいですか？
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK・該当するものをタップ
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px', marginBottom: '20px' }}>
              {TARGET_PRESETS.map((target) => {
                const isSelected = selectedTargets.includes(target.id);
                return (
                  <button
                    key={target.id}
                    onClick={() => toggleTarget(target.id)}
                    style={{
                      background: isSelected ? '#E8F8F5' : '#F5F5F5',
                      border: `2px solid ${isSelected ? '#00B79B' : 'transparent'}`,
                      borderRadius: '10px',
                      padding: '12px 10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{target.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4A4A4A', flex: 1, lineHeight: 1.3 }}>
                      {target.label}
                    </span>
                    {isSelected && <span style={{ color: '#00B79B', fontSize: '14px' }}>✓</span>}
                  </button>
                );
              })}
            </div>

            <TextAreaField
              label="✏️ さらに詳しく書きたいことがあれば"
              sub="理想のクライアント像、具体的な悩みなど（任意）"
              value={targetDetail}
              onChange={setTargetDetail}
              placeholder="例：40代後半でホルモンバランスが乱れている女性、仕事と家庭の両立で疲れている方"
            />

            <NextButton onClick={() => setStage('fields')} label="次へ進む" />
          </div>
        )}

        {/* ===== 🆕 Stage 5: 興味のある分野 ===== */}
        {stage === 'fields' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="📚" label="ステップ5：学びたい分野" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              どんな分野を深く学びたいですか？
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 12px 0' }}>
              NwithAcademiaで学べる分野から、複数選択OK
            </p>
            <div style={{
              background: '#FFF8E1',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '11px',
              color: '#F57C00',
              marginBottom: '20px',
              lineHeight: 1.5,
            }}>
              💡 選んだ分野ごとに「栄養指導での活かし方」が見られます
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px', marginBottom: '24px' }}>
              {NWITH_FIELDS.map((field) => {
                const isSelected = selectedFields.includes(field.id);
                return (
                  <button
                    key={field.id}
                    onClick={() => toggleField(field.id)}
                    style={{
                      background: isSelected ? '#E8F8F5' : '#F5F5F5',
                      border: `2px solid ${isSelected ? '#00B79B' : 'transparent'}`,
                      borderRadius: '10px',
                      padding: '14px 10px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ fontSize: '28px', marginBottom: '4px' }}>{field.icon}</div>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#4A4A4A', lineHeight: 1.3 }}>
                      {field.name}
                      {isSelected && <span style={{ color: '#00B79B', marginLeft: '4px' }}>✓</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <NextButton onClick={() => setStage('values')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 6: 価値観 ===== */}
        {stage === 'values' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="💭" label="ステップ6：あなたの価値観" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 20px 0',
              lineHeight: 1.5,
            }}>
              もう少し詳しく教えてください
            </h2>
            <TextAreaField
              label="🌱 こんな仕事がしたい！"
              sub="ワクワクする働き方・やってみたいこと"
              value={wantToDo}
              onChange={setWantToDo}
              placeholder="例：自分のペースで在宅で働きながら、子育てママを応援したい"
            />
            <TextAreaField
              label="🚫 こんな仕事は嫌だ"
              sub="絶対やりたくないこと・避けたいこと"
              value={dontWantToDo}
              onChange={setDontWantToDo}
              placeholder="例：朝早い勤務は無理、ノルマに追われるのは苦手"
            />
            <NextButton onClick={() => setStage('workstyle')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 7: 働き方の好み ===== */}
        {stage === 'workstyle' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="🌍" label="ステップ7：働き方の好み" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              どんな環境で働きたいですか？
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '24px' }}>
              {WORK_STYLES.map((ws) => {
                const isSelected = workStyles.includes(ws.id);
                return (
                  <button
                    key={ws.id}
                    onClick={() => toggleWorkStyle(ws.id)}
                    style={{
                      background: isSelected ? '#E8F8F5' : '#F5F5F5',
                      border: `2px solid ${isSelected ? '#00B79B' : 'transparent'}`,
                      borderRadius: '12px',
                      padding: '14px 16px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <span style={{ fontSize: '24px' }}>{ws.icon}</span>
                    <span style={{ fontWeight: 'bold', color: '#4A4A4A', fontSize: '14px', flex: 1 }}>
                      {ws.label}
                    </span>
                    {isSelected && <span style={{ color: '#00B79B', fontSize: '18px' }}>✓</span>}
                  </button>
                );
              })}
            </div>
            <TextAreaField
              label="🎯 栄養士以外でチャレンジしたいこと"
              sub="掛け合わせたい資格・スキル・経験など"
              value={otherChallenge}
              onChange={setOtherChallenge}
              placeholder="例：調理師免許を取りたい、英語も活かしたい、ヨガと組み合わせたい"
            />
            <NextButton onClick={() => setStage('smart')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 8: SMART目標 ===== */}
        {stage === 'smart' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
          }}>
            <StageLabel icon="🎯" label="ステップ8：あなたのSMART目標" />
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              5つの質問で、目標を明確にしましょう
            </h2>
            <p style={{ color: '#999', fontSize: '13px', margin: '0 0 20px 0' }}>
              空欄でも進めますが、書くほど精度が上がります
            </p>
            <SmartField tag="S" tagColor="#FF6B6B" label="Specific（具体的に）" question="何を達成したいですか？" value={smartGoal.specific} onChange={(v) => setSmartGoal({ ...smartGoal, specific: v })} placeholder="例：副業で月5万円稼げるようになる" />
            <SmartField tag="M" tagColor="#FFA500" label="Measurable（測定可能に）" question="どんな数字で測りますか？" value={smartGoal.measurable} onChange={(v) => setSmartGoal({ ...smartGoal, measurable: v })} placeholder="例：CHONPS契約数、月収、SNSフォロワー数" />
            <SmartField tag="A" tagColor="#FFD700" label="Achievable（達成可能に）" question="何から始めますか？" value={smartGoal.achievable} onChange={(v) => setSmartGoal({ ...smartGoal, achievable: v })} placeholder="例：まずはCHONPSに登録する、SNSで毎日発信" />
            <SmartField tag="R" tagColor="#00B79B" label="Relevant（関連性）" question="なぜこの目標が大事？" value={smartGoal.relevant} onChange={(v) => setSmartGoal({ ...smartGoal, relevant: v })} placeholder="例：家族との時間を増やしながら経済的に自立したいから" />
            <SmartField tag="T" tagColor="#4A90E2" label="Time-bound（期限）" question="いつまでに達成しますか？" value={smartGoal.timebound} onChange={(v) => setSmartGoal({ ...smartGoal, timebound: v })} placeholder="例：6ヶ月後、1年後、2026年12月まで" />
            <NextButton onClick={() => setStage('result')} label="診断結果を見る" />
          </div>
        )}

        {/* ===== 結果画面 ===== */}
        {stage === 'result' && (() => {
          const result = calculateType();
          const personality = calculatePersonality();
          const selectedFieldsData = NWITH_FIELDS.filter(f => selectedFields.includes(f.id));
          const selectedTargetsData = TARGET_PRESETS.filter(t => selectedTargets.includes(t.id));
          
          return (
            <>
              <div ref={resultRef} style={{
                background: 'white',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 8px 30px rgba(0, 183, 155, 0.15)',
                marginBottom: '20px',
              }}>
                <div style={{
                  background: result.bgGradient,
                  padding: '32px 24px',
                  color: 'white',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '8px' }}>
                    あなたにピッタリの働き方は
                  </div>
                  <div style={{ fontSize: '56px', marginBottom: '8px', lineHeight: 1 }}>
                    {result.emoji}
                  </div>
                  <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
                    {result.name}
                  </h2>
                  <p style={{ fontSize: '14px', opacity: 0.95, margin: 0, lineHeight: 1.6 }}>
                    {result.catchphrase}
                  </p>
                </div>

                <div style={{ padding: '28px 24px' }}>
                  <ResultSection title="🧠 あなたの性格タイプ">
                    <div style={{
                      background: 'linear-gradient(135deg, #F5F5F5 0%, #E8F8F5 100%)',
                      borderRadius: '12px',
                      padding: '20px',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '40px', marginBottom: '8px' }}>{personality.emoji}</div>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#00B79B', marginBottom: '6px' }}>
                        {personality.name}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6B6B6B', lineHeight: 1.6 }}>
                        {personality.desc}
                      </div>
                    </div>
                  </ResultSection>

                  <ResultSection title="💌 あなたへのメッセージ">
                    <div style={{
                      background: '#F5F5F5',
                      borderRadius: '12px',
                      padding: '20px',
                      borderLeft: '4px solid #00B79B',
                      fontSize: '14px',
                      color: '#4A4A4A',
                      lineHeight: 1.8,
                    }}>
                      {result.description}
                    </div>
                  </ResultSection>

                  <ResultSection title="💡 こんな働き方ができます">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {result.workStyle.map((w, i) => (
                        <div key={i} style={{
                          background: '#E8F8F5',
                          borderRadius: '10px',
                          padding: '14px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                        }}>
                          <div style={{ fontSize: '28px' }}>{w.icon}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 'bold', color: '#4A4A4A', fontSize: '14px' }}>{w.title}</div>
                            <div style={{ fontSize: '12px', color: '#6B6B6B' }}>{w.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ResultSection>

                  {/* 指導したい対象 */}
                  {(selectedTargetsData.length > 0 || targetDetail) && (
                    <ResultSection title="👥 あなたの指導したい対象">
                      <div style={{
                        background: '#F5F5F5',
                        borderRadius: '12px',
                        padding: '16px',
                      }}>
                        {selectedTargetsData.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: targetDetail ? '12px' : 0 }}>
                            {selectedTargetsData.map((t) => (
                              <span key={t.id} style={{
                                background: '#E8F8F5',
                                border: '1.5px solid #00B79B',
                                color: '#00B79B',
                                padding: '6px 12px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                              }}>
                                {t.icon} {t.label}
                              </span>
                            ))}
                          </div>
                        )}
                        {targetDetail && (
                          <div style={{
                            background: 'white',
                            borderRadius: '8px',
                            padding: '12px',
                            fontSize: '13px',
                            color: '#4A4A4A',
                            lineHeight: 1.6,
                          }}>
                            💭 {targetDetail}
                          </div>
                        )}
                      </div>
                    </ResultSection>
                  )}

                  {/* 🆕 興味のある分野 - 学びの活かし方 */}
                  {selectedFieldsData.length > 0 && (
                    <ResultSection title="📚 あなたが学びたい分野と、栄養指導での活かし方">
                      <div style={{ fontSize: '12px', color: '#6B6B6B', marginBottom: '16px', lineHeight: 1.6 }}>
                        NwithAcademiaで学べる{selectedFieldsData.length}分野を、栄養指導でどう活かせるか
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {selectedFieldsData.map((field) => (
                          <div key={field.id} style={{
                            background: 'white',
                            border: '2px solid #00B79B',
                            borderRadius: '12px',
                            overflow: 'hidden',
                          }}>
                            {/* 分野ヘッダー */}
                            <div style={{
                              background: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
                              color: 'white',
                              padding: '12px 16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                            }}>
                              <span style={{ fontSize: '24px' }}>{field.icon}</span>
                              <span style={{ fontSize: '16px', fontWeight: 'bold' }}>{field.name}</span>
                            </div>
                            
                            {/* 講座内容 */}
                            <div style={{ padding: '14px 16px', borderBottom: '1px solid #E8F8F5' }}>
                              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00B79B', marginBottom: '6px' }}>
                                📖 講座で学べる内容
                              </div>
                              <div style={{ fontSize: '13px', color: '#4A4A4A', lineHeight: 1.7 }}>
                                {field.courseContent}
                              </div>
                            </div>
                            
                            {/* 活かし方 */}
                            <div style={{ padding: '14px 16px', background: '#FAFFFE' }}>
                              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00B79B', marginBottom: '8px' }}>
                                💼 栄養指導での活かし方
                              </div>
                              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '12px', color: '#4A4A4A', lineHeight: 1.8 }}>
                                {field.practicalUse.map((use, idx) => (
                                  <li key={idx}>{use}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ResultSection>
                  )}

                  {/* 収入電卓 */}
                  <ResultSection title="🧮 収入カスタマイズ電卓">
                    <div style={{
                      background: '#FFF8E1',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      fontSize: '11px',
                      color: '#F57C00',
                      marginBottom: '12px',
                      lineHeight: 1.5,
                    }}>
                      💡 アドバイザーがお客様と一緒に編集できます。プリセットから追加するか、カスタムで自由に入力してください。
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                      {incomeItems.length === 0 && (
                        <div style={{
                          background: '#F5F5F5',
                          borderRadius: '10px',
                          padding: '20px',
                          textAlign: 'center',
                          color: '#999',
                          fontSize: '13px',
                        }}>
                          下の「収入源を追加」ボタンから項目を追加してください
                        </div>
                      )}
                      {incomeItems.map((item) => (
                        <IncomeRow
                          key={item.uid}
                          item={item}
                          onUpdate={(field, value) => updateItem(item.uid, field, value)}
                          onRemove={() => removeItem(item.uid)}
                        />
                      ))}
                    </div>

                    <div style={{ position: 'relative', marginBottom: '20px' }}>
                      <button
                        onClick={() => setShowPresetMenu(!showPresetMenu)}
                        style={{
                          width: '100%',
                          background: 'white',
                          border: '2px dashed #00B79B',
                          color: '#00B79B',
                          padding: '12px',
                          borderRadius: '10px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        <Plus size={16} />
                        収入源を追加
                      </button>

                      {showPresetMenu && (
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          marginTop: '4px',
                          background: 'white',
                          borderRadius: '12px',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                          padding: '8px',
                          zIndex: 10,
                          maxHeight: '320px',
                          overflowY: 'auto',
                        }}>
                          <div style={{ fontSize: '10px', color: '#999', padding: '4px 8px', marginBottom: '4px' }}>
                            プリセットから選ぶ
                          </div>
                          {INCOME_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              onClick={() => addPreset(preset)}
                              style={{
                                width: '100%',
                                background: 'transparent',
                                border: 'none',
                                padding: '10px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                fontSize: '13px',
                                color: '#4A4A4A',
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = '#F5F5F5'}
                              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                              <span style={{ fontSize: '20px' }}>{preset.icon}</span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 'bold' }}>{preset.name}</div>
                                <div style={{ fontSize: '11px', color: '#999' }}>
                                  {getRateTypeLabel(preset.rateType)}：{preset.rate.toLocaleString()}{getRateTypeUnit(preset.rateType)}
                                </div>
                              </div>
                            </button>
                          ))}
                          <div style={{ borderTop: '1px solid #E0E0E0', marginTop: '4px', paddingTop: '4px' }}>
                            <button
                              onClick={addCustom}
                              style={{
                                width: '100%',
                                background: '#E8F8F5',
                                border: 'none',
                                padding: '10px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                fontSize: '13px',
                                color: '#00B79B',
                                fontWeight: 'bold',
                              }}
                            >
                              <span style={{ fontSize: '20px' }}>✏️</span>
                              カスタムで自由入力
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{
                      background: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
                      borderRadius: '14px',
                      padding: '24px 20px',
                      color: 'white',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '6px' }}>
                        あなたの月収目安
                      </div>
                      <div style={{ fontSize: '40px', fontWeight: 'bold', lineHeight: 1.1, marginBottom: '12px' }}>
                        ¥{totalMonthly.toLocaleString()}
                        <span style={{ fontSize: '16px', marginLeft: '4px', opacity: 0.9 }}>/月</span>
                      </div>
                      <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: '10px',
                        padding: '12px',
                        fontSize: '13px',
                      }}>
                        <div style={{ marginBottom: '4px', opacity: 0.9 }}>年収換算で</div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                          ¥{totalYearly.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </ResultSection>

                  {/* 受講料回収 */}
                  <ResultSection title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span>🎓 NwithAcademia投資回収</span>
                      <button
                        onClick={() => setShowRecoverySection(!showRecoverySection)}
                        style={{
                          background: showRecoverySection ? '#00B79B' : '#E0E0E0',
                          color: 'white',
                          border: 'none',
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        {showRecoverySection ? '表示中 ON' : '非表示 OFF'}
                      </button>
                    </div>
                  }>
                    {showRecoverySection && (
                      <div style={{
                        background: '#FFF8E1',
                        border: '2px solid #FFD54F',
                        borderRadius: '12px',
                        padding: '20px',
                        textAlign: 'center',
                      }}>
                        <div style={{ fontSize: '11px', color: '#F57C00', fontWeight: 'bold', marginBottom: '8px' }}>
                          受講料30万円の回収シミュレーション
                        </div>
                        {recoveryMonths ? (
                          <>
                            <div style={{ fontSize: '17px', color: '#4A4A4A', fontWeight: 'bold', marginBottom: '8px' }}>
                              月{(totalMonthly / 10000).toFixed(1)}万円なら
                              <span style={{ color: '#F57C00', fontSize: '24px', margin: '0 6px' }}>
                                {recoveryMonths}ヶ月
                              </span>
                              で受講料30万円を回収
                            </div>
                            <div style={{ fontSize: '11px', color: '#6B6B6B' }}>
                              ※ 上の電卓で計算した月収を元に算出
                            </div>
                          </>
                        ) : (
                          <div style={{ fontSize: '14px', color: '#6B6B6B' }}>
                            収入源を追加すると回収期間が表示されます
                          </div>
                        )}
                      </div>
                    )}
                  </ResultSection>

                  <ResultSection title="🗺️ あなたの学びのロードマップ">
                    <div style={{ fontSize: '12px', color: '#6B6B6B', marginBottom: '16px', lineHeight: 1.6 }}>
                      NwithAcademiaの講座を、あなたのキャリアに合わせて12ヶ月でフル活用するプランです
                    </div>
                    <div style={{ position: 'relative' }}>
                      {result.roadmap.map((stage, i) => (
                        <div key={i} style={{
                          display: 'flex',
                          gap: '12px',
                          marginBottom: i < result.roadmap.length - 1 ? '16px' : 0,
                        }}>
                          <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            flexShrink: 0,
                          }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: '#00B79B',
                              color: 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              fontSize: '13px',
                            }}>
                              {i + 1}
                            </div>
                            {i < result.roadmap.length - 1 && (
                              <div style={{
                                width: '2px',
                                flex: 1,
                                background: '#00B79B',
                                opacity: 0.3,
                                marginTop: '4px',
                              }} />
                            )}
                          </div>
                          <div style={{
                            flex: 1,
                            background: '#F5F5F5',
                            borderRadius: '12px',
                            padding: '14px 16px',
                          }}>
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: '6px',
                              flexWrap: 'wrap',
                              gap: '6px',
                            }}>
                              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#00B79B' }}>
                                {stage.period}
                              </div>
                              <div style={{
                                background: '#00B79B',
                                color: 'white',
                                fontSize: '10px',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                fontWeight: 'bold',
                              }}>
                                {stage.focus}
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: '#4A4A4A', marginBottom: '6px', lineHeight: 1.5 }}>
                              <strong style={{ color: '#00B79B' }}>📚 受講：</strong>{stage.courses}
                            </div>
                            <div style={{ fontSize: '12px', color: '#4A4A4A', lineHeight: 1.5 }}>
                              <strong style={{ color: '#00B79B' }}>🎯 行動：</strong>{stage.action}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ResultSection>

                  {(wantToDo || dontWantToDo || otherChallenge || workStyles.length > 0 || selectedJobs.length > 0) && (
                    <ResultSection title="✨ あなたの希望">
                      <div style={{
                        background: '#F5F5F5',
                        borderRadius: '12px',
                        padding: '16px',
                        fontSize: '13px',
                        color: '#4A4A4A',
                        lineHeight: 1.8,
                      }}>
                        {selectedJobs.length > 0 && (
                          <SummaryRow label="興味のある仕事">
                            {selectedJobs.map(id => JOB_CATEGORIES.find(j => j.id === id)?.name).join('・')}
                          </SummaryRow>
                        )}
                        {workStyles.length > 0 && (
                          <SummaryRow label="働き方">
                            {workStyles.map(id => WORK_STYLES.find(w => w.id === id)?.label).join('・')}
                          </SummaryRow>
                        )}
                        {wantToDo && <SummaryRow label="やりたい仕事">{wantToDo}</SummaryRow>}
                        {dontWantToDo && <SummaryRow label="やりたくないこと">{dontWantToDo}</SummaryRow>}
                        {otherChallenge && <SummaryRow label="チャレンジしたいこと">{otherChallenge}</SummaryRow>}
                      </div>
                    </ResultSection>
                  )}

                  {smartGoal.specific && (
                    <ResultSection title="🎯 あなたのSMART目標">
                      <div style={{
                        background: 'linear-gradient(135deg, #FFF8E1 0%, #E8F8F5 100%)',
                        border: '2px dashed #00B79B',
                        borderRadius: '12px',
                        padding: '20px',
                      }}>
                        <div style={{
                          fontSize: '14px',
                          color: '#4A4A4A',
                          lineHeight: 1.9,
                          marginBottom: '12px',
                        }}>
                          {buildSmartGoalText()}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {smartGoal.specific && <SmartChip color="#FF6B6B" label={`S: ${smartGoal.specific.slice(0,20)}`} />}
                          {smartGoal.measurable && <SmartChip color="#FFA500" label={`M: ${smartGoal.measurable.slice(0,20)}`} />}
                          {smartGoal.achievable && <SmartChip color="#FFD700" label={`A: ${smartGoal.achievable.slice(0,20)}`} />}
                          {smartGoal.relevant && <SmartChip color="#00B79B" label={`R: ${smartGoal.relevant.slice(0,20)}`} />}
                          {smartGoal.timebound && <SmartChip color="#4A90E2" label={`T: ${smartGoal.timebound.slice(0,20)}`} />}
                        </div>
                      </div>
                    </ResultSection>
                  )}

                  <div style={{
                    background: '#E8F8F5',
                    borderRadius: '12px',
                    padding: '20px',
                    marginTop: '20px',
                  }}>
                    <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00B79B', marginBottom: '8px' }}>
                      💌 担当アドバイザーより
                    </div>
                    <p style={{
                      color: '#4A4A4A',
                      fontSize: '13px',
                      lineHeight: 1.8,
                      margin: 0,
                    }}>
                      あなたのお話を聞かせていただきありがとうございました。<br/>
                      診断結果はあくまで「ひとつの可能性」です。あなたの状況・気持ち・人生のタイミングに合わせて、最適なステップは変わります。<br/>
                      無料個別相談で、この結果をベースに「あなただけの学びのロードマップ」を一緒に作りましょう。
                    </p>
                  </div>

                  <div style={{
                    textAlign: 'center',
                    fontSize: '10px',
                    color: '#999',
                    marginTop: '24px',
                    paddingTop: '16px',
                    borderTop: '1px solid #E0E0E0',
                  }}>
                    NwithAcademia キャリア診断
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <button
                  onClick={handleSaveImage}
                  style={{
                    background: '#00B79B',
                    color: 'white',
                    border: 'none',
                    padding: '16px',
                    borderRadius: '12px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(0, 183, 155, 0.3)',
                  }}
                >
                  <Download size={18} />
                  結果を画像で保存・シェア
                </button>
                <button
                  onClick={handleRestart}
                  style={{
                    background: 'white',
                    color: '#6B6B6B',
                    border: '2px solid #E0E0E0',
                    padding: '14px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <RotateCcw size={16} />
                  もう一度診断する
                </button>
              </div>

              {/* ⭐ CTA文言を変更 */}
              <div style={{
                background: '#4A4A4A',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                color: 'white',
              }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', lineHeight: 1.5 }}>
                  この結果をベースに<br/>
                  あなただけの<span style={{ color: '#00B79B' }}>学びのロードマップ</span>を作りませんか？
                </div>
                <div style={{ fontSize: '12px', opacity: 0.85, marginBottom: '16px', lineHeight: 1.7 }}>
                  あなたの興味とこれから活躍するために<br/>
                  必要なスキルを明確にする<br/>
                  <strong style={{ color: '#00B79B' }}>学びの優先度診断</strong>へ進みましょう
                </div>
                <button
                  onClick={() => setStage('skill_priority')}
                  style={{
                    background: '#00B79B',
                    color: 'white',
                    border: 'none',
                    padding: '14px 32px',
                    borderRadius: '30px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(0, 183, 155, 0.4)',
                  }}
                >
                  学びのロードマップを作成する <ChevronRight size={18} />
                </button>
              </div>
            </>
          );
        })()}

        {/* ===== 🆕 Stage: 学びの優先度診断 ===== */}
        {stage === 'skill_priority' && (
          <SkillPriorityStage
            selectedTargets={selectedTargets}
            selectedFields={selectedFields}
            skillMatrix={skillMatrix}
            setSkillMatrix={setSkillMatrix}
            initialized={skillMatrixInitialized}
            setInitialized={setSkillMatrixInitialized}
            onNext={() => setStage('skill_result')}
            onBack={() => setStage('result')}
          />
        )}

        {/* ===== 🆕 Stage: 学びの優先度診断結果 ===== */}
        {stage === 'skill_result' && (
          <SkillPriorityResult
            skillMatrix={skillMatrix}
            selectedTargets={selectedTargets}
            onBack={() => setStage('skill_priority')}
            onRestart={handleRestart}
            onStartPlan={() => setStage('plan_duration')}
          />
        )}

        {/* ===== 🆕 Stage: 学習プラン期間選択 ===== */}
        {stage === 'plan_duration' && (
          <PlanDurationStage
            planDuration={planDuration}
            setPlanDuration={setPlanDuration}
            onNext={() => {
              setPlanInitialized(false);
              setStage('plan_detail');
            }}
            onBack={() => setStage('skill_result')}
          />
        )}

        {/* ===== 🆕 Stage: 学習プラン詳細 ===== */}
        {stage === 'plan_detail' && (
          <PlanDetailStage
            duration={planDuration}
            skillMatrix={skillMatrix}
            selectedTargets={selectedTargets}
            selectedFields={selectedFields}
            selectedJobs={selectedJobs}
            workStyles={workStyles}
            wantToDo={wantToDo}
            dontWantToDo={dontWantToDo}
            targetDetail={targetDetail}
            otherChallenge={otherChallenge}
            smartGoal={smartGoal}
            basicAnswers={basicAnswers}
            personalityAnswers={personalityAnswers}
            incomeItems={incomeItems}
            planMonths={planMonths}
            setPlanMonths={setPlanMonths}
            initialized={planInitialized}
            setInitialized={setPlanInitialized}
            onBack={() => setStage('plan_duration')}
            onRestart={handleRestart}
          />
        )}
      </div>
    </div>
  );
}

// =====================================
// 補助コンポーネント
// =====================================

// 🆕 ステップインジケーター（画面上部の全体進捗）
function ProgressIndicator({ stage, stageProgress }) {
  const STAGES = ['basic', 'personality', 'jobs', 'targets', 'fields', 'values', 'workstyle', 'smart'];
  const STAGE_NAMES = ['基本', '性格', '仕事', '対象', '分野', '価値観', '働き方', '目標'];
  const currentIndex = STAGES.indexOf(stage);
  const totalSteps = STAGES.length;
  const remainingSteps = totalSteps - currentIndex - 1;
  
  return (
    <div style={{
      background: 'white',
      borderRadius: '14px',
      padding: '14px 16px',
      marginBottom: '16px',
      boxShadow: '0 2px 12px rgba(0, 183, 155, 0.08)',
    }}>
      {/* 上段：ステップ番号と残り */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        marginBottom: '10px',
        flexWrap: 'wrap',
        gap: '6px',
      }}>
        <span style={{ color: '#4A4A4A', fontWeight: 'bold' }}>
          ステップ {currentIndex + 1} / {totalSteps}：{STAGE_NAMES[currentIndex]}
        </span>
        <span style={{ color: '#6B6B6B' }}>
          {remainingSteps === 0 ? '✨ 最後の質問！' : `残り ${remainingSteps} ステップ`}
        </span>
      </div>

      {/* 中段：ステップアイコン横並び */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '10px',
        gap: '4px',
      }}>
        {STAGES.map((s, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <React.Fragment key={s}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: '0 0 auto',
              }}>
                <div style={{
                  width: isCurrent ? '28px' : '20px',
                  height: isCurrent ? '28px' : '20px',
                  borderRadius: '50%',
                  background: isPast || isCurrent ? '#00B79B' : '#E0E0E0',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isCurrent ? '13px' : '10px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s',
                  boxShadow: isCurrent ? '0 2px 8px rgba(0, 183, 155, 0.4)' : 'none',
                }}>
                  {isPast ? '✓' : idx + 1}
                </div>
                <div style={{
                  fontSize: '9px',
                  color: isCurrent ? '#00B79B' : '#999',
                  fontWeight: isCurrent ? 'bold' : 'normal',
                  marginTop: '4px',
                  whiteSpace: 'nowrap',
                }}>
                  {STAGE_NAMES[idx]}
                </div>
              </div>
              {idx < STAGES.length - 1 && (
                <div style={{
                  flex: 1,
                  height: '2px',
                  background: idx < currentIndex ? '#00B79B' : '#E0E0E0',
                  marginTop: '-14px',
                  transition: 'background 0.3s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* 下段：進捗バー */}
      <div style={{
        height: '4px',
        background: '#E0E0E0',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${stageProgress[stage]}%`,
          background: 'linear-gradient(90deg, #00B79B, #00d4b3)',
          borderRadius: '2px',
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

// 🆕 質問のドットインジケーター（基本診断・性格診断内）
function DotIndicator({ current, total }) {
  return (
    <div style={{
      display: 'flex',
      gap: '6px',
      marginBottom: '20px',
    }}>
      {Array.from({ length: total }).map((_, idx) => (
        <div
          key={idx}
          style={{
            width: idx === current ? '24px' : '8px',
            height: '8px',
            borderRadius: '4px',
            background: idx < current ? '#00B79B' : idx === current ? '#00B79B' : '#E0E0E0',
            transition: 'all 0.3s',
          }}
        />
      ))}
    </div>
  );
}

function IncomeRow({ item, onUpdate, onRemove }) {
  const monthlyAmount = calculateRowIncome(item);
  
  return (
    <div style={{
      background: 'white',
      border: '2px solid #E0E0E0',
      borderRadius: '12px',
      padding: '14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <span style={{ fontSize: '24px' }}>{item.icon}</span>
        <input
          type="text"
          value={item.name}
          onChange={(e) => onUpdate('name', e.target.value)}
          placeholder="仕事名を入力"
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#4A4A4A',
            outline: 'none',
            borderBottom: '1px solid transparent',
            padding: '2px 0',
          }}
          onFocus={(e) => e.target.style.borderBottomColor = '#00B79B'}
          onBlur={(e) => e.target.style.borderBottomColor = 'transparent'}
        />
        <button
          onClick={onRemove}
          style={{
            background: '#FFEBEE',
            border: 'none',
            borderRadius: '6px',
            padding: '4px',
            cursor: 'pointer',
            color: '#E53935',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="削除"
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
        {[
          { value: 'per_unit', label: '件単価' },
          { value: 'hourly', label: '時給' },
          { value: 'fixed', label: '月額固定' },
        ].map((type) => (
          <button
            key={type.value}
            onClick={() => onUpdate('rateType', type.value)}
            style={{
              flex: 1,
              padding: '6px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              background: item.rateType === type.value ? '#00B79B' : '#F5F5F5',
              color: item.rateType === type.value ? 'white' : '#6B6B6B',
            }}
          >
            {type.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <input
            type="number"
            value={item.rate}
            onChange={(e) => onUpdate('rate', Number(e.target.value) || 0)}
            style={{
              width: '90px',
              padding: '6px 8px',
              border: '1px solid #E0E0E0',
              borderRadius: '6px',
              fontSize: '13px',
              textAlign: 'right',
              color: '#4A4A4A',
              outline: 'none',
            }}
          />
          <span style={{ fontSize: '11px', color: '#6B6B6B' }}>
            {getRateTypeUnit(item.rateType)}
          </span>
        </div>

        {item.rateType !== 'fixed' && (
          <>
            <span style={{ fontSize: '14px', color: '#6B6B6B' }}>×</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <input
                type="number"
                value={item.qty}
                onChange={(e) => onUpdate('qty', Number(e.target.value) || 0)}
                style={{
                  width: '60px',
                  padding: '6px 8px',
                  border: '1px solid #E0E0E0',
                  borderRadius: '6px',
                  fontSize: '13px',
                  textAlign: 'right',
                  color: '#4A4A4A',
                  outline: 'none',
                }}
              />
              <input
                type="text"
                value={item.unitLabel}
                onChange={(e) => onUpdate('unitLabel', e.target.value)}
                style={{
                  width: '40px',
                  padding: '6px 4px',
                  border: '1px solid #E0E0E0',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#6B6B6B',
                  outline: 'none',
                }}
                placeholder="件"
              />
              <span style={{ fontSize: '11px', color: '#6B6B6B' }}>/月</span>
            </div>
          </>
        )}

        <span style={{ fontSize: '14px', color: '#6B6B6B' }}>=</span>
        <span style={{
          fontSize: '15px',
          fontWeight: 'bold',
          color: '#00B79B',
          marginLeft: 'auto',
        }}>
          ¥{monthlyAmount.toLocaleString()}
          <span style={{ fontSize: '10px', marginLeft: '2px' }}>/月</span>
        </span>
      </div>
    </div>
  );
}

function getStageLabel(stage) {
  const labels = {
    basic: 'ステップ1: 働き方の基本',
    personality: 'ステップ2: 性格タイプ',
    jobs: 'ステップ3: 興味のある仕事',
    targets: 'ステップ4: 指導したい対象',
    fields: 'ステップ5: 学びたい分野',
    values: 'ステップ6: あなたの価値観',
    workstyle: 'ステップ7: 働き方の好み',
    smart: 'ステップ8: SMART目標',
  };
  return labels[stage] || '';
}

function StageLabel({ icon, label }) {
  return (
    <div style={{
      background: '#F5F5F5',
      borderRadius: '8px',
      padding: '6px 12px',
      fontSize: '11px',
      color: '#6B6B6B',
      fontWeight: 'bold',
      display: 'inline-block',
      marginBottom: '16px',
    }}>
      {icon} {label}
    </div>
  );
}

function OptionButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: '#F5F5F5',
        border: '2px solid transparent',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '15px',
        color: '#4A4A4A',
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'all 0.2s',
        fontWeight: '500',
        lineHeight: 1.5,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#E8F8F5';
        e.currentTarget.style.borderColor = '#00B79B';
        e.currentTarget.style.transform = 'translateX(4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = '#F5F5F5';
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateX(0)';
      }}
    >
      {children}
    </button>
  );
}

function BackButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        color: '#999',
        fontSize: '13px',
        cursor: 'pointer',
        marginTop: '20px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      <ChevronLeft size={16} /> 前の質問に戻る
    </button>
  );
}

function NextButton({ onClick, label, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? '#CCC' : '#00B79B',
        color: 'white',
        border: 'none',
        padding: '16px 32px',
        borderRadius: '30px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        width: '100%',
        boxShadow: disabled ? 'none' : '0 4px 12px rgba(0, 183, 155, 0.3)',
        marginTop: '8px',
      }}
    >
      {label} {!disabled && <ChevronRight size={18} />}
    </button>
  );
}

function TextAreaField({ label, sub, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '4px' }}>
        <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#4A4A4A' }}>{label}</span>
      </label>
      <div style={{ fontSize: '11px', color: '#999', marginBottom: '8px' }}>{sub}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        style={{
          width: '100%',
          padding: '12px',
          border: '2px solid #E0E0E0',
          borderRadius: '10px',
          fontSize: '14px',
          fontFamily: 'inherit',
          color: '#4A4A4A',
          resize: 'vertical',
          boxSizing: 'border-box',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => e.target.style.borderColor = '#00B79B'}
        onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
      />
    </div>
  );
}

function SmartField({ tag, tagColor, label, question, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <span style={{
          background: tagColor,
          color: 'white',
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold',
          fontSize: '14px',
        }}>
          {tag}
        </span>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#4A4A4A' }}>{label}</div>
          <div style={{ fontSize: '11px', color: '#999' }}>{question}</div>
        </div>
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '12px',
          border: '2px solid #E0E0E0',
          borderRadius: '10px',
          fontSize: '14px',
          fontFamily: 'inherit',
          color: '#4A4A4A',
          boxSizing: 'border-box',
          outline: 'none',
          transition: 'border-color 0.2s',
          marginTop: '8px',
        }}
        onFocus={(e) => e.target.style.borderColor = tagColor}
        onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
      />
    </div>
  );
}

function ResultSection({ title, children }) {
  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#4A4A4A',
        margin: '0 0 12px 0',
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function SummaryRow({ label, children }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <span style={{ color: '#00B79B', fontWeight: 'bold' }}>{label}：</span>
      {children}
    </div>
  );
}

function SmartChip({ color, label }) {
  return (
    <span style={{
      background: color,
      color: 'white',
      fontSize: '10px',
      padding: '4px 10px',
      borderRadius: '12px',
      fontWeight: 'bold',
    }}>
      {label}
    </span>
  );
}

// =====================================
// 🆕 学びの優先度診断ステージ
// =====================================
function SkillPriorityStage({
  selectedTargets,
  selectedFields,
  skillMatrix,
  setSkillMatrix,
  initialized,
  setInitialized,
  onNext,
  onBack,
}) {
  // 初期化：選択した対象から推奨スキルを自動セット
  useEffect(() => {
    if (!initialized) {
      const initial = {};
      NWITH_FIELDS.forEach(field => {
        // 興味あり：前ステップで選んだ分野
        const hasInterest = selectedFields.includes(field.id);
        
        // すぐ必要：選んだ対象から推奨されるスキル
        let isUrgent = false;
        selectedTargets.forEach(targetId => {
          const requiredSkills = TARGET_TO_SKILLS[targetId] || [];
          if (requiredSkills.includes(field.id)) {
            isUrgent = true;
          }
        });
        
        initial[field.id] = { interest: hasInterest, urgency: isUrgent };
      });
      setSkillMatrix(initial);
      setInitialized(true);
    }
  }, [initialized, selectedTargets, selectedFields, setSkillMatrix, setInitialized]);

  const toggle = (fieldId, axis) => {
    setSkillMatrix(prev => ({
      ...prev,
      [fieldId]: {
        ...prev[fieldId],
        [axis]: !prev[fieldId]?.[axis],
      },
    }));
  };

  // 推奨理由を生成
  const getRecommendReason = (fieldId) => {
    const reasons = [];
    selectedTargets.forEach(targetId => {
      const skills = TARGET_TO_SKILLS[targetId] || [];
      if (skills.includes(fieldId)) {
        const target = TARGET_PRESETS.find(t => t.id === targetId);
        if (target) reasons.push(target.label);
      }
    });
    return reasons;
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '20px',
      padding: '32px 24px',
      boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
    }}>
      <StageLabel icon="🎯" label="学びの優先度診断" />
      
      <h2 style={{
        fontSize: '22px',
        fontWeight: 'bold',
        color: '#4A4A4A',
        margin: '0 0 8px 0',
        lineHeight: 1.5,
      }}>
        あなたに必要な学びを<br/>
        <span style={{ color: '#00B79B' }}>優先度</span>で見える化
      </h2>
      <p style={{ color: '#999', fontSize: '13px', margin: '0 0 20px 0', lineHeight: 1.6 }}>
        指導したい対象から自動で「すぐ必要なスキル」を判定済み。<br/>
        必要に応じて調整してください。
      </p>

      <div style={{
        background: '#FFF8E1',
        borderRadius: '8px',
        padding: '12px 14px',
        fontSize: '11px',
        color: '#F57C00',
        marginBottom: '20px',
        lineHeight: 1.6,
      }}>
        💡 <strong>使い方</strong>：各分野の「💚 興味あり」「🔥 すぐ必要」をタップして調整できます。<br/>
        指導対象から自動推奨されている分野は ⭐ で表示されています。
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        {NWITH_FIELDS.map((field) => {
          const matrix = skillMatrix[field.id] || { interest: false, urgency: false };
          const reasons = getRecommendReason(field.id);
          const isRecommended = reasons.length > 0;
          
          return (
            <div
              key={field.id}
              style={{
                background: isRecommended ? '#FFFBF0' : '#F5F5F5',
                border: `2px solid ${isRecommended ? '#FFD54F' : 'transparent'}`,
                borderRadius: '12px',
                padding: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '24px' }}>{field.icon}</span>
                <span style={{ fontWeight: 'bold', color: '#4A4A4A', fontSize: '14px', flex: 1 }}>
                  {field.name}
                  {isRecommended && (
                    <span style={{ color: '#F57C00', marginLeft: '6px', fontSize: '12px' }}>
                      ⭐ 推奨
                    </span>
                  )}
                </span>
              </div>

              {isRecommended && (
                <div style={{
                  fontSize: '10px',
                  color: '#F57C00',
                  marginBottom: '8px',
                  paddingLeft: '34px',
                  lineHeight: 1.5,
                }}>
                  {reasons.join('・')}に対応するスキル
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', paddingLeft: '34px' }}>
                <button
                  onClick={() => toggle(field.id, 'interest')}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    background: matrix.interest ? '#00B79B' : '#E0E0E0',
                    color: matrix.interest ? 'white' : '#6B6B6B',
                    transition: 'all 0.2s',
                  }}
                >
                  💚 興味あり {matrix.interest && '✓'}
                </button>
                <button
                  onClick={() => toggle(field.id, 'urgency')}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    background: matrix.urgency ? '#FF6B6B' : '#E0E0E0',
                    color: matrix.urgency ? 'white' : '#6B6B6B',
                    transition: 'all 0.2s',
                  }}
                >
                  🔥 すぐ必要 {matrix.urgency && '✓'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            flex: 1,
          }}
        >
          <ChevronLeft size={16} /> 戻る
        </button>
        <button
          onClick={onNext}
          style={{
            background: '#00B79B',
            color: 'white',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            flex: 2,
            boxShadow: '0 4px 12px rgba(0, 183, 155, 0.3)',
          }}
        >
          結果を見る <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

// =====================================
// 🆕 学びの優先度診断 結果
// =====================================
function SkillPriorityResult({ skillMatrix, selectedTargets, onBack, onRestart, onStartPlan }) {
  // 4象限に分類
  const categorize = () => {
    const top = [];      // 興味あり × すぐ必要
    const fun = [];      // 興味あり × 将来必要
    const must = [];     // 興味なし × すぐ必要
    const skip = [];     // 興味なし × 将来必要

    NWITH_FIELDS.forEach(field => {
      const m = skillMatrix[field.id] || { interest: false, urgency: false };
      if (m.interest && m.urgency) top.push(field);
      else if (m.interest && !m.urgency) fun.push(field);
      else if (!m.interest && m.urgency) must.push(field);
      else skip.push(field);
    });

    return { top, fun, must, skip };
  };

  const { top, fun, must, skip } = categorize();

  // 推奨理由を取得
  const getReason = (fieldId) => {
    const reasons = [];
    selectedTargets.forEach(targetId => {
      const skills = TARGET_TO_SKILLS[targetId] || [];
      if (skills.includes(fieldId)) {
        const target = TARGET_PRESETS.find(t => t.id === targetId);
        if (target) reasons.push(target.label);
      }
    });
    return reasons;
  };

  return (
    <>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0, 183, 155, 0.15)',
        marginBottom: '20px',
      }}>
        {/* ヘッダー */}
        <div style={{
          background: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
          padding: '32px 24px',
          color: 'white',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '8px', lineHeight: 1 }}>🗺️</div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
            あなたの学びの優先度
          </h2>
          <p style={{ fontSize: '13px', opacity: 0.95, margin: 0, lineHeight: 1.6 }}>
            興味 × 必要性 で導き出した、最適な学習順序
          </p>
        </div>

        <div style={{ padding: '28px 24px' }}>
          {/* 🔥 最優先 */}
          <PriorityBlock
            badge="🔥"
            title="最優先で学ぶべき分野"
            subtitle="興味あり × すぐ必要"
            bgColor="#FFF5F5"
            borderColor="#FF6B6B"
            badgeColor="#FF6B6B"
            fields={top}
            getReason={getReason}
            emptyMessage="該当する分野はありません"
          />

          {/* 💡 楽しみながら */}
          <PriorityBlock
            badge="💡"
            title="楽しみながら学ぶ分野"
            subtitle="興味あり × 将来必要"
            bgColor="#FFFBF0"
            borderColor="#FFA726"
            badgeColor="#FFA726"
            fields={fun}
            getReason={getReason}
            emptyMessage="該当する分野はありません"
          />

          {/* ⚠️ 押さえておくべき */}
          <PriorityBlock
            badge="⚠️"
            title="押さえておくべき分野"
            subtitle="興味は薄いけど、必要なスキル"
            bgColor="#F0F8FF"
            borderColor="#4A90E2"
            badgeColor="#4A90E2"
            fields={must}
            getReason={getReason}
            emptyMessage="該当する分野はありません"
          />

          {/* 📦 今は不要 */}
          <PriorityBlock
            badge="📦"
            title="今は優先度低め"
            subtitle="今のキャリアでは不要かも"
            bgColor="#F5F5F5"
            borderColor="#999"
            badgeColor="#999"
            fields={skip}
            getReason={getReason}
            emptyMessage="該当する分野はありません"
            collapsed={true}
          />

          {/* サマリー */}
          <div style={{
            background: 'linear-gradient(135deg, #FFF8E1 0%, #E8F8F5 100%)',
            border: '2px dashed #00B79B',
            borderRadius: '12px',
            padding: '20px',
            marginTop: '24px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '12px', color: '#00B79B', fontWeight: 'bold', marginBottom: '8px' }}>
              📊 診断サマリー
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '12px' }}>
              <SummaryStatCard label="🔥 最優先" count={top.length} color="#FF6B6B" />
              <SummaryStatCard label="💡 楽しみ" count={fun.length} color="#FFA726" />
              <SummaryStatCard label="⚠️ 押さえる" count={must.length} color="#4A90E2" />
              <SummaryStatCard label="📦 後回し" count={skip.length} color="#999" />
            </div>
          </div>

          {/* 担当アドバイザーから */}
          <div style={{
            background: '#E8F8F5',
            borderRadius: '12px',
            padding: '20px',
            marginTop: '20px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00B79B', marginBottom: '8px' }}>
              💌 担当アドバイザーより
            </div>
            <p style={{
              color: '#4A4A4A',
              fontSize: '13px',
              lineHeight: 1.8,
              margin: 0,
            }}>
              「🔥 最優先」の{top.length}分野を、まず最初の3〜6ヶ月で集中して学ぶのがおすすめです。<br/>
              {must.length > 0 && '「⚠️ 押さえておくべき」も並行して学ぶことで、お客様の困りごとに幅広く対応できるようになります。'}<br/>
              個別相談で、具体的な学習スケジュールを一緒に作りましょう。
            </p>
          </div>
        </div>
      </div>

      {/* アクションボタン */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <ChevronLeft size={16} /> 優先度を調整する
        </button>
        <button
          onClick={onRestart}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <RotateCcw size={16} />
          最初から診断する
        </button>
      </div>

      {/* 最終CTA */}
      <div style={{
        background: '#4A4A4A',
        borderRadius: '16px',
        padding: '24px',
        textAlign: 'center',
        color: 'white',
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', lineHeight: 1.5 }}>
          この優先度をベースに<br/>
          <span style={{ color: '#00B79B' }}>具体的な学習スケジュール</span>を作りませんか？
        </div>
        <div style={{ fontSize: '12px', opacity: 0.85, marginBottom: '16px', lineHeight: 1.7 }}>
          3ヶ月・6ヶ月・12ヶ月から期間を選んで<br/>
          あなただけの月別学習プランを作成します
        </div>
        <button
          onClick={onStartPlan}
          style={{
            background: '#00B79B',
            color: 'white',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '30px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 12px rgba(0, 183, 155, 0.4)',
          }}
        >
          学習プランを作成する <ChevronRight size={18} />
        </button>
      </div>
    </>
  );
}

// 🆕 優先度ブロック
function PriorityBlock({ badge, title, subtitle, bgColor, borderColor, badgeColor, fields, getReason, emptyMessage, collapsed }) {
  const [isOpen, setIsOpen] = useState(!collapsed);

  return (
    <div style={{
      background: bgColor,
      border: `2px solid ${borderColor}`,
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '14px',
    }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: isOpen && fields.length > 0 ? '12px' : 0,
          cursor: collapsed ? 'pointer' : 'default',
        }}
        onClick={() => collapsed && setIsOpen(!isOpen)}
      >
        <span style={{
          fontSize: '24px',
          background: badgeColor,
          color: 'white',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {badge}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#4A4A4A' }}>
            {title} <span style={{ color: badgeColor }}>({fields.length})</span>
          </div>
          <div style={{ fontSize: '11px', color: '#6B6B6B' }}>{subtitle}</div>
        </div>
        {collapsed && (
          <span style={{ color: '#999', fontSize: '12px' }}>
            {isOpen ? '▲' : '▼'}
          </span>
        )}
      </div>

      {isOpen && (
        <>
          {fields.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#999', textAlign: 'center', padding: '12px' }}>
              {emptyMessage}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {fields.map((field) => {
                const reasons = getReason(field.id);
                return (
                  <div
                    key={field.id}
                    style={{
                      background: 'white',
                      borderRadius: '8px',
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{field.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#4A4A4A' }}>
                        {field.name}
                      </div>
                      {reasons.length > 0 && (
                        <div style={{ fontSize: '10px', color: badgeColor, marginTop: '2px' }}>
                          → {reasons.join('・')}に対応
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// 🆕 サマリー統計カード
function SummaryStatCard({ label, count, color }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '10px',
      padding: '12px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '11px', color: '#6B6B6B', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '22px', fontWeight: 'bold', color: color }}>{count}</div>
      <div style={{ fontSize: '10px', color: '#999' }}>分野</div>
    </div>
  );
}

// =====================================
// 🆕 学習プラン期間選択ステージ
// =====================================
function PlanDurationStage({ planDuration, setPlanDuration, onNext, onBack }) {
  const options = [
    {
      value: 3,
      title: '3ヶ月コース',
      subtitle: '短期集中型',
      desc: '副業を早くスタートしたい・基礎を素早く身につけたい方向け',
      icon: '🚀',
    },
    {
      value: 6,
      title: '6ヶ月コース',
      subtitle: '標準・おすすめ',
      desc: '無理なく学びながら、しっかり実践力を身につけたい方向け',
      icon: '🌱',
      recommended: true,
    },
    {
      value: 12,
      title: '12ヶ月コース',
      subtitle: 'じっくり型',
      desc: '本業を続けながら、確実にステップアップしたい方向け',
      icon: '🎯',
    },
  ];

  return (
    <div style={{
      background: 'white',
      borderRadius: '20px',
      padding: '32px 24px',
      boxShadow: '0 8px 30px rgba(0, 183, 155, 0.1)',
    }}>
      <StageLabel icon="📅" label="学習プラン期間選択" />

      <h2 style={{
        fontSize: '22px',
        fontWeight: 'bold',
        color: '#4A4A4A',
        margin: '0 0 8px 0',
        lineHeight: 1.5,
      }}>
        どれくらいの期間で<br/>
        <span style={{ color: '#00B79B' }}>学習を完了</span>させますか？
      </h2>
      <p style={{ color: '#999', fontSize: '13px', margin: '0 0 24px 0', lineHeight: 1.6 }}>
        ライフスタイルに合わせて選んでください
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        {options.map((option) => {
          const isSelected = planDuration === option.value;
          return (
            <button
              key={option.value}
              onClick={() => setPlanDuration(option.value)}
              style={{
                background: isSelected ? '#E8F8F5' : '#F5F5F5',
                border: `2px solid ${isSelected ? '#00B79B' : 'transparent'}`,
                borderRadius: '12px',
                padding: '16px',
                cursor: 'pointer',
                textAlign: 'left',
                position: 'relative',
                transition: 'all 0.2s',
              }}
            >
              {option.recommended && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '12px',
                  background: '#FF6B6B',
                  color: 'white',
                  fontSize: '10px',
                  padding: '2px 10px',
                  borderRadius: '10px',
                  fontWeight: 'bold',
                }}>
                  おすすめ
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '32px' }}>{option.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#4A4A4A',
                    marginBottom: '2px',
                  }}>
                    {option.title}
                    {isSelected && <span style={{ color: '#00B79B', marginLeft: '8px' }}>✓</span>}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#00B79B',
                    fontWeight: 'bold',
                    marginBottom: '4px',
                  }}>
                    {option.subtitle}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B6B6B', lineHeight: 1.5 }}>
                    {option.desc}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            flex: 1,
          }}
        >
          <ChevronLeft size={16} /> 戻る
        </button>
        <button
          onClick={onNext}
          style={{
            background: '#00B79B',
            color: 'white',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            flex: 2,
            boxShadow: '0 4px 12px rgba(0, 183, 155, 0.3)',
          }}
        >
          学習プランを作成 <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

// =====================================
// 🆕 学習プラン詳細・編集ステージ
// =====================================
function PlanDetailStage({
  duration,
  skillMatrix,
  selectedTargets,
  selectedFields,
  selectedJobs,
  workStyles,
  wantToDo,
  dontWantToDo,
  targetDetail,
  otherChallenge,
  smartGoal,
  basicAnswers,
  personalityAnswers,
  incomeItems,
  planMonths,
  setPlanMonths,
  initialized,
  setInitialized,
  onBack,
  onRestart,
}) {
  const pdfContentRef = useRef(null);
  const [isPdfMode, setIsPdfMode] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  // 期間別の自動提案テンプレート生成
  useEffect(() => {
    if (!initialized) {
      const topFields = NWITH_FIELDS.filter(f => {
        const m = skillMatrix[f.id] || {};
        return m.interest && m.urgency;
      });
      const mustFields = NWITH_FIELDS.filter(f => {
        const m = skillMatrix[f.id] || {};
        return !m.interest && m.urgency;
      });
      const funFields = NWITH_FIELDS.filter(f => {
        const m = skillMatrix[f.id] || {};
        return m.interest && !m.urgency;
      });

      const targetLabels = selectedTargets
        .map(id => TARGET_PRESETS.find(t => t.id === id)?.label)
        .filter(Boolean);
      const targetText = targetLabels.length > 0 ? targetLabels.join('・') : 'お客様';

      let plans = [];

      if (duration === 3) {
        plans = [
          {
            title: '集中学習',
            theme: '🚀 最優先分野を一気に学ぶ',
            content: `${topFields.slice(0, 3).map(f => f.icon + f.name).join('・') || '優先分野'}を集中的に学習。テキスト・動画でインプット重視。`,
            note: '',
          },
          {
            title: 'ロープレ開始',
            theme: '🎭 学んだことをアウトプット',
            content: `${mustFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '関連分野'}を学びながら、ロープレで実践。フィードバックをもらって修正。`,
            note: '',
          },
          {
            title: '実践 + 仕事探し',
            theme: '💼 副業や転職に向けて動き出す',
            content: `${targetText}向けの仕事を探し始める。CHONPS登録・案件応募。SMART目標: ${smartGoal.specific || '副業スタート'}`,
            note: '',
          },
        ];
      } else if (duration === 6) {
        plans = [
          {
            title: '基礎固め',
            theme: '🌱 最優先分野の集中学習',
            content: `${topFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '優先分野'}を集中的に学習。インプット重視。`,
            note: '',
          },
          {
            title: '次の優先分野 + ロープレ開始',
            theme: '🎭 学びながらアウトプット',
            content: `${topFields.slice(2, 4).map(f => f.icon + f.name).join('・') || '次の優先分野'}を学習。ロープレを始め、フィードバックをもらいながら修正。`,
            note: '',
          },
          {
            title: '知識の引き出しを増やす',
            theme: '📚 関連分野の補強',
            content: `${mustFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '関連分野'}を学習。ロープレ継続で実践力強化。`,
            note: '',
          },
          {
            title: '行動変容スキルの実践',
            theme: '🎯 ロープレで足りないと感じたスキルを強化',
            content: `コーチング・心理学を実践しながら学ぶ。${targetText}を想定したシナリオで練習。`,
            note: '',
          },
          {
            title: '実践強化',
            theme: '💪 モニター案件などで実践機会',
            content: `モニター案件・CHONPS開始など、実際の指導機会を作る。${funFields.slice(0, 2).map(f => f.icon + f.name).join('・') || ''}も並行学習。`,
            note: '',
          },
          {
            title: 'お仕事探し',
            theme: '💼 キャリアスタート',
            content: `${targetText}向けの仕事を本格的に探し始める。SMART目標: ${smartGoal.specific || '案件獲得'} / 期限: ${smartGoal.timebound || '6ヶ月後'}`,
            note: '',
          },
        ];
      } else {
        // 12ヶ月
        plans = [
          {
            title: '基礎固め①',
            theme: '🌱 最優先分野の集中学習スタート',
            content: `${topFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '優先分野'}を学習。じっくり基礎を作る。`,
            note: '',
          },
          {
            title: '基礎固め②',
            theme: '📚 知識の定着',
            content: '1ヶ月目の復習 + 関連書籍の読み込み。アウトプットの準備期間。',
            note: '',
          },
          {
            title: '応用学習 + ロープレ開始',
            theme: '🎭 学びながらアウトプット',
            content: `${topFields.slice(2, 4).map(f => f.icon + f.name).join('・') || '次の優先分野'}を学習。ロープレ初挑戦。`,
            note: '',
          },
          {
            title: 'ロープレ強化',
            theme: '🔄 フィードバックを受けて改善',
            content: 'ロープレ継続。録画して自己分析、メンターからフィードバックをもらう。',
            note: '',
          },
          {
            title: '実践強化①',
            theme: '💪 実践機会を作る',
            content: `モニター案件への参加。${mustFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '押さえるべき分野'}も補強。`,
            note: '',
          },
          {
            title: '実践強化②',
            theme: '🎯 課題の見極め',
            content: 'ロープレで足りないと感じたスキルを特定。次月以降の学びの方向を決める。',
            note: '',
          },
          {
            title: '行動変容スキル深化①',
            theme: '🧠 コーチング・心理学を実践',
            content: `${targetText}を想定したシナリオで深掘り。具体的な技術を身につける。`,
            note: '',
          },
          {
            title: '行動変容スキル深化②',
            theme: '💡 実践を通じて磨く',
            content: '行動変容スキルを実際のクライアントで実践。難しいケースに対応する経験を積む。',
            note: '',
          },
          {
            title: '差別化スキル①',
            theme: '✨ 自分の強みを作る',
            content: `${funFields.slice(0, 2).map(f => f.icon + f.name).join('・') || '興味分野'}を学習。他の管理栄養士と差別化できるポジションを作る。`,
            note: '',
          },
          {
            title: '差別化スキル②',
            theme: '📣 発信・ブランディング',
            content: 'SNS発信を本格化。自分の専門性を世の中に知ってもらう活動。',
            note: '',
          },
          {
            title: 'キャリア準備',
            theme: '💼 仕事探しスタート',
            content: `${targetText}向けの仕事を探し始める。職務経歴書作成、ポートフォリオ整備。`,
            note: '',
          },
          {
            title: '独立準備・キャリアスタート',
            theme: '🌟 新しいキャリアへ',
            content: `本格的にキャリアスタート。SMART目標: ${smartGoal.specific || '案件獲得・独立'} / 期限: ${smartGoal.timebound || '12ヶ月後'}`,
            note: '',
          },
        ];
      }

      setPlanMonths(plans);
      setInitialized(true);
    }
  }, [initialized, duration, skillMatrix, selectedTargets, smartGoal, setPlanMonths, setInitialized]);

  const updateMonth = (index, field, value) => {
    setPlanMonths(prev => prev.map((m, i) =>
      i === index ? { ...m, [field]: value } : m
    ));
  };

  // 🆕 PDF生成
  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    
    try {
      // ライブラリを動的ロード
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      if (!window.jspdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      
      // PDFモードに切り替えて全部表示
      setIsPdfMode(true);
      await new Promise(r => setTimeout(r, 500)); // 描画待ち
      
      const element = pdfContentRef.current;
      if (!element) {
        setIsPdfMode(false);
        setIsGeneratingPdf(false);
        return;
      }
      
      const canvas = await window.html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
      pdf.save(`NwithAcademia_キャリア診断_${dateStr}.pdf`);
      
      setIsPdfMode(false);
    } catch (err) {
      console.error(err);
      alert('PDF生成に失敗しました。もう一度お試しください。');
      setIsPdfMode(false);
    } finally {
      setIsGeneratingPdf(false);
    }
  };
  
  // タイプ判定（既存ロジックを再現）
  const getCareerType = () => {
    const counts = { A: 0, B: 0, C: 0 };
    basicAnswers.forEach(tag => { counts[tag] = (counts[tag] || 0) + 1; });
    let maxTag = 'A', maxCount = 0;
    Object.entries(counts).forEach(([tag, count]) => {
      if (count > maxCount) { maxCount = count; maxTag = tag; }
    });
    return TYPES[maxTag];
  };
  
  const getPersonalityType = () => {
    const counts = { E: 0, I: 0, P: 0, F: 0 };
    personalityAnswers.forEach(axis => { counts[axis] = (counts[axis] || 0) + 1; });
    const ei = counts.E >= counts.I ? 'E' : 'I';
    const pf = counts.P >= counts.F ? 'P' : 'F';
    return PERSONALITY_TYPES[ei + pf];
  };
  
  const careerType = getCareerType();
  const personalityType = getPersonalityType();
  
  // 優先度分類
  const topFields = NWITH_FIELDS.filter(f => {
    const m = skillMatrix[f.id] || {};
    return m.interest && m.urgency;
  });
  const funFields = NWITH_FIELDS.filter(f => {
    const m = skillMatrix[f.id] || {};
    return m.interest && !m.urgency;
  });
  const mustFields = NWITH_FIELDS.filter(f => {
    const m = skillMatrix[f.id] || {};
    return !m.interest && m.urgency;
  });

  const totalMonthly = (incomeItems || []).reduce((sum, item) => {
    if (item.rateType === 'fixed') return sum + (item.rate || 0);
    return sum + (item.rate || 0) * (item.qty || 0);
  }, 0);

  return (
    <>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0, 183, 155, 0.15)',
        marginBottom: '20px',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
          padding: '32px 24px',
          color: 'white',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '8px', lineHeight: 1 }}>📅</div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
            あなたの{duration}ヶ月学習プラン
          </h2>
          <p style={{ fontSize: '13px', opacity: 0.95, margin: 0, lineHeight: 1.6 }}>
            各月の内容は自由に編集できます
          </p>
        </div>

        <div style={{ padding: '24px 16px' }}>
          {/* 参考情報 */}
          {(smartGoal.specific || selectedTargets.length > 0) && (
            <div style={{
              background: '#FFF8E1',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '20px',
              fontSize: '12px',
              color: '#F57C00',
              lineHeight: 1.6,
            }}>
              💡 <strong>このプランの参考データ</strong><br/>
              {smartGoal.specific && <>🎯 SMART目標: {smartGoal.specific}<br/></>}
              {smartGoal.timebound && <>📅 期限: {smartGoal.timebound}<br/></>}
              {selectedTargets.length > 0 && (
                <>👥 指導対象: {selectedTargets.map(id => TARGET_PRESETS.find(t => t.id === id)?.label).filter(Boolean).join('・')}</>
              )}
            </div>
          )}

          {/* 月別プラン */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {planMonths.map((month, idx) => (
              <PlanMonthCard
                key={idx}
                index={idx}
                month={month}
                onUpdate={(field, value) => updateMonth(idx, field, value)}
              />
            ))}
          </div>

          {/* アドバイザーメッセージ */}
          <div style={{
            background: '#E8F8F5',
            borderRadius: '12px',
            padding: '20px',
            marginTop: '24px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#00B79B', marginBottom: '8px' }}>
              💌 担当アドバイザーより
            </div>
            <p style={{
              color: '#4A4A4A',
              fontSize: '13px',
              lineHeight: 1.8,
              margin: 0,
            }}>
              これがあなたの{duration}ヶ月の学習ロードマップです。<br/>
              各月のメモ欄に、目標・チャレンジ・気づきを書き込んで、自分だけのプランに育てていきましょう。<br/>
              個別相談では、進捗を確認しながら一緒にプランを調整します。
            </p>
          </div>
        </div>
      </div>

      {/* アクションボタン */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        {/* 🆕 PDFダウンロードボタン */}
        <button
          onClick={handleDownloadPdf}
          disabled={isGeneratingPdf}
          style={{
            background: isGeneratingPdf ? '#CCC' : '#00B79B',
            color: 'white',
            border: 'none',
            padding: '16px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: isGeneratingPdf ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: isGeneratingPdf ? 'none' : '0 4px 12px rgba(0, 183, 155, 0.3)',
          }}
        >
          <Download size={18} />
          {isGeneratingPdf ? 'PDF生成中...' : '全ての診断結果をPDFでダウンロード'}
        </button>
        
        <button
          onClick={onBack}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <ChevronLeft size={16} /> 期間を変更する
        </button>
        <button
          onClick={onRestart}
          style={{
            background: 'white',
            color: '#6B6B6B',
            border: '2px solid #E0E0E0',
            padding: '14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <RotateCcw size={16} />
          最初から診断する
        </button>
      </div>

      {/* 最終CTA */}
      <div style={{
        background: '#4A4A4A',
        borderRadius: '16px',
        padding: '24px',
        textAlign: 'center',
        color: 'white',
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', lineHeight: 1.5 }}>
          このプランを実行に移しませんか？
        </div>
        <div style={{ fontSize: '12px', opacity: 0.85, marginBottom: '16px', lineHeight: 1.7 }}>
          担当アドバイザーが個別相談で<br/>
          毎月の進捗をサポートします
        </div>
        <button
          style={{
            background: '#00B79B',
            color: 'white',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '30px',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 12px rgba(0, 183, 155, 0.4)',
          }}
        >
          無料個別相談を予約する <ChevronRight size={18} />
        </button>
      </div>

      {/* 🆕 PDF生成用の隠しコンテンツ */}
      <div style={{
        position: 'fixed',
        top: isPdfMode ? 0 : '-99999px',
        left: isPdfMode ? 0 : '-99999px',
        width: '800px',
        zIndex: isPdfMode ? 9999 : -1,
        background: 'white',
        opacity: isPdfMode ? 1 : 0,
        pointerEvents: 'none',
      }}>
        <div ref={pdfContentRef} style={{
          width: '800px',
          padding: '40px',
          background: 'white',
          fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
          color: '#4A4A4A',
        }}>
          {/* PDFヘッダー */}
          <div style={{
            textAlign: 'center',
            paddingBottom: '20px',
            borderBottom: '3px solid #00B79B',
            marginBottom: '24px',
          }}>
            <div style={{ fontSize: '14px', color: '#00B79B', fontWeight: 'bold', marginBottom: '8px' }}>
              NwithAcademia
            </div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4A4A4A' }}>
              あなたのキャリア診断結果
            </div>
            <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
              {new Date().toLocaleDateString('ja-JP')} 作成
            </div>
          </div>

          {/* 1. 働き方タイプ */}
          <PdfSection title="🌿 あなたにピッタリの働き方">
            <div style={{
              background: 'linear-gradient(135deg, #00B79B 0%, #00d4b3 100%)',
              color: 'white',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '40px', marginBottom: '8px' }}>{careerType.emoji}</div>
              <div style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' }}>
                {careerType.name}
              </div>
              <div style={{ fontSize: '13px', opacity: 0.95 }}>{careerType.catchphrase}</div>
            </div>
            <div style={{ marginTop: '12px', fontSize: '13px', lineHeight: 1.8, color: '#4A4A4A' }}>
              {careerType.description}
            </div>
          </PdfSection>

          {/* 2. 性格タイプ */}
          <PdfSection title="🧠 あなたの性格タイプ">
            <div style={{
              background: '#F5F5F5',
              padding: '16px',
              borderRadius: '10px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '32px', marginBottom: '6px' }}>{personalityType.emoji}</div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#00B79B', marginBottom: '4px' }}>
                {personalityType.name}
              </div>
              <div style={{ fontSize: '12px', color: '#6B6B6B' }}>{personalityType.desc}</div>
            </div>
          </PdfSection>

          {/* 3. 指導したい対象 */}
          {(selectedTargets.length > 0 || targetDetail) && (
            <PdfSection title="👥 指導したい対象">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {selectedTargets.map(id => {
                  const t = TARGET_PRESETS.find(t => t.id === id);
                  return t ? (
                    <span key={id} style={{
                      background: '#E8F8F5',
                      border: '1px solid #00B79B',
                      color: '#00B79B',
                      padding: '4px 10px',
                      borderRadius: '14px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                    }}>{t.icon} {t.label}</span>
                  ) : null;
                })}
              </div>
              {targetDetail && (
                <div style={{ fontSize: '12px', color: '#4A4A4A', lineHeight: 1.6, marginTop: '8px' }}>
                  💭 {targetDetail}
                </div>
              )}
            </PdfSection>
          )}

          {/* 4. 学びたい分野 */}
          {selectedFields.length > 0 && (
            <PdfSection title="📚 学びたい分野">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {selectedFields.map(id => {
                  const f = NWITH_FIELDS.find(f => f.id === id);
                  return f ? (
                    <span key={id} style={{
                      background: '#E8F8F5',
                      color: '#4A4A4A',
                      padding: '6px 12px',
                      borderRadius: '14px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}>{f.icon} {f.name}</span>
                  ) : null;
                })}
              </div>
            </PdfSection>
          )}

          {/* 5. 学びの優先度 */}
          <PdfSection title="🎯 学びの優先度">
            {topFields.length > 0 && (
              <PdfPriorityBlock badge="🔥" title="最優先で学ぶ" color="#FF6B6B" fields={topFields} />
            )}
            {mustFields.length > 0 && (
              <PdfPriorityBlock badge="⚠️" title="押さえておくべき" color="#4A90E2" fields={mustFields} />
            )}
            {funFields.length > 0 && (
              <PdfPriorityBlock badge="💡" title="楽しみながら" color="#FFA726" fields={funFields} />
            )}
          </PdfSection>

          {/* 6. SMART目標 */}
          {smartGoal.specific && (
            <PdfSection title="🎯 あなたのSMART目標">
              <div style={{
                background: '#FFF8E1',
                border: '2px dashed #00B79B',
                padding: '14px',
                borderRadius: '10px',
                fontSize: '13px',
                color: '#4A4A4A',
                lineHeight: 1.8,
              }}>
                <strong>目標：</strong>{smartGoal.specific}<br/>
                {smartGoal.measurable && <><strong>指標：</strong>{smartGoal.measurable}<br/></>}
                {smartGoal.achievable && <><strong>始める行動：</strong>{smartGoal.achievable}<br/></>}
                {smartGoal.relevant && <><strong>重要性：</strong>{smartGoal.relevant}<br/></>}
                {smartGoal.timebound && <><strong>期限：</strong>{smartGoal.timebound}</>}
              </div>
            </PdfSection>
          )}

          {/* 7. 月別学習プラン */}
          <PdfSection title={`📅 ${duration}ヶ月の学習プラン`}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {planMonths.map((m, idx) => (
                <div key={idx} style={{
                  background: '#F5F5F5',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  borderLeft: '4px solid #00B79B',
                }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline', marginBottom: '4px' }}>
                    <span style={{
                      background: '#00B79B',
                      color: 'white',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                    }}>{idx + 1}月</span>
                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{m.title}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#00B79B', fontWeight: 'bold', marginBottom: '4px' }}>
                    {m.theme}
                  </div>
                  <div style={{ fontSize: '11px', color: '#4A4A4A', lineHeight: 1.6, marginBottom: m.note ? '6px' : 0 }}>
                    {m.content}
                  </div>
                  {m.note && (
                    <div style={{
                      background: '#FAFFFE',
                      borderLeft: '2px solid #00B79B',
                      padding: '6px 10px',
                      fontSize: '11px',
                      color: '#4A4A4A',
                      fontStyle: 'italic',
                      borderRadius: '4px',
                    }}>
                      📝 {m.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </PdfSection>

          {/* 8. 価値観・希望 */}
          {(wantToDo || dontWantToDo || otherChallenge) && (
            <PdfSection title="✨ あなたの希望・価値観">
              <div style={{ fontSize: '12px', lineHeight: 1.8, color: '#4A4A4A' }}>
                {wantToDo && <div style={{ marginBottom: '6px' }}><strong style={{ color: '#00B79B' }}>🌱 やりたい仕事：</strong>{wantToDo}</div>}
                {dontWantToDo && <div style={{ marginBottom: '6px' }}><strong style={{ color: '#00B79B' }}>🚫 やりたくないこと：</strong>{dontWantToDo}</div>}
                {otherChallenge && <div><strong style={{ color: '#00B79B' }}>🎯 チャレンジしたいこと：</strong>{otherChallenge}</div>}
              </div>
            </PdfSection>
          )}

          {/* PDFフッター */}
          <div style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '2px solid #E0E0E0',
            textAlign: 'center',
            fontSize: '10px',
            color: '#999',
          }}>
            この診断結果はNwithAcademiaの個別相談で更に詳しくご相談いただけます。<br/>
            © NwithAcademia キャリア診断
          </div>
        </div>
      </div>
    </>
  );
}

// 🆕 PDF用セクション
function PdfSection({ title, children }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h2 style={{
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#4A4A4A',
        margin: '0 0 10px 0',
        paddingBottom: '4px',
        borderBottom: '2px solid #E8F8F5',
      }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

// 🆕 PDF用優先度ブロック
function PdfPriorityBlock({ badge, title, color, fields }) {
  return (
    <div style={{
      marginBottom: '12px',
      background: '#F5F5F5',
      borderLeft: `4px solid ${color}`,
      padding: '10px 12px',
      borderRadius: '6px',
    }}>
      <div style={{ fontSize: '13px', fontWeight: 'bold', color: color, marginBottom: '6px' }}>
        {badge} {title}（{fields.length}分野）
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        {fields.map(f => (
          <span key={f.id} style={{
            background: 'white',
            padding: '3px 8px',
            borderRadius: '10px',
            fontSize: '11px',
            color: '#4A4A4A',
          }}>{f.icon} {f.name}</span>
        ))}
      </div>
    </div>
  );
}

// 🆕 月別プランカード
function PlanMonthCard({ index, month, onUpdate }) {
  return (
    <div style={{
      background: '#F5F5F5',
      borderRadius: '14px',
      padding: '16px',
      border: '2px solid #E0E0E0',
    }}>
      {/* 月番号 + テーマ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div style={{
          background: '#00B79B',
          color: 'white',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          fontWeight: 'bold',
          flexShrink: 0,
        }}>
          {index + 1}月
        </div>
        <div style={{ flex: 1 }}>
          <input
            type="text"
            value={month.title}
            onChange={(e) => onUpdate('title', e.target.value)}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              fontSize: '14px',
              fontWeight: 'bold',
              color: '#4A4A4A',
              outline: 'none',
              padding: '2px 0',
              borderBottom: '1px solid transparent',
            }}
            onFocus={(e) => e.target.style.borderBottomColor = '#00B79B'}
            onBlur={(e) => e.target.style.borderBottomColor = 'transparent'}
          />
        </div>
      </div>

      {/* テーマ */}
      <div style={{ marginBottom: '10px' }}>
        <input
          type="text"
          value={month.theme}
          onChange={(e) => onUpdate('theme', e.target.value)}
          placeholder="テーマ"
          style={{
            width: '100%',
            border: '1px solid #E0E0E0',
            background: 'white',
            fontSize: '13px',
            color: '#00B79B',
            outline: 'none',
            padding: '8px 12px',
            borderRadius: '8px',
            fontWeight: 'bold',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => e.target.style.borderColor = '#00B79B'}
          onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
        />
      </div>

      {/* 学ぶ内容（自動提案） */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{ fontSize: '10px', color: '#6B6B6B', fontWeight: 'bold', marginBottom: '4px' }}>
          📚 学ぶ内容・アクション
        </div>
        <textarea
          value={month.content}
          onChange={(e) => onUpdate('content', e.target.value)}
          rows={3}
          style={{
            width: '100%',
            border: '1px solid #E0E0E0',
            background: 'white',
            fontSize: '12px',
            color: '#4A4A4A',
            outline: 'none',
            padding: '8px 12px',
            borderRadius: '8px',
            lineHeight: 1.6,
            resize: 'vertical',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => e.target.style.borderColor = '#00B79B'}
          onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
        />
      </div>

      {/* メモ欄 */}
      <div>
        <div style={{ fontSize: '10px', color: '#6B6B6B', fontWeight: 'bold', marginBottom: '4px' }}>
          ✏️ メモ・追記
        </div>
        <textarea
          value={month.note}
          onChange={(e) => onUpdate('note', e.target.value)}
          placeholder="アドバイザーやお客様のメモを書き込めます（任意）"
          rows={2}
          style={{
            width: '100%',
            border: '1px dashed #00B79B',
            background: '#FAFFFE',
            fontSize: '12px',
            color: '#4A4A4A',
            outline: 'none',
            padding: '8px 12px',
            borderRadius: '8px',
            lineHeight: 1.6,
            resize: 'vertical',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
      </div>
    </div>
  );
}
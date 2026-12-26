// 메뉴, 가격, 원산지, 생산 한도는 모두 시제품용 예시다.
export type Category = '밑반찬' | '메인 반찬' | '국·찌개' | '아이 반찬';
export const CATEGORIES: Category[] = ['밑반찬', '메인 반찬', '국·찌개', '아이 반찬'];

export type Ingredient = { name: string; grams: number };

export type Menu = {
  id: string;
  name: string;
  category: Category;
  price: number;
  weight: string;
  summary: [string, string, string];
  keepDays: number;
  heat: string;
  allergens: string[];
  origin: string;
  ingredients: Ingredient[]; // 1팩 기준
  limit: number; // 발송일마다 만들 수 있는 팩 수
  booked: { wed: number; sat: number }; // 다른 고객 주문(예시)
};

export const MENUS: Menu[] = [
  {
    id: 'anchovy', name: '꽈리고추 멸치볶음', category: '밑반찬', price: 5900, weight: '150g',
    summary: ['잔멸치를 먼저 볶아 비린내를 날렸어요', '꽈리고추가 들어가 살짝 매콤해요', '차갑게 바로 먹어요'],
    keepDays: 7, heat: '데우지 않아요', allergens: ['대두', '밀'], origin: '멸치 국내산, 꽈리고추 국내산',
    ingredients: [{ name: '잔멸치', grams: 70 }, { name: '꽈리고추', grams: 60 }, { name: '간장 양념', grams: 30 }],
    limit: 40, booked: { wed: 18, sat: 22 },
  },
  {
    id: 'beans', name: '검은콩자반', category: '밑반찬', price: 4900, weight: '180g',
    summary: ['콩을 하룻밤 불려 부드럽게 졸였어요', '달지 않고 짭짤한 맛이에요', '도시락 반찬으로 좋아요'],
    keepDays: 7, heat: '데우지 않아요', allergens: ['대두', '밀'], origin: '검은콩 국내산',
    ingredients: [{ name: '검은콩', grams: 100 }, { name: '간장 양념', grams: 60 }, { name: '참깨', grams: 3 }],
    limit: 40, booked: { wed: 12, sat: 15 },
  },
  {
    id: 'egg', name: '메추리알 장조림', category: '밑반찬', price: 7500, weight: '250g',
    summary: ['메추리알 14개 안팎이 들어가요', '국물은 밥에 비벼 먹기 좋아요', '맵지 않아 아이와 함께 먹어요'],
    keepDays: 5, heat: '전자레인지 40초', allergens: ['알류', '대두', '밀'], origin: '메추리알 국내산',
    ingredients: [{ name: '메추리알', grams: 160 }, { name: '간장 양념', grams: 80 }, { name: '대파', grams: 10 }],
    limit: 30, booked: { wed: 27, sat: 14 },
  },
  {
    id: 'spinach', name: '시금치나물', category: '밑반찬', price: 4800, weight: '150g',
    summary: ['발송 당일 아침에 데쳐 무쳤어요', '참기름과 마늘로만 간했어요', '이틀 안에 먹으면 가장 맛있어요'],
    keepDays: 3, heat: '데우지 않아요', allergens: ['대두'], origin: '시금치 국내산',
    ingredients: [{ name: '시금치', grams: 170 }, { name: '참기름', grams: 6 }, { name: '참깨', grams: 3 }],
    limit: 30, booked: { wed: 11, sat: 30 },
  },
  {
    id: 'pork', name: '제육볶음', category: '메인 반찬', price: 11900, weight: '400g · 2인분',
    summary: ['앞다리살을 양념해 볶아 보내요', '중간 매운맛이에요', '팬에 3분이면 저녁이 돼요'],
    keepDays: 3, heat: '팬에서 3분', allergens: ['돼지고기', '대두', '밀'], origin: '돼지고기 국내산, 고춧가루 국내산',
    ingredients: [{ name: '돼지 앞다리살', grams: 300 }, { name: '양파', grams: 60 }, { name: '고추장 양념', grams: 70 }, { name: '대파', grams: 20 }],
    limit: 35, booked: { wed: 21, sat: 24 },
  },
  {
    id: 'mackerel', name: '무 고등어조림', category: '메인 반찬', price: 13500, weight: '450g · 2인분',
    summary: ['큰 가시를 발라낸 순살이에요', '무를 푹 졸여 부드러워요', '매콤하고 짭짤해요'],
    keepDays: 2, heat: '냄비에서 5분', allergens: ['고등어', '대두', '밀'], origin: '고등어 국내산, 무 국내산',
    ingredients: [{ name: '순살 고등어', grams: 230 }, { name: '무', grams: 180 }, { name: '고추장 양념', grams: 50 }, { name: '대파', grams: 20 }],
    limit: 20, booked: { wed: 9, sat: 17 },
  },
  {
    id: 'seaweed', name: '소고기 미역국', category: '국·찌개', price: 8900, weight: '600g · 2인분',
    summary: ['양지를 넣고 오래 끓였어요', '담백해서 아침에 먹기 좋아요', '냄비에 그대로 데워요'],
    keepDays: 3, heat: '냄비에서 5분', allergens: ['쇠고기', '대두'], origin: '쇠고기 호주산, 미역 국내산',
    ingredients: [{ name: '소고기 양지', grams: 90 }, { name: '불린 미역', grams: 110 }, { name: '참기름', grams: 5 }],
    limit: 30, booked: { wed: 13, sat: 16 },
  },
  {
    id: 'doenjang', name: '두부 된장찌개', category: '국·찌개', price: 7900, weight: '550g · 2인분',
    summary: ['두부와 애호박을 큼직하게 썰었어요', '멸치 육수로 끓였어요', '냄비에 그대로 데워요'],
    keepDays: 3, heat: '냄비에서 5분', allergens: ['대두', '밀'], origin: '두부 콩 국내산',
    ingredients: [{ name: '두부', grams: 150 }, { name: '애호박', grams: 80 }, { name: '된장', grams: 35 }, { name: '대파', grams: 15 }],
    limit: 30, booked: { wed: 8, sat: 12 },
  },
  {
    id: 'roll', name: '채소 계란말이', category: '아이 반찬', price: 6500, weight: '200g',
    summary: ['당근과 대파를 잘게 다져 넣었어요', '맵지 않고 간이 약해요', '한입 크기로 썰어 보내요'],
    keepDays: 2, heat: '전자레인지 30초', allergens: ['알류'], origin: '달걀 국내산',
    ingredients: [{ name: '달걀', grams: 180 }, { name: '당근', grams: 20 }, { name: '대파', grams: 10 }],
    limit: 30, booked: { wed: 19, sat: 27 },
  },
  {
    id: 'potato', name: '감자조림', category: '아이 반찬', price: 5200, weight: '220g',
    summary: ['알감자 대신 한입 크기로 썰었어요', '맵지 않고 달콤짭짤해요', '차갑게 먹어도 돼요'],
    keepDays: 5, heat: '전자레인지 40초', allergens: ['대두', '밀'], origin: '감자 국내산',
    ingredients: [{ name: '감자', grams: 210 }, { name: '간장 양념', grams: 45 }, { name: '참깨', grams: 3 }],
    limit: 30, booked: { wed: 10, sat: 13 },
  },
];

export const menuById = (id: string) => MENUS.find((m) => m.id === id);

/** 이번 주 추천 4찬 */
export const PICKS = ['pork', 'seaweed', 'anchovy', 'roll'];

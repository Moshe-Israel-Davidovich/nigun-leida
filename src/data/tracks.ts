export type CategoryId =
  | 'personal'
  | 'jewish_songs'
  | 'niggunim'
  | 'classical_calm'
  | 'classical_sleep'
  | 'classical_bg'
  | 'classical_uplift';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface Track {
  id: string;
  videoId: string;
  title: string;
  artist: string;
  categoryId: CategoryId;
  duration: string;
  isInstrumental: boolean;
  musicalNote: string;
  highlight?: boolean;
  isCustom?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'personal',
    label: 'הבקשות שלך (נעימות אישיות)',
    shortLabel: 'הבקשות שלך',
    description: 'בייבי יובל דיין, נעימות עקיבא, וביצועים חיים אמיתיים של שירי ישי ריבו (ללא עיבודי AI).'
  },
  {
    id: 'jewish_songs',
    label: 'שירים ערכיים ותפילה',
    shortLabel: 'שירים ערכיים',
    description: 'שירים מחזקים ומרוממים בעברית — כולל "דרך חדשה" של יונתן שינפלד, עקיבא, ישי ריבו ויונתן רזאל.'
  },
  {
    id: 'niggunim',
    label: 'ניגונים אמנותיים (ללא מילים)',
    shortLabel: 'ניגונים',
    description: 'ניגוני עומק ושמחה בכלים חיים — פסנתר, קלרינט וסקסופון בהפקה מוקפדת.'
  },
  {
    id: 'classical_calm',
    label: 'קלאסי — מרגיע ונשימות',
    shortLabel: 'קלאסי מרגיע',
    description: 'יצירות בקצב נשימה טבעי, כתיבה פוליפונית וצבעי מיתרים נקיים להורדת מתח.'
  },
  {
    id: 'classical_sleep',
    label: 'קלאסי — שינה ומנוחה עמוקה',
    shortLabel: 'לשינה ומנוחה',
    description: 'שיר ערש, נוקטורן ואינטרמצי בביצועי פסנתרנים ונגנים מובילים במרקם שקט וחם.'
  },
  {
    id: 'classical_bg',
    label: 'קלאסי — רקע עוטף וקאמרי',
    shortLabel: 'רקע קאמרי',
    description: 'הרכבים קאמריים ואדג׳יו רחבים שמחזיקים אווירה בחדר לאורך זמן בלי להעמיס.'
  },
  {
    id: 'classical_uplift',
    label: 'קלאסי — מקפיץ, מרומם ומלא אור',
    shortLabel: 'מרומם ומקפיץ',
    description: 'אנרגיה מוסיקלית נקייה, קונטרפונקט חי והרמוניה פתוחה לרגעים של כוח והתרגשות.'
  }
];

export const INITIAL_TRACKS: Track[] = [
  // === 1. Personal Requests (17 instrumental tracks — zero AI Ishay Ribo!) ===
  {
    id: 'per-1',
    videoId: 'IrtzIQ1tQu4',
    title: 'בשעה טובה (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:25',
    isInstrumental: true,
    musicalNote: 'עיבוד עדין ומלטף של שלומי מאיה — כלי מקלדת חמים וטקסטורה נקייה שמותאמת לאוזן רגישה.',
    highlight: true
  },
  {
    id: 'per-2',
    videoId: 'WYhaRfHHR1A',
    title: 'שרק תחייך (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:14',
    isInstrumental: true,
    musicalNote: 'קו מלודי פשוט וצלול על מצע הרמוני פתוח, בקצב רך ומזמין.'
  },
  {
    id: 'per-3',
    videoId: '026V_y0-U98',
    title: 'לאסוף (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:39',
    isInstrumental: true,
    musicalNote: 'פראזות נושמות ודינמיקה מאופקת שמתאימה בדיוק לרגעי הרפיה בין צירים.'
  },
  {
    id: 'per-4',
    videoId: 'mVRHsLXeagI',
    title: 'בדיוק כמו הירח (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:45',
    isInstrumental: true,
    musicalNote: 'אווירה לילית רגועה ומרקם פעמוני רך שמחזיק את הניגון בלי להפתיע.'
  },
  {
    id: 'per-5',
    videoId: '-fWT4UyT8Xs',
    title: 'עד שתחזור (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:34',
    isInstrumental: true,
    musicalNote: 'מרווחים פתוחים והתפתחות הדרגתית נעימה ללא חדות בתדרים הגבוהים.'
  },
  {
    id: 'per-6',
    videoId: 'MDC-eBjTLzs',
    title: 'מיליון עננים (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '3:24',
    isInstrumental: true,
    musicalNote: 'מהלך הרמוני חם המלווה בליווי קאמרי שקט ומדויק.'
  },
  {
    id: 'per-7',
    videoId: 'Y-fT6MYgSWo',
    title: 'לילותיי (בייבי יובל דיין)',
    artist: 'יובל דיין · עיבוד: שלומי מאיה',
    categoryId: 'personal',
    duration: '2:54',
    isInstrumental: true,
    musicalNote: 'ביצוע רזה ואינטימי, מתאים גם לרגעים שאחרי הלידה בחדר התאוששות.'
  },
  {
    id: 'per-8',
    videoId: 'GEfLwv1a-H8',
    title: 'סט שירי עקיבא — נעימות רגועות',
    artist: 'ערוץ נעימות',
    categoryId: 'personal',
    duration: '35:06',
    isInstrumental: true,
    musicalNote: 'רצף ארוך ורציף ללא מילים של מיטב המלודיות של עקיבא — נוח להדלקה בלי לגעת בטלפון.',
    highlight: true
  },
  {
    id: 'per-9',
    videoId: 'b354VmC1fvA',
    title: 'בשעה אחת (עקיבא) — פסנתר אמנותי',
    artist: 'דידי קופרמן',
    categoryId: 'personal',
    duration: '3:25',
    isInstrumental: true,
    musicalNote: 'נגינת פסנתר חיה עם ווייסינג עשיר ורובאטו טבעי של פסנתרן אמיתי.'
  },
  {
    id: 'per-10',
    videoId: 'fOZRgUJFj4M',
    title: 'יש בך הכל (עקיבא) — פסנתר סולו',
    artist: 'Teramid Music',
    categoryId: 'personal',
    duration: '2:32',
    isInstrumental: true,
    musicalNote: 'גרסת פסנתר נקייה וממוקדת ללא פלייבק מיותר או סינתיסייזרים מלאכותיים.'
  },
  {
    id: 'per-11',
    videoId: 'nRZDilLVhPk',
    title: 'לשוב הביתה (ישי ריבו) — נעימה תזמורתית',
    artist: 'ישראל סוסנה ותזמורתו',
    categoryId: 'personal',
    duration: '3:15',
    isInstrumental: true,
    musicalNote: 'הקלטה חיה של תזמורת ומיתרים אמיתיים — בלי גוון AI או MIDI מכני, עשירה ומכבדת את הלחן.',
    highlight: true
  },
  {
    id: 'per-12',
    videoId: 'xJE1_rE_tRE',
    title: 'סיבת הסיבות (ישי ריבו) — אינסטרומנטלי חי',
    artist: 'ישראל סוסנה ודור אסרף',
    categoryId: 'personal',
    duration: '3:16',
    isInstrumental: true,
    musicalNote: 'ביצוע חי של נגנים בעלי נוכחות — צליל אורגני ואיזון דינמי טבעי.'
  },
  {
    id: 'per-13',
    videoId: 'TotY8YXUEQI',
    title: 'אין לי מלבדך (ישי ריבו) — פסנתר אמנותי',
    artist: 'דידי קופרמן',
    categoryId: 'personal',
    duration: '3:38',
    isInstrumental: true,
    musicalNote: 'עיבוד פסנתר סולו בעל מרקם הרמוני מוקפד, הובלת קולות ברורה ונשימה אמיתית.',
    highlight: true
  },
  {
    id: 'per-14',
    videoId: 'ZsFVQ0o8WfA',
    title: 'הלב שלי (ישי ריבו) — כינור סולו',
    artist: 'קסניה קוזודוי',
    categoryId: 'personal',
    duration: '3:55',
    isInstrumental: true,
    musicalNote: 'כינור אנושי חי עם ויברטו עגול והפקה שקטה — מבטא את הליריות של השיר בלי מילים.'
  },
  {
    id: 'per-15',
    videoId: 'oKRHVDIqLMk',
    title: 'אחת ולתמיד (ישי ריבו) — פסנתר סולו',
    artist: 'לוי ברוד',
    categoryId: 'personal',
    duration: '3:24',
    isInstrumental: true,
    musicalNote: 'ביצוע פסנתר אקוסטי שקט ורגוע המדגיש את המבנה ההרמוני הנקי של הלחן.'
  },
  {
    id: 'per-16',
    videoId: 'PJSxyllrUqE',
    title: 'הלב שלי (ישי ריבו) — פסנתר סולו',
    artist: 'גיל סמואל',
    categoryId: 'personal',
    duration: '3:20',
    isInstrumental: true,
    musicalNote: 'פירוש פסנתר מאופק ונעים עם מגע רך ומצלול מאוזן.'
  },
  {
    id: 'per-17',
    videoId: '4j9wTHbZv2Q',
    title: 'נעימות 2 — סט אינסטרומנטלי מלא',
    artist: 'ישראל סוסנה ותזמורתו',
    categoryId: 'personal',
    duration: '55:34',
    isInstrumental: true,
    musicalNote: 'כמעט שעה של נגינה תזמורתית חיה לרקע רציף ועוטף בחדר הלידה.'
  },

  // === 2. Religious & Value-Driven Vocal Songs (13 tracks) ===
  {
    id: 'jew-1',
    videoId: 'wRbc5zA_kQ0',
    title: 'דרך חדשה',
    artist: 'יונתן שינפלד',
    categoryId: 'jewish_songs',
    duration: '3:01',
    isInstrumental: false,
    musicalNote: 'עיבוד מרומם ומלא אור של אהרל׳ה נחשוני ויונתן שינפלד — נפתח ומוביל לתחושת התחלה חדשה.',
    highlight: true
  },
  {
    id: 'jew-2',
    videoId: 'aO5Q6jCETaY',
    title: 'רגעים',
    artist: 'יונתן שינפלד',
    categoryId: 'jewish_songs',
    duration: '2:57',
    isInstrumental: false,
    musicalNote: 'בלדה נקייה ומדויקת על רגעי חיים משמעותיים, בקול בהיר והפקה מאוזנת.'
  },
  {
    id: 'jew-3',
    videoId: 'u3n2SLWQsXk',
    title: 'אל תעזבי ידיים',
    artist: 'עקיבא',
    categoryId: 'jewish_songs',
    duration: '3:29',
    isInstrumental: false,
    musicalNote: 'שיר חיזוק ותפילה בקצב עוטף שמכניס נשימה, אמונה ושותפות.'
  },
  {
    id: 'jew-4',
    videoId: 'BAUagghhHno',
    title: 'יש בך הכל',
    artist: 'עקיבא',
    categoryId: 'jewish_songs',
    duration: '3:46',
    isInstrumental: false,
    musicalNote: 'טקסט מחזק המזכיר שהכוח נמצא כבר בפנים — הפקה חמה של סתיו בגר.'
  },
  {
    id: 'jew-5',
    videoId: 'M7gio8-KVoI',
    title: 'אל תעזבי ידיים (Live בקיסריה)',
    artist: 'ישי ריבו ועקיבא',
    categoryId: 'jewish_songs',
    duration: '4:06',
    isInstrumental: false,
    musicalNote: 'דואט חי ומרגש בליווי תזמורת — איזון קולות יפה ואנרגיה מרוממת.'
  },
  {
    id: 'jew-6',
    videoId: 'fQRgX3ivUKU',
    title: 'תוכו רצוף אהבה',
    artist: 'ישי ריבו',
    categoryId: 'jewish_songs',
    duration: '3:23',
    isInstrumental: false,
    musicalNote: 'מנגינה פשוטה וכנה בעיבוד אקוסטי מוקפד, עתירת רגש ורוך.'
  },
  {
    id: 'jew-7',
    videoId: 'Y30pfWIQfoo',
    title: 'לשוב הביתה',
    artist: 'ישי ריבו',
    categoryId: 'jewish_songs',
    duration: '3:18',
    isInstrumental: false,
    musicalNote: 'בנייה הרמונית הדרגתית ומצלול חם שמחזיר את הלב למקום יציב ושקט.'
  },
  {
    id: 'jew-8',
    videoId: 'T5Wf3gmF6Do',
    title: 'סיבת הסיבות',
    artist: 'ישי ריבו',
    categoryId: 'jewish_songs',
    duration: '3:25',
    isInstrumental: false,
    musicalNote: 'שיר הודיה ותנועה קדימה, בהפקה נקייה ומהודקת.'
  },
  {
    id: 'jew-9',
    videoId: '02fFnUDFdSA',
    title: 'קול דודי',
    artist: 'ישי ריבו',
    categoryId: 'jewish_songs',
    duration: '3:59',
    isInstrumental: false,
    musicalNote: 'עיבוד מוקפד עם מעברי מיתרים ושילוב עדין של מודאליות יהודית.'
  },
  {
    id: 'jew-10',
    videoId: 'aMjE8JwpLJM',
    title: 'קטונתי (Live בפסנתר)',
    artist: 'יונתן רזאל',
    categoryId: 'jewish_songs',
    duration: '4:59',
    isInstrumental: false,
    musicalNote: 'ביצוע חי מתאטרון ירושלים עם פסנתר בלבד — כנות נדירה ותפילה של הודיה.'
  },
  {
    id: 'jew-11',
    videoId: 'Z1ODZmoyNNc',
    title: 'אמן על הילדים',
    artist: 'חנן בן ארי',
    categoryId: 'jewish_songs',
    duration: '3:39',
    isInstrumental: false,
    musicalNote: 'ברכה ותפילה להורים ולילדים, מלאה בכוונה פשוטה ובנוכחות.'
  },
  {
    id: 'jew-12',
    videoId: 'AmKkovDO1_w',
    title: 'שמש',
    artist: 'חנן בן ארי',
    categoryId: 'jewish_songs',
    duration: '3:59',
    isInstrumental: false,
    musicalNote: 'קצב פתוח ומאיר, טוב לרגעים שרוצים להרים אנרגיה ושמחה בחדר.'
  },
  {
    id: 'jew-13',
    videoId: 'KY2QiRG-3y0',
    title: 'אבא (לייב במגדל דוד)',
    artist: 'אביתר בנאי',
    categoryId: 'jewish_songs',
    duration: '3:54',
    isInstrumental: false,
    musicalNote: 'ביצוע חי שקט וקרוב במיוחד, פיוט של ביטחון והישענות.'
  },

  // === 3. Artistic Jewish Niggunim (4 instrumental tracks) ===
  {
    id: 'nig-1',
    videoId: 'bipUXxEePo0',
    title: 'אך לאלוקים — חב״ד על הפסנתר',
    artist: 'אחיה אשר כהן אלורו',
    categoryId: 'niggunim',
    duration: '4:40',
    isInstrumental: true,
    musicalNote: 'מלאכת מחשבת של עיבוד פסנתר: ניגון דבקות עם הרמוניה ג׳אז-קלאסית והובלת קולות נקייה.',
    highlight: true
  },
  {
    id: 'nig-2',
    videoId: '2BEXMddzfQ4',
    title: 'ניגון ראש חודש כסלו (Live פסנתר)',
    artist: 'אחיה אשר כהן אלורו',
    categoryId: 'niggunim',
    duration: '2:23',
    isInstrumental: true,
    musicalNote: 'סשן חי קצר ומרוכז — עומק דינמי ודגש מדויק על הביטוי האנושי.'
  },
  {
    id: 'nig-3',
    videoId: 'HDrvxGTtcjE',
    title: 'ניגון ארבע בבות (קלרינט)',
    artist: 'חיליק פרנק',
    categoryId: 'niggunim',
    duration: '5:31',
    isInstrumental: true,
    musicalNote: 'ארבע תנועות של עומק חסידי בקלרינט חי — מצלול חם ומנעד רגשי רחב.'
  },
  {
    id: 'nig-4',
    videoId: 'ILqOMEJBQxk',
    title: 'ניגון שלוש תנועות (סקסופון וג׳אז יהודי)',
    artist: 'דניאל זמיר',
    categoryId: 'niggunim',
    duration: '3:15',
    isInstrumental: true,
    musicalNote: 'מפגש חי בין ניגון חב״ד לאלתור מודאלי מוקפד מתוך פרויקט צמאה.'
  },

  // === 4. Classical — Calming & Breathing (8 tracks) ===
  {
    id: 'cal-1',
    videoId: '1prweT95Mo0',
    title: 'באך: סוויטה לצ׳לו מס׳ 1 בסול מז׳ור, פרלוד',
    artist: 'יו-יו מה',
    categoryId: 'classical_calm',
    duration: '3:16',
    isInstrumental: true,
    musicalNote: 'פוליפוניה משתמעת בקו יחיד של צ׳לו — קשת רכה ויציבות קצבית טבעית לנשימה.'
  },
  {
    id: 'cal-2',
    videoId: 'LcJBKZqb-68',
    title: 'באך: וריאציות גולדברג, אריה',
    artist: 'ויקינגור אולפסון',
    categoryId: 'classical_calm',
    duration: '4:20',
    isInstrumental: true,
    musicalNote: 'קישוטיות צלולה, איזון קונטרפונקטי מדויק ובס יורד שמרגיע את מערכת העצבים.'
  },
  {
    id: 'cal-3',
    videoId: '97_VJve7UVc',
    title: 'דביסי: אור ירח (Clair de Lune)',
    artist: 'סאונג-ג׳ין צ׳ו',
    categoryId: 'classical_calm',
    duration: '5:34',
    isInstrumental: true,
    musicalNote: 'שליטה נדירה בפדל ובשכבות עוצמה; אקורדים מרחפים בסולם רה במול מז׳ור.'
  },
  {
    id: 'cal-4',
    videoId: 'JCTQTp1PdnA',
    title: 'דביסי: ערבסקה מס׳ 1',
    artist: 'מריה ז׳ואו פירש',
    categoryId: 'classical_calm',
    duration: '4:41',
    isInstrumental: true,
    musicalNote: 'פולי-מקצב עדין של שלישיות מול שמיניות, מבוצע במגע צלול ונטול מאמץ.'
  },
  {
    id: 'cal-5',
    videoId: 'FZe3mXlnfNc',
    title: 'ארוו פרט: מראה במראה (Spiegel im Spiegel)',
    artist: 'צ׳לו ופסנתר · לאונהרד רוצק',
    categoryId: 'classical_calm',
    duration: '10:27',
    isInstrumental: true,
    musicalNote: 'טכניקת הטינטינאבולי — משולש דיאטוני אינסופי מול קו צ׳לו מינימליסטי ומרחף.'
  },
  {
    id: 'cal-6',
    videoId: '3qrKjywjo7Q',
    title: 'סן-סאנס: הברבור',
    artist: 'יו-יו מה וקתרין סטוט',
    categoryId: 'classical_calm',
    duration: '3:07',
    isInstrumental: true,
    musicalNote: 'לגאטו מושלם בקו הצ׳לו על ארפג׳ים זורמים — שלוש דקות של שקט מדויק.'
  },
  {
    id: 'cal-7',
    videoId: 'VJNsA67hVzg',
    title: 'פורה: סיציליאן לצ׳לו ופסנתר',
    artist: 'גוטייה קפוסון ומישל דלברטו',
    categoryId: 'classical_calm',
    duration: '3:52',
    isInstrumental: true,
    musicalNote: 'תנועת 6/8 מתנדנדת, מודולציות מאופקות ואצילות צרפתית נקייה.'
  },
  {
    id: 'cal-8',
    videoId: 'IOWN5fQnzGk',
    title: 'ווהן ויליאמס: העפרוני הממריא',
    artist: 'הילארי האן',
    categoryId: 'classical_calm',
    duration: '15:37',
    isInstrumental: true,
    musicalNote: 'כינור סולו חופשי ומודאלי המתרחק ונוחת בעדינות מעל מיתרים שקטים.'
  },

  // === 5. Classical — Sleep & Deep Rest (9 tracks) ===
  {
    id: 'slp-1',
    videoId: 'v1CXY5NHvms',
    title: 'שופן: שיר ערש (Berceuse), אופ׳ 57',
    artist: 'ארתור רובינשטיין',
    categoryId: 'classical_sleep',
    duration: '4:40',
    isInstrumental: true,
    musicalNote: 'אוסטינטו קבוע ורך ביד שמאל מעליו תחרת וריאציות מרהיבה — חסר תחרות להרגעה.'
  },
  {
    id: 'slp-2',
    videoId: 'Nu48Z45ibxQ',
    title: 'שופן: נוקטורן במי במול, אופ׳ 9 מס׳ 2',
    artist: 'ארתור רובינשטיין',
    categoryId: 'classical_sleep',
    duration: '4:27',
    isInstrumental: true,
    musicalNote: 'מלודיה בל-קאנטו קלאסית בביצוע מאוזן ללא סנטימנטליות מוגזמת.'
  },
  {
    id: 'slp-3',
    videoId: 'dMi9AHqKWWs',
    title: 'שוברט: אימפרומפטו אופ׳ 90 מס׳ 3 בסול במול',
    artist: 'כריסטיאן צימרמן',
    categoryId: 'classical_sleep',
    duration: '6:20',
    isInstrumental: true,
    musicalNote: 'שלמות של קנטביל מעל ליווי שבור וזורם; זרימה שלווה ללא סדקים.'
  },
  {
    id: 'slp-4',
    videoId: 'LtFxpnBhLLg',
    title: 'ברהמס: אינטרמצו בלה מז׳ור, אופ׳ 118 מס׳ 2',
    artist: 'ראדו לופו',
    categoryId: 'classical_sleep',
    duration: '5:56',
    isInstrumental: true,
    musicalNote: 'פנינה של אינטימיות ברהמסיאנית — דיאלוג חמים בין קולות פנימיים במגע קטיפתי.'
  },
  {
    id: 'slp-5',
    videoId: 'UIXe7H52UkA',
    title: 'ראוול: פוואן',
    artist: 'סאונג-ג׳ין צ׳ו',
    categoryId: 'classical_sleep',
    duration: '6:47',
    isInstrumental: true,
    musicalNote: 'הרמוניה מודאלית וניקיון פדלי שמאפשרים למצלול לנשום בחדר.'
  },
  {
    id: 'slp-6',
    videoId: 'Ey0l-4aGn34',
    title: 'סאטי: גימנופדי מס׳ 1',
    artist: 'פסקל רוז׳ה',
    categoryId: 'classical_sleep',
    duration: '3:11',
    isInstrumental: true,
    musicalNote: 'שיווי משקל של אקורדי שביעיות מז׳וריות בטמפו איטי ומרווח.'
  },
  {
    id: 'slp-7',
    videoId: 'D5Ypbt_USRg',
    title: 'דביסי: חלום בהקיץ (Rêverie)',
    artist: 'ז׳אן-איב טיבודה',
    categoryId: 'classical_sleep',
    duration: '4:17',
    isInstrumental: true,
    musicalNote: 'פתיחה מרחפת והולכת קולות רכה בגוני פסנתר בהירים.'
  },
  {
    id: 'slp-8',
    videoId: 'xpZgtFhDbss',
    title: 'אולאפור ארנלדס: Saman (פסנתר לבד חי)',
    artist: 'אולאפור ארנלדס',
    categoryId: 'classical_sleep',
    duration: '2:36',
    isInstrumental: true,
    musicalNote: 'פסנתר לבד (felt piano) אינטימי שבו שומעים את הפטישים ואת נשימת החדר.'
  },
  {
    id: 'slp-9',
    videoId: 'rVN1B-tUpgs',
    title: 'מקס ריכטר: On the Nature of Daylight',
    artist: 'חמישיית מיתרים',
    categoryId: 'classical_sleep',
    duration: '6:15',
    isInstrumental: true,
    musicalNote: 'מהלך בס חוזר וצפוי של מעין צ׳אקונה מודרנית — עמוק, מאחד ומקרקע.'
  },

  // === 6. Classical — Warm Chamber Background (6 tracks) ===
  {
    id: 'bkg-1',
    videoId: 'VpDq4Wu2f0A',
    title: 'מוצרט: קונצ׳רטו לקלרינט, אדג׳יו',
    artist: 'מרטין פרוסט',
    categoryId: 'classical_bg',
    duration: '6:52',
    isInstrumental: true,
    musicalNote: 'צבע הקלרינט הנמוך והחם של מוצרט בדיאלוג שקוף עם מיתרי התזמורת.'
  },
  {
    id: 'bkg-2',
    videoId: '-FEODPzkKSw',
    title: 'שוברט: חמישיית מיתרים בדו מז׳ור, אדג׳יו',
    artist: 'רביעיית קמרטה',
    categoryId: 'classical_bg',
    duration: '14:42',
    isInstrumental: true,
    musicalNote: 'שני צ׳לי יוצרים כרית הרמונית עבה; כמעט רבע שעה של תחושת מרחב עצום.'
  },
  {
    id: 'bkg-3',
    videoId: '0lIhn7NVctw',
    title: 'דבוז׳אק: רביעיית מיתרים ״האמריקאית״, לנטו',
    artist: 'רביעיית אמפיון',
    categoryId: 'classical_bg',
    duration: '7:16',
    isInstrumental: true,
    musicalNote: 'פנטטוניקה חמה ומלודיה מתנגנת בכלי קשת ללא דרמות פתאומיות.'
  },
  {
    id: 'bkg-4',
    videoId: 'S9Edi7MZjTI',
    title: 'ויואלדי: קונצ׳רטו ללאוטה ברה מז׳ור, RV 93',
    artist: 'ג׳ון ויליאמס',
    categoryId: 'classical_bg',
    duration: '10:04',
    isInstrumental: true,
    musicalNote: 'הלארגו המפורסם בגיטרה קלאסית וצבע מיתרים בהיר — קליל ונושם לרקע ממושך.'
  },
  {
    id: 'bkg-5',
    videoId: 'tuB104s0Yas',
    title: 'באך: אריה מתוך סוויטה תזמורתית מס׳ 3',
    artist: 'תזמורת באך ההולנדית',
    categoryId: 'classical_bg',
    duration: '4:47',
    isInstrumental: true,
    musicalNote: 'נגינת תקופה מעודנת בכלים היסטוריים — צעד בס הליכה יציב ומאזן.'
  },
  {
    id: 'bkg-6',
    videoId: '0kYc55bXJFI',
    title: 'אולאפור ארנלדס: Near Light',
    artist: 'אולאפור ארנלדס',
    categoryId: 'classical_bg',
    duration: '3:29',
    isInstrumental: true,
    musicalNote: 'בנייה הדרגתית עדינה של פסנתר ומיתרים — אווירת בוקר בהיר ושקט.'
  },

  // === 7. Classical — Uplifting & Energizing (4 tracks) ===
  {
    id: 'upl-1',
    videoId: 'qr0f6t2UbOo',
    title: 'באך: קונצ׳רטו ברנדנבורגי מס׳ 3',
    artist: 'תזמורת באך ההולנדית',
    categoryId: 'classical_uplift',
    duration: '11:01',
    isInstrumental: true,
    musicalNote: 'תשעה כלי קשת בקונטרפונקט שמח וזורח — אנרגיה צלולה ללא רעש או עומס.'
  },
  {
    id: 'upl-2',
    videoId: 'oUdINtPpiIw',
    title: 'מנדלסון: הסימפוניה ״האיטלקית״ (פרק 1)',
    artist: 'התזמורת הסימפונית של לונדון',
    categoryId: 'classical_uplift',
    duration: '10:27',
    isInstrumental: true,
    musicalNote: 'פתיחה שוצפת שמש ואופטימיות בלה מז׳ור, מושלמת לדחיפה של מצב רוח טוב.'
  },
  {
    id: 'upl-3',
    videoId: 'Zp1aDnVySf8',
    title: 'צ׳ייקובסקי: ואלס הפרחים',
    artist: 'תזמורת הקונצרטחבאו',
    categoryId: 'classical_uplift',
    duration: '7:32',
    isInstrumental: true,
    musicalNote: 'קדנצת נבל עשירה ותזמור חגיגי וזוהר — חוויה סימפונית עגולה וחמה.'
  },
  {
    id: 'upl-4',
    videoId: 'zzE-kVadtNw',
    title: 'ויואלדי: ארבע העונות (הופעה חיה)',
    artist: 'ג׳נין יאנסן',
    categoryId: 'classical_uplift',
    duration: '48:55',
    isInstrumental: true,
    musicalNote: 'ביצוע חי נלהב וחד-אוזן של ג׳נין יאנסן והרכב קאמרי מובחר.'
  }
];

export function buildYouTubePlaylistUrl(videoIds: string[]): string {
  const unique = Array.from(new Set(videoIds)).slice(0, 50);
  if (unique.length === 0) return 'https://www.youtube.com';
  return `https://www.youtube.com/watch_videos?video_ids=${unique.join(',')}`;
}

/* Aasaan Urdu - Core Curriculum Data (Zero Jargon, Human-Curated Urdu & Roman) */
(function () {
  'use strict';

  const NON_CONNECTORS = new Set(['ا', 'آ', 'د', 'ڈ', 'ذ', 'ر', 'ڑ', 'ز', 'ژ', 'و', 'ں', 'ے', 'ء', 'ۃ']);

  const CONFUSING_LESSONS = [
    {
      id: 'noon',
      badge: 'ن / ں',
      title: 'Normal N vs Nose-N',
      subtitle: 'When to use Noon (ن) and when to use Noon Ghunna (ں)',
      rule: 'Use ن when you clearly hear an "n" sound. Use ں at the end when the vowel floats softly through your nose.',
      tip: 'Watch out for کون (kaun): it sounds nasal, but it is always spelled with a dot (ن), never ں.',
      cards: [
        { ur: 'نام', roman: 'naam', meaning: 'name', tag: 'ن Normal N', note: 'Clear "n" at the start.' },
        { ur: 'نماز', roman: 'namaaz', meaning: 'prayer', tag: 'ن Normal N', note: 'Clear "n" sound.' },
        { ur: 'انسان', roman: 'insaan', meaning: 'human', tag: 'ن Normal N', note: 'Clear "n" at the end.' },
        { ur: 'میں', roman: 'main', meaning: 'I / in', tag: 'ں Nose-N', note: 'Soft nasal ending, no dot.' },
        { ur: 'ہیں', roman: 'hain', meaning: 'are', tag: 'ں Nose-N', note: 'Plural or respectful "are".' },
        { ur: 'ہوں', roman: 'hoon', meaning: 'am', tag: 'ں Nose-N', note: 'Always paired with میں.' },
        { ur: 'کہاں', roman: 'kahaan', meaning: 'where', tag: 'ں Nose-N', note: 'Same family: یہاں، وہاں، جہاں.' },
        { ur: 'ماں', roman: 'maan', meaning: 'mother', tag: 'ں Nose-N', note: 'Soft nasal ending.' }
      ],
      pairs: [
        {
          left: { ur: 'انسان', roman: 'insaan', meaning: 'person' },
          right: { ur: 'انسانوں', roman: 'insaanon', meaning: 'people (plural)' },
          why: 'Plural endings add وں with a dotless ں at the very end.'
        },
        {
          left: { ur: 'ہے', roman: 'hai', meaning: 'is (one)' },
          right: { ur: 'ہیں', roman: 'hain', meaning: 'are (many / polite)' },
          why: 'Add ں at the end to make it plural or respectful (آپ ہیں).'
        },
        {
          left: { ur: 'ہو', roman: 'ho', meaning: 'be / are (tum)' },
          right: { ur: 'ہوں', roman: 'hoon', meaning: 'am (main)' },
          why: 'میں always takes ہوں with ں at the end.'
        }
      ],
      miniQuiz: [
        { q: 'Which is the right spelling for "I am"?', options: ['میں ہون', 'میں ہوں', 'مین ہوں'], answer: 1, why: 'Both میں and ہوں end with a soft nose sound (ں).' },
        { q: 'Which is the right spelling for "Where"?', options: ['کہان', 'کہاں', 'کہاںن'], answer: 1, why: 'کہاں، یہاں، وہاں all end in dotless ں.' },
        { q: 'Which is the right spelling for "Who" (kaun)?', options: ['کوئں', 'کوں', 'کون'], answer: 2, why: 'کون is a special everyday word always spelled with ن.' }
      ]
    },
    {
      id: 'ye',
      badge: 'ی / ے',
      title: '"ee" vs "ay" Endings',
      subtitle: 'Choti Ye (ی) sounds like "ee" - Bari Ye (ے) sounds like "ay"',
      rule: 'Hear "ee" (like see) at the end? Use ی. Hear "ay" (like day) at the end? Use ے.',
      tip: 'Remember words in 3s: میرا (my, masc.) · میری (my, fem.) · میرے (my, plural/polite).',
      cards: [
        { ur: 'میری', roman: 'meri', meaning: 'my (feminine)', tag: 'ی "ee"', note: 'میری کتاب (my book).' },
        { ur: 'لڑکی', roman: 'larki', meaning: 'girl', tag: 'ی "ee"', note: 'Ends in clear "ee".' },
        { ur: 'خوشی', roman: 'khushi', meaning: 'happiness', tag: 'ی "ee"', note: 'Ends in clear "ee".' },
        { ur: 'زندگی', roman: 'zindagi', meaning: 'life', tag: 'ی "ee"', note: 'Ends in clear "ee".' },
        { ur: 'میرے', roman: 'mere', meaning: 'my (plural/polite)', tag: 'ے "ay"', note: 'میرے بھائی (my brothers).' },
        { ur: 'لڑکے', roman: 'larke', meaning: 'boys', tag: 'ے "ay"', note: 'Plural of لڑکا.' },
        { ur: 'کیسے', roman: 'kaise', meaning: 'how', tag: 'ے "ay"', note: 'آپ کیسے ہیں؟' },
        { ur: 'اچھے', roman: 'achhe', meaning: 'good (plural)', tag: 'ے "ay"', note: 'اچھے لوگ (good people).' }
      ],
      pairs: [
        {
          left: { ur: 'میری کتاب', roman: 'meri kitaab', meaning: 'my book' },
          right: { ur: 'میرے بھائی', roman: 'mere bhai', meaning: 'my brother / brothers' },
          why: 'کتاب uses میری (ی), while بھائی / plural uses میرے (ے).'
        },
        {
          left: { ur: 'اچھی بات', roman: 'achhi baat', meaning: 'a good point' },
          right: { ur: 'اچھے لوگ', roman: 'achhe log', meaning: 'good people' },
          why: '"ee" ending -> ی (اچھی). "ay" ending -> ے (اچھے).'
        },
        {
          left: { ur: 'بڑی گاڑی', roman: 'bari gaari', meaning: 'big car' },
          right: { ur: 'بڑے گھر', roman: 'bare ghar', meaning: 'big houses' },
          why: 'Watch how the ending flips cleanly between ی and ے.'
        }
      ],
      miniQuiz: [
        { q: 'Pick the right Urdu for "My book":', options: ['میرا کتاب', 'میری کتاب', 'میرے کتاب'], answer: 1, why: 'کتاب is feminine, so it uses میری (with ی).' },
        { q: 'Pick the right Urdu for "Good people":', options: ['اچھے لوگ', 'اچھی لوگ', 'اچھا لوگ'], answer: 0, why: 'لوگ is plural, so it takes the "ay" ending اچھے (with ے).' },
        { q: 'Pick the right Urdu for "How are you?" (polite):', options: ['آپ کیسی ہے؟', 'آپ کیسے ہیں؟', 'آپ کیسا ہوں؟'], answer: 1, why: 'Respectful آپ pairs with کیسے (ے) and ہیں (ں).' }
      ]
    },
    {
      id: 'haa',
      badge: 'ہ / ھ / ح',
      title: 'The Three "H" Letters',
      subtitle: 'Normal H (ہ), Breath H (ھ), and Arabic H (ح)',
      rule: 'Never start a word with ھ! Use ھ ONLY right after a consonant to add a puff of breath (کھ، گھ، بھ).',
      tip: 'Always write ہم (we) and ہمیشہ (always) with normal ہ - never ھم or ھمیشہ.',
      cards: [
        { ur: 'ہم', roman: 'hum', meaning: 'we', tag: 'ہ Normal H', note: 'Normal H at the start.' },
        { ur: 'ہمیشہ', roman: 'hamesha', meaning: 'always', tag: 'ہ Normal H', note: 'Starts with ہ, ends with ہ.' },
        { ur: 'کھانا', roman: 'khaana', meaning: 'food / to eat', tag: 'ھ Breath H', note: 'ک + ھ = kh (puff of air).' },
        { ur: 'گھر', roman: 'ghar', meaning: 'home', tag: 'ھ Breath H', note: 'گ + ھ = gh (breath sound).' },
        { ur: 'بھائی', roman: 'bhai', meaning: 'brother', tag: 'ھ Breath H', note: 'ب + ھ = bh.' },
        { ur: 'ٹھیک', roman: 'theek', meaning: 'fine / okay', tag: 'ھ Breath H', note: 'ٹ + ھ = th.' },
        { ur: 'حال', roman: 'haal', meaning: 'condition', tag: 'ح Arabic H', note: 'Learn Arabic-root words by sight.' },
        { ur: 'حلال', roman: 'halaal', meaning: 'permissible', tag: 'ح Arabic H', note: 'Also حق، حقیقت، حضور، محبت.' }
      ],
      pairs: [
        {
          left: { ur: 'کھانا', roman: 'khaana', meaning: 'food (Correct)' },
          right: { ur: 'کہانا', roman: 'kahaana', meaning: 'wrong spelling for food' },
          why: 'کھ uses breath ھ; کہ adds a separate H syllable.'
        },
        {
          left: { ur: 'گھر', roman: 'ghar', meaning: 'home (Correct)' },
          right: { ur: 'گہر', roman: 'guhar', meaning: 'pearl / different word' },
          why: 'One letter difference (ھ vs ہ) completely changes the word!'
        },
        {
          left: { ur: 'ہمیشہ', roman: 'hamesha', meaning: 'always (Correct)' },
          right: { ur: 'ھمیشہ', roman: 'wrong', meaning: 'common phone typo' },
          why: 'Breath ھ never stands as the first letter of an Urdu word.'
        }
      ],
      miniQuiz: [
        { q: 'Which is the right spelling for "Always"?', options: ['ہمیشہ', 'ھمیشہ', 'ہمیشا'], answer: 0, why: 'ہمیشہ starts and ends with normal ہ.' },
        { q: 'Which is the right spelling for "Home" (ghar)?', options: ['گہر', 'گھر', 'غہر'], answer: 1, why: 'گ + ھ creates the breathy "gh" sound in گھر.' },
        { q: 'Which word uses Arabic ح (not ہ)?', options: ['ہمارا', 'ہمت', 'حقیقت'], answer: 2, why: 'حقیقت، حال، حلال، حق come from Arabic and use ح.' }
      ]
    },
    {
      id: 'waaw',
      badge: 'و',
      title: 'Waaw (و) - Four Sounds',
      subtitle: 'One letter, four everyday ways to say it',
      rule: 'Do not read every و as "w". Depending on the word, و says "w", "oo", "o", or "au".',
      tip: 'Spot the whole word first: وقت (waqt), نور (noor), دوست (dost), اور (aur).',
      cards: [
        { ur: 'وقت', roman: 'waqt', meaning: 'time', tag: 'W sound', note: 'Also وطن (country), وعدہ (promise).' },
        { ur: 'نور', roman: 'noor', meaning: 'light', tag: 'OO sound', note: 'Also دور (far), خوب (good).' },
        { ur: 'دوست', roman: 'dost', meaning: 'friend', tag: 'O sound', note: 'Also روز (daily), لوگ (people).' },
        { ur: 'اور', roman: 'aur', meaning: 'and', tag: 'AU sound', note: 'Also عورت (woman).' },
        { ur: 'وہ', roman: 'woh', meaning: 'he / she / that', tag: 'O sound', note: 'One of the top 5 Urdu words.' },
        { ur: 'خوش', roman: 'khush', meaning: 'happy', tag: 'Silent/short u', note: 'The و here is silent - say "khush", not "khosh".' },
        { ur: 'کوئی', roman: 'koi', meaning: 'someone / any', tag: 'O + ee', note: 'و followed by ئ + ی.' },
        { ur: 'کیوں', roman: 'kyun', meaning: 'why', tag: 'OO + nasal', note: 'Always ends with ں.' }
      ],
      pairs: [
        {
          left: { ur: 'دور', roman: 'door', meaning: 'far away' },
          right: { ur: 'دوست', roman: 'dost', meaning: 'friend' },
          why: 'Same letter و: long "oo" in دور, round "o" in دوست.'
        },
        {
          left: { ur: 'خواب', roman: 'khwaab', meaning: 'dream' },
          right: { ur: 'خوش', roman: 'khush', meaning: 'happy' },
          why: 'After خ, و is often soft or silent - learn these few words by sight.'
        }
      ],
      miniQuiz: [
        { q: 'How do you pronounce دوست?', options: ['dwast', 'dost', 'doost'], answer: 1, why: 'In دوست، روز، لوگ, و makes the round "o" sound.' },
        { q: 'Which word has a silent و after خ?', options: ['وقت', 'نور', 'خوش'], answer: 2, why: 'خوش is pronounced "khush" (happy).' },
        { q: 'Pick the right spelling for "Why" (kyun):', options: ['کیون', 'کیوں', 'کیو'], answer: 1, why: 'کیوں ends with dotless nose-N (ں).' }
      ]
    },
    {
      id: 'alif',
      badge: 'ا / آ',
      title: 'Short Alif (ا) vs Long Alif (آ)',
      subtitle: 'When to put the little wave (madd) on top',
      rule: 'Use آ ONLY at the start of a word for a long, open "aa" sound (آپ، آج، آرام). Use ا everywhere else.',
      tip: 'A missing wave changes the whole word: اب (now) becomes آب (water), ان (these) becomes آن (honor/moment).',
      cards: [
        { ur: 'آپ', roman: 'aap', meaning: 'you (polite)', tag: 'آ Long Aa', note: 'Open "aa" sound at the start.' },
        { ur: 'آج', roman: 'aaj', meaning: 'today', tag: 'آ Long Aa', note: 'Open "aa" sound.' },
        { ur: 'آرام', roman: 'aaraam', meaning: 'rest / comfort', tag: 'آ Long Aa', note: 'Starts with آ, middle has plain ا.' },
        { ur: 'آخرت', roman: 'aakhirat', meaning: 'the Hereafter', tag: 'آ Long Aa', note: 'Common Islamic word.' },
        { ur: 'اب', roman: 'ab', meaning: 'now', tag: 'ا Short start', note: 'Short "a" - no wave.' },
        { ur: 'اگر', roman: 'agar', meaning: 'if', tag: 'ا Short start', note: 'Short "a" - no wave.' },
        { ur: 'انسان', roman: 'insaan', meaning: 'human', tag: 'ا Short start', note: 'Starts with short "i" sound.' },
        { ur: 'عام', roman: 'aam', meaning: 'common / ordinary', tag: 'ع + ا', note: 'Compare with آم (mango)!' }
      ],
      pairs: [
        {
          left: { ur: 'اب', roman: 'ab', meaning: 'now' },
          right: { ur: 'آب', roman: 'aab', meaning: 'water' },
          why: 'Adding the wave turns short "ab" into long "aab".'
        },
        {
          left: { ur: 'آم', roman: 'aam', meaning: 'mango' },
          right: { ur: 'عام', roman: 'aam', meaning: 'common / general' },
          why: 'Same sound! آم = mango, عام = common.'
        }
      ],
      miniQuiz: [
        { q: 'Which is the right spelling for "Today" (aaj)?', options: ['اج', 'آج', 'عاج'], answer: 1, why: 'آج opens with a long "aa" sound, so it needs آ.' },
        { q: 'What does اب (without the wave) mean?', options: ['water', 'now', 'you'], answer: 1, why: 'اب = now, whereas آب = water.' },
        { q: 'Which spelling means "common / general"?', options: ['آم', 'عام', 'ام'], answer: 1, why: 'عام means common/general; آم means mango.' }
      ]
    },
    {
      id: 'hamza',
      badge: 'ء / ئ / ؤ',
      title: 'Hamza in Everyday Words',
      subtitle: 'The tiny connector behind گیا، گئی، گئے and دعائیں',
      rule: 'When two vowels meet smoothly in Urdu (like aa-i, ga-ye, du-aa-en), Hamza bridges them cleanly.',
      tip: 'Memorize just 3 word families and you will fix 80% of phone spelling slips: آیا/آئی/آئے · گیا/گئی/گئے · دعا/دعائیں/دعاؤں.',
      cards: [
        { ur: 'آیا', roman: 'aaya', meaning: 'came (masc.)', tag: 'آنا Family', note: 'وہ کل آیا۔' },
        { ur: 'آئی', roman: 'aayi', meaning: 'came (fem.)', tag: 'ئ + ی', note: 'خوشی آئی۔' },
        { ur: 'آئے', roman: 'aaye', meaning: 'came (plural/polite)', tag: 'ئ + ے', note: 'مہمان آئے۔' },
        { ur: 'آئیں', roman: 'aayein', meaning: 'please come', tag: 'ئ + ی + ں', note: 'آپ اندر آئیں۔' },
        { ur: 'گیا', roman: 'gaya', meaning: 'went (masc.)', tag: 'جانا Family', note: 'وہ چلا گیا۔' },
        { ur: 'گئی', roman: 'gayi', meaning: 'went (fem.)', tag: 'ئ + ی', note: 'Never write گئ!' },
        { ur: 'گئے', roman: 'gaye', meaning: 'went (plural/polite)', tag: 'ئ + ے', note: 'وہ چلے گئے۔' },
        { ur: 'دعائیں', roman: 'duaayein', meaning: 'prayers', tag: 'دعا Family', note: 'Also دعاؤں (of prayers).' }
      ],
      pairs: [
        {
          left: { ur: 'گئی', roman: 'gayi', meaning: 'went (fem. - Correct)' },
          right: { ur: 'گئ', roman: 'typo', meaning: 'missing final ی' },
          why: 'Always type گ + ئ + ی so the full "ee" curve appears.'
        },
        {
          left: { ur: 'دعائیں', roman: 'duaayein', meaning: 'prayers (Correct)' },
          right: { ur: 'دعایں', roman: 'typo', meaning: 'missing hamza' },
          why: 'Hamza (ئ) separates the "aa" from "en" cleanly.'
        },
        {
          left: { ur: 'دعاؤں', roman: 'duaaon', meaning: 'of prayers (Correct)' },
          right: { ur: 'دعاوں', roman: 'typo', meaning: 'missing hamza on و' },
          why: 'Use ؤ (waaw with hamza) in دعاؤں، گاؤں، پاؤں.'
        }
      ],
      miniQuiz: [
        { q: 'Pick the right spelling for "Prayers" (duaayein):', options: ['دعایں', 'دعائیں', 'دعائین'], answer: 1, why: 'دعائیں has Hamza (ئ) plus dotless ں.' },
        { q: 'Pick the right spelling for "She went" (gayi):', options: ['گئ', 'گئی', 'گیی'], answer: 1, why: 'گئی uses ئ followed by full چوٹی ی.' },
        { q: 'Pick the right spelling for "Of prayers" (duaaon):', options: ['دعاوں', 'دعاؤں', 'دعاؤن'], answer: 1, why: 'دعاؤں uses ؤ and ends in dotless ں.' }
      ]
    },
    {
      id: 'taa',
      badge: 'ت / ط / ۃ',
      title: 'Three "T" Letters & Round T (ۃ)',
      subtitle: 'Normal ت, heavy ط, and the rare religious ending ۃ',
      rule: 'Use normal ت for almost all Urdu words (رحمت، عبادت). Use ۃ only in a few classic Arabic spellings like زکوٰۃ and صلوٰۃ.',
      tip: 'Never swap every final ت or ہ with ۃ. Ordinary Urdu writes رحمت، نعمت، عادت with normal ت.',
      cards: [
        { ur: 'تعلیم', roman: 'taaleem', meaning: 'education', tag: 'ت Normal T', note: 'Everyday T sound.' },
        { ur: 'رحمت', roman: 'rahmat', meaning: 'mercy', tag: 'ت Normal T', note: 'Standard Urdu uses ت, not ۃ.' },
        { ur: 'عبادت', roman: 'ibaadat', meaning: 'worship', tag: 'ت Normal T', note: 'Also عادت، نعمت، برکت.' },
        { ur: 'طالب', roman: 'taalib', meaning: 'student / seeker', tag: 'ط Arabic T', note: 'Learn ط words by sight.' },
        { ur: 'طریقہ', roman: 'tareeqa', meaning: 'method / way', tag: 'ط Arabic T', note: 'Also طبیعت، طاقت.' },
        { ur: 'زکوٰۃ', roman: 'zakaat', meaning: 'charity (Zakat)', tag: 'ۃ Round T', note: 'Classic Quranic/Urdu spelling.' },
        { ur: 'صلوٰۃ', roman: 'salaat', meaning: 'prayer (Salat)', tag: 'ۃ Round T', note: 'Also written نماز in daily Urdu.' },
        { ur: 'ٹماٹر', roman: 'tamaatar', meaning: 'tomato', tag: 'ٹ Hard T', note: 'Tongue curled back: ٹھیک، ٹوٹنا.' }
      ],
      pairs: [
        {
          left: { ur: 'رحمت', roman: 'rahmat', meaning: 'mercy (Standard Urdu)' },
          right: { ur: 'زکوٰۃ', roman: 'zakaat', meaning: 'Zakat (Uses ۃ)' },
          why: 'Most -at words use normal ت; only a tiny set like زکوٰۃ / صلوٰۃ keep ۃ.'
        },
        {
          left: { ur: 'تالا', roman: 'taala', meaning: 'lock (soft ت)' },
          right: { ur: 'ٹالا', roman: 'taala', meaning: 'postponed (hard ٹ)' },
          why: 'ت is soft (tongue on teeth); ٹ has a tiny ط on top and curls back.'
        }
      ],
      miniQuiz: [
        { q: 'Which is the standard Urdu spelling of "Mercy" (rahmat)?', options: ['رحمۃ', 'رحمت', 'رحمط'], answer: 1, why: 'Everyday Urdu writes رحمت، نعمت، عبادت with normal ت.' },
        { q: 'Which word commonly keeps the Round T (ۃ)?', options: ['کتاب', 'زکوٰۃ', 'تعلیم'], answer: 1, why: 'زکوٰۃ and صلوٰۃ are the classic words spelled with ۃ.' },
        { q: 'Which word starts with heavy ط?', options: ['تعلیم', 'طریقہ', 'تیاری'], answer: 1, why: 'طریقہ، طالب، طبیعت start with ط.' }
      ]
    },
    {
      id: 'lookalikes',
      badge: 'س ص ث / ز ذ ض ظ',
      title: 'Same-Sound Letters',
      subtitle: 'Why you recognize words by sight, not sound alone',
      rule: 'In daily Urdu speech, س ص ث all sound like "s", and ز ذ ض ظ all sound like "z". Learn common words as complete pictures!',
      tip: 'Read these everyday words together a few times - your eyes will quickly remember which letter belongs.',
      cards: [
        { ur: 'سلام', roman: 'salaam', meaning: 'peace / greeting', tag: 'س Seen', note: 'Most common "s" letter.' },
        { ur: 'صبر', roman: 'sabr', meaning: 'patience', tag: 'ص Suad', note: 'Also صبح (morning), صحیح (correct).' },
        { ur: 'ثواب', roman: 'sawaab', meaning: 'reward', tag: 'ث Se', note: 'Also مثال (example), اثر (effect).' },
        { ur: 'زبان', roman: 'zabaan', meaning: 'language / tongue', tag: 'ز Ze', note: 'Also زندگی (life), ضروری (necessary).' },
        { ur: 'ذکر', roman: 'zikr', meaning: 'remembrance', tag: 'ذ Zaal', note: 'Also ذمہ داری (responsibility).' },
        { ur: 'رمضان', roman: 'ramazaan', meaning: 'Ramadan', tag: 'ض Zuad', note: 'Also ضرورت (need), حضرت.' },
        { ur: 'ظلم', roman: 'zulm', meaning: 'injustice', tag: 'ظ Zoy', note: 'Also ظہر (Zuhr), انتظار (wait).' },
        { ur: 'قرآن', roman: 'quraan', meaning: 'Quran', tag: 'ق Qaaf', note: 'Deep K: قلب، قبول، وقت، حقیقت.' }
      ],
      pairs: [
        {
          left: { ur: 'ضروری', roman: 'zaroori', meaning: 'necessary (ض)' },
          right: { ur: 'زندگی', roman: 'zindagi', meaning: 'life (ز)' },
          why: 'Both sound like "z" - sight recognition makes spelling effortless.'
        },
        {
          left: { ur: 'صحیح', roman: 'sahih', meaning: 'correct (ص + ح)' },
          right: { ur: 'سلام', roman: 'salaam', meaning: 'peace (س)' },
          why: 'صحیح is a high-frequency word worth remembering by sight.'
        }
      ],
      miniQuiz: [
        { q: 'Which is the right spelling for "Patience" (sabr)?', options: ['سبر', 'صبر', 'ثبر'], answer: 1, why: 'صبر، صبح، صحیح use ص.' },
        { q: 'Which is the right spelling for "Necessary" (zaroori)?', options: ['زروری', 'ضروری', 'ظروری'], answer: 1, why: 'ضروری and ضرورت both start with ض.' },
        { q: 'Which is the right spelling for "Wait" (intizaar)?', options: ['انتزار', 'انتضار', 'انتظار'], answer: 2, why: 'انتظار uses ظ.' }
      ]
    }
  ];

  // 38 Urdu letters grouped in RTL visual shape families (with positional forms + break-after flag)
  const ALPHABET_FAMILIES = [
    {
      name: 'Alif Family',
      note: 'Straight vertical stroke - never connects to the next letter.',
      letters: [
        { ch: 'ا', name: 'Alif', sound: 'a / aa', breaks: true, forms: ['ا', 'انار', 'بات', 'دعا'], word: 'انار', wRoman: 'anaar', wEn: 'pomegranate' },
        { ch: 'آ', name: 'Alif Madd', sound: 'long aa', breaks: true, forms: ['آ', 'آم', 'قرآن', 'آیا'], word: 'آم', wRoman: 'aam', wEn: 'mango' }
      ]
    },
    {
      name: 'Be Family (Boat Shape)',
      note: 'Same boat shape - only the dots (and tiny ط) change!',
      letters: [
        { ch: 'ب', name: 'Be', sound: 'b', breaks: false, forms: ['ب', 'بات', 'کتاب', 'جواب'], word: 'بات', wRoman: 'baat', wEn: 'matter / talk' },
        { ch: 'پ', name: 'Pe', sound: 'p', breaks: false, forms: ['پ', 'پانی', 'اپنا', 'آپ'], word: 'پانی', wRoman: 'paani', wEn: 'water' },
        { ch: 'ت', name: 'Te', sound: 'soft t', breaks: false, forms: ['ت', 'تعلیم', 'کتاب', 'وقت'], word: 'تعلیم', wRoman: 'taaleem', wEn: 'education' },
        { ch: 'ٹ', name: 'Tte', sound: 'hard t', breaks: false, forms: ['ٹ', 'ٹماٹر', 'بیٹا', 'ووٹ'], word: 'ٹماٹر', wRoman: 'tamaatar', wEn: 'tomato' },
        { ch: 'ث', name: 'Se', sound: 's', breaks: false, forms: ['ث', 'ثواب', 'مثال', 'بحث'], word: 'ثواب', wRoman: 'sawaab', wEn: 'reward' }
      ]
    },
    {
      name: 'Jeem Family',
      note: 'Curved belly shape - counts 1, 3, 0, or 1 top dot.',
      letters: [
        { ch: 'ج', name: 'Jeem', sound: 'j', breaks: false, forms: ['ج', 'جواب', 'مسجد', 'آج'], word: 'جواب', wRoman: 'jawaab', wEn: 'answer' },
        { ch: 'چ', name: 'Che', sound: 'ch', breaks: false, forms: ['چ', 'چاند', 'بچہ', 'سچ'], word: 'چاند', wRoman: 'chaand', wEn: 'moon' },
        { ch: 'ح', name: 'Bari He', sound: 'h', breaks: false, forms: ['ح', 'حال', 'محبت', 'صبح'], word: 'حال', wRoman: 'haal', wEn: 'condition' },
        { ch: 'خ', name: 'Khe', sound: 'kh (throat)', breaks: false, forms: ['خ', 'خوشی', 'اخلاص', 'تاریخ'], word: 'خوشی', wRoman: 'khushi', wEn: 'happiness' }
      ]
    },
    {
      name: 'Daal Family',
      note: 'Curved hook - never connects to the letter after it.',
      letters: [
        { ch: 'د', name: 'Daal', sound: 'soft d', breaks: true, forms: ['د', 'دل', 'مدد', 'یاد'], word: 'دل', wRoman: 'dil', wEn: 'heart' },
        { ch: 'ڈ', name: 'Ddaal', sound: 'hard d', breaks: true, forms: ['ڈ', 'ڈاک', 'ٹھنڈا', 'روڈ'], word: 'ڈاک', wRoman: 'daak', wEn: 'mail' },
        { ch: 'ذ', name: 'Zaal', sound: 'z', breaks: true, forms: ['ذ', 'ذکر', 'عذر', 'کاغذ'], word: 'ذکر', wRoman: 'zikr', wEn: 'remembrance' }
      ]
    },
    {
      name: 'Re Family',
      note: 'Gentle slide downward - never connects to the next letter.',
      letters: [
        { ch: 'ر', name: 'Re', sound: 'r', breaks: true, forms: ['ر', 'رحمت', 'میرا', 'گھر'], word: 'رحمت', wRoman: 'rahmat', wEn: 'mercy' },
        { ch: 'ڑ', name: 'Rre', sound: 'rolled r', breaks: true, forms: ['ڑ', 'بڑا', 'گاڑی', 'پہاڑ'], word: 'گاڑی', wRoman: 'gaari', wEn: 'car' },
        { ch: 'ز', name: 'Ze', sound: 'z', breaks: true, forms: ['ز', 'زبان', 'مزدور', 'نماز'], word: 'زندگی', wRoman: 'zindagi', wEn: 'life' },
        { ch: 'ژ', name: 'Zhe', sound: 'zh (measure)', breaks: true, forms: ['ژ', 'ژالہ', 'اژدہا', 'رپورتاژ'], word: 'ژالہ', wRoman: 'zhaala', wEn: 'hail / dew' }
      ]
    },
    {
      name: 'Seen & Suad Families',
      note: 'All four connect on both sides.',
      letters: [
        { ch: 'س', name: 'Seen', sound: 's', breaks: false, forms: ['س', 'سلام', 'مسجد', 'پاس'], word: 'سلام', wRoman: 'salaam', wEn: 'peace' },
        { ch: 'ش', name: 'Sheen', sound: 'sh', breaks: false, forms: ['ش', 'شکر', 'خوشی', 'خواہش'], word: 'شکر', wRoman: 'shukr', wEn: 'gratitude' },
        { ch: 'ص', name: 'Suad', sound: 's', breaks: false, forms: ['ص', 'صبر', 'حاصل', 'خالص'], word: 'صبر', wRoman: 'sabr', wEn: 'patience' },
        { ch: 'ض', name: 'Zuad', sound: 'z', breaks: false, forms: ['ض', 'ضروری', 'حضرت', 'فرض'], word: 'ضروری', wRoman: 'zaroori', wEn: 'necessary' }
      ]
    },
    {
      name: 'Toy & Ain Families',
      note: 'Classic Arabic-origin shapes seen in everyday Urdu.',
      letters: [
        { ch: 'ط', name: 'Toy', sound: 't', breaks: false, forms: ['ط', 'طالب', 'خطبہ', 'خط'], word: 'طالب', wRoman: 'taalib', wEn: 'student' },
        { ch: 'ظ', name: 'Zoy', sound: 'z', breaks: false, forms: ['ظ', 'ظہر', 'انتظار', 'حفظ'], word: 'ظہر', wRoman: 'zuhr', wEn: 'afternoon prayer' },
        { ch: 'ع', name: 'Ain', sound: 'a / silent', breaks: false, forms: ['ع', 'علم', 'معلوم', 'جمع'], word: 'علم', wRoman: 'ilm', wEn: 'knowledge' },
        { ch: 'غ', name: 'Ghain', sound: 'gh (throat)', breaks: false, forms: ['غ', 'غریب', 'مغرب', 'باغ'], word: 'غریب', wRoman: 'ghareeb', wEn: 'poor' }
      ]
    },
    {
      name: 'Fe, Qaaf, Kaaf & Gaaf',
      note: 'Notice how گ simply adds a second diagonal line to ک.',
      letters: [
        { ch: 'ف', name: 'Fe', sound: 'f', breaks: false, forms: ['ف', 'فضل', 'دفتر', 'صاف'], word: 'فضل', wRoman: 'fazl', wEn: 'grace' },
        { ch: 'ق', name: 'Qaaf', sound: 'deep k', breaks: false, forms: ['ق', 'قلم', 'وقت', 'حق'], word: 'قلم', wRoman: 'qalam', wEn: 'pen' },
        { ch: 'ک', name: 'Kaaf', sound: 'k', breaks: false, forms: ['ک', 'کتاب', 'شکر', 'تک'], word: 'کتاب', wRoman: 'kitaab', wEn: 'book' },
        { ch: 'گ', name: 'Gaaf', sound: 'g', breaks: false, forms: ['گ', 'گھر', 'اگر', 'لوگ'], word: 'گھر', wRoman: 'ghar', wEn: 'home' }
      ]
    },
    {
      name: 'Laam, Meem & Noon',
      note: 'Noon Ghunna (ں) drops its dot at the end of a word.',
      letters: [
        { ch: 'ل', name: 'Laam', sound: 'l', breaks: false, forms: ['ل', 'لوگ', 'سلام', 'دل'], word: 'لوگ', wRoman: 'log', wEn: 'people' },
        { ch: 'م', name: 'Meem', sound: 'm', breaks: false, forms: ['م', 'محبت', 'نماز', 'کام'], word: 'محبت', wRoman: 'mohabbat', wEn: 'love' },
        { ch: 'ن', name: 'Noon', sound: 'n', breaks: false, forms: ['ن', 'نام', 'انسان', 'دن'], word: 'نام', wRoman: 'naam', wEn: 'name' },
        { ch: 'ں', name: 'Noon Ghunna', sound: 'nose n', breaks: true, forms: ['ں', 'ماں', 'ہیں', 'یہاں'], word: 'ماں', wRoman: 'maan', wEn: 'mother' }
      ]
    },
    {
      name: 'Waaw, Haa, Hamza & Ye',
      note: 'The key letters that shape Urdu endings and vowels.',
      letters: [
        { ch: 'و', name: 'Waaw', sound: 'w / oo / o', breaks: true, forms: ['و', 'وقت', 'دوست', 'ہو'], word: 'وقت', wRoman: 'waqt', wEn: 'time' },
        { ch: 'ہ', name: 'Choti He', sound: 'h', breaks: false, forms: ['ہ', 'ہمیشہ', 'بہت', 'تازہ'], word: 'ہمیشہ', wRoman: 'hamesha', wEn: 'always' },
        { ch: 'ھ', name: 'Do Chashmi He', sound: '+ breath', breaks: false, forms: ['ھ', 'بھائی', 'کھانا', 'سمجھ'], word: 'بھائی', wRoman: 'bhai', wEn: 'brother' },
        { ch: 'ء', name: 'Hamza', sound: 'vowel bridge', breaks: true, forms: ['ء', 'آئے', 'دعائیں', 'دعا'], word: 'دعائیں', wRoman: 'duaayein', wEn: 'prayers' },
        { ch: 'ی', name: 'Choti Ye', sound: 'ee / y', breaks: false, forms: ['ی', 'یاد', 'میرا', 'خوشی'], word: 'خوشی', wRoman: 'khushi', wEn: 'happiness' },
        { ch: 'ے', name: 'Bari Ye', sound: 'ay', breaks: true, forms: ['ے', 'اچھے', 'کیسے', 'میرے'], word: 'کیسے', wRoman: 'kaise', wEn: 'how' }
      ]
    }
  ];

  // Live Word-Joiner quick demo words
  const JOINER_DEMOS = [
    { letters: ['ک', 'ت', 'ا', 'ب'], word: 'کتاب', roman: 'kitaab', en: 'book', note: 'Notice ا breaks after itself, leaving ب separate.' },
    { letters: ['م', 'ح', 'ب', 'ت'], word: 'محبت', roman: 'mohabbat', en: 'love', note: 'All 4 letters connect smoothly in one flow!' },
    { letters: ['ز', 'ن', 'د', 'گ', 'ی'], word: 'زندگی', roman: 'zindagi', en: 'life', note: 'ز and د break after themselves - 3 neat visual pieces.' },
    { letters: ['گ', 'ھ', 'ر'], word: 'گھر', roman: 'ghar', en: 'home', note: 'گ + ھ joins into the breathy "gh" sound.' },
    { letters: ['د', 'ع', 'ا', 'ئ', 'ی', 'ں'], word: 'دعائیں', roman: 'duaayein', en: 'prayers', note: 'د and ا break; ئ + ی + ں joins into one graceful ending.' },
    { letters: ['ہ', 'م', 'ی', 'ش', 'ہ'], word: 'ہمیشہ', roman: 'hamesha', en: 'always', note: 'Starts and ends with normal ہ - never ھ.' }
  ];

  // Common letter combinations (read in chunks, not letter by letter)
  const COMBINATION_GROUPS = [
    {
      id: 'breath',
      title: '10 Breath Pairs (ھ)',
      subtitle: 'Consonant + Do Chashmi Haa = one smooth breathy sound',
      items: [
        { combo: 'بھ', sound: 'bh', words: [{ ur: 'بھائی', r: 'bhai', e: 'brother' }, { ur: 'بھلا', r: 'bhala', e: 'good' }] },
        { combo: 'پھ', sound: 'ph', words: [{ ur: 'پھول', r: 'phool', e: 'flower' }, { ur: 'پھر', r: 'phir', e: 'then / again' }] },
        { combo: 'تھ', sound: 'th (soft)', words: [{ ur: 'تھوڑا', r: 'thora', e: 'a little' }, { ur: 'تھکنا', r: 'thakna', e: 'to tire' }] },
        { combo: 'ٹھ', sound: 'th (hard)', words: [{ ur: 'ٹھیک', r: 'theek', e: 'okay / fine' }, { ur: 'بیٹھنا', r: 'baithna', e: 'to sit' }] },
        { combo: 'جھ', sound: 'jh', words: [{ ur: 'جھوٹ', r: 'jhoot', e: 'lie' }, { ur: 'مجھے', r: 'mujhe', e: 'to me' }] },
        { combo: 'چھ', sound: 'chh', words: [{ ur: 'چھوٹا', r: 'chhota', e: 'small' }, { ur: 'اچھا', r: 'achha', e: 'good' }] },
        { combo: 'دھ', sound: 'dh (soft)', words: [{ ur: 'دھوپ', r: 'dhoop', e: 'sunlight' }, { ur: 'دھیان', r: 'dhyaan', e: 'attention' }] },
        { combo: 'ڈھ', sound: 'dh (hard)', words: [{ ur: 'ڈھونڈنا', r: 'dhoondna', e: 'to search' }, { ur: 'ڈھیر', r: 'dher', e: 'heap / plenty' }] },
        { combo: 'کھ', sound: 'kh', words: [{ ur: 'کھانا', r: 'khaana', e: 'food / eat' }, { ur: 'لکھنا', r: 'likhna', e: 'to write' }] },
        { combo: 'گھ', sound: 'gh', words: [{ ur: 'گھر', r: 'ghar', e: 'home' }, { ur: 'گھڑی', r: 'ghari', e: 'watch / clock' }] }
      ]
    },
    {
      id: 'with_ye',
      title: 'Chunks with ی',
      subtitle: 'Spot these instant visual blocks inside longer words',
      items: [
        { combo: 'یا', sound: 'yaa', words: [{ ur: 'یاد', r: 'yaad', e: 'memory' }, { ur: 'یار', r: 'yaar', e: 'friend' }] },
        { combo: 'یو', sound: 'yoo / yun', words: [{ ur: 'کیوں', r: 'kyun', e: 'why' }, { ur: 'یوں', r: 'yun', e: 'like this' }] },
        { combo: 'ای', sound: 'ee / ai', words: [{ ur: 'ایمان', r: 'imaan', e: 'faith' }, { ur: 'ایک', r: 'ek', e: 'one' }] },
        { combo: 'می', sound: 'mee / mai', words: [{ ur: 'میری', r: 'meri', e: 'my' }, { ur: 'میں', r: 'main', e: 'I / in' }] },
        { combo: 'نی', sound: 'nee / nay', words: [{ ur: 'نہیں', r: 'nahin', e: 'no / not' }, { ur: 'نئی', r: 'nayi', e: 'new (fem.)' }] },
        { combo: 'ری', sound: 'ree', words: [{ ur: 'ضروری', r: 'zaroori', e: 'necessary' }, { ur: 'تیاری', r: 'tayyaari', e: 'preparation' }] },
        { combo: 'لی', sound: 'lee / le', words: [{ ur: 'لیکن', r: 'lekin', e: 'but' }, { ur: 'لیے', r: 'liye', e: 'for' }] },
        { combo: 'بی', sound: 'bee', words: [{ ur: 'بیماری', r: 'beemaari', e: 'illness' }, { ur: 'بیٹی', r: 'beti', e: 'daughter' }] }
      ]
    },
    {
      id: 'with_bari_ye',
      title: 'Chunks with ے',
      subtitle: 'Everyday "ay" endings you see in almost every message',
      items: [
        { combo: 'کے', sound: 'ke', words: [{ ur: 'کے لیے', r: 'ke liye', e: 'for' }, { ur: 'کیسے', r: 'kaise', e: 'how' }] },
        { combo: 'نے', sound: 'ne', words: [{ ur: 'میں نے', r: 'main ne', e: 'I (did)' }, { ur: 'اس نے', r: 'us ne', e: 'he/she (did)' }] },
        { combo: 'سے', sound: 'se', words: [{ ur: 'آپ سے', r: 'aap se', e: 'with/from you' }, { ur: 'فضل سے', r: 'fazl se', e: 'by grace' }] },
        { combo: 'لے', sound: 'le', words: [{ ur: 'لے کر', r: 'le kar', e: 'taking' }, { ur: 'لے جائیں', r: 'le jaayein', e: 'please take' }] },
        { combo: 'دے', sound: 'de', words: [{ ur: 'دے دیں', r: 'de dein', e: 'please give' }, { ur: 'دے کر', r: 'de kar', e: 'giving' }] },
        { combo: 'گئے', sound: 'gaye', words: [{ ur: 'چلے گئے', r: 'chale gaye', e: 'left / went' }, { ur: 'آ گئے', r: 'aa gaye', e: 'arrived' }] },
        { combo: 'ہوئے', sound: 'huye', words: [{ ur: 'شروع ہوئے', r: 'shuru huye', e: 'started' }, { ur: 'مکمل ہوئے', r: 'mukammal huye', e: 'completed' }] }
      ]
    },
    {
      id: 'with_ghunna',
      title: 'Chunks with ں',
      subtitle: 'Soft nose endings for plurals, places, and polite requests',
      items: [
        { combo: 'یں', sound: 'ein / in', words: [{ ur: 'ہیں', r: 'hain', e: 'are' }, { ur: 'نہیں', r: 'nahin', e: 'not' }] },
        { combo: 'وں', sound: 'on / oon', words: [{ ur: 'ہوں', r: 'hoon', e: 'am' }, { ur: 'لوگوں', r: 'logon', e: 'people' }] },
        { combo: 'اں', sound: 'aan', words: [{ ur: 'کہاں', r: 'kahaan', e: 'where' }, { ur: 'یہاں', r: 'yahaan', e: 'here' }] },
        { combo: 'ائیں', sound: 'aayein', words: [{ ur: 'دعائیں', r: 'duaayein', e: 'prayers' }, { ur: 'فرمائیں', r: 'farmaayein', e: 'please do/say' }] },
        { combo: 'اؤں', sound: 'aaon', words: [{ ur: 'دعاؤں', r: 'duaaon', e: 'of prayers' }, { ur: 'بتاؤں', r: 'bataaon', e: 'shall I tell' }] },
        { combo: 'ؤں / وں', sound: 'on', words: [{ ur: 'دونوں', r: 'donon', e: 'both' }, { ur: 'باتوں', r: 'baaton', e: 'things/words' }] }
      ]
    }
  ];

  // Essential Glue Words + Word Families (Zero grammar jargon!)
  const GLUE_WORDS = [
    { ur: 'ہے', roman: 'hai', en: 'is (one)', ex: 'وہ اچھا ہے۔', exEn: 'He is good.' },
    { ur: 'ہیں', roman: 'hain', en: 'are (plural / polite)', ex: 'آپ کیسے ہیں؟', exEn: 'How are you?' },
    { ur: 'ہوں', roman: 'hoon', en: 'am (with میں)', ex: 'میں ٹھیک ہوں۔', exEn: 'I am fine.' },
    { ur: 'ہاں', roman: 'haan', en: 'yes', ex: 'ہاں، بالکل۔', exEn: 'Yes, certainly.' },
    { ur: 'نہ', roman: 'na', en: 'don’t / not (gentle)', ex: 'ایسا نہ کریں۔', exEn: 'Please don’t do that.' },
    { ur: 'نہیں', roman: 'nahin', en: 'no / not', ex: 'میں نہیں جانتا۔', exEn: 'I do not know.' },
    { ur: 'میں', roman: 'main / mein', en: 'I / in', ex: 'میں گھر میں ہوں۔', exEn: 'I am at home.' },
    { ur: 'نے', roman: 'ne', en: 'who did it (past)', ex: 'میں نے کھانا کھایا۔', exEn: 'I ate food.' },
    { ur: 'سے', roman: 'se', en: 'from / with', ex: 'آپ سے بات کرنی ہے۔', exEn: 'I need to talk with you.' },
    { ur: 'کو', roman: 'ko', en: 'to', ex: 'مجھے ان کو بتانا ہے۔', exEn: 'I have to tell them.' },
    { ur: 'کا', roman: 'ka', en: 'of (masc.)', ex: 'احمد کا گھر', exEn: 'Ahmad’s house' },
    { ur: 'کی', roman: 'ki', en: 'of (fem.)', ex: 'احمد کی کتاب', exEn: 'Ahmad’s book' },
    { ur: 'کے', roman: 'ke', en: 'of (plural / before لیے)', ex: 'بچوں کے لیے', exEn: 'for the children' },
    { ur: 'پر', roman: 'par', en: 'on / at', ex: 'میز پر کتاب ہے۔', exEn: 'The book is on the table.' },
    { ur: 'تک', roman: 'tak', en: 'until', ex: 'شام تک انتظار کریں۔', exEn: 'Wait until evening.' },
    { ur: 'بھی', roman: 'bhi', en: 'also / too', ex: 'میں بھی آؤں گا۔', exEn: 'I will come too.' },
    { ur: 'ہی', roman: 'hi', en: 'only / right', ex: 'یہی بات ہے۔', exEn: 'That is the exact point.' },
    { ur: 'تو', roman: 'to', en: 'then / of course', ex: 'آپ تو جانتے ہیں۔', exEn: 'You already know.' }
  ];

  const WORD_FAMILIES = [
    { label: 'Good', forms: [{ ur: 'اچھا', r: 'achha', tag: 'one (m)' }, { ur: 'اچھی', r: 'achhi', tag: 'one (f)' }, { ur: 'اچھے', r: 'achhe', tag: 'many / polite' }] },
    { label: 'Big', forms: [{ ur: 'بڑا', r: 'bara', tag: 'one (m)' }, { ur: 'بڑی', r: 'bari', tag: 'one (f)' }, { ur: 'بڑے', r: 'bare', tag: 'many / polite' }] },
    { label: 'Small', forms: [{ ur: 'چھوٹا', r: 'chhota', tag: 'one (m)' }, { ur: 'چھوٹی', r: 'chhoti', tag: 'one (f)' }, { ur: 'چھوٹے', r: 'chhote', tag: 'many / polite' }] },
    { label: 'New', forms: [{ ur: 'نیا', r: 'naya', tag: 'one (m)' }, { ur: 'نئی', r: 'nayi', tag: 'one (f)' }, { ur: 'نئے', r: 'naye', tag: 'many / polite' }] },
    { label: 'My', forms: [{ ur: 'میرا', r: 'mera', tag: 'one (m)' }, { ur: 'میری', r: 'meri', tag: 'one (f)' }, { ur: 'میرے', r: 'mere', tag: 'many / polite' }] },
    { label: 'Own', forms: [{ ur: 'اپنا', r: 'apna', tag: 'one (m)' }, { ur: 'اپنی', r: 'apni', tag: 'one (f)' }, { ur: 'اپنے', r: 'apne', tag: 'many / polite' }] },
    { label: 'Came (آنا)', forms: [{ ur: 'آیا', r: 'aaya', tag: 'he' }, { ur: 'آئی', r: 'aayi', tag: 'she' }, { ur: 'آئے', r: 'aaye', tag: 'they/you' }, { ur: 'آئیں', r: 'aayein', tag: 'please come' }] },
    { label: 'Went (جانا)', forms: [{ ur: 'گیا', r: 'gaya', tag: 'he' }, { ur: 'گئی', r: 'gayi', tag: 'she' }, { ur: 'گئے', r: 'gaye', tag: 'they/you' }, { ur: 'گئیں', r: 'gayein', tag: 'they (f)' }] },
    { label: 'Prayer (دعا)', forms: [{ ur: 'دعا', r: 'dua', tag: 'one' }, { ur: 'دعائیں', r: 'duaayein', tag: 'prayers' }, { ur: 'دعاؤں', r: 'duaaon', tag: 'of prayers' }] }
  ];

  // Common Phone-Typing Slips (Wrong vs Right)
  const COMMON_SLIPS = [
    { wrong: 'نہی', right: 'نہیں', roman: 'nahin', en: 'no / not', why: 'Don’t drop the final nose-N (ں).' },
    { wrong: 'گئ', right: 'گئی', roman: 'gayi', en: 'went (fem.)', why: 'Always finish with full ی after ئ.' },
    { wrong: 'دعایں', right: 'دعائیں', roman: 'duaayein', en: 'prayers', why: 'Needs Hamza (ئ) before ی + ں.' },
    { wrong: 'دعاوں', right: 'دعاؤں', roman: 'duaaon', en: 'of prayers', why: 'Use ؤ (waaw with hamza), not plain و.' },
    { wrong: 'ھم', right: 'ہم', roman: 'hum', en: 'we', why: 'Never start a word with breath ھ - use ہ.' },
    { wrong: 'ھمیشہ', right: 'ہمیشہ', roman: 'hamesha', en: 'always', why: 'Starts and ends with normal ہ.' },
    { wrong: 'هے', right: 'ہے', roman: 'hai', en: 'is', why: 'Use Urdu Gol Haa (ہ), not Arabic ه.' },
    { wrong: 'هیں', right: 'ہیں', roman: 'hain', en: 'are', why: 'Use Urdu ہ + ی + ں.' },
    { wrong: 'هو', right: 'ہو', roman: 'ho', en: 'be / are', why: 'Use Urdu ہ, not Arabic ه.' },
    { wrong: 'هوگا', right: 'ہوگا', roman: 'hoga', en: 'will be', why: 'Use Urdu ہ at the start.' },
    { wrong: 'هی', right: 'ہی', roman: 'hi', en: 'only / exact', why: 'Use Urdu ہ + ی.' },
    { wrong: 'بهی', right: 'بھی', roman: 'bhi', en: 'also', why: 'Breath sound "bh" needs Do Chashmi ھ, not normal/Arabic ہ/ه.' },
    { wrong: 'کہانا', right: 'کھانا', roman: 'khaana', en: 'food / eat', why: '"kh" is a breath pair (ک + ھ), not ک + ہ.' },
    { wrong: 'گہر', right: 'گھر', roman: 'ghar', en: 'home', why: '"gh" is a breath pair (گ + ھ), not گ + ہ.' },
    { wrong: 'لیۓ', right: 'لیے', roman: 'liye', en: 'for', why: 'Clean modern Urdu writes لیے without extra hamza.' },
    { wrong: 'دیۓ', right: 'دیے', roman: 'diye', en: 'gave', why: 'Clean modern Urdu writes دیے without extra hamza.' },
    { wrong: 'گیے', right: 'گئے', roman: 'gaye', en: 'went (plural)', why: 'Use Hamza (ئ) + ے -> گئے.' },
    { wrong: 'آیں', right: 'آئیں', roman: 'aayein', en: 'please come', why: 'Needs Hamza (ئ) before ی + ں.' },
    { wrong: 'لوگون', right: 'لوگوں', roman: 'logon', en: 'people', why: 'Plural ending uses dotless ں, not ن.' },
    { wrong: 'میں ہون', right: 'میں ہوں', roman: 'main hoon', en: 'I am', why: 'ہوں always ends with dotless ں.' }
  ];

  // Guided Tracing Letters (SVG path strokes in 0..200 viewBox for clean, validated tracing)
  const TRACE_LETTERS = [
    { ch: 'ا', name: 'Alif', hint: 'One clean stroke straight down from top to bottom.', strokes: [{ d: 'M 100 32 L 100 168', start: [100, 32], end: [100, 168] }] },
    { ch: 'آ', name: 'Alif Madd', hint: 'Stroke 1: straight down. Stroke 2: gentle wave across the top (right to left).', strokes: [{ d: 'M 100 58 L 100 172', start: [100, 58], end: [100, 172] }, { d: 'M 142 36 Q 118 22 100 34 T 58 34', start: [142, 36], end: [58, 34] }] },
    { ch: 'ن', name: 'Noon (Normal N)', hint: 'Round bowl from right to left, then one clear dot inside.', strokes: [{ d: 'M 146 66 C 154 146, 52 156, 50 76', start: [146, 66], end: [50, 76] }, { d: 'M 100 78 L 100 88', start: [100, 78], end: [100, 88] }] },
    { ch: 'ں', name: 'Noon Ghunna (Nose-N)', hint: 'Same deep bowl as Noon - leave it completely empty (no dot!).', strokes: [{ d: 'M 148 64 C 156 150, 50 158, 48 74', start: [148, 64], end: [48, 74] }] },
    { ch: 'ی', name: 'Choti Ye ("ee")', hint: 'Small S-curve neck on the right dipping into a deep round bowl.', strokes: [{ d: 'M 144 58 C 118 52, 114 82, 134 94 C 156 112, 128 162, 76 152 C 48 146, 44 114, 54 92', start: [144, 58], end: [54, 92] }] },
    { ch: 'ے', name: 'Bari Ye ("ay")', hint: 'Short neck on the right, then glide smoothly straight to the left.', strokes: [{ d: 'M 142 64 C 122 64, 120 88, 136 98 L 42 126 L 154 126', start: [142, 64], end: [154, 126] }] },
    { ch: 'ہ', name: 'Gol Haa (Normal H)', hint: 'One neat teardrop loop starting at the top.', strokes: [{ d: 'M 100 54 C 142 68, 140 138, 100 144 C 60 138, 58 68, 100 54', start: [100, 54], end: [100, 54] }] },
    { ch: 'ھ', name: 'Do Chashmi Haa (Breath)', hint: 'A figure-8 "two-eyes" butterfly loop - joins right after a consonant.', strokes: [{ d: 'M 100 98 C 138 56, 162 122, 100 112 C 38 122, 62 56, 100 98', start: [100, 98], end: [100, 98] }] },
    { ch: 'و', name: 'Waaw', hint: 'Small closed head on the upper right, then slide gently down to the left.', strokes: [{ d: 'M 122 72 C 138 52, 104 46, 98 68 C 94 86, 122 88, 124 72 C 128 118, 96 150, 58 158', start: [122, 72], end: [58, 158] }] },
    { ch: 'ء', name: 'Hamza', hint: 'Tiny "c" hook curving right-to-left, then a small flick back right.', strokes: [{ d: 'M 124 68 C 88 52, 72 86, 102 98 L 128 106 L 76 132', start: [124, 68], end: [76, 132] }] },
    { ch: 'ب', name: 'Be (Boat Base)', hint: 'Wide shallow boat from right to left, with 1 dot underneath.', strokes: [{ d: 'M 164 82 C 158 124, 52 124, 38 86', start: [164, 82], end: [38, 86] }, { d: 'M 100 140 L 100 150', start: [100, 140], end: [100, 150] }] },
    { ch: 'د', name: 'Daal (Break-after)', hint: 'Gentle angled curve from top-right to bottom-left.', strokes: [{ d: 'M 118 58 C 138 92, 134 128, 72 138', start: [118, 58], end: [72, 138] }] }
  ];

  window.URDU_CORE = {
    NON_CONNECTORS,
    CONFUSING_LESSONS,
    ALPHABET_FAMILIES,
    JOINER_DEMOS,
    COMBINATION_GROUPS,
    GLUE_WORDS,
    WORD_FAMILIES,
    COMMON_SLIPS,
    TRACE_LETTERS
  };
})();

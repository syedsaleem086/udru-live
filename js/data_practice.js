/* Aasaan Urdu - Practice, Reading, Vocabulary, Quizzes & 30-Day Plan */
(function () {
  'use strict';

  const VOCAB_CATEGORIES = [
    {
      id: 'messages',
      title: 'Daily Messages',
      urdu: 'پیغامات',
      words: [
        { ur: 'خیریت', roman: 'khairiyat', en: 'well-being', ex: 'سب خیریت ہے۔', exEn: 'Everything is well.' },
        { ur: 'درخواست', roman: 'darkhwast', en: 'request', ex: 'دعا کی درخواست ہے۔', exEn: 'I request your prayers.' },
        { ur: 'پیغام', roman: 'paighaam', en: 'message', ex: 'آپ کا پیغام ملا۔', exEn: 'I received your message.' },
        { ur: 'جواب', roman: 'jawaab', en: 'reply / answer', ex: 'جلد جواب دیں۔', exEn: 'Please reply soon.' },
        { ur: 'اطلاع', roman: 'ittilaa', en: 'information / notice', ex: 'اطلاع کا شکریہ۔', exEn: 'Thank you for letting me know.' },
        { ur: 'ملاقات', roman: 'mulaaqaat', en: 'meeting', ex: 'کل ملاقات ہوگی۔', exEn: 'We will meet tomorrow.' },
        { ur: 'فرمائیں', roman: 'farmaayein', en: 'please say / do', ex: 'دعا فرمائیں۔', exEn: 'Please make dua.' },
        { ur: 'شکریہ', roman: 'shukriya', en: 'thank you', ex: 'آپ کا بہت شکریہ۔', exEn: 'Thank you very much.' },
        { ur: 'معذرت', roman: 'maazirat', en: 'apology / sorry', ex: 'دیر سے جواب کی معذرت۔', exEn: 'Sorry for the late reply.' },
        { ur: 'ضرورت', roman: 'zaroorat', en: 'need', ex: 'دعاؤں کی بہت ضرورت ہے۔', exEn: 'Prayers are greatly needed.' }
      ]
    },
    {
      id: 'religious',
      title: 'Islamic & Duas',
      urdu: 'دینی الفاظ',
      words: [
        { ur: 'الحمدللہ', roman: 'Alhamdulillah', en: 'All praise is for Allah', ex: 'الحمدللہ میں ٹھیک ہوں۔', exEn: 'Alhamdulillah I am fine.' },
        { ur: 'ان شاء اللہ', roman: 'InshaAllah', en: 'If Allah wills', ex: 'ان شاء اللہ کل ملیں گے۔', exEn: 'InshaAllah we will meet tomorrow.' },
        { ur: 'ما شاء اللہ', roman: 'MashaAllah', en: 'As Allah has willed', ex: 'ما شاء اللہ بہت اچھا ہے۔', exEn: 'MashaAllah it is very good.' },
        { ur: 'جزاک اللہ', roman: 'JazakAllah', en: 'May Allah reward you', ex: 'جزاک اللہ خیراً۔', exEn: 'May Allah reward you with good.' },
        { ur: 'اللہ تعالیٰ', roman: 'Allah Ta’ala', en: 'Allah Almighty', ex: 'اللہ تعالیٰ برکت عطا فرمائے۔', exEn: 'May Allah Almighty grant blessings.' },
        { ur: 'رحمت', roman: 'rahmat', en: 'mercy', ex: 'اللہ کی رحمت بہت بڑی ہے۔', exEn: 'Allah’s mercy is vast.' },
        { ur: 'برکت', roman: 'barkat', en: 'blessing', ex: 'وقت میں برکت ہو۔', exEn: 'May there be blessing in time.' },
        { ur: 'مغفرت', roman: 'maghfirat', en: 'forgiveness', ex: 'اللہ مغفرت فرمائے۔', exEn: 'May Allah forgive.' },
        { ur: 'ہدایت', roman: 'hidaayat', en: 'guidance', ex: 'ہم سب کو ہدایت نصیب ہو۔', exEn: 'May we all receive guidance.' },
        { ur: 'توفیق', roman: 'taufeeq', en: 'divine ability to do good', ex: 'عمل کی توفیق عطا فرمائے۔', exEn: 'Grant the ability to act upon it.' },
        { ur: 'عبادت', roman: 'ibaadat', en: 'worship', ex: 'نماز بہترین عبادت ہے۔', exEn: 'Salah is the best worship.' },
        { ur: 'دعائیں', roman: 'duaayein', en: 'prayers', ex: 'میری دعائیں آپ کے ساتھ ہیں۔', exEn: 'My prayers are with you.' },
        { ur: 'آخرت', roman: 'aakhirat', en: 'the Hereafter', ex: 'دنیا اور آخرت کی کامیابی۔', exEn: 'Success in this world and the Hereafter.' },
        { ur: 'ایمان', roman: 'imaan', en: 'faith', ex: 'ایمان کی سلامتی۔', exEn: 'Safety of faith.' },
        { ur: 'تقویٰ', roman: 'taqwa', en: 'God-consciousness', ex: 'تقویٰ اور اخلاص ضروری ہے۔', exEn: 'Taqwa and sincerity are essential.' },
        { ur: 'اخلاص', roman: 'ikhlaas', en: 'sincerity', ex: 'ہر کام اخلاص سے کریں۔', exEn: 'Do every deed with sincerity.' }
      ]
    },
    {
      id: 'family',
      title: 'Family',
      urdu: 'خاندان',
      words: [
        { ur: 'والدین', roman: 'waalidain', en: 'parents', ex: 'والدین کی خدمت کریں۔', exEn: 'Serve your parents.' },
        { ur: 'ماں', roman: 'maan', en: 'mother', ex: 'ماں کی دعا قبول ہوتی ہے۔', exEn: 'A mother’s prayer is accepted.' },
        { ur: 'اہلیہ', roman: 'ahliya', en: 'wife', ex: 'میری اہلیہ کا امتحان ہے۔', exEn: 'My wife has an exam.' },
        { ur: 'بچے', roman: 'bachhe', en: 'children', ex: 'بچے اسکول گئے ہیں۔', exEn: 'The children have gone to school.' },
        { ur: 'بیٹی', roman: 'beti', en: 'daughter', ex: 'میری بیٹی پڑھ رہی ہے۔', exEn: 'My daughter is studying.' },
        { ur: 'بیٹا', roman: 'beta', en: 'son', ex: 'بیٹا گھر آ گیا۔', exEn: 'The son has come home.' },
        { ur: 'بھائی', roman: 'bhai', en: 'brother', ex: 'میرے بھائی خیریت سے ہیں۔', exEn: 'My brothers are well.' },
        { ur: 'بہن', roman: 'behan', en: 'sister', ex: 'میری بہن لاہور میں ہیں۔', exEn: 'My sister is in Lahore.' }
      ]
    },
    {
      id: 'daily',
      title: 'Daily Life',
      urdu: 'روزمرہ',
      words: [
        { ur: 'گھر', roman: 'ghar', en: 'home', ex: 'میں گھر میں ہوں۔', exEn: 'I am at home.' },
        { ur: 'کھانا', roman: 'khaana', en: 'food / meal', ex: 'کھانا تیار ہے۔', exEn: 'Food is ready.' },
        { ur: 'پانی', roman: 'paani', en: 'water', ex: 'ٹھنڈا پانی دیں۔', exEn: 'Please give cold water.' },
        { ur: 'وقت', roman: 'waqt', en: 'time', ex: 'وقت بہت قیمتی ہے۔', exEn: 'Time is very precious.' },
        { ur: 'آج', roman: 'aaj', en: 'today', ex: 'آج موسم اچھا ہے۔', exEn: 'The weather is nice today.' },
        { ur: 'کل', roman: 'kal', en: 'tomorrow / yesterday', ex: 'کل صبح بات ہوگی۔', exEn: 'We will talk tomorrow morning.' },
        { ur: 'صبح', roman: 'subah', en: 'morning', ex: 'صبح بخیر۔', exEn: 'Good morning.' },
        { ur: 'شام', roman: 'shaam', en: 'evening', ex: 'شام تک گھر آ جاؤں گا۔', exEn: 'I will be home by evening.' },
        { ur: 'راستہ', roman: 'raasta', en: 'way / road', ex: 'یہ راستہ آسان ہے۔', exEn: 'This way is easy.' },
        { ur: 'گاڑی', roman: 'gaari', en: 'car / vehicle', ex: 'بڑی گاڑی باہر ہے۔', exEn: 'The big car is outside.' }
      ]
    },
    {
      id: 'study_work',
      title: 'Study & Work',
      urdu: 'تعلیم و کام',
      words: [
        { ur: 'تعلیم', roman: 'taaleem', en: 'education', ex: 'تعلیم حاصل کرنا ضروری ہے۔', exEn: 'Getting an education is important.' },
        { ur: 'امتحان', roman: 'imtihaan', en: 'exam / test', ex: 'امتحان شروع ہو رہا ہے۔', exEn: 'The exam is starting.' },
        { ur: 'کامیابی', roman: 'kaamyaabi', en: 'success', ex: 'اللہ کامیابی عطا فرمائے۔', exEn: 'May Allah grant success.' },
        { ur: 'نتیجہ', roman: 'nateeja', en: 'result', ex: 'نتیجہ بہت اچھا آیا۔', exEn: 'The result came out very well.' },
        { ur: 'تیاری', roman: 'tayyaari', en: 'preparation', ex: 'امتحان کی تیاری مکمل ہے۔', exEn: 'Exam preparation is complete.' },
        { ur: 'دفتر', roman: 'daftar', en: 'office', ex: 'میں دفتر جا رہا ہوں۔', exEn: 'I am going to the office.' },
        { ur: 'مسئلہ', roman: 'masla', en: 'issue / problem', ex: 'کوئی مسئلہ نہیں ہے۔', exEn: 'There is no problem.' },
        { ur: 'فیصلہ', roman: 'faisla', en: 'decision', ex: 'یہ اچھا فیصلہ ہے۔', exEn: 'This is a good decision.' }
      ]
    },
    {
      id: 'feelings',
      title: 'Feelings & Heart',
      urdu: 'احساسات',
      words: [
        { ur: 'خوشی', roman: 'khushi', en: 'happiness', ex: 'سن کر بہت خوشی ہوئی۔', exEn: 'So happy to hear that.' },
        { ur: 'محبت', roman: 'mohabbat', en: 'love', ex: 'سب سے محبت سے پیش آئیں۔', exEn: 'Treat everyone with love.' },
        { ur: 'امید', roman: 'umeed', en: 'hope', ex: 'امید ہے آپ خیریت سے ہوں گے۔', exEn: 'Hope you are doing well.' },
        { ur: 'پریشانی', roman: 'pareshaani', en: 'worry', ex: 'پریشانی کی کوئی بات نہیں۔', exEn: 'Nothing to worry about.' },
        { ur: 'اطمینان', roman: 'itminaan', en: 'peace of mind', ex: 'دل کو اطمینان ملا۔', exEn: 'The heart found peace.' },
        { ur: 'ہمت', roman: 'himmat', en: 'courage', ex: 'ہمت اور صبر سے کام لیں۔', exEn: 'Act with courage and patience.' },
        { ur: 'یقین', roman: 'yaqeen', en: 'certainty / trust', ex: 'مجھے اللہ پر پورا یقین ہے۔', exEn: 'I have complete trust in Allah.' },
        { ur: 'صبر', roman: 'sabr', en: 'patience', ex: 'صبر کا پھل میٹھا ہوتا ہے۔', exEn: 'Patience bears sweet fruit.' }
      ]
    },
    {
      id: 'verbs',
      title: 'Everyday Actions',
      urdu: 'عام افعال',
      words: [
        { ur: 'کرنا', roman: 'karna', en: 'to do', ex: 'اپنا کام وقت پر کرنا۔', exEn: 'Do your work on time.' },
        { ur: 'ہونا', roman: 'hona', en: 'to be / happen', ex: 'سب بہتر ہوگا۔', exEn: 'Everything will be better.' },
        { ur: 'آنا', roman: 'aana', en: 'to come', ex: 'جلد گھر آنا۔', exEn: 'Come home soon.' },
        { ur: 'جانا', roman: 'jaana', en: 'to go', ex: 'مجھے بازار جانا ہے۔', exEn: 'I need to go to the market.' },
        { ur: 'پڑھنا', roman: 'parhna', en: 'to read / study', ex: 'روز دس منٹ اردو پڑھنا۔', exEn: 'Read Urdu for 10 minutes daily.' },
        { ur: 'لکھنا', roman: 'likhna', en: 'to write', ex: 'اب اردو لکھنا آسان ہے۔', exEn: 'Writing Urdu is easy now.' },
        { ur: 'سمجھنا', roman: 'samajhna', en: 'to understand', ex: 'بات کو اچھی طرح سمجھنا۔', exEn: 'Understand the point well.' },
        { ur: 'دینا', roman: 'dena', en: 'to give', ex: 'دعاؤں میں یاد رکھنا۔', exEn: 'Remember in your prayers.' }
      ]
    }
  ];

  // Graded Reading Passages (Read Aloud First -> Word Groups -> Tap Any Word -> Audio -> Guide)
  const READING_PASSAGES = [
    {
      id: 'p1',
      level: 'Easy',
      title: 'Greeting & Checking In',
      ur: 'السلام علیکم! آپ کیسے ہیں؟ الحمدللہ میں بالکل ٹھیک ہوں۔',
      roman: 'Assalamu Alaikum! Aap kaise hain? Alhamdulillah main bilkul theek hoon.',
      en: 'Peace be upon you! How are you? Alhamdulillah, I am completely fine.',
      tip: 'Spot the endings: کیسے (ے), ہیں (ں), میں (ں), ٹھیک (ٹھ breath pair), ہوں (ں).',
      chunks: [
        { ur: 'السلام علیکم!', roman: 'Assalamu Alaikum!', en: 'Peace be upon you!' },
        { ur: 'آپ کیسے ہیں؟', roman: 'Aap kaise hain?', en: 'How are you?' },
        { ur: 'الحمدللہ', roman: 'Alhamdulillah', en: 'All praise to Allah' },
        { ur: 'میں بالکل ٹھیک ہوں۔', roman: 'main bilkul theek hoon.', en: 'I am completely fine.' }
      ],
      words: [
        { ur: 'آپ', r: 'aap', e: 'you (polite)' },
        { ur: 'کیسے', r: 'kaise', e: 'how (ے)' },
        { ur: 'ہیں', r: 'hain', e: 'are (ں)' },
        { ur: 'الحمدللہ', r: 'Alhamdulillah', e: 'Praise be to Allah' },
        { ur: 'میں', r: 'main', e: 'I (ں)' },
        { ur: 'بالکل', r: 'bilkul', e: 'completely' },
        { ur: 'ٹھیک', r: 'theek', e: 'fine (ٹھ)' },
        { ur: 'ہوں', r: 'hoon', e: 'am (ں)' }
      ]
    },
    {
      id: 'p2',
      level: 'Easy',
      title: 'Everything Is Well',
      ur: 'الحمدللہ، اللہ تعالیٰ کے فضل سے سب خیریت ہے۔',
      roman: 'Alhamdulillah, Allah Ta’ala ke fazl se sab khairiyat hai.',
      en: 'Alhamdulillah, by the grace of Allah Almighty, everything is fine.',
      tip: 'Read in 4 smooth chunks instead of stopping at single letters.',
      chunks: [
        { ur: 'الحمدللہ،', roman: 'Alhamdulillah,', en: 'All praise to Allah,' },
        { ur: 'اللہ تعالیٰ', roman: 'Allah Ta’ala', en: 'Allah Almighty' },
        { ur: 'کے فضل سے', roman: 'ke fazl se', en: 'by the grace of' },
        { ur: 'سب خیریت ہے۔', roman: 'sab khairiyat hai.', en: 'everything is fine.' }
      ],
      words: [
        { ur: 'اللہ تعالیٰ', r: 'Allah Ta’ala', e: 'Allah Almighty' },
        { ur: 'کے', r: 'ke', e: 'of (ے)' },
        { ur: 'فضل', r: 'fazl', e: 'grace / bounty' },
        { ur: 'سے', r: 'se', e: 'by / from (ے)' },
        { ur: 'سب', r: 'sab', e: 'everything / all' },
        { ur: 'خیریت', r: 'khairiyat', e: 'well-being' },
        { ur: 'ہے', r: 'hai', e: 'is' }
      ]
    },
    {
      id: 'p3',
      level: 'Easy',
      title: 'Quick Home Message',
      ur: 'میں گھر میں ہوں۔ کھانا تیار ہے، آپ جلد آ جائیں۔',
      roman: 'Main ghar mein hoon. Khaana tayyaar hai, aap jald aa jaayein.',
      en: 'I am at home. Food is ready, please come soon.',
      tip: 'Compare میں (I) and میں (in) - exact same spelling! Watch breath pairs گھر (گھ) and کھانا (کھ).',
      chunks: [
        { ur: 'میں گھر میں ہوں۔', roman: 'Main ghar mein hoon.', en: 'I am at home.' },
        { ur: 'کھانا تیار ہے،', roman: 'Khaana tayyaar hai,', en: 'Food is ready,' },
        { ur: 'آپ جلد آ جائیں۔', roman: 'aap jald aa jaayein.', en: 'please come soon.' }
      ],
      words: [
        { ur: 'گھر', r: 'ghar', e: 'home (گھ)' },
        { ur: 'کھانا', r: 'khaana', e: 'food (کھ)' },
        { ur: 'تیار', r: 'tayyaar', e: 'ready' },
        { ur: 'جلد', r: 'jald', e: 'soon' },
        { ur: 'آ جائیں', r: 'aa jaayein', e: 'please come (ئ + ں)' }
      ]
    },
    {
      id: 'p4',
      level: 'Medium',
      title: 'Asking for Prayers (Exam)',
      ur: 'حضرت، میری اہلیہ کا امتحان شروع ہو رہا ہے۔ دعا کی درخواست ہے۔',
      roman: 'Hazrat, meri ahliya ka imtihaan shuru ho raha hai. Dua ki darkhwast hai.',
      en: 'Respected sir, my wife’s exam is starting. I kindly request your prayers.',
      tip: 'Look at میری (ی), اہلیہ (ہ), شروع (ع), ہو (ہ), and درخواست (silent و).',
      chunks: [
        { ur: 'حضرت،', roman: 'Hazrat,', en: 'Respected sir,' },
        { ur: 'میری اہلیہ کا', roman: 'meri ahliya ka', en: 'my wife’s' },
        { ur: 'امتحان شروع ہو رہا ہے۔', roman: 'imtihaan shuru ho raha hai.', en: 'exam is starting.' },
        { ur: 'دعا کی درخواست ہے۔', roman: 'Dua ki darkhwast hai.', en: 'Prayers are requested.' }
      ],
      words: [
        { ur: 'حضرت', r: 'Hazrat', e: 'respected elder/teacher' },
        { ur: 'اہلیہ', r: 'ahliya', e: 'wife' },
        { ur: 'امتحان', r: 'imtihaan', e: 'exam' },
        { ur: 'شروع', r: 'shuru', e: 'start' },
        { ur: 'دعا', r: 'dua', e: 'prayer' },
        { ur: 'درخواست', r: 'darkhwast', e: 'request' }
      ]
    },
    {
      id: 'p5',
      level: 'Medium',
      title: 'Warm Reply & Good News',
      ur: 'ما شاء اللہ، یہ سن کر بہت خوشی ہوئی۔ اللہ تعالیٰ کامیابی عطا فرمائے۔',
      roman: 'MashaAllah, yeh sun kar bahut khushi huyi. Allah Ta’ala kaamyaabi ataa farmaaye.',
      en: 'MashaAllah, I am so happy to hear this. May Allah Almighty grant success.',
      tip: 'Notice ہوئی (ئ + ی), خوشی (silent و + ی), and فرمائے (ئ + ے).',
      chunks: [
        { ur: 'ما شاء اللہ،', roman: 'MashaAllah,', en: 'MashaAllah,' },
        { ur: 'یہ سن کر', roman: 'yeh sun kar', en: 'hearing this' },
        { ur: 'بہت خوشی ہوئی۔', roman: 'bahut khushi huyi.', en: 'brought great joy.' },
        { ur: 'اللہ تعالیٰ کامیابی عطا فرمائے۔', roman: 'Allah Ta’ala kaamyaabi ataa farmaaye.', en: 'May Allah grant success.' }
      ],
      words: [
        { ur: 'سن کر', r: 'sun kar', e: 'on hearing' },
        { ur: 'بہت', r: 'bahut', e: 'very / much' },
        { ur: 'خوشی', r: 'khushi', e: 'happiness' },
        { ur: 'ہوئی', r: 'huyi', e: 'happened (fem.)' },
        { ur: 'کامیابی', r: 'kaamyaabi', e: 'success' },
        { ur: 'عطا فرمائے', r: 'ataa farmaaye', e: 'may He grant' }
      ]
    },
    {
      id: 'p6',
      level: 'Medium',
      title: 'Running Late - Polite Update',
      ur: 'معذرت، راستے میں تھوڑی دیر ہو گئی۔ ان شاء اللہ دس منٹ تک پہنچ جاؤں گا۔',
      roman: 'Maazirat, raaste mein thori dair ho gayi. InshaAllah das minute tak pahunch jaaon ga.',
      en: 'Sorry, there was a slight delay on the way. InshaAllah I will arrive within ten minutes.',
      tip: 'Notice راستے (ے), تھوڑی (تھ + ڑ + ی), گئی (ئ + ی), and جاؤں (ؤ + ں).',
      chunks: [
        { ur: 'معذرت،', roman: 'Maazirat,', en: 'Apologies,' },
        { ur: 'راستے میں تھوڑی دیر ہو گئی۔', roman: 'raaste mein thori dair ho gayi.', en: 'there was a small delay on the way.' },
        { ur: 'ان شاء اللہ', roman: 'InshaAllah', en: 'If Allah wills' },
        { ur: 'دس منٹ تک پہنچ جاؤں گا۔', roman: 'das minute tak pahunch jaaon ga.', en: 'I will reach within ten minutes.' }
      ],
      words: [
        { ur: 'معذرت', r: 'maazirat', e: 'apology' },
        { ur: 'راستے', r: 'raaste', e: 'on the road (ے)' },
        { ur: 'تھوڑی', r: 'thori', e: 'a little (تھ)' },
        { ur: 'دیر', r: 'dair', e: 'delay / late' },
        { ur: 'ہو گئی', r: 'ho gayi', e: 'happened (گئی)' },
        { ur: 'پہنچ جاؤں گا', r: 'pahunch jaaon ga', e: 'will arrive (ؤ + ں)' }
      ]
    },
    {
      id: 'p7',
      level: 'Paragraph',
      title: 'Heartfelt Dua Message',
      ur: 'حضرت، آپ کی دعاؤں کی بہت ضرورت ہے۔ اللہ تعالیٰ ہم سب کو دین کی صحیح سمجھ اور عمل کرنے کی توفیق عطا فرمائے۔',
      roman: 'Hazrat, aap ki duaaon ki bahut zaroorat hai. Allah Ta’ala hum sab ko deen ki sahih samajh aur amal karne ki taufeeq ataa farmaaye.',
      en: 'Respected sir, your prayers are greatly needed. May Allah Almighty grant us all true understanding of the faith and the ability to practice it.',
      tip: 'Practice reading this in 5 clean groups - notice دعاؤں (ؤ+ں), ضرورت (ض), صحیح (ص+ح), سمجھ (جھ), and توفیق (ق).',
      chunks: [
        { ur: 'حضرت، آپ کی', roman: 'Hazrat, aap ki', en: 'Respected sir, your' },
        { ur: 'دعاؤں کی بہت ضرورت ہے۔', roman: 'duaaon ki bahut zaroorat hai.', en: 'prayers are greatly needed.' },
        { ur: 'اللہ تعالیٰ ہم سب کو', roman: 'Allah Ta’ala hum sab ko', en: 'May Allah grant us all' },
        { ur: 'دین کی صحیح سمجھ', roman: 'deen ki sahih samajh', en: 'true understanding of faith' },
        { ur: 'اور عمل کرنے کی توفیق عطا فرمائے۔', roman: 'aur amal karne ki taufeeq ataa farmaaye.', en: 'and ability to act upon it.' }
      ],
      words: [
        { ur: 'دعاؤں', r: 'duaaon', e: 'of prayers (ؤ+ں)' },
        { ur: 'ضرورت', r: 'zaroorat', e: 'need (ض)' },
        { ur: 'صحیح', r: 'sahih', e: 'true / correct (ص+ح)' },
        { ur: 'سمجھ', r: 'samajh', e: 'understanding (جھ)' },
        { ur: 'عمل', r: 'amal', e: 'action / practice' },
        { ur: 'توفیق', r: 'taufeeq', e: 'divine enabling' }
      ]
    },
    {
      id: 'p8',
      level: 'Paragraph',
      title: 'Building a Daily Urdu Habit',
      ur: 'اگر ہم روزانہ صرف پندرہ منٹ اردو پڑھیں اور فون پر چند جملے خود لکھیں، تو ایک مہینے میں ہماری اردو بہت بہتر ہو جائے گی۔',
      roman: 'Agar hum rozaana sirf pandrah minute Urdu parhein aur phone par chand jumle khud likhein, to ek maheene mein hamaari Urdu bahut behtar ho jaaye gi.',
      en: 'If we read Urdu for just fifteen minutes every day and type a few sentences ourselves on the phone, in one month our Urdu will become much better.',
      tip: 'Spot the natural flow: پڑھیں (ڑھ + ں), لکھیں (کھ + ں), ہماری (ہ + ی), بہتر (ہ), ہو جائے گی (ئ + ے).',
      chunks: [
        { ur: 'اگر ہم روزانہ', roman: 'Agar hum rozaana', en: 'If we daily' },
        { ur: 'صرف پندرہ منٹ اردو پڑھیں', roman: 'sirf pandrah minute Urdu parhein', en: 'read Urdu for just 15 minutes' },
        { ur: 'اور فون پر چند جملے خود لکھیں،', roman: 'aur phone par chand jumle khud likhein,', en: 'and write a few sentences ourselves on phone,' },
        { ur: 'تو ایک مہینے میں', roman: 'to ek maheene mein', en: 'then in one month' },
        { ur: 'ہماری اردو بہت بہتر ہو جائے گی۔', roman: 'hamaari Urdu bahut behtar ho jaaye gi.', en: 'our Urdu will become much better.' }
      ],
      words: [
        { ur: 'روزانہ', r: 'rozaana', e: 'daily' },
        { ur: 'صرف', r: 'sirf', e: 'only (ص)' },
        { ur: 'پڑھیں', r: 'parhein', e: 'read (ڑھ + ں)' },
        { ur: 'جملے', r: 'jumle', e: 'sentences (ے)' },
        { ur: 'لکھیں', r: 'likhein', e: 'write (کھ + ں)' },
        { ur: 'بہتر', r: 'behtar', e: 'better' }
      ]
    }
  ];

  // Spelling Quiz (starts with the exact 8 from the brief + 12 extra real-world items)
  const SPELLING_QUIZ = [
    { q: 'Which is the right spelling of "I am"?', options: ['میں ھوں', 'میں ہوں', 'میں ہون'], answer: 1, why: 'Use normal ہ (not ھ) and dotless ں at the end: میں ہوں.' },
    { q: 'Which is right for "My book"?', options: ['میرا کتاب', 'میری کتاب', 'میرے کتاب'], answer: 1, why: 'کتاب takes the feminine "ee" form: میری کتاب.' },
    { q: 'Which is the right spelling of "Prayers"?', options: ['دعایں', 'دعائیں', 'دعائین'], answer: 1, why: 'دعائیں uses Hamza (ئ) and ends with dotless ں.' },
    { q: 'Which is right for "How are you?" (respectful)?', options: ['آپ کیسے ہیں؟', 'آپ کیسی ہے؟', 'آپ کیسا ہوں؟'], answer: 0, why: 'Polite آپ pairs with کیسے (ے) and ہیں (ں).' },
    { q: 'Which is the right spelling of "went" (female)?', options: ['گیا', 'گئے', 'گئی'], answer: 2, why: 'Feminine past of جانا is گئی (ئ + ی).' },
    { q: 'Which is right for "People" (logon)?', options: ['لوگوں', 'لوگون', 'لوگوںں'], answer: 0, why: 'Plural -on endings always use one dotless ں: لوگوں.' },
    { q: 'Which is the right spelling of "Always"?', options: ['ہمیشہ', 'ھمیشہ', 'ہمیشا'], answer: 0, why: 'ہمیشہ begins and ends with normal ہ.' },
    { q: 'Which is right for "Good people"?', options: ['اچھے لوگ', 'اچھی لوگ', 'اچھا لوگ'], answer: 0, why: 'Plural لوگ takes the "ay" form: اچھے لوگ.' },
    { q: 'Which is the right spelling of "No / not"?', options: ['نہی', 'نہیں', 'نھیں'], answer: 1, why: 'نہیں uses normal ہ (not ھ) and ends with dotless ں.' },
    { q: 'Which is the right spelling of "Food" (khaana)?', options: ['کہانا', 'کھانا', 'خانا'], answer: 1, why: 'Breath "kh" uses Do Chashmi ھ: کھانا.' },
    { q: 'Which is the right spelling of "Home" (ghar)?', options: ['گہر', 'گھر', 'غر'], answer: 1, why: 'Breath "gh" uses Do Chashmi ھ: گھر.' },
    { q: 'Which is right for "Also" (bhi)?', options: ['بهی', 'بھی', 'بی'], answer: 1, why: 'Breath "bh" needs Do Chashmi ھ, not normal/Arabic ہ/ه: بھی.' },
    { q: 'Which is right for "Of prayers" (duaaon)?', options: ['دعاوں', 'دعاؤں', 'دعاؤن'], answer: 1, why: 'Use ؤ (waaw with hamza) + dotless ں: دعاؤں.' },
    { q: 'Which is right for "We" (hum)?', options: ['ھم', 'ہم', 'حم'], answer: 1, why: 'ہم always starts with normal ہ, never ھ.' },
    { q: 'Which is right for "Please come" (aayein)?', options: ['آیں', 'آئیں', 'آئین'], answer: 1, why: 'آئیں uses آ + ئ + ی + ں.' },
    { q: 'Which is right for "Necessary" (zaroori)?', options: ['زروری', 'ضروری', 'ظروری'], answer: 1, why: 'ضروری and ضرورت are spelled with ض.' },
    { q: 'Which is right for "For" (liye)?', options: ['لیۓ', 'لیے', 'لئے'], answer: 1, why: 'Modern clean Urdu writes لیے.' },
    { q: 'Which is right for "Who" (kaun)?', options: ['کوں', 'کون', 'کوئن'], answer: 1, why: 'Even though it sounds nasal, کون ends in normal ن.' },
    { q: 'Which is right for "Mercy" (rahmat)?', options: ['رحمۃ', 'رحمت', 'رحمط'], answer: 1, why: 'Everyday Urdu writes رحمت with normal ت.' },
    { q: 'Which is right for "Zakat"?', options: ['زکوت', 'زکوٰۃ', 'ذکوۃ'], answer: 1, why: 'زکوٰۃ keeps the classic Round T (ۃ) and standing alif.' }
  ];

  // Audio-First Listening Discrimination Quiz
  const LISTEN_QUIZ = [
    { audioText: 'میں ہوں', roman: 'main hoon', en: 'I am', options: ['میں ہوں', 'میں ہو', 'میں ہون', 'وہ ہیں'], answer: 0 },
    { audioText: 'میری کتاب', roman: 'meri kitaab', en: 'my book', options: ['میرے کتاب', 'میری کتاب', 'میرا کتاب', 'میری بات'], answer: 1 },
    { audioText: 'کھانا', roman: 'khaana', en: 'food', options: ['کہانا', 'گھر', 'کھانا', 'پانی'], answer: 2 },
    { audioText: 'گھر', roman: 'ghar', en: 'home', options: ['گہر', 'گھر', 'کار', 'شہر'], answer: 1 },
    { audioText: 'دعائیں', roman: 'duaayein', en: 'prayers', options: ['دعا', 'دعاؤں', 'دعائیں', 'دعوت'], answer: 2 },
    { audioText: 'آپ کیسے ہیں', roman: 'aap kaise hain', en: 'how are you?', options: ['آپ کیسی ہیں', 'آپ کیسے ہیں', 'آپ کہاں ہیں', 'آپ کون ہیں'], answer: 1 },
    { audioText: 'کہاں', roman: 'kahaan', en: 'where', options: ['یہاں', 'وہاں', 'کہاں', 'جہاں'], answer: 2 },
    { audioText: 'ہمیشہ', roman: 'hamesha', en: 'always', options: ['ہمیشہ', 'ہمارا', 'ہمت', 'ہدایت'], answer: 0 },
    { audioText: 'اچھے لوگ', roman: 'achhe log', en: 'good people', options: ['اچھی بات', 'اچھا دن', 'اچھے لوگ', 'بڑے گھر'], answer: 2 },
    { audioText: 'گئی', roman: 'gayi', en: 'went (fem.)', options: ['گیا', 'گئی', 'گئے', 'آئی'], answer: 1 },
    { audioText: 'ضروری', roman: 'zaroori', en: 'necessary', options: ['زندگی', 'ضروری', 'خوشی', 'تیاری'], answer: 1 },
    { audioText: 'آب', roman: 'aab', en: 'water', options: ['اب', 'آب', 'آج', 'آپ'], answer: 1 },
    { audioText: 'دوست', roman: 'dost', en: 'friend', options: ['دور', 'دوست', 'وقت', 'روز'], answer: 1 },
    { audioText: 'نہیں', roman: 'nahin', en: 'no / not', options: ['نہیں', 'کہیں', 'یہی', 'وہی'], answer: 0 },
    { audioText: 'بھائی', roman: 'bhai', en: 'brother', options: ['بہن', 'بھائی', 'بیٹی', 'بیٹا'], answer: 1 },
    { audioText: 'شکریہ', roman: 'shukriya', en: 'thank you', options: ['معذرت', 'خیریت', 'شکریہ', 'درخواست'], answer: 2 }
  ];

  // Sentence Builder (Tap Urdu word tiles in RTL order)
  const SENTENCE_BUILD = [
    { en: 'How are you? (polite)', roman: 'Aap kaise hain?', tiles: ['آپ', 'کیسے', 'ہیں؟'], extra: ['ہے؟', 'کیسی'] },
    { en: 'I am completely fine.', roman: 'Main bilkul theek hoon.', tiles: ['میں', 'بالکل', 'ٹھیک', 'ہوں۔'], extra: ['ہو۔', 'ہیں۔'] },
    { en: 'I am at home.', roman: 'Main ghar mein hoon.', tiles: ['میں', 'گھر', 'میں', 'ہوں۔'], extra: ['گہر', 'پر'] },
    { en: 'Everything is fine.', roman: 'Sab khairiyat hai.', tiles: ['سب', 'خیریت', 'ہے۔'], extra: ['ہیں۔', 'تھا۔'] },
    { en: 'I request your prayers.', roman: 'Dua ki darkhwast hai.', tiles: ['دعا', 'کی', 'درخواست', 'ہے۔'], extra: ['کا', 'کے'] },
    { en: 'That is a good point.', roman: 'Yeh achhi baat hai.', tiles: ['یہ', 'اچھی', 'بات', 'ہے۔'], extra: ['اچھا', 'اچھے'] },
    { en: 'I will come too.', roman: 'Main bhi aaon ga.', tiles: ['میں', 'بھی', 'آؤں', 'گا۔'], extra: ['ہی', 'آیا'] },
    { en: 'Please reply soon.', roman: 'Jald jawaab dein.', tiles: ['جلد', 'جواب', 'دیں۔'], extra: ['دے۔', 'سوال'] },
    { en: 'Thank you very much.', roman: 'Aap ka bahut shukriya.', tiles: ['آپ', 'کا', 'بہت', 'شکریہ۔'], extra: ['کی', 'کم'] },
    { en: 'Wait until evening.', roman: 'Shaam tak intizaar karein.', tiles: ['شام', 'تک', 'انتظار', 'کریں۔'], extra: ['صبح', 'سے'] },
    { en: 'May Allah grant success.', roman: 'Allah kaamyaabi ataa farmaaye.', tiles: ['اللہ', 'کامیابی', 'عطا', 'فرمائے۔'], extra: ['فرمایا۔', 'امتحان'] },
    { en: 'I ate food.', roman: 'Main ne khaana khaaya.', tiles: ['میں', 'نے', 'کھانا', 'کھایا۔'], extra: ['کہانا', 'کو'] }
  ];

  // Dictation / Phone Typing Prompts (listen & type with built-in keyboard or phone keyboard)
  const DICTATION_ITEMS = [
    { id: 'd1', level: 'Starter', ur: 'میں ہوں', roman: 'main hoon', en: 'I am', hint: 'Both words end with dotless ں.' },
    { id: 'd2', level: 'Starter', ur: 'میری کتاب', roman: 'meri kitaab', en: 'my book', hint: 'Use Choti Ye (ی) in میری.' },
    { id: 'd3', level: 'Starter', ur: 'اچھے لوگ', roman: 'achhe log', en: 'good people', hint: 'Use چھ breath pair + Bari Ye (ے).' },
    { id: 'd4', level: 'Starter', ur: 'نہیں', roman: 'nahin', en: 'no / not', hint: 'Normal ہ + ی + dotless ں.' },
    { id: 'd5', level: 'Starter', ur: 'کھانا', roman: 'khaana', en: 'food', hint: 'Start with ک + ھ (breath pair).' },
    { id: 'd6', level: 'Starter', ur: 'گھر', roman: 'ghar', en: 'home', hint: 'گ + ھ + ر.' },
    { id: 'd7', level: 'Everyday', ur: 'ہمیشہ', roman: 'hamesha', en: 'always', hint: 'Normal ہ at start and end.' },
    { id: 'd8', level: 'Everyday', ur: 'دعائیں', roman: 'duaayein', en: 'prayers', hint: 'دعا + ئ + ی + ں.' },
    { id: 'd9', level: 'Everyday', ur: 'وہ چلی گئی', roman: 'woh chali gayi', en: 'she left', hint: 'Finish with گئی (گ + ئ + ی).' },
    { id: 'd10', level: 'Everyday', ur: 'آپ کیسے ہیں', roman: 'aap kaise hain', en: 'how are you?', hint: 'آپ (long alif), کیسے (ے), ہیں (ں).' },
    { id: 'd11', level: 'Everyday', ur: 'میں گھر میں ہوں', roman: 'main ghar mein hoon', en: 'I am at home', hint: 'Watch گھر (گھ) and both ں endings.' },
    { id: 'd12', level: 'Everyday', ur: 'سب خیریت ہے', roman: 'sab khairiyat hai', en: 'everything is fine', hint: 'خ + ی + ر + ی + ت.' },
    { id: 'd13', level: 'Messages', ur: 'دعا کی درخواست ہے', roman: 'dua ki darkhwast hai', en: 'I request your prayers', hint: 'درخواست keeps a silent و after خ.' },
    { id: 'd14', level: 'Messages', ur: 'بہت خوشی ہوئی', roman: 'bahut khushi huyi', en: 'very happy to hear', hint: 'خوشی has silent و; ہوئی uses ئ + ی.' },
    { id: 'd15', level: 'Messages', ur: 'آپ کی دعاؤں کا شکریہ', roman: 'aap ki duaaon ka shukriya', en: 'thank you for your prayers', hint: 'دعاؤں uses ؤ + ں.' }
  ];

  // 30-Day Guided Habit Plan
  const PLAN_30_DAYS = {
    dailyRoutine: [
      { id: 'read10', mins: 10, title: 'Read aloud', desc: 'Read one passage out loud in word groups.' },
      { id: 'pairs5', mins: 5, title: 'Confusing letters', desc: 'Review one pair (ن/ں, ی/ے, ہ/ھ, و, or ء).' },
      { id: 'type10', mins: 10, title: 'Type 5 sentences', desc: 'Type real Urdu in the Typing Lab without Roman Urdu.' },
      { id: 'check5', mins: 5, title: 'Clear mistakes', desc: 'Open My Mistakes and fix any saved slips.' }
    ],
    stages: [
      { days: 'Days 1-7', title: 'Master Confusing Letters', focus: 'ن/ں, ی/ے, ہ/ھ, و, ء - stop guessing which letter to tap.', tab: 'learn' },
      { days: 'Days 8-14', title: 'Chunks & Word Families', focus: 'Recognize common endings and glue words at a single glance.', tab: 'learn' },
      { days: 'Days 15-21', title: 'Read in Smooth Groups', focus: 'Read graded messages aloud without spelling letter-by-letter.', tab: 'read' },
      { days: 'Days 22-30', title: 'Write Real Messages', focus: 'Type family, daily, and dua messages cleanly on your phone.', tab: 'read' }
    ]
  };

  window.URDU_PRACTICE = {
    VOCAB_CATEGORIES,
    READING_PASSAGES,
    SPELLING_QUIZ,
    LISTEN_QUIZ,
    SENTENCE_BUILD,
    DICTATION_ITEMS,
    PLAN_30_DAYS
  };
})();

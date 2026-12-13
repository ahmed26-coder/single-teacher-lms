import { text as t, type Copy, type Course, type Grade, type Question, type Lesson } from './model';

type Topic = {
  id: string;
  title: Copy;
  summary: Copy;
  grade: Grade;
  term: number;
  unit: number;
  price: number;
  count: number;
  lessons: [Copy, Copy][];
  prompt: Copy;
  options: Copy[];
  correct: number;
  check: Copy;
  truth: boolean;
};
const topics: Topic[] = [
  {
    id: 'electricity',
    title: t('التيار الكهربي وقانون أوم', 'Electric current & Ohm’s law'),
    grade: 3,
    term: 1,
    unit: 1,
    price: 250,
    count: 4280,
    summary: t(
      'افهم الدوائر الكهربية خطوة بخطوة، من حركة الشحنات إلى تحليل الدوائر وحل أسئلة الامتحان.',
      'Explore circuits step by step, from moving charges to solving exam problems.',
    ),
    lessons: [
      [
        t('مقدمة في التيار الكهربي', 'Understanding electric current'),
        t(
          'التيار هو كمية الشحنة التي تمر عبر مقطع موصل في الثانية. نحسبه من العلاقة I = Q / t. مرور ٦ كولوم في ٣ ثوانٍ يعني تيارًا شدته ٢ أمبير.',
          'Current is the charge crossing a conductor per second. Use I = Q / t. Six coulombs in three seconds gives two amperes.',
        ),
      ],
      [
        t('فرق الجهد والمقاومة', 'Voltage and resistance'),
        t(
          'فرق الجهد هو الشغل المبذول لنقل وحدة الشحنات. المقاومة تعوق مرور التيار وتقاس بالأوم. عند ثبات الجهد تؤدي مضاعفة المقاومة إلى خفض التيار للنصف.',
          'Voltage is work per unit charge. Resistance opposes current and is measured in ohms. At fixed voltage, doubling resistance halves the current.',
        ),
      ],
      [
        t('تطبيقات على قانون أوم', 'Applying Ohm’s law'),
        t(
          'عند ثبات درجة الحرارة يتناسب التيار في موصل أومي طرديًا مع الجهد. العلاقة هي V = I × R. إذا كان الجهد ١٢ فولت والمقاومة ٤ أوم فإن التيار يساوي ٣ أمبير.',
          'At constant temperature, current in an ohmic conductor is proportional to voltage. Use V = I × R. With 12 volts across 4 ohms, the current is 3 amperes.',
        ),
      ],
      [
        t('توصيل المقاومات وحل المسائل', 'Combining resistors'),
        t(
          'في التوالي يمر نفس التيار ونجمع المقاومات مباشرة. في التوازي يثبت الجهد ونجمع مقلوبات المقاومات. مقاومتان كل منهما ٦ أوم على التوازي تعطيان مقاومة مكافئة ٣ أوم.',
          'In series the current is the same and resistances add. In parallel the voltage is the same and reciprocals add. Two six-ohm resistors in parallel are equivalent to three ohms.',
        ),
      ],
    ],
    prompt: t(
      'مرت شحنة مقدارها ١٢ كولوم خلال ٤ ثوانٍ، ما شدة التيار؟',
      '12 coulombs pass in 4 seconds. What is the current?',
    ),
    options: [t('٢ أمبير', '2 A'), t('٣ أمبير', '3 A'), t('٤ أمبير', '4 A'), t('٤٨ أمبير', '48 A')],
    correct: 1,
    check: t('وحدة قياس شدة التيار هي الأمبير.', 'Electric current is measured in amperes.'),
    truth: true,
  },
  {
    id: 'light',
    title: t('الضوء والانعكاس والانكسار', 'Light, reflection and refraction'),
    grade: 2,
    term: 1,
    unit: 2,
    price: 180,
    count: 2680,
    summary: t(
      'اكتشف كيف يسير الضوء، وتعلّم رسم الأشعة ومعرفة مسارها في المرايا والمنشور الزجاجي.',
      'Follow light through mirrors and prisms and learn how to draw ray diagrams.',
    ),
    lessons: [
      [
        t('كيف ينتقل الضوء؟', 'How light travels'),
        t(
          'الضوء موجة كهرومغناطيسية تنتقل في الفراغ. تبلغ سرعته في الفراغ نحو ٣٠٠ ألف كيلومتر في الثانية. ينتقل في خطوط مستقيمة في الوسط المتجانس.',
          'Light is an electromagnetic wave that travels through vacuum. Its vacuum speed is about 300,000 kilometers per second. In a uniform medium it travels in straight lines.',
        ),
      ],
      [
        t('قانونا الانعكاس', 'Reflection laws'),
        t(
          'زاوية السقوط تساوي زاوية الانعكاس. نقيس الزاويتين بالنسبة للعمود المقام على السطح. إذا سقط الشعاع بزاوية ٣٠ درجة انعكس بزاوية ٣٠ درجة.',
          'The angle of incidence equals the angle of reflection. Measure both from the normal. A ray incident at 30 degrees is reflected at 30 degrees.',
        ),
      ],
      [
        t('تغيّر مسار الشعاع', 'Refraction'),
        t(
          'الانكسار هو تغير اتجاه الضوء عند انتقاله مائلًا بين وسطين مختلفين في الكثافة الضوئية. تقل سرعة الضوء في الزجاج عنها في الهواء. يقترب الشعاع من العمود عند دخوله الزجاج.',
          'Refraction is the change of direction when light crosses media at an angle. Light moves more slowly in glass than in air. The ray bends toward the normal as it enters glass.',
        ),
      ],
      [
        t('تحليل الضوء بالمنشور', 'Prism dispersion'),
        t(
          'الضوء الأبيض مزيج من ألوان الطيف. لكل لون معامل انكسار مختلف في الزجاج. لذلك يفرّق المنشور الضوء الأبيض إلى ألوانه.',
          'White light contains the colors of the spectrum. Glass has a different index of refraction for each color. This is why a prism separates white light into colors.',
        ),
      ],
    ],
    prompt: t(
      'كم تبلغ سرعة الضوء في الفراغ تقريبًا بالكيلومتر في الثانية؟',
      'What is the speed of light in vacuum in km/s?',
    ),
    options: [t('300'), t('3,000'), t('30,000'), t('300,000')],
    correct: 3,
    check: t('يحتاج الضوء إلى وسط مادي لينتقل.', 'Light needs matter to travel.'),
    truth: false,
  },
  {
    id: 'motion',
    title: t('الحركة وقوانين نيوتن', 'Motion and Newton’s laws'),
    grade: 1,
    term: 1,
    unit: 2,
    price: 150,
    count: 3510,
    summary: t(
      'اربط قوانين نيوتن بمشاهد من حياتك اليومية وافهم العلاقة بين القوة والكتلة والحركة.',
      'Connect Newton’s laws to everyday motion and the relationship between force and mass.',
    ),
    lessons: [
      [
        t('القوة ومفهوم القصور الذاتي', 'Force and inertia'),
        t(
          'القصور الذاتي هو مقاومة الجسم لتغيير حالته الحركية. يبقى الجسم ساكنًا أو يتحرك بسرعة ثابتة في خط مستقيم إذا كانت محصلة القوى صفرًا. تزداد صعوبة تغيير الحركة بزيادة الكتلة.',
          'Inertia is resistance to a change in motion. With zero net force an object remains still or moves at constant velocity. Objects with greater mass have greater inertia.',
        ),
      ],
      [
        t('قانون نيوتن الثاني', 'Newton’s second law'),
        t(
          'القوة المحصلة تساوي حاصل ضرب الكتلة في العجلة. نكتب القانون F = m × a. إذا أثرت قوة ٦ نيوتن على جسم كتلته ٢ كجم تكون عجلته ٣ أمتار لكل ثانية مربعة.',
          'Net force equals mass multiplied by acceleration. Write F = m × a. Six newtons on a mass of two kilograms gives an acceleration of three meters per second squared.',
        ),
      ],
      [
        t('الفعل ورد الفعل', 'Action and reaction'),
        t(
          'لكل فعل رد فعل مساو له في المقدار ومضاد له في الاتجاه. تؤثر القوتان على جسمين مختلفين. عند المشي تدفع قدمك الأرض للخلف فتدفعك للأمام.',
          'Every action has an equal and opposite reaction. The two forces act on different bodies. As you push the ground backward it pushes you forward.',
        ),
      ],
      [
        t('اتزان القوى', 'Balancing forces'),
        t(
          'حدد كل القوى المؤثرة على الجسم وارسم اتجاهاتها. اجمع المركبات على كل محور. إذا كان المجموع صفرًا في كل اتجاه فلن تتغير سرعة الجسم المتجهة.',
          'Draw all forces acting on the body. Add the components along each axis. A zero sum in every direction means the velocity does not change.',
        ),
      ],
    ],
    prompt: t('أي الأجسام التالية له قصور ذاتي أكبر؟', 'Which of these objects has the most inertia?'),
    options: [
      t('كرة كتلتها ١ كجم', '1 kg ball'),
      t('صندوق كتلته ٥ كجم', '5 kg box'),
      t('عربة كتلتها ٥٠ كجم', '50 kg cart'),
    ],
    correct: 2,
    check: t(
      'يحتاج الجسم لقوة محصلة دائمة ليبقى متحركًا بسرعة متجهة ثابتة.',
      'A continuous net force is needed to sustain constant velocity.',
    ),
    truth: false,
  },
  {
    id: 'atom',
    title: t('أساسيات الفيزياء الحديثة', 'Modern physics essentials'),
    grade: 3,
    term: 2,
    unit: 3,
    price: 300,
    count: 3850,
    summary: t(
      'من نموذج الذرة إلى الفوتون، افهم الظواهر التي غيّرت تصوّرنا للمادة والطاقة.',
      'From atoms to photons, discover how our view of matter and energy changed.',
    ),
    lessons: [
      [
        t('تركيب الذرة', 'Structure of the atom'),
        t(
          'تتكون الذرة من نواة وإلكترونات سالبة حولها. تحتوي النواة على بروتونات موجبة ونيوترونات متعادلة في معظم الذرات. عدد البروتونات هو العدد الذري للعنصر.',
          'An atom has a nucleus and negative electrons. Most nuclei contain positive protons and neutral neutrons. The proton count is the atomic number.',
        ),
      ],
      [
        t('مستويات الطاقة', 'Energy levels'),
        t(
          'تشغل الإلكترونات مستويات طاقة محددة. يتطلب الانتقال إلى مستوى أعلى امتصاص طاقة. عند العودة إلى مستوى أقل ينطلق فرق الطاقة على هيئة فوتون.',
          'Electrons occupy discrete energy levels. Moving up requires energy. A transition down can emit the energy difference as a photon.',
        ),
      ],
      [
        t('طاقة الفوتون', 'Photon energy'),
        t(
          'الفوتون كمّ من الطاقة الكهرومغناطيسية. تعتمد طاقته على التردد وفق العلاقة E = h × f. مضاعفة التردد تضاعف الطاقة.',
          'A photon is a quantum of electromagnetic energy. Its energy is E = h × f. Doubling the frequency doubles the energy.',
        ),
      ],
      [
        t('التأثير الكهروضوئي', 'Photoelectric effect'),
        t(
          'يمكن للضوء تحرير إلكترونات من سطح فلز. يجب أن يبلغ تردد الضوء حدًا أدنى. زيادة الشدة لا تعوض انخفاض التردد عن هذا الحد.',
          'Light can release electrons from a metal surface. Its frequency must reach a threshold. Increasing intensity cannot compensate for a frequency below that threshold.',
        ),
      ],
    ],
    prompt: t('ماذا يحدد عدد البروتونات في النواة؟', 'What does the proton count determine?'),
    options: [t('العدد الذري', 'Atomic number'), t('الحجم', 'Volume'), t('درجة الحرارة', 'Temperature')],
    correct: 0,
    check: t('الإلكترون موجب الشحنة.', 'An electron has positive charge.'),
    truth: false,
  },
  {
    id: 'gravity',
    title: t('الجاذبية والحركة الدائرية', 'Gravity and circular motion'),
    grade: 1,
    term: 2,
    unit: 3,
    price: 160,
    count: 1720,
    summary: t(
      'كيف تدور الكواكب حول الشمس؟ تعلّم قوانين الجاذبية وطبّقها على حركة الأجرام.',
      'Understand orbits through gravity and circular motion.',
    ),
    lessons: [
      [
        t('الجذب بين الأجسام', 'Gravitational attraction'),
        t(
          'توجد قوة جذب بين أي جسمين لهما كتلة. تتناسب القوة مع حاصل ضرب الكتلتين. مضاعفة إحدى الكتلتين مع ثبات المسافة تضاعف القوة.',
          'Every two masses attract each other. The force scales with the product of their masses. Doubling one mass while keeping distance fixed doubles the force.',
        ),
      ],
      [
        t('المسافة وقوة الجذب', 'Distance and attraction'),
        t(
          'تتناسب قوة الجذب عكسيًا مع مربع المسافة بين المركزين. إذا تضاعفت المسافة صارت القوة ربع قيمتها. قس المسافة من المركز لا من السطح.',
          'Force decreases with the square of the distance between centers. Double the distance and force falls to a quarter. Measure from the centers, not the surfaces.',
        ),
      ],
      [
        t('الكتلة والوزن', 'Mass and weight'),
        t(
          'الكتلة تقاس بالكيلوجرام والوزن قوة تقاس بالنيوتن. الوزن يساوي الكتلة مضروبة في عجلة الجاذبية. على القمر تثبت كتلتك ويقل وزنك.',
          'Mass is measured in kilograms and weight in newtons. Weight equals mass times gravitational acceleration. On the Moon your mass stays the same but you weigh less.',
        ),
      ],
      [
        t('حركة الكواكب', 'Planetary motion'),
        t(
          'تتغير سرعة الكوكب المتجهة أثناء دورانه. توفر الجاذبية القوة اللازمة لتغيير اتجاه الحركة. لذلك يبقى الكوكب في مداره.',
          'An orbiting planet continuously changes velocity. Gravity provides the force needed to change direction. This keeps the planet in orbit.',
        ),
      ],
    ],
    prompt: t(
      'إذا تضاعفت كتلة أحد الجسمين فقط فماذا يحدث للقوة؟',
      'If only one mass doubles, what happens to the force?',
    ),
    options: [t('تقل للنصف', 'It halves'), t('تتضاعف', 'It doubles'), t('تثبت', 'It stays unchanged')],
    correct: 1,
    check: t('كل جسم له كتلة يجذب الأجسام الأخرى.', 'Every mass attracts other masses.'),
    truth: true,
  },
  {
    id: 'waves',
    title: t('الحركة الموجية والصوت', 'Waves and sound'),
    grade: 2,
    term: 1,
    unit: 1,
    price: 0,
    count: 5230,
    summary: t(
      'كورس تأسيسي مجاني لفهم الحركة الاهتزازية وأنواع الموجات والعلاقة بين التردد والطول الموجي.',
      'A free foundation in oscillations, wave types, frequency and wavelength.',
    ),
    lessons: [
      [
        t('مفهوم الحركة الموجية', 'What is a wave?'),
        t(
          'الموجة اضطراب ينقل الطاقة ولا ينقل جزيئات الوسط معه عبر المسافة كلها. تهتز الجزيئات حول مواضع اتزانها. لاحظ كيف يطفو قارب صغير فوق موجة عابرة.',
          'A wave is a disturbance that transfers energy without transporting the medium across the entire distance. Particles oscillate around equilibrium. Think of a boat bobbing as a wave passes.',
        ),
      ],
      [
        t('الزمن الدوري والتردد', 'Period and frequency'),
        t(
          'الزمن الدوري هو زمن اهتزازة كاملة. التردد هو عدد الاهتزازات الكاملة في الثانية. إذا كان الزمن الدوري نصف ثانية فالتردد يساوي ٢ هرتز.',
          'Period is the duration of one cycle. Frequency counts cycles per second. A half-second period corresponds to two hertz.',
        ),
      ],
      [
        t('سرعة انتشار الموجة', 'Wave speed'),
        t(
          'الطول الموجي هو المسافة بين قمتين متتاليتين. سرعة الموجة تساوي حاصل ضرب التردد في الطول الموجي. إذا كان التردد ٥ هرتز والطول مترين فالسرعة ١٠ أمتار في الثانية.',
          'Wavelength is the distance between neighboring crests. Wave speed is frequency times wavelength. Five hertz with a wavelength of two meters gives ten meters per second.',
        ),
      ],
      [
        t('خصائص الصوت', 'Properties of sound'),
        t(
          'الصوت موجة ميكانيكية تحتاج وسطًا ماديًا. في الهواء تنتقل الموجات الصوتية على شكل تضاغطات وتخلخلات. يحدد التردد حدة الصوت.',
          'Sound is a mechanical wave that requires a medium. In air it travels as compressions and rarefactions. Frequency determines pitch.',
        ),
      ],
    ],
    prompt: t('ماذا تنقل الموجة من مكان لآخر؟', 'What does a wave transfer?'),
    options: [t('الطاقة', 'Energy'), t('كل جزيئات الوسط', 'The whole medium'), t('الكتلة فقط', 'Only mass')],
    correct: 0,
    check: t('تهتز الجزيئات حول مواضع اتزانها.', 'Particles oscillate near equilibrium.'),
    truth: true,
  },
  {
    id: 'magnet',
    title: t('التأثير المغناطيسي للتيار', 'Magnetic effects of current'),
    grade: 3,
    term: 1,
    unit: 2,
    price: 220,
    count: 2310,
    summary: t(
      'تعرّف على المجال المغناطيسي وكيف يُولّده التيار، وحل تطبيقات على السلك والملف.',
      'See how current produces magnetic fields in wires and coils.',
    ),
    lessons: [
      [
        t('المجال المغناطيسي', 'Magnetic field'),
        t(
          'المجال المغناطيسي هو المنطقة التي يظهر فيها تأثير المغناطيس. تتجه خطوط المجال خارج المغناطيس من الشمال للجنوب. يزداد تقارب الخطوط عند القطبين.',
          'A magnetic field is the region of magnetic influence. Outside a magnet field lines go from north to south. They crowd together near the poles.',
        ),
      ],
      [
        t('مجال السلك المستقيم', 'Field around a wire'),
        t(
          'ينشأ حول السلك الحامل للتيار مجال مغناطيسي دائري. عكس التيار يعكس اتجاه المجال. تقل شدة المجال كلما ابتعدنا عن السلك.',
          'Current through a wire produces a circular magnetic field. Reversing current reverses the field. The field weakens with distance.',
        ),
      ],
      [
        t('الملف الدائري', 'Circular loop'),
        t(
          'تتجمع تأثيرات أجزاء السلك في مركز الملف. يتناسب المجال عند المركز طرديًا مع عدد اللفات. زيادة نصف القطر مع ثبات العوامل الأخرى تقلل المجال.',
          'Each wire element contributes to the center field. The center field scales with the turn count. Increasing the radius weakens the field.',
        ),
      ],
      [
        t('المغناطيس الكهربي', 'Electromagnets'),
        t(
          'يتكون المغناطيس الكهربي من ملف يمر به تيار. يزيد القلب الحديدي شدة المجال. يمكن التحكم في قوة المغناطيس بتغيير التيار.',
          'An electromagnet uses a coil carrying current. An iron core strengthens the field. Changing the current adjusts the strength.',
        ),
      ],
    ],
    prompt: t('إلى أين تتجه الخطوط خارج المغناطيس؟', 'Which direction do field lines take outside a magnet?'),
    options: [t('من الجنوب للشمال', 'South to north'), t('من الشمال للجنوب', 'North to south')],
    correct: 1,
    check: t('تتقارب خطوط المجال عند القطبين.', 'Field lines crowd near the poles.'),
    truth: true,
  },
  {
    id: 'speed',
    title: t('أساسيات السرعة والعجلة', 'Speed and acceleration'),
    grade: 1,
    term: 1,
    unit: 1,
    price: 0,
    count: 3140,
    summary: t(
      'ابدأ رحلتك بمراجعة بسيطة للمسافة والإزاحة، والسرعة والعجلة باستخدام أمثلة يومية.',
      'Start with everyday examples of distance, displacement, speed and acceleration.',
    ),
    lessons: [
      [
        t('المسافة والإزاحة', 'Distance and displacement'),
        t(
          'المسافة هي طول المسار المقطوع. الإزاحة تتوقف على موضعي البداية والنهاية ولها اتجاه. إذا عدت إلى نقطة البداية فإزاحتك تساوي صفرًا.',
          'Distance measures the path traveled. Displacement depends on start and end positions and has direction. Returning to your start gives zero displacement.',
        ),
      ],
      [
        t('السرعة المتوسطة', 'Average speed'),
        t(
          'اقسم المسافة الكلية على الزمن الكلي لإيجاد السرعة المتوسطة. استخدم وحدات متسقة. سيارة تقطع ١٢٠ كيلومترًا خلال ساعتين سرعتها المتوسطة ٦٠ كيلومترًا في الساعة.',
          'Divide total distance by total time to find average speed. Use consistent units. A car covering 120 kilometers in two hours averages 60 kilometers per hour.',
        ),
      ],
      [
        t('مفهوم العجلة', 'Acceleration'),
        t(
          'العجلة هي معدل تغير السرعة المتجهة مع الزمن. قد تتغير السرعة مقدارًا أو اتجاهًا. عجلة جسم يتحرك بسرعة متجهة ثابتة تساوي صفرًا.',
          'Acceleration is the rate of change of velocity. Velocity can change in magnitude or direction. Constant velocity means zero acceleration.',
        ),
      ],
      [
        t('قراءة الرسم البياني', 'Reading a graph'),
        t(
          'يمثل المحور الأفقي الزمن والرأسي السرعة المتجهة. يعبّر ميل خط السرعة والزمن عن العجلة. الخط الأفقي يعني سرعة متجهة ثابتة.',
          'Plot time horizontally and velocity vertically. The slope of a velocity-time graph gives acceleration. A horizontal line represents constant velocity.',
        ),
      ],
    ],
    prompt: t(
      'طالب خرج من منزله وعاد إليه، كم مقدار إزاحته؟',
      'A student walks away from home and returns. What is the displacement?',
    ),
    options: [t('طول المسار', 'Path length'), t('نصف المسافة', 'Half the distance'), t('صفر', 'Zero')],
    correct: 2,
    check: t('للإزاحة مقدار واتجاه.', 'Displacement has magnitude and direction.'),
    truth: true,
  },
];
export const catalog: Course[] = topics.map(
  ({ id, title, grade, term, unit, summary, price, count, lessons }, image) => ({
    id,
    title,
    summary,
    grade,
    term,
    unit,
    image,
    price,
    count,
    before: price ? price + 50 : 0,
    rating: [4.9, 4.8, 4.9, 5, 4.7, 4.9, 4.8, 4.9][image],
    published: true,
    gated: id === 'atom',
    chapters: [t('المفاهيم الأساسية', 'Core concepts'), t('تطبيقات وتمارين', 'Applications & practice')].map(
      (chapter, i) => ({
        id: `${id}-g${i}`,
        title: chapter,
        lessons: lessons
          .slice(2 * i, 2 * i + 2)
          .map(
            ([title, body], j): Lesson => ({
              id: `${id}-${i * 2 + j}`,
              title,
              body,
              seconds: 30,
              preview: i + j === 0,
            }),
          ),
      }),
    ),
  }),
);
export const bank: Question[] = topics.flatMap(({ id, prompt, options, correct, truth, check, lessons }) => {
  const binary = [t('صح', 'True'), t('خطأ', 'False')];
  return [
    { id: id + '-a', course: id, prompt, options, correct, feedback: lessons[0][1] },
    {
      id: id + '-b',
      course: id,
      prompt: check,
      options: binary,
      correct: truth ? 0 : 1,
      feedback: lessons[0][1],
    },
    ...lessons.map(([title, body], i) => ({
      id: `${id}-c${i}`,
      course: id,
      lesson: `${id}-${i}`,
      prompt: t(`اختر العبارة المرتبطة بدرس «${title.ar}».`, `Choose the statement about ${title.en}.`),
      options: [0, 1, 2].map((k) => {
        const b = lessons[(k + 4 - (i % 3) + i) % 4][1];
        return t(b.ar.split('.')[0], b.en.split('.')[0]);
      }),
      correct: i % 3,
      feedback: body,
    })),
  ];
});

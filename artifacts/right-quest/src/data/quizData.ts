export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Mission {
  id: number;
  title: string;
  description: string;
  status: "available" | "locked" | "completed";
  brief: { intro: string; facts: string[]; tip: string };
  questions: QuizQuestion[];
}

export interface Island {
  id: string;
  name: string;
  emoji: string;
  locked: boolean;
  missions: Mission[];
}

export const islands: Island[] = [
  /* ── EDUCATION ── */
  {
    id: "education",
    name: "Education Island",
    emoji: "🏫",
    locked: false,
    missions: [
      {
        id: 1, title: "Right to Education", description: "Every child has the right to free and quality education",
        status: "available",
        brief: {
          intro: "Get ready to explore one of the most powerful rights a child has — the Right to Education! 📚",
          facts: [
            "Article 21A of the Indian Constitution gives every child aged 6–14 the right to FREE education",
            "The RTE Act (Right to Education Act) was passed in 2009",
            "UNCRC — the UN Convention on the Rights of the Child — protects children's rights worldwide",
            "Private schools must reserve 25% of seats for children from disadvantaged backgrounds",
          ],
          tip: "Remember: RTE = Right to Education, covers children up to age 14! 🎯",
        },
        questions: [
          { id:1, question:"What does Article 21A of the Indian Constitution guarantee?", options:["Free education for children aged 6–14","Free healthcare for all","Right to vote at age 14","Free food for school children"], correctIndex:0 },
          { id:2, question:"Which international document specifically protects children's rights globally?", options:["Universal Declaration of Human Rights","UN Convention on the Rights of the Child (UNCRC)","Geneva Convention","Paris Agreement"], correctIndex:1 },
          { id:3, question:"What does RTE stand for in India?", options:["Right to Education","Right to Employment","Right to Entertainment","Right to Equality"], correctIndex:0 },
          { id:4, question:"Until what age is education compulsory under the RTE Act in India?", options:["10 years","12 years","14 years","16 years"], correctIndex:2 },
        ],
      },
      {
        id: 2, title: "School for All", description: "Learn why inclusive education matters for every child",
        status: "available",
        brief: {
          intro: "Every single child — no matter who they are — has the right to go to school! 🌍",
          facts: [
            "Inclusive education means ALL children learn together, regardless of ability or background",
            "Under the RTE Act, private schools must keep 25% of seats for disadvantaged children",
            "The Midday Meal Scheme was launched to fight hunger AND increase school attendance",
            "No child can be denied admission based on caste, religion or gender",
          ],
          tip: "Key number: 25% — that's how many seats private schools must reserve! ✊",
        },
        questions: [
          { id:1, question:"What does inclusive education mean?", options:["Only gifted students attend school","All children, regardless of ability, learn together","Only children from rich families go to school","Only boys have the right to schooling"], correctIndex:1 },
          { id:2, question:"What percentage of seats must private schools reserve for disadvantaged children under RTE?", options:["10%","15%","20%","25%"], correctIndex:3 },
          { id:3, question:"The Midday Meal Scheme was introduced mainly to…", options:["Train teachers","Build more school buildings","Reduce hunger and increase school attendance","Conduct national exams"], correctIndex:2 },
          { id:4, question:"Which child has the right to attend school?", options:["Only children who can afford fees","Only healthy children","Every child","Only children who live in cities"], correctIndex:2 },
        ],
      },
      {
        id: 3, title: "Knowledge is Power", description: "Discover how education protects all other rights",
        status: "available",
        brief: {
          intro: "Education is the most powerful weapon you can use to change the world! 💡",
          facts: [
            "Education helps children understand their rights AND responsibilities as citizens",
            "Educated children are better able to protect themselves from exploitation",
            "Child labor violates BOTH the right to education AND the right to play",
            "Both the government AND parents/guardians share responsibility for a child's education",
          ],
          tip: "When you know your rights, nobody can take them away from you! 🦁",
        },
        questions: [
          { id:1, question:"Education helps children understand their…", options:["Only mathematics","Rights and responsibilities","Only science experiments","Only historical dates"], correctIndex:1 },
          { id:2, question:"When children get a good education, they can…", options:["Ignore their community","Protect all their other rights better","Only earn money","Only study in big cities"], correctIndex:1 },
          { id:3, question:"Child labor is a violation of which rights?", options:["Right to play only","Right to education only","Both right to education and right to play","Neither — it is allowed by law"], correctIndex:2 },
          { id:4, question:"Who is responsible for ensuring children get an education?", options:["Only parents","Only the government","Both the government and parents/guardians","Only teachers"], correctIndex:2 },
        ],
      },
    ],
  },

  /* ── HEALTH ── */
  {
    id: "health",
    name: "Health Island",
    emoji: "❤️",
    locked: true,
    missions: [
      {
        id: 1, title: "Right to Healthcare", description: "Every child deserves good health and medical care",
        status: "available",
        brief: {
          intro: "Health is not a privilege — it's your RIGHT! Let's explore what the law says about children's health. 🏥",
          facts: [
            "Article 39(e) of the Indian Constitution directs the state to protect children's health",
            "UNCRC Article 24 gives every child the right to the best possible standard of health",
            "India's National Health Policy aims to provide free healthcare to all children",
            "Immunisation (vaccines) is a right — every child should receive them for free",
          ],
          tip: "Article 24 of UNCRC = Right to Health. Remember this number! 💉",
        },
        questions: [
          { id:1, question:"Which article of UNCRC gives children the right to health?", options:["Article 12","Article 19","Article 24","Article 31"], correctIndex:2 },
          { id:2, question:"What does immunisation (vaccination) protect children from?", options:["Getting bad grades","Dangerous diseases","Feeling lonely","Being discriminated against"], correctIndex:1 },
          { id:3, question:"Which Indian Constitutional article directs the state to protect children's health?", options:["Article 14","Article 21A","Article 39(e)","Article 51A"], correctIndex:2 },
          { id:4, question:"Who has the right to the best possible standard of health?", options:["Only children in cities","Only children from rich families","Every child","Only children who go to school"], correctIndex:2 },
        ],
      },
      {
        id: 2, title: "Mental Health Matters", description: "Your mind needs care just as much as your body",
        status: "available",
        brief: {
          intro: "Your feelings matter! Mental health is just as important as physical health. 🧠💜",
          facts: [
            "Mental health includes emotional, psychological and social well-being",
            "UNCRC recognises children's right to rest, leisure and play — essential for mental health",
            "India's Mental Healthcare Act 2017 gives everyone the right to mental healthcare",
            "Bullying — including online bullying — negatively impacts children's mental health",
          ],
          tip: "Rest + Play = mental health! Article 31 of UNCRC protects your right to play! 🎮",
        },
        questions: [
          { id:1, question:"What does mental health include?", options:["Only physical fitness","Only academic performance","Emotional, psychological and social well-being","Only physical illness"], correctIndex:2 },
          { id:2, question:"Which UNCRC article protects children's right to rest and play?", options:["Article 12","Article 24","Article 28","Article 31"], correctIndex:3 },
          { id:3, question:"What is bullying's effect on children's mental health?", options:["It makes them stronger","It has no effect","It negatively impacts their mental well-being","It helps them learn"], correctIndex:2 },
          { id:4, question:"India's Mental Healthcare Act giving everyone the right to mental healthcare was passed in…", options:["2005","2009","2017","2020"], correctIndex:2 },
        ],
      },
      {
        id: 3, title: "No to Child Labour", description: "Child labour robs children of their health and childhood",
        status: "available",
        brief: {
          intro: "No child should have to work instead of going to school. Child labour is a serious rights violation! 🚫",
          facts: [
            "The Child Labour (Prohibition and Regulation) Amendment Act 2016 bans children under 14 from ALL work",
            "Children aged 14–18 cannot work in hazardous industries",
            "Child labour harms children's physical health, mental health AND education",
            "UNCRC Article 32 protects children from economic exploitation",
          ],
          tip: "Under 14 = ZERO work allowed! This is the law in India! ⚖️",
        },
        questions: [
          { id:1, question:"Under the 2016 Amendment, until what age are children banned from ALL work?", options:["10 years","12 years","14 years","16 years"], correctIndex:2 },
          { id:2, question:"Which UNCRC article protects children from economic exploitation?", options:["Article 19","Article 28","Article 32","Article 37"], correctIndex:2 },
          { id:3, question:"Children aged 14–18 cannot work in…", options:["Schools","Shops","Hazardous industries","Farms during holidays"], correctIndex:2 },
          { id:4, question:"Child labour harms children by affecting their…", options:["Pocket money","Physical health, mental health and education","Only their school grades","Only their play time"], correctIndex:1 },
        ],
      },
    ],
  },

  /* ── SAFETY ── */
  {
    id: "safety",
    name: "Safety Island",
    emoji: "🛡️",
    locked: true,
    missions: [
      {
        id: 1, title: "Safe from Harm", description: "Every child has the right to be protected from abuse",
        status: "available",
        brief: {
          intro: "You have the right to be safe — at home, at school, and everywhere! 🛡️",
          facts: [
            "UNCRC Article 19 protects children from all forms of violence, abuse and neglect",
            "The POCSO Act 2012 (Protection of Children from Sexual Offences) protects children in India",
            "Under POCSO, ALL sexual offences against children under 18 are crimes",
            "If you feel unsafe, you can call Childline at 1098 — it's free and confidential",
          ],
          tip: "Remember 1098 — the Childline number for children in distress! 📞",
        },
        questions: [
          { id:1, question:"What does POCSO stand for?", options:["Protection of Children's School Operations","Protection of Children from Sexual Offences","Prevention of Child Safety Organisations","Protection of Childcare and Social Organisations"], correctIndex:1 },
          { id:2, question:"POCSO protects children under what age?", options:["14 years","16 years","18 years","21 years"], correctIndex:2 },
          { id:3, question:"Which UNCRC article protects children from violence, abuse and neglect?", options:["Article 12","Article 19","Article 28","Article 32"], correctIndex:1 },
          { id:4, question:"What is India's free helpline number for children in distress?", options:["100","112","1098","1800"], correctIndex:2 },
        ],
      },
      {
        id: 2, title: "Online Safety", description: "Stay safe in the digital world",
        status: "available",
        brief: {
          intro: "The internet is amazing — but you need to know how to stay safe online! 💻🔒",
          facts: [
            "Cyberbullying is using technology to harass, threaten or embarrass someone",
            "Never share personal information (name, address, school, phone number) with strangers online",
            "India's IT Act 2000 provides legal protection against cybercrime",
            "Block and report anyone who makes you uncomfortable online — it's your right!",
          ],
          tip: "Personal info stays private! Never share your address or phone with strangers online! 🔐",
        },
        questions: [
          { id:1, question:"What is cyberbullying?", options:["Playing video games online","Using technology to harass, threaten or embarrass someone","Sharing homework answers online","Creating a social media profile"], correctIndex:1 },
          { id:2, question:"Which piece of personal information should you NEVER share with strangers online?", options:["Your favourite colour","Your home address","Your favourite book","Your hobby"], correctIndex:1 },
          { id:3, question:"Which Indian law provides legal protection against cybercrime?", options:["RTE Act 2009","IPC 1860","IT Act 2000","POCSO Act 2012"], correctIndex:2 },
          { id:4, question:"If someone online makes you uncomfortable, you should…", options:["Share more information with them","Block and report them","Try to argue with them","Ignore it and say nothing"], correctIndex:1 },
        ],
      },
      {
        id: 3, title: "Child Protection Laws", description: "Know the laws that protect you",
        status: "available",
        brief: {
          intro: "India has powerful laws to protect children! Knowing them is your superpower! ⚖️",
          facts: [
            "The Juvenile Justice (Care and Protection of Children) Act 2015 protects vulnerable children",
            "Children in conflict with the law are treated differently from adults — they go to Juvenile Justice Boards",
            "The Child Welfare Committee (CWC) looks after children in need of care and protection",
            "Any person can report child abuse — it is a duty under POCSO Act",
          ],
          tip: "JJ Act 2015 = protection AND rehabilitation for children, not punishment! 🌟",
        },
        questions: [
          { id:1, question:"What does the JJ Act 2015 provide for children in conflict with the law?", options:["Punishment same as adults","Protection and rehabilitation through Juvenile Justice Boards","Imprisonment","Fines and penalties"], correctIndex:1 },
          { id:2, question:"What is the role of the Child Welfare Committee (CWC)?", options:["Run schools","Look after children in need of care and protection","Manage sports events","Train teachers"], correctIndex:1 },
          { id:3, question:"Under the POCSO Act, who CAN report child abuse?", options:["Only parents","Only teachers","Only police","Any person"], correctIndex:3 },
          { id:4, question:"Children in conflict with the law appear before…", options:["Regular court","High Court","Juvenile Justice Board","Supreme Court"], correctIndex:2 },
        ],
      },
    ],
  },

  /* ── IDENTITY ── */
  {
    id: "identity",
    name: "Identity Island",
    emoji: "🪪",
    locked: true,
    missions: [
      {
        id: 1, title: "My Name, My Right", description: "Every child has the right to a name and nationality",
        status: "available",
        brief: {
          intro: "Your name and nationality are YOUR rights — from the moment you're born! 🌟",
          facts: [
            "UNCRC Article 7 gives every child the right to a name and nationality at birth",
            "Birth registration is the first legal recognition of a child's existence",
            "India's Registration of Births and Deaths Act requires all births to be registered",
            "Without a birth certificate, children may struggle to access education and healthcare",
          ],
          tip: "UNCRC Article 7 = Right to name + nationality at birth! 📜",
        },
        questions: [
          { id:1, question:"Which UNCRC article gives children the right to a name and nationality?", options:["Article 3","Article 7","Article 12","Article 19"], correctIndex:1 },
          { id:2, question:"What is birth registration?", options:["Registering for school","The first legal recognition of a child's existence","Getting a passport","Registering for healthcare"], correctIndex:1 },
          { id:3, question:"Without a birth certificate, children may struggle to access…", options:["Toys and games","Education and healthcare","Social media","Sports activities"], correctIndex:1 },
          { id:4, question:"Which Indian law requires all births to be registered?", options:["RTE Act","POCSO Act","Registration of Births and Deaths Act","JJ Act"], correctIndex:2 },
        ],
      },
      {
        id: 2, title: "No to Discrimination", description: "Every child deserves equal treatment",
        status: "available",
        brief: {
          intro: "Every child — regardless of race, gender, religion or background — deserves equal rights! ✊",
          facts: [
            "UNCRC Article 2 protects children from ALL forms of discrimination",
            "India's Constitution Article 15 prohibits discrimination based on religion, race, caste, sex or place of birth",
            "Girls have the same rights as boys — gender discrimination is illegal",
            "Children with disabilities have the same rights as all other children",
          ],
          tip: "UNCRC Article 2 = Anti-Discrimination. No exceptions! 🚫",
        },
        questions: [
          { id:1, question:"Which UNCRC article protects children from all forms of discrimination?", options:["Article 2","Article 7","Article 19","Article 31"], correctIndex:0 },
          { id:2, question:"India's Constitution Article 15 prohibits discrimination based on…", options:["Height and weight","Exam results","Religion, race, caste, sex or place of birth","Academic performance"], correctIndex:2 },
          { id:3, question:"Do girls have the same rights as boys?", options:["No, boys have more rights","Yes, gender discrimination is illegal","Only in some states","Only after age 18"], correctIndex:1 },
          { id:4, question:"Children with disabilities have…", options:["Fewer rights than other children","No specific rights","The same rights as all other children","Special courts only"], correctIndex:2 },
        ],
      },
      {
        id: 3, title: "Cultural Identity", description: "Your language and culture are part of your rights",
        status: "available",
        brief: {
          intro: "Your language, religion and culture are a beautiful part of who you are — and they're protected! 🌈",
          facts: [
            "UNCRC Article 30 protects children from minority groups to enjoy their own culture and language",
            "India's Constitution Article 29 protects the right of minorities to conserve their language and culture",
            "Children have the right to learn in their mother tongue (home language)",
            "No child should be forced to give up their cultural identity or religious practices",
          ],
          tip: "UNCRC Article 30 protects your cultural identity — it's part of who you are! 🎭",
        },
        questions: [
          { id:1, question:"Which UNCRC article protects minority children's right to their own culture and language?", options:["Article 12","Article 19","Article 28","Article 30"], correctIndex:3 },
          { id:2, question:"India's Constitution Article 29 protects minorities' right to…", options:["Get government jobs","Vote at 18","Conserve their language and culture","Own property"], correctIndex:2 },
          { id:3, question:"Children have the right to learn in…", options:["Only English","Only Hindi","Their mother tongue (home language)","Only Sanskrit"], correctIndex:2 },
          { id:4, question:"Can a child be forced to give up their cultural identity?", options:["Yes, if the government decides","Yes, if school rules say so","No, this right is protected","Only if parents agree"], correctIndex:2 },
        ],
      },
    ],
  },

  /* ── COURTROOM ── */
  {
    id: "courtroom",
    name: "Courtroom",
    emoji: "⚖️",
    locked: true,
    missions: [
      {
        id: 1, title: "My Voice in Court", description: "Children have the right to be heard in legal proceedings",
        status: "available",
        brief: {
          intro: "In a courtroom, your voice matters! Children have the right to speak and be heard! ⚖️🎙️",
          facts: [
            "UNCRC Article 12 gives every child the right to express views in matters affecting them",
            "Children involved in court cases have the right to a child-friendly process",
            "India's Juvenile Justice Act ensures courts consider the 'best interests of the child'",
            "A child's testimony (statement) is taken seriously in Indian courts, especially in POCSO cases",
          ],
          tip: "UNCRC Article 12 = RIGHT TO BE HEARD! Your voice counts in court! 📢",
        },
        questions: [
          { id:1, question:"Which UNCRC article gives children the right to express their views in matters affecting them?", options:["Article 3","Article 7","Article 12","Article 19"], correctIndex:2 },
          { id:2, question:"In POCSO cases, how is a child's testimony treated in Indian courts?", options:["It is ignored","It is taken seriously","It needs adult verification","It is not admissible"], correctIndex:1 },
          { id:3, question:"What principle guides courts when making decisions about children?", options:["Best interests of the parents","Best interests of the child","Best interests of the state","Best interests of the school"], correctIndex:1 },
          { id:4, question:"Children involved in court cases have the right to…", options:["Be ignored","Face adult processes","A child-friendly court process","Pay court fees"], correctIndex:2 },
        ],
      },
      {
        id: 2, title: "Juvenile Justice", description: "The legal system treats children differently from adults",
        status: "available",
        brief: {
          intro: "Children in conflict with the law are NOT treated as criminals — they are given a chance to reform! 🌱",
          facts: [
            "The Juvenile Justice (Care and Protection of Children) Act 2015 governs how child offenders are handled",
            "Children under 18 go before a Juvenile Justice Board — NOT a regular criminal court",
            "The focus is REHABILITATION (helping the child reform), not punishment",
            "A child in conflict with the law has the right to legal aid (free lawyer)",
          ],
          tip: "JJ Act = Rehabilitation, not punishment! Children under 18 deserve a second chance! 🌟",
        },
        questions: [
          { id:1, question:"Under what age do children go before a Juvenile Justice Board instead of regular court?", options:["14 years","16 years","18 years","21 years"], correctIndex:2 },
          { id:2, question:"What is the focus of the Juvenile Justice system for child offenders?", options:["Punishment","Rehabilitation and reform","Imprisonment","Fines"], correctIndex:1 },
          { id:3, question:"What legal right does a child in conflict with the law have?", options:["Right to avoid school","Right to legal aid (free lawyer)","Right to drive","Right to vote"], correctIndex:1 },
          { id:4, question:"Which law governs how child offenders are handled in India?", options:["IPC 1860","RTE Act 2009","POCSO Act 2012","JJ Act 2015"], correctIndex:3 },
        ],
      },
      {
        id: 3, title: "Legal Champions", description: "Know your legal rights and how to use them",
        status: "available",
        brief: {
          intro: "You can be a legal champion! Knowing your rights is the first step to protecting them! 🏆⚖️",
          facts: [
            "Every person accused of a crime has the right to a fair trial under Article 21 of the Indian Constitution",
            "The right to legal aid (free lawyer) is guaranteed under Article 39A of the Indian Constitution",
            "PIL (Public Interest Litigation) allows anyone — even children — to approach the High Court or Supreme Court",
            "National Commission for Protection of Child Rights (NCPCR) protects children's rights in India",
          ],
          tip: "NCPCR = India's official protector of children's rights! Know your advocate! 🦁",
        },
        questions: [
          { id:1, question:"Which article of the Indian Constitution guarantees the right to a fair trial?", options:["Article 14","Article 19","Article 21","Article 32"], correctIndex:2 },
          { id:2, question:"What does PIL stand for?", options:["Private Interests Litigation","Public Interest Litigation","Personal Injury Law","Police Investigation Law"], correctIndex:1 },
          { id:3, question:"What is NCPCR?", options:["National Council for Primary Child Rights","National Commission for Protection of Child Rights","National Court for Preventing Child Risks","National Committee for Promoting Child Recreation"], correctIndex:1 },
          { id:4, question:"The right to free legal aid is guaranteed under which article of the Indian Constitution?", options:["Article 14","Article 21","Article 39A","Article 51A"], correctIndex:2 },
        ],
      },
    ],
  },
];

export const XP_PER_CORRECT = 50;
export const UNLOCK_ORDER = ["education", "health", "safety", "identity", "courtroom"];

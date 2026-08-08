type ExerciseItem = {
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
  context?: string;
};

type ListeningItem = {
  title?: string;
  textToSpeak: string;
  question: string;
  answer: string;
  explanation: string;
  audioUrl?: string;
};

type SpeakingItem = {
  prompt: string;
  context?: string;
};

type VideoLine = {
  english: string;
  uzbek: string;
  speaker: string;
};

const sampleAudioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

const exerciseContent: Record<string, ExerciseItem[]> = {
  flashcards: [
    { question: "What is the meaning of 'arrive'?", options: ["To come to a place", "To cook food", "To forget something"], answer: "To come to a place", explanation: "'Arrive' means reaching a destination." },
    { question: "Choose the synonym of 'begin'.", options: ["Start", "Stop", "Hide"], answer: "Start", explanation: "'Begin' and 'start' have the same meaning." },
  ],
  vocab_mcq: [
    { question: "Choose the correct meaning of 'careful'.", options: ["Paying attention", "Very loud", "Full of water"], answer: "Paying attention", explanation: "A careful person pays attention and avoids mistakes." },
    { question: "What does 'borrow' mean?", options: ["Take and return later", "Give forever", "Break into pieces"], answer: "Take and return later", explanation: "'Borrow' means you take something temporarily and give it back." },
  ],
  match_words: [
    { question: "Which word best matches 'happy'?", options: ["Glad", "Empty", "Weak"], answer: "Glad", explanation: "'Glad' is a synonym of 'happy'." },
    { question: "Which word best matches 'quick'?", options: ["Fast", "Late", "Sad"], answer: "Fast", explanation: "'Fast' is closest in meaning to 'quick'." },
  ],
  type_word: [
    { question: "Write the word for: a place where you buy medicine.", answer: "pharmacy", explanation: "A pharmacy is where you buy medicine." },
    { question: "Write the word for: the meal you eat in the morning.", answer: "breakfast", explanation: "Breakfast is the morning meal." },
  ],
  grammar_mcq: [
    { question: "She ___ to school every day.", options: ["go", "goes", "going"], answer: "goes", explanation: "With 'she', present simple verbs usually take -s." },
    { question: "They ___ dinner now.", options: ["eat", "are eating", "eats"], answer: "are eating", explanation: "The phrase 'now' suggests present continuous." },
  ],
  fill_blank: [
    { question: "If it rains, we ___ at home.", answer: "will stay", explanation: "This is the first conditional: if + present, will + base verb." },
    { question: "I have lived here ___ 2020.", answer: "since", explanation: "Use 'since' with a starting point in time." },
  ],
  error_corr: [
    { question: "Correct the sentence: He don't like milk.", answer: "He doesn't like milk.", explanation: "Use 'doesn't' with 'he' in the present simple negative." },
    { question: "Correct the sentence: She can sings very well.", answer: "She can sing very well.", explanation: "After 'can', use the base form of the verb." },
  ],
  sentence_build: [
    { question: "Build a correct sentence from these words: always / I / tea / drink / morning / in / the", answer: "I always drink tea in the morning.", explanation: "Adverbs of frequency usually come before the main verb." },
    { question: "Build a correct sentence: yesterday / movie / watched / we / a", answer: "We watched a movie yesterday.", explanation: "A simple past sentence usually follows subject + verb + object + time." },
  ],
  read_answer: [
    { question: "Read: 'Sara takes the bus to work because it is cheaper than driving.' Why does Sara take the bus?", answer: "Because it is cheaper than driving.", explanation: "The passage directly says the bus is cheaper." },
    { question: "Read: 'Tom studies every evening before dinner.' When does Tom study?", answer: "Every evening before dinner.", explanation: "The time is stated clearly in the text." },
  ],
  tfng: [
    { question: "Statement: 'The library opens at 8 AM.' Passage: 'The library opens at 8 AM and closes at 6 PM.'", options: ["True", "False", "Not Given"], answer: "True", explanation: "The statement matches the passage exactly." },
    { question: "Statement: 'Anna likes winter more than summer.' Passage: 'Anna likes summer because she can swim.'", options: ["True", "False", "Not Given"], answer: "False", explanation: "The passage suggests she likes summer." },
  ],
  match_headings: [
    { question: "Paragraph: 'This section explains how regular exercise improves heart health and energy levels.' Best heading?", options: ["Benefits of Exercise", "How to Cook Rice", "Travel Tips"], answer: "Benefits of Exercise", explanation: "The paragraph is about positive effects of exercise." },
    { question: "Paragraph: 'This section gives advice on packing light, choosing flights, and booking hotels.' Best heading?", options: ["Healthy Eating", "Travel Planning", "Office Rules"], answer: "Travel Planning", explanation: "The paragraph is about preparing for a trip." },
  ],
  sent_write: [
    { question: "Write a sentence using the word 'important'.", answer: "Education is important for everyone.", explanation: "Any grammatically correct sentence using 'important' is acceptable." },
    { question: "Write a sentence about your daily routine.", answer: "I wake up at seven o'clock every morning.", explanation: "A clear simple sentence about routine is expected." },
  ],
  guided_write: [
    { question: "Complete the email opening: 'Hi Ali, I am writing to...'", answer: "invite you to my birthday party.", explanation: "A natural continuation is an invitation or clear reason for writing." },
    { question: "Complete the sentence: 'In my opinion, learning English is useful because...'", answer: "it helps me communicate with more people.", explanation: "A reason clause should explain why English is useful." },
  ],
  essay_write: [
    { question: "Write one strong thesis sentence about online learning.", answer: "Online learning is effective because it offers flexibility, accessibility, and a wide range of resources.", explanation: "A good thesis clearly states the main idea and supporting points." },
    { question: "Write one topic sentence about healthy habits.", answer: "Healthy habits improve both physical and mental well-being.", explanation: "A topic sentence should introduce the paragraph's main idea." },
  ],
  paraphrase: [
    { question: "Paraphrase: 'The meeting was canceled because the manager was sick.'", answer: "The meeting was called off because the manager was ill.", explanation: "'Called off' and 'ill' are valid paraphrases here." },
    { question: "Paraphrase: 'She finished the project on time.'", answer: "She completed the project by the deadline.", explanation: "'Completed' and 'by the deadline' keep the original meaning." },
  ],
};

const listeningContent: Record<string, ListeningItem[]> = {
  audio_text: [
    {
      title: "Cafe order practice",
      textToSpeak: "I would like a cup of coffee and a sandwich, please.",
      question: "Listen to the audio and type exactly what you hear.",
      answer: "I would like a cup of coffee and a sandwich, please.",
      explanation: "Pay attention to the full polite request and the comma pause before 'please'.",
      audioUrl: sampleAudioUrl,
    },
  ],
  gap_fill: [
    {
      textToSpeak: "Every morning, I check my email before I start work.",
      question: "Listen and complete the missing phrase: 'Every morning, I check my ____ before I start work.'",
      answer: "email",
      explanation: "The missing word is 'email'.",
      audioUrl: sampleAudioUrl,
    },
    {
      textToSpeak: "We usually visit our grandparents on Sunday afternoon.",
      question: "Listen and complete the missing day: 'We usually visit our grandparents on ____ afternoon.'",
      answer: "Sunday",
      explanation: "The speaker says 'Sunday afternoon'.",
      audioUrl: sampleAudioUrl,
    },
  ],
  shadowing_listen: [
    {
      textToSpeak: "Could you tell me how to get to the train station?",
      question: "Play the audio, repeat it aloud, then type the sentence you practiced.",
      answer: "Could you tell me how to get to the train station?",
      explanation: "This activity trains rhythm and pronunciation through repetition.",
      audioUrl: sampleAudioUrl,
    },
  ],
};

const speakingContent: Record<string, SpeakingItem[]> = {
  shadowing_speak: [
    { prompt: "Say: 'Learning English takes practice every day.'", context: "Try to copy the rhythm and stress pattern." },
    { prompt: "Say: 'I enjoy meeting new people and learning from them.'", context: "Keep your pronunciation clear and natural." },
  ],
  read_aloud: [
    { prompt: "Read aloud: 'Technology makes it easier to stay connected with family and friends.'", context: "Focus on sentence stress and clear word endings." },
    { prompt: "Read aloud: 'Healthy habits can improve your mood, energy, and concentration.'", context: "Read smoothly and confidently." },
  ],
  pic_desc: [
    { prompt: "Describe a busy city street with cars, shops, and people walking.", context: "Use at least three full sentences." },
    { prompt: "Describe a family having dinner together at home.", context: "Mention actions, objects, and feelings." },
  ],
  qa: [
    { prompt: "Answer: What do you usually do after school or work?", context: "Give a natural spoken answer with details." },
    { prompt: "Answer: Why is learning English important for you?", context: "Speak for at least 20 seconds." },
  ],
  roleplay: [
    { prompt: "Roleplay: You are ordering food in a restaurant. Speak politely to the waiter.", context: "Include greeting, order, and thanks." },
    { prompt: "Roleplay: You are asking for directions in a new city.", context: "Ask clear questions and respond naturally." },
  ],
};

const videoContent: VideoLine[] = [
  { speaker: "Anna", english: "Hi, are you free this afternoon?", uzbek: "Salom, bugun tushdan keyin bo'shmisiz?" },
  { speaker: "Bekzod", english: "Yes, I am. What do you want to do?", uzbek: "Ha, bo'shman. Nima qilmoqchisiz?" },
  { speaker: "Anna", english: "Let's study English at the library.", uzbek: "Keling, kutubxonada ingliz tilini o'rganamiz." },
  { speaker: "Bekzod", english: "Great idea. I will meet you there at three.", uzbek: "Ajoyib fikr. Men siz bilan u yerda soat uchda uchrashaman." },
];

export function getExerciseFallback(moduleId: string): ExerciseItem[] {
  return exerciseContent[moduleId] || [
    {
      question: `Practice this module: ${moduleId.replaceAll("_", " ")}.`,
      answer: "sample answer",
      explanation: "This is a default fallback item so the module always opens safely.",
    },
  ];
}

export function getListeningFallback(moduleId: string): ListeningItem[] {
  return listeningContent[moduleId] || [
    {
      textToSpeak: "This is a sample listening sentence.",
      question: "Type the sentence you hear.",
      answer: "This is a sample listening sentence.",
      explanation: "This fallback keeps the module usable even without remote content.",
      audioUrl: sampleAudioUrl,
    },
  ];
}

export function getSpeakingFallback(moduleId: string): SpeakingItem[] {
  return speakingContent[moduleId] || [
    {
      prompt: `Speak about this topic: ${moduleId.replaceAll("_", " ")}.`,
      context: "Use two or three clear sentences.",
    },
  ];
}

export function getVideoFallback(): VideoLine[] {
  return videoContent;
}

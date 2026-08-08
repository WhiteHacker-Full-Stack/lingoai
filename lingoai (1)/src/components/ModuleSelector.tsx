import { motion } from "motion/react";
import { 
  Headphones, 
  Mic, 
  BookOpen, 
  GraduationCap,
  ChevronRight,
  Star,
  Zap,
  Layout,
  FileText
} from "lucide-react";
import { useTranslation } from "../lib/LanguageContext";

export default function ModuleSelector({ onSelect, level }: { onSelect: (id: string) => void, level: string }) {
  const t = useTranslation();

  const modules = [
    {
      id: "listening",
      title: t("listening"),
      icon: Headphones,
      color: "bg-blue-500",
      items: [
        { id: "audio_text", name: t("audioToText"), description: t("listenAndTranscribe") },
        { id: "gap_fill", name: t("gapFilling"), description: t("completeSentences") },
        { id: "shadowing_listen", name: t("shadowing"), description: t("mimicSpeaker") },
        { id: "video_sub", name: t("videoSubtitles"), description: t("watchWithSubs") }
      ]
    },
    {
      id: "speaking",
      title: t("speaking"),
      icon: Mic,
      color: "bg-red-500",
      items: [
        { id: "shadowing_speak", name: t("shadowing"), description: t("perfectAccent") },
        { id: "read_aloud", name: t("readAloud"), description: t("aiPronunciation") },
        { id: "pic_desc", name: t("pictureDescription"), description: t("describeWhatYouSee") },
        { id: "qa", name: t("questionAnswer"), description: t("conversationalPractice") },
        { id: "roleplay", name: t("roleplay"), description: t("aiDialoguePartner") }
      ]
    },
    {
      id: "vocabulary",
      title: t("vocabulary"),
      icon: BookOpen,
      color: "bg-green-500",
      items: [
        { id: "flashcards", name: t("flashcards"), description: t("spacedRepetition") },
        { id: "vocab_mcq", name: t("multipleChoice"), description: t("chooseMeaning") },
        { id: "match_words", name: t("matchWords"), description: t("pairSynonyms") },
        { id: "type_word", name: t("typeTheWord"), description: t("spellingPractice") }
      ]
    },
    {
      id: "grammar",
      title: t("grammar"),
      icon: GraduationCap,
      color: "bg-purple-500",
      items: [
        { id: "grammar_mcq", name: t("multipleChoice"), description: t("selectCorrectForm") },
        { id: "fill_blank", name: t("fillInBlank"), description: t("contextualGrammar") },
        { id: "error_corr", name: t("errorCorrection"), description: t("findMistake") },
        { id: "sentence_build", name: t("sentenceBuilding"), description: t("wordOrdering") }
      ]
    },
    {
      id: "reading",
      title: t("reading"),
      icon: Layout,
      color: "bg-amber-500",
      items: [
        { id: "read_answer", name: t("readAnswer"), description: t("comprehensionCheck") },
        { id: "tfng", name: t("trueFalse"), description: t("criticalReading") },
        { id: "match_headings", name: t("matchHeadings"), description: t("paragraphTitles") }
      ]
    },
    {
      id: "writing",
      title: t("writing"),
      icon: FileText,
      color: "bg-indigo-500",
      items: [
        { id: "sent_write", name: t("sentenceWriting"), description: t("basicConstruction") },
        { id: "guided_write", name: t("guidedWriting"), description: t("skeletonCompletion") },
        { id: "essay_write", name: t("essayWriting"), description: t("advancedComposition") },
        { id: "paraphrase", name: t("paraphrase"), description: t("rewriteSentences") }
      ]
    }
  ];

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 mb-2">{t("learningPath")}</h2>
          <p className="text-slate-500">{t("currentLevel")} <span className="text-primary font-bold">{level}</span>. {t("chooseModule")}.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-sm font-bold">1,240 {t("xp")}</span>
          </div>
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary fill-primary" />
            <span className="text-sm font-bold">5 {t("streak")}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {modules.map((category, idx) => (
          <motion.div 
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass rounded-2xl overflow-hidden group"
          >
            <div className={`${category.color} p-4 flex items-center gap-3 text-white`}>
              <category.icon className="w-6 h-6" />
              <h3 className="font-bold text-lg">{category.title}</h3>
            </div>
            <div className="p-2">
              {category.items.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => onSelect(item.id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-slate-50 rounded-xl transition-all group/item"
                >
                  <div className="text-left">
                    <p className="font-bold text-slate-800 group-hover/item:text-primary transition-colors">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover/item:text-primary group-hover/item:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

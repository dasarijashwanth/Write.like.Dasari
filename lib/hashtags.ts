import { plainText } from "./unicode.ts";

export interface HashtagGroups {
  all: string[];
  broad: string[];
  niche: string[];
  specific: string[];
  recommended: string[];
  keywords: string[];
}

const TARGET_COUNT = 20;

const ACRONYMS = new Set([
  "ai", "ml", "ui", "ux", "bi", "qa", "hr", "pr", "ar", "vr",
  "b2b", "b2c", "seo", "sem", "sql", "api", "sdk", "cli", "css",
  "cv", "kpi", "okr", "mvp", "saas", "paas", "iaas", "crm", "erp",
  "roi", "cmo", "cto", "ceo", "cfo", "coo", "vp", "pm", "swe", "llm",
  "rag", "gpt", "nlp", "aws", "gcp", "devops", "fintech", "edtech",
]);

/**
 * Words that should never become hashtags or standalone keywords:
 * prepositions, pronouns, conjunctions, auxiliaries, stripped contractions,
 * filler verbs, adjectives, adverbs, greetings, and LinkedIn UI/meta words.
 */
const STOPWORDS = new Set([
  // Articles, prepositions, conjunctions, determiners
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "when", "at", "by", "for",
  "with", "about", "against", "between", "into", "onto", "through", "during", "before",
  "after", "above", "below", "to", "from", "up", "down", "in", "out", "on", "off", "over",
  "under", "of", "as", "via", "per", "than", "till", "until", "since", "while", "within",
  "without", "among", "amongst", "across", "around", "along", "behind", "beyond", "despite",
  "except", "inside", "outside", "upon", "toward", "towards", "near", "far", "beside",
  "besides", "throughout", "whether", "though", "although", "because", "unless", "whereas",
  "nor", "not", "yet", "both", "either", "neither", "each", "every", "all", "any", "some",
  "no", "none", "such", "own", "same", "other", "others", "another", "few", "many", "much",
  "more", "most", "less", "least", "several", "enough", "half", "whole", "entire",
  // Pronouns & auxiliaries
  "i", "me", "my", "mine", "myself", "we", "us", "our", "ours", "ourselves",
  "you", "your", "yours", "yourself", "yourselves", "he", "him", "his", "himself",
  "she", "her", "hers", "herself", "it", "its", "itself", "they", "them", "their", "theirs",
  "themselves", "this", "that", "these", "those", "who", "whom", "whose", "which", "what",
  "where", "why", "how", "here", "there", "now", "again", "once", "twice", "further",
  "is", "am", "are", "was", "were", "be", "been", "being", "have", "has", "had", "having",
  "do", "does", "did", "can", "could", "will", "would", "shall", "should", "may", "might",
  "must", "ought", "so", "too", "very", "just", "only", "also", "even", "still", "ever",
  // Stripped contractions
  "dont", "doesnt", "didnt", "cant", "couldnt", "wont", "wouldnt", "shouldnt", "mustnt",
  "isnt", "arent", "wasnt", "werent", "hasnt", "havent", "hadnt", "aint",
  "im", "ive", "id", "ill", "youre", "youve", "youd", "youll", "hes", "shes",
  "weve", "wed", "well", "theyre", "theyve", "theyd", "theyll",
  "thats", "theres", "heres", "whats", "whos", "whens", "wheres", "whys", "hows",
  "lets", "itll", "itd", "everyones", "someones", "anyones", "nobodys", "peoples",
  // Common adverbs & fillers
  "never", "always", "often", "sometimes", "usually", "almost", "already", "really",
  "actually", "literally", "totally", "definitely", "honestly", "finally", "simply",
  "easily", "quickly", "slowly", "clearly", "truly", "maybe", "probably", "perhaps",
  "quite", "rather", "pretty", "indeed", "instead", "anyway", "anyhow", "else", "please",
  "sorry", "yes", "yeah", "yep", "nope", "okay", "ok", "wow", "hey", "hi", "hello", "bye",
  "thanks", "thank", "thankful", "cheers", "cheer", "cheering", "congrats", "congratulations",
  "welcome", "surprise", "surprised", "surprising", "wrapped",
  // Generic adjectives & emotion words (poor hashtags on LinkedIn)
  "good", "great", "best", "better", "bad", "worse", "worst", "nice", "cool", "fun",
  "funny", "happy", "glad", "sad", "proud", "excited", "exciting", "thrilled", "honored",
  "honoured", "humbled", "blessed", "grateful", "awesome", "amazing", "incredible",
  "wonderful", "fantastic", "super", "huge", "big", "bigger", "biggest", "small", "smaller",
  "little", "tiny", "long", "longer", "short", "shorter", "high", "higher", "low", "lower",
  "old", "older", "new", "newer", "young", "early", "earlier", "late", "later", "fast",
  "faster", "slow", "slower", "easy", "easier", "hard", "harder", "simple", "complex",
  "real", "true", "false", "right", "wrong", "left", "sure", "full", "empty", "open",
  "close", "closed", "free", "paid", "clear", "dark", "light", "bright", "strong", "weak",
  "hot", "cold", "warm", "wild", "crazy", "weird", "strange", "special", "different",
  "similar", "ready", "able", "likely", "unlikely", "possible", "impossible", "important",
  "favorite", "favourite", "popular", "main", "major", "minor", "top", "bottom", "single",
  "double", "triple", "extra", "final", "next", "last", "first", "second", "third",
  "fourth", "fifth", "shiny", "messy", "clean", "rough", "raw", "live", "busy", "quiet",
  "manual", "internal", "external", "daily", "weekly", "monthly", "yearly", "annual",
  "entire", "actual", "exact", "basic", "common", "usual", "normal", "honest", "quick",
  "personal", "local", "global", "social", "digital", "human", "modern", "smart",
  "heavy", "deep", "wide", "short", "brief", "ready", "tired", "happy", "lucky",
  "weird", "crazy", "silly", "worth", "total", "certain", "recent", "past", "future",
  // Generic verbs & participles
  "get", "got", "gotten", "gets", "getting", "make", "makes", "made", "making",
  "take", "takes", "took", "taken", "taking", "give", "gives", "gave", "given", "giving",
  "go", "goes", "went", "gone", "going", "come", "comes", "came", "coming",
  "see", "sees", "saw", "seen", "seeing", "look", "looks", "looked", "looking",
  "watch", "watches", "watched", "watching", "read", "reads", "reading",
  "write", "writes", "wrote", "written", "writing", "know", "knows", "knew", "known", "knowing",
  "think", "thinks", "thought", "thinking", "feel", "feels", "felt", "feeling",
  "say", "says", "said", "saying", "tell", "tells", "told", "telling",
  "talk", "talks", "talked", "talking", "speak", "speaks", "spoke", "spoken", "speaking",
  "ask", "asks", "asked", "asking", "answer", "answers", "answered",
  "want", "wants", "wanted", "wanting", "need", "needs", "needed", "needing",
  "use", "uses", "used", "using", "work", "works", "worked", "working",
  "try", "tries", "tried", "trying", "keep", "keeps", "kept", "keeping",
  "put", "puts", "putting", "set", "sets", "setting", "let", "lets", "letting",
  "turn", "turns", "turned", "turning", "move", "moves", "moved", "moving",
  "run", "runs", "ran", "running", "start", "starts", "started", "starting",
  "stop", "stops", "stopped", "stopping", "begin", "begins", "began", "beginning",
  "end", "ends", "ended", "ending", "help", "helps", "helped", "helping",
  "show", "shows", "showed", "shown", "showing", "find", "finds", "found", "finding",
  "call", "calls", "called", "calling", "mean", "means", "meant", "meaning",
  "seem", "seems", "seemed", "become", "becomes", "became", "leave", "leaves", "left",
  "bring", "brings", "brought", "hold", "holds", "held", "send", "sends", "sent",
  "spend", "spends", "spent", "spending", "save", "saves", "saved", "saving",
  "pick", "picks", "picked", "play", "plays", "played", "playing",
  "win", "wins", "won", "winning", "lose", "loses", "lost", "losing",
  "miss", "misses", "missed", "missing", "hit", "hits", "hitting",
  "build", "builds", "built", "building", "grow", "grows", "grew", "grown", "growing",
  "learn", "learns", "learned", "learnt", "share", "shares", "shared", "sharing",
  "love", "loves", "loved", "loving", "like", "likes", "liked", "liking",
  "hate", "enjoy", "enjoys", "enjoyed", "enjoying", "hope", "hopes", "hoped", "hoping",
  "wish", "wishes", "wished", "guess", "remember", "forget", "agree", "disagree",
  "check", "checks", "checked", "checking", "change", "changes", "changed", "changing",
  "meet", "meets", "met", "wait", "waits", "waited", "waiting", "copy", "copies", "copying",
  "replace", "replaced", "beat", "beats", "update", "updates", "updated", "updating",
  "taste", "tastes", "tasted", "ship", "ships", "shipped", "saves", "search", "worked",
  "triage", "ticket", "tickets", "spent", "moved", "moving", "stay", "stays", "stayed",
  "nobody", "anybody", "somebody", "everybody", "someone", "anyone", "everyone",
  "something", "anything", "everything", "nothing",
  // LinkedIn UI / meta words & generic time/container nouns
  "swipe", "scroll", "click", "tap", "drop", "link", "links", "comment", "comments",
  "commented", "commenting", "reaction", "reactions", "react", "reacting", "repost",
  "follow", "follows", "following", "post", "posts", "posted", "posting",
  "word", "words", "line", "lines", "page", "pages", "slide", "slides", "tab", "tabs",
  "thing", "things", "stuff", "way", "ways", "part", "parts", "point", "points",
  "fact", "facts", "lot", "lots", "bit", "kind", "sort", "type", "types", "case", "cases",
  "list", "note", "notes", "side", "place", "places", "people", "person", "guys", "folks",
  "friend", "friends", "time", "times", "moment", "moments", "year", "years", "month",
  "months", "week", "weeks", "day", "days", "today", "tomorrow", "yesterday", "tonight",
  "morning", "afternoon", "evening", "night", "hour", "hours", "minute", "minutes",
  "second", "seconds", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
  "sunday", "number", "numbers", "zero", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten", "hundred", "thousand", "million", "billion",
  "life", "world", "hand", "hands", "head", "eye", "eyes", "face", "idea", "ideas",
]);

/** Valid domain nouns that end in suffixes we otherwise filter out (-ing, -er, -ed). */
const NOUN_ALLOWLIST = new Set([
  "marketing", "engineering", "branding", "consulting", "recruiting", "hiring",
  "coaching", "mentoring", "onboarding", "networking", "storytelling", "copywriting",
  "accounting", "funding", "investing", "bootstrapping", "forecasting", "budgeting",
  "pricing", "scheduling", "planning", "reporting", "outsourcing", "freelancing",
  "upskilling", "reskilling", "learning", "teaching", "training",
  "advertising", "messaging", "positioning", "prospecting", "selling", "publishing",
  "hosting", "designing", "coding", "testing", "debugging", "shipping", "scaling",
  "fundraising", "benchmarking", "brainstorming", "copy", "tooling", "cloud",
  "founder", "founders", "leader", "leaders", "manager", "managers", "developer",
  "developers", "designer", "designers", "engineer", "engineers", "recruiter",
  "recruiters", "marketer", "marketers", "writer", "writers", "creator", "creators",
  "builder", "builders", "mentor", "mentors", "speaker", "speakers", "coach",
  "customer", "customers", "user", "users", "buyer", "buyers", "seller", "sellers",
  "stakeholder", "stakeholders", "newsletter", "newsletters", "career", "careers",
  "server", "servers", "browser", "browsers", "tracker", "ledger", "partner", "partners",
  "employer", "employers", "consumer", "consumers", "researcher", "researchers",
  "analytics", "dashboard", "dashboards", "spreadsheet", "spreadsheets", "metrics",
  "kpi", "kpis", "data", "database", "sql", "saas", "startup", "startups",
  "product", "products", "roadmap", "design", "ux", "ui", "figma", "typography",
  "resume", "interview", "interviews", "salary", "culture", "workflow", "workflows",
  "automation", "software", "frontend", "backend", "fullstack", "devops", "security",
  "cybersecurity", "blockchain", "podcast", "carousel", "headline", "strategy",
  "revenue", "finance", "fintech", "edtech", "healthcare", "operations", "logistics",
  "sales", "growth", "seo", "content", "leadership", "productivity",
  "mindset", "habits", "innovation", "sustainability", "ecommerce", "retail",
]);

/** Curated multi-word phrases mapped directly to real LinkedIn hashtags. */
const KNOWN_PHRASES: [string, string][] = [
  ["year in review", "#YearInReview"],
  ["word of the year", "#YearInReview"],
  ["linkedin wrapped", "#LinkedInWrapped"],
  ["end of year", "#YearInReview"],
  ["lessons learned", "#LessonsLearned"],
  ["personal brand", "#PersonalBranding"],
  ["personal branding", "#PersonalBranding"],
  ["content creation", "#ContentCreation"],
  ["content strategy", "#ContentStrategy"],
  ["content marketing", "#ContentMarketing"],
  ["thought leadership", "#ThoughtLeadership"],
  ["creator economy", "#CreatorEconomy"],
  ["social media", "#SocialMedia"],
  ["digital marketing", "#DigitalMarketing"],
  ["email marketing", "#EmailMarketing"],
  ["brand strategy", "#BrandStrategy"],
  ["growth marketing", "#GrowthMarketing"],
  ["growth strategy", "#GrowthStrategy"],
  ["b2b marketing", "#B2BMarketing"],
  ["b2b sales", "#B2BSales"],
  ["cold outreach", "#ColdOutreach"],
  ["lead generation", "#LeadGeneration"],
  ["product design", "#ProductDesign"],
  ["design system", "#DesignSystems"],
  ["design systems", "#DesignSystems"],
  ["user experience", "#UserExperience"],
  ["user interface", "#UIDesign"],
  ["user research", "#UXResearch"],
  ["graphic design", "#GraphicDesign"],
  ["visual design", "#VisualDesign"],
  ["data analytics", "#DataAnalytics"],
  ["data science", "#DataScience"],
  ["data engineering", "#DataEngineering"],
  ["data visualization", "#DataVisualization"],
  ["business intelligence", "#BusinessIntelligence"],
  ["machine learning", "#MachineLearning"],
  ["deep learning", "#DeepLearning"],
  ["artificial intelligence", "#ArtificialIntelligence"],
  ["generative ai", "#GenerativeAI"],
  ["gen ai", "#GenerativeAI"],
  ["ai agents", "#AIAgents"],
  ["prompt engineering", "#PromptEngineering"],
  ["large language model", "#LLM"],
  ["software engineering", "#SoftwareEngineering"],
  ["software development", "#SoftwareDevelopment"],
  ["web development", "#WebDevelopment"],
  ["full stack", "#FullStack"],
  ["front end", "#Frontend"],
  ["back end", "#Backend"],
  ["open source", "#OpenSource"],
  ["no code", "#NoCode"],
  ["low code", "#LowCode"],
  ["cloud computing", "#CloudComputing"],
  ["product management", "#ProductManagement"],
  ["project management", "#ProjectManagement"],
  ["customer success", "#CustomerSuccess"],
  ["customer experience", "#CustomerExperience"],
  ["career growth", "#CareerGrowth"],
  ["career change", "#CareerChange"],
  ["career journey", "#CareerJourney"],
  ["career advice", "#CareerAdvice"],
  ["job search", "#JobSearch"],
  ["job market", "#JobMarket"],
  ["talent acquisition", "#TalentAcquisition"],
  ["employer branding", "#EmployerBranding"],
  ["human resources", "#HumanResources"],
  ["remote work", "#RemoteWork"],
  ["hybrid work", "#HybridWork"],
  ["future of work", "#FutureOfWork"],
  ["work life balance", "#WorkLifeBalance"],
  ["company culture", "#CompanyCulture"],
  ["team culture", "#TeamCulture"],
  ["mental health", "#MentalHealth"],
  ["public speaking", "#PublicSpeaking"],
  ["time management", "#TimeManagement"],
  ["deep work", "#DeepWork"],
  ["side project", "#SideProject"],
  ["build in public", "#BuildInPublic"],
  ["venture capital", "#VentureCapital"],
  ["personal finance", "#PersonalFinance"],
  ["financial literacy", "#FinancialLiteracy"],
  ["supply chain", "#SupplyChain"],
  ["real estate", "#RealEstate"],
  ["case study", "#CaseStudy"],
  ["team reporting", "#Reporting"],
  ["live dashboard", "#DataVisualization"],
  ["executive presence", "#ExecutivePresence"],
  ["power bi", "#PowerBI"],
  ["scikit learn", "#ScikitLearn"],
  ["apache spark", "#ApacheSpark"],
  ["apache airflow", "#ApacheAirflow"],
  ["apache kafka", "#ApacheKafka"],
  ["hugging face", "#HuggingFace"],
  ["google cloud", "#GoogleCloud"],
  ["feature engineering", "#FeatureEngineering"],
  ["time series", "#TimeSeries"],
  ["ab testing", "#ABTesting"],
  ["a/b testing", "#ABTesting"],
  ["natural language processing", "#NLP"],
  ["computer vision", "#ComputerVision"],
  ["reinforcement learning", "#ReinforcementLearning"],
  ["exploratory data analysis", "#EDA"],
  ["predictive modeling", "#PredictiveModeling"],
  ["causal inference", "#CausalInference"],
  ["statistical modeling", "#Statistics"],
  ["data pipeline", "#DataEngineering"],
  ["data pipelines", "#DataEngineering"],
  ["data lake", "#DataEngineering"],
  ["data scientist", "#DataScience"],
  ["data scientists", "#DataScience"],
  ["data engineer", "#DataEngineering"],
  ["data engineers", "#DataEngineering"],
  ["data analyst", "#DataAnalytics"],
  ["ml engineer", "#MLEngineering"],
  ["next js", "#NextJS"],
  ["node js", "#NodeJS"],
  ["tailwind css", "#TailwindCSS"],
  ["fine tuning", "#FineTuning"],
  ["vector database", "#VectorDB"],
];

/** Exact technology, library, cloud, and data-stack hashtags detected from post mentions. */
const TECH_TAGS: [string, string][] = [
  ["python", "#Python"],
  ["pandas", "#Pandas"],
  ["numpy", "#NumPy"],
  ["scipy", "#SciPy"],
  ["scikit", "#ScikitLearn"],
  ["sklearn", "#ScikitLearn"],
  ["pytorch", "#PyTorch"],
  ["torch", "#PyTorch"],
  ["tensorflow", "#TensorFlow"],
  ["keras", "#Keras"],
  ["xgboost", "#XGBoost"],
  ["lightgbm", "#LightGBM"],
  ["catboost", "#CatBoost"],
  ["shap", "#ExplainableAI"],
  ["mlflow", "#MLflow"],
  ["mlops", "#MLOps"],
  ["airflow", "#ApacheAirflow"],
  ["dbt", "#dbt"],
  ["spark", "#ApacheSpark"],
  ["pyspark", "#PySpark"],
  ["snowflake", "#Snowflake"],
  ["databricks", "#Databricks"],
  ["bigquery", "#BigQuery"],
  ["redshift", "#Redshift"],
  ["duckdb", "#DuckDB"],
  ["polars", "#Polars"],
  ["jupyter", "#Jupyter"],
  ["matplotlib", "#DataVisualization"],
  ["seaborn", "#DataVisualization"],
  ["plotly", "#Plotly"],
  ["streamlit", "#Streamlit"],
  ["gradio", "#Gradio"],
  ["huggingface", "#HuggingFace"],
  ["langchain", "#LangChain"],
  ["langgraph", "#LangGraph"],
  ["llamaindex", "#LlamaIndex"],
  ["openai", "#OpenAI"],
  ["anthropic", "#Anthropic"],
  ["claude", "#Claude"],
  ["gemini", "#Gemini"],
  ["tableau", "#Tableau"],
  ["powerbi", "#PowerBI"],
  ["looker", "#Looker"],
  ["excel", "#Excel"],
  ["sql", "#SQL"],
  ["postgres", "#PostgreSQL"],
  ["postgresql", "#PostgreSQL"],
  ["mysql", "#MySQL"],
  ["mongodb", "#MongoDB"],
  ["redis", "#Redis"],
  ["kafka", "#ApacheKafka"],
  ["cuda", "#CUDA"],
  ["onnx", "#ONNX"],
  ["statsmodels", "#Statistics"],
  ["ggplot", "#RStats"],
  ["tidyverse", "#RStats"],
  ["rstudio", "#RStats"],
  ["kaggle", "#Kaggle"],
  ["react", "#React"],
  ["nextjs", "#NextJS"],
  ["typescript", "#TypeScript"],
  ["javascript", "#JavaScript"],
  ["nodejs", "#NodeJS"],
  ["fastapi", "#FastAPI"],
  ["django", "#Django"],
  ["flask", "#Flask"],
  ["golang", "#GoLang"],
  ["rust", "#Rust"],
  ["java", "#Java"],
  ["kotlin", "#Kotlin"],
  ["swift", "#Swift"],
  ["flutter", "#Flutter"],
  ["docker", "#Docker"],
  ["kubernetes", "#Kubernetes"],
  ["k8s", "#Kubernetes"],
  ["terraform", "#Terraform"],
  ["aws", "#AWS"],
  ["azure", "#Azure"],
  ["gcp", "#GoogleCloud"],
  ["vercel", "#Vercel"],
  ["supabase", "#Supabase"],
  ["firebase", "#Firebase"],
  ["github", "#GitHub"],
  ["graphql", "#GraphQL"],
  ["figma", "#Figma"],
  ["tailwind", "#TailwindCSS"],
  ["playwright", "#Playwright"],
  ["notion", "#Notion"],
  ["stripe", "#Stripe"],
];

interface TopicCluster {
  id: string;
  match: string[];
  phrases?: string[];
  tags: string[];
}

const TOPIC_CLUSTERS: TopicCluster[] = [
  {
    id: "wrapped",
    match: [
      "wrapped", "recap", "rewind", "reflection", "reflections", "reflect",
      "milestone", "milestones", "anniversary", "grateful", "gratitude",
      "thank", "thanks", "thankful", "celebrate", "celebrating", "celebration",
      "journey", "highlight", "highlights", "2024", "2025", "2026", "2027",
      "cheering", "cheers", "congrats", "congratulations", "surprise",
    ],
    phrases: ["year in review", "word of the year", "linkedin wrapped", "end of year", "looking back"],
    tags: [
      "#YearInReview", "#LinkedInWrapped", "#LinkedInCommunity", "#Gratitude",
      "#CareerJourney", "#Milestones", "#Reflection", "#PersonalGrowth",
      "#Community", "#ProfessionalGrowth",
    ],
  },
  {
    id: "linkedin",
    match: [
      "linkedin", "carousel", "hook", "hooks", "followers", "connections",
      "connection", "engagement", "community", "creator", "creators", "feed",
      "profile", "network", "networking", "algorithm", "comment", "comments",
      "commenting", "reactions", "reaction", "swipe", "repost", "impressions",
    ],
    phrases: ["personal brand", "personal branding", "creator economy", "thought leadership"],
    tags: [
      "#LinkedIn", "#LinkedInCommunity", "#LinkedInTips", "#PersonalBranding",
      "#Networking", "#ContentCreation", "#CreatorEconomy", "#DigitalPresence",
      "#ThoughtLeadership", "#SocialMedia",
    ],
  },
  {
    id: "ai",
    match: [
      "ai", "llm", "llms", "gpt", "chatgpt", "claude", "gemini", "agent", "agents",
      "automation", "automate", "automated", "prompt", "prompts", "model", "models",
      "neural", "copilot", "rag", "inference", "chatbot", "agi",
    ],
    phrases: ["machine learning", "artificial intelligence", "generative ai", "gen ai", "ai agents", "prompt engineering"],
    tags: [
      "#AI", "#ArtificialIntelligence", "#GenerativeAI", "#Automation",
      "#MachineLearning", "#AIAgents", "#FutureOfWork", "#PromptEngineering",
      "#TechInnovation", "#Productivity",
    ],
  },
  {
    id: "datascience",
    match: [
      "datascience", "python", "pandas", "numpy", "scipy", "sklearn", "scikit",
      "pytorch", "tensorflow", "keras", "xgboost", "lightgbm", "catboost",
      "jupyter", "kaggle", "notebook", "notebooks", "statistics", "statistical",
      "regression", "classification", "clustering", "bayesian", "causal",
      "probability", "hypothesis", "experiment", "experimentation", "forecast",
      "forecasting", "timeseries", "eda", "modeling", "modelling", "shap",
      "mlops", "mlflow", "polars", "duckdb", "databricks", "snowflake",
      "pyspark", "spark", "dataset", "datasets", "embeddings", "vector",
      "accuracy", "precision", "recall", "statsmodels", "tidyverse", "ggplot",
      "nlp", "churn",
    ],
    phrases: [
      "data science", "data scientist", "data scientists", "machine learning",
      "deep learning", "predictive modeling", "feature engineering", "time series",
      "a/b testing", "ab testing", "exploratory data analysis", "causal inference",
      "statistical modeling", "computer vision", "natural language processing",
      "scikit learn", "hugging face", "reinforcement learning",
    ],
    tags: [
      "#DataScience", "#MachineLearning", "#Python", "#MLOps",
      "#PredictiveModeling", "#Statistics", "#FeatureEngineering", "#DataAnalytics",
      "#DeepLearning", "#AI",
    ],
  },
  {
    id: "data",
    match: [
      "data", "analytics", "analyst", "dashboard", "dashboards", "sql",
      "spreadsheet", "spreadsheets", "excel", "sheets", "reporting", "report",
      "metrics", "metric", "kpi", "kpis", "bi", "tableau", "powerbi", "looker",
      "warehouse", "pipeline", "pipelines", "etl", "dbt", "airflow", "bigquery",
      "redshift", "kafka", "lakehouse", "chart", "charts",
    ],
    phrases: ["data analytics", "data engineering", "data visualization", "business intelligence", "team reporting", "live dashboard", "power bi", "data pipeline", "data analyst", "data engineer"],
    tags: [
      "#DataAnalytics", "#BusinessIntelligence", "#DataEngineering", "#DataVisualization",
      "#Reporting", "#Metrics", "#SQL", "#Analytics", "#DataDriven", "#Operations",
    ],
  },
  {
    id: "design",
    match: [
      "design", "designer", "designers", "ux", "ui", "figma", "typography", "font",
      "fonts", "layout", "wireframe", "prototype", "branding", "visual", "aesthetic",
      "accessibility", "portfolio", "colors", "palette", "illustration", "motion",
    ],
    phrases: ["product design", "design system", "design systems", "user experience", "user interface", "user research", "graphic design", "visual design"],
    tags: [
      "#Design", "#ProductDesign", "#UXDesign", "#UIDesign", "#DesignSystems",
      "#UserExperience", "#Figma", "#Typography", "#CreativeDirection", "#Accessibility",
    ],
  },
  {
    id: "product",
    match: [
      "product", "products", "roadmap", "feature", "features", "user", "users",
      "customer", "customers", "saas", "mvp", "discovery", "retention", "churn",
      "activation", "onboarding", "feedback", "backlog", "sprint", "iteration",
    ],
    phrases: ["product management", "product led", "product market fit", "customer experience"],
    tags: [
      "#ProductManagement", "#Product", "#SaaS", "#ProductStrategy", "#CustomerExperience",
      "#UX", "#Roadmap", "#ProductDiscovery", "#Retention", "#Tech",
    ],
  },
  {
    id: "engineering",
    match: [
      "code", "coding", "developer", "developers", "engineering", "engineer", "engineers",
      "software", "frontend", "backend", "fullstack", "api", "apis", "nextjs", "react",
      "typescript", "javascript", "node", "rust", "golang", "deploy", "deployment",
      "github", "git", "bug", "bugs", "refactor", "architecture", "cloud", "aws",
      "docker", "kubernetes", "devops", "database", "testing", "security",
    ],
    phrases: ["software engineering", "software development", "web development", "full stack", "open source", "cloud computing"],
    tags: [
      "#SoftwareEngineering", "#WebDevelopment", "#Programming", "#Developers",
      "#Tech", "#Coding", "#Frontend", "#Backend", "#OpenSource", "#SystemDesign",
    ],
  },
  {
    id: "leadership",
    match: [
      "leadership", "leader", "leaders", "manager", "managers", "management",
      "executive", "ceo", "cto", "director", "team", "teams", "teamwork", "culture",
      "trust", "accountability", "delegation", "mentorship", "mentor", "coaching",
      "async", "remote", "hybrid", "alignment", "vision", "decision", "decisions",
    ],
    phrases: ["company culture", "team culture", "remote work", "hybrid work", "future of work", "executive presence"],
    tags: [
      "#Leadership", "#Management", "#Teamwork", "#CompanyCulture", "#FutureOfWork",
      "#RemoteWork", "#WorkplaceCulture", "#ExecutiveLeadership", "#PeopleFirst", "#Coaching",
    ],
  },
  {
    id: "careers",
    match: [
      "hiring", "hire", "hired", "recruiter", "recruiters", "recruiting", "recruitment",
      "resume", "cv", "interview", "interviews", "job", "jobs", "career", "careers",
      "salary", "compensation", "offer", "candidate", "candidates", "talent",
      "layoff", "layoffs", "promotion", "networking", "portfolio", "internship",
    ],
    phrases: ["career growth", "career change", "job search", "job market", "talent acquisition", "employer branding", "human resources"],
    tags: [
      "#Hiring", "#CareerGrowth", "#JobSearch", "#Careers", "#Recruiting",
      "#TalentAcquisition", "#ResumeTips", "#InterviewTips", "#HR", "#Workplace",
    ],
  },
  {
    id: "writing",
    match: [
      "writing", "writer", "writers", "copywriting", "copywriter", "story", "stories",
      "storytelling", "headline", "headlines", "newsletter", "newsletters", "blog",
      "editing", "editor", "draft", "drafts", "voice", "clarity", "audience",
    ],
    phrases: ["content creation", "content strategy", "content marketing", "thought leadership"],
    tags: [
      "#Writing", "#Copywriting", "#Storytelling", "#ContentCreation", "#WritingTips",
      "#ContentStrategy", "#Communication", "#CreatorEconomy", "#Newsletter", "#Clarity",
    ],
  },
  {
    id: "marketing",
    match: [
      "marketing", "marketer", "seo", "sem", "brand", "branding", "campaign", "campaigns",
      "conversion", "conversions", "funnel", "funnels", "leads", "outreach", "sales",
      "b2b", "b2c", "ads", "advertising", "positioning", "messaging", "growth",
      "retention", "traffic", "demand", "pipeline", "cold", "prospecting", "crm",
    ],
    phrases: ["digital marketing", "content marketing", "b2b marketing", "b2b sales", "cold outreach", "lead generation", "brand strategy", "growth marketing"],
    tags: [
      "#Marketing", "#DigitalMarketing", "#B2B", "#Growth", "#Sales",
      "#Branding", "#SEO", "#ContentMarketing", "#LeadGeneration", "#DemandGen",
    ],
  },
  {
    id: "startups",
    match: [
      "startup", "startups", "founder", "founders", "cofounder", "bootstrap",
      "bootstrapped", "entrepreneur", "entrepreneurship", "business", "revenue",
      "arr", "mrr", "pricing", "launch", "launched", "investor", "investors",
      "funding", "fundraising", "seed", "vc", "pitch", "customers", "profitable",
    ],
    phrases: ["build in public", "side project", "venture capital", "product market fit"],
    tags: [
      "#Startups", "#Entrepreneurship", "#Founder", "#Business", "#SaaS",
      "#BuildInPublic", "#Growth", "#Revenue", "#Innovation", "#SmallBusiness",
    ],
  },
  {
    id: "productivity",
    match: [
      "productivity", "productive", "habit", "habits", "focus", "workflow", "workflows",
      "routine", "routines", "checklist", "system", "systems", "discipline", "calendar",
      "async", "documentation", "notion", "template", "templates", "efficiency", "goals",
    ],
    phrases: ["time management", "deep work", "work life balance"],
    tags: [
      "#Productivity", "#Workflows", "#Focus", "#Habits", "#TimeManagement",
      "#DeepWork", "#Efficiency", "#PersonalDevelopment", "#Systems", "#WorkSmarter",
    ],
  },
  {
    id: "finance",
    match: [
      "finance", "financial", "investing", "investment", "budget", "budgeting",
      "cashflow", "profit", "margin", "equity", "stock", "stocks", "crypto",
      "accounting", "taxes", "fintech", "wealth", "savings", "economics", "economy",
    ],
    phrases: ["personal finance", "financial literacy"],
    tags: [
      "#Finance", "#Fintech", "#Investing", "#PersonalFinance", "#BusinessFinance",
      "#FinancialLiteracy", "#Economics", "#WealthManagement", "#Entrepreneurship", "#CashFlow",
    ],
  },
  {
    id: "education",
    match: [
      "education", "learning", "course", "courses", "student", "students", "university",
      "college", "school", "teacher", "teachers", "study", "studying", "upskilling",
      "certification", "bootcamp", "workshop", "edtech", "degree", "research",
    ],
    phrases: ["lifelong learning", "online learning"],
    tags: [
      "#Learning", "#Education", "#LifelongLearning", "#EdTech", "#Upskilling",
      "#ProfessionalDevelopment", "#KnowledgeSharing", "#Mentorship", "#GrowthMindset", "#Skills",
    ],
  },
  {
    id: "wellbeing",
    match: [
      "burnout", "stress", "wellness", "wellbeing", "health", "mental", "therapy",
      "rest", "sleep", "balance", "boundaries", "mindfulness", "fitness", "energy",
    ],
    phrases: ["mental health", "work life balance"],
    tags: [
      "#MentalHealth", "#Wellbeing", "#WorkLifeBalance", "#Burnout", "#Health",
      "#WorkplaceWellness", "#Mindfulness", "#SelfCare", "#Resilience", "#HealthyHabits",
    ],
  },
];

const FALLBACK_TAGS = [
  "#LinkedIn",
  "#LinkedInCommunity",
  "#PersonalBranding",
  "#CareerGrowth",
  "#Networking",
  "#ContentCreation",
  "#ProfessionalGrowth",
  "#Leadership",
  "#FutureOfWork",
  "#Productivity",
  "#Learning",
  "#Community",
  "#GrowthMindset",
  "#ThoughtLeadership",
  "#Business",
  "#Strategy",
  "#Storytelling",
  "#WorkSmarter",
  "#CreatorEconomy",
  "#DigitalPresence",
];

function toPascalTag(words: string[]): string {
  const joined = words
    .map((w) => {
      const lower = w.toLowerCase();
      if (ACRONYMS.has(lower)) {
        return lower === "devops" ? "DevOps" : lower === "fintech" ? "FinTech" : lower === "edtech" ? "EdTech" : lower.toUpperCase();
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
  return `#${joined.replace(/[^a-zA-Z0-9]/g, "")}`;
}

function uniquePush(list: string[], seen: Set<string>, tag: string) {
  const clean = tag.trim();
  if (clean.length < 3 || !clean.startsWith("#")) return;
  const key = clean.toLowerCase();
  if (seen.has(key)) return;
  seen.add(key);
  list.push(clean);
}

/** Rejects verbs, gerunds, adjectives, adverbs, and junk tokens from becoming standalone tags/keywords. */
function isCleanTopicWord(word: string): boolean {
  if (STOPWORDS.has(word)) return false;
  if (/^\d+$/.test(word)) return false;
  if (ACRONYMS.has(word) || NOUN_ALLOWLIST.has(word)) return true;
  if (word.length < 4) return false;
  if (/(ing|ed|ly|ful|less|ish|able|ible|iest|ness|wards)$/.test(word)) return false;
  return true;
}

/** Extracts topical concepts locally from a LinkedIn post and builds 20 clean hashtags with zero API key. */
export function generateHashtags(raw: string): HashtagGroups {
  const cleaned = plainText(raw.replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, ""))
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/@[\w.]+/g, " ")
    .replace(/#[\p{L}\d_]+/gu, " ")
    .replace(/[’']s\b/gi, "")
    .replace(/[’']/g, "");

  const normalized = cleaned.toLowerCase().replace(/\s+/g, " ");

  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLineTokens = new Set(
    (lines[0] ?? "").toLowerCase().match(/[a-z][a-z0-9]{1,}/g) ?? [],
  );

  const rawTokens = normalized.match(/[a-z0-9]+/g) ?? [];
  const tokenSet = new Set(rawTokens);

  if (rawTokens.length === 0) {
    return {
      all: FALLBACK_TAGS.slice(0, TARGET_COUNT),
      broad: ["#LinkedIn", "#CareerGrowth", "#Productivity"],
      niche: ["#ContentCreation", "#PersonalBranding", "#Networking"],
      specific: ["#ProfessionalGrowth", "#ThoughtLeadership", "#Storytelling"],
      recommended: ["#LinkedIn", "#PersonalBranding", "#CareerGrowth", "#Networking"],
      keywords: [],
    };
  }

  // Match exact technologies/tools/libraries mentioned in the post
  const matchedTech: { term: string; tag: string }[] = [];
  const seenTechTags = new Set<string>();
  for (const [term, tag] of TECH_TAGS) {
    if (tokenSet.has(term)) {
      const key = tag.toLowerCase();
      if (!seenTechTags.has(key)) {
        seenTechTags.add(key);
        matchedTech.push({ term, tag });
      }
    }
  }

  // Match curated multi-word phrases first (highest topical precision)
  const matchedPhrases: { phrase: string; tag: string }[] = [];
  const seenPhraseTags = new Set<string>();
  for (const [phrase, tag] of KNOWN_PHRASES) {
    const pattern = new RegExp(`\\b${phrase.replace(/\s+/g, "\\s+")}\\b`, "i");
    if (pattern.test(normalized)) {
      const key = tag.toLowerCase();
      if (!seenPhraseTags.has(key)) {
        seenPhraseTags.add(key);
        matchedPhrases.push({ phrase, tag });
      }
    }
  }

  // Score topic keywords (allowlisted/noun-safe only)
  const wordScores = new Map<string, number>();
  for (const t of rawTokens) {
    if (!isCleanTopicWord(t)) continue;
    const boost = firstLineTokens.has(t) ? 1.8 : 1;
    const domainBonus = NOUN_ALLOWLIST.has(t) || ACRONYMS.has(t) ? 0.5 : 0;
    wordScores.set(t, (wordScores.get(t) ?? 0) + boost + domainBonus);
  }

  const rankedWords = Array.from(wordScores.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([w]) => w);

  // Score topic clusters using both keywords (including wrapped/recap signals) and phrase hits
  const clusterHits = TOPIC_CLUSTERS.map((cluster) => {
    let score = 0;
    let uniqueHits = 0;
    for (const kw of cluster.match) {
      if (tokenSet.has(kw)) {
        uniqueHits += 1;
        score += firstLineTokens.has(kw) ? 2.5 : 1.5;
      }
    }
    if (cluster.phrases) {
      for (const ph of cluster.phrases) {
        const pattern = new RegExp(`\\b${ph.replace(/\s+/g, "\\s+")}\\b`, "i");
        if (pattern.test(normalized)) {
          uniqueHits += 1;
          score += 4;
        }
      }
    }
    return { cluster, score, uniqueHits };
  })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || b.uniqueHits - a.uniqueHits);

  // Build ordered buckets of real, human-sounding LinkedIn hashtags
  const broad: string[] = [];
  const niche: string[] = [];
  const specific: string[] = [];
  const bucketSeen = new Set<string>();

  // 1. Broad tags from strongest matched topic clusters
  for (const hit of clusterHits) {
    for (const tag of hit.cluster.tags.slice(0, 2)) {
      if (broad.length < 3) uniquePush(broad, bucketSeen, tag);
    }
  }
  for (const fb of ["#LinkedIn", "#CareerGrowth", "#Networking"]) {
    if (broad.length < 3) uniquePush(broad, bucketSeen, fb);
  }

  // 2. Niche tags from matched curated phrases and secondary cluster tags
  for (const p of matchedPhrases) {
    if (niche.length < 3) uniquePush(niche, bucketSeen, p.tag);
  }
  for (const hit of clusterHits) {
    for (const tag of hit.cluster.tags.slice(2, 5)) {
      if (niche.length < 3) uniquePush(niche, bucketSeen, tag);
    }
  }

  // 3. Specific tags from clean noun keywords (only allowlisted/high-signal nouns)
  for (const w of rankedWords) {
    if (specific.length >= 3) break;
    if (NOUN_ALLOWLIST.has(w) || ACRONYMS.has(w)) {
      uniquePush(specific, bucketSeen, toPascalTag([w]));
    }
  }
  for (const p of matchedPhrases) {
    if (specific.length < 3) uniquePush(specific, bucketSeen, p.tag);
  }
  for (const hit of clusterHits) {
    for (const tag of hit.cluster.tags.slice(5)) {
      if (specific.length < 3) uniquePush(specific, bucketSeen, tag);
    }
  }

  // Recommended tidy 4-tag mix
  const recommended: string[] = [];
  const recSeen = new Set<string>();
  for (const tag of [broad[0], broad[1], niche[0], specific[0]]) {
    if (tag) uniquePush(recommended, recSeen, tag);
  }

  // Build unified list of exactly 20 clean, topical hashtags
  const all: string[] = [];
  const allSeen = new Set<string>();

  // Priority 1: Matched curated multi-word phrases (exact meaning of the post)
  for (const p of matchedPhrases) {
    if (all.length < TARGET_COUNT) uniquePush(all, allSeen, p.tag);
  }

  // Priority 1b: Exact tech stack / libraries / frameworks the post mentions
  for (const t of matchedTech) {
    if (all.length < TARGET_COUNT) uniquePush(all, allSeen, t.tag);
  }

  // Priority 2: Pull proportionally from the strongest matched topic clusters
  // Avoid letting a weak single-word side match (e.g. one mention of "data" or "team")
  // dump 5 unrelated niche tags like #SQL or #RemoteWork.
  const topClusterScore = clusterHits[0]?.score ?? 0;
  const strongHits = clusterHits.filter((c) => c.uniqueHits >= 2 || c.score >= Math.max(3, topClusterScore * 0.45));
  const weakHits = clusterHits.filter((c) => !strongHits.includes(c));

  for (const hit of strongHits.slice(0, 2)) {
    const quota = hit.score >= topClusterScore * 0.75 ? 8 : 5;
    let added = 0;
    for (const tag of hit.cluster.tags) {
      if (all.length >= TARGET_COUNT || added >= quota) break;
      const before = all.length;
      uniquePush(all, allSeen, tag);
      if (all.length > before) added += 1;
    }
  }
  for (const hit of strongHits.slice(2, 4)) {
    let added = 0;
    for (const tag of hit.cluster.tags) {
      if (all.length >= TARGET_COUNT || added >= 3) break;
      const before = all.length;
      uniquePush(all, allSeen, tag);
      if (all.length > before) added += 1;
    }
  }
  // Weak single-word matches contribute at most 2 relevant top tags
  for (const hit of weakHits.slice(0, 2)) {
    let added = 0;
    for (const tag of hit.cluster.tags) {
      if (all.length >= TARGET_COUNT || added >= 2) break;
      const before = all.length;
      uniquePush(all, allSeen, tag);
      if (all.length > before) added += 1;
    }
  }

  // Priority 3: High-confidence clean noun keywords from the post
  for (const w of rankedWords) {
    if (all.length >= TARGET_COUNT) break;
    if (NOUN_ALLOWLIST.has(w) || ACRONYMS.has(w)) {
      uniquePush(all, allSeen, toPascalTag([w]));
    }
  }

  // Priority 4: Remaining tags from any matched cluster
  for (const hit of clusterHits) {
    for (const tag of hit.cluster.tags) {
      if (all.length < TARGET_COUNT) uniquePush(all, allSeen, tag);
    }
  }

  // Priority 5: Fill remaining slots with evergreen LinkedIn hashtags
  for (const fb of FALLBACK_TAGS) {
    if (all.length >= TARGET_COUNT) break;
    uniquePush(all, allSeen, fb);
  }

  // Keywords: matched phrases, exact tech stack terms, and domain noun words
  const keywords: string[] = [];
  const kwSeen = new Set<string>();
  for (const p of matchedPhrases) {
    if (keywords.length >= 4) break;
    if (!kwSeen.has(p.phrase)) {
      kwSeen.add(p.phrase);
      keywords.push(p.phrase);
    }
  }
  for (const t of matchedTech) {
    if (keywords.length >= 8) break;
    if (!kwSeen.has(t.term)) {
      kwSeen.add(t.term);
      keywords.push(t.term);
    }
  }
  for (const w of rankedWords) {
    if (keywords.length >= 8) break;
    if (!NOUN_ALLOWLIST.has(w) && !ACRONYMS.has(w)) continue;
    if (!kwSeen.has(w)) {
      kwSeen.add(w);
      keywords.push(w);
    }
  }
  if (keywords.length === 0) {
    for (const w of rankedWords) {
      if (keywords.length >= 5) break;
      if (!kwSeen.has(w)) {
        kwSeen.add(w);
        keywords.push(w);
      }
    }
  }

  return {
    all: all.slice(0, TARGET_COUNT),
    broad,
    niche,
    specific,
    recommended,
    keywords,
  };
}

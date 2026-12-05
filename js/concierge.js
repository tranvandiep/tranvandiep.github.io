/* ==========================================================================
   Jack Tran 3D Exhibition — Smart Bilingual AI Concierge Router (EN / VI)
   Zero-cost client-side intent & entity matching grounded 100% in data.js
   ========================================================================== */

(function () {
  function normalize(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9+#.\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const PROJECT_ALIASES = {
    "master-orchestrator": ["master orchestrator", "orchestrator", "3d office", "van phong 3d", "three.js", "threejs", "telegram hub", "dual agent"],
    "agentic-ai-suite": ["agentic", "ai suite", "automation suite", "langgraph", "langchain", "openclaw", "picoclaw", "n8n", "antigravity"],
    "gate-defence": ["gate defence", "gate defense", "defence", "defense", "computer vision", "pytorch", "opencv", "xu ly anh"],
    "pos-thietkeweb": ["thietkeweb", "thiet ke web", "pos", "ecommerce", "e-commerce", "ban hang", "inventory", "kho", "themes"],
    "mykiddy-edu": ["mykiddy", "kiddy", "edtech", "giao duc", "flashcard", "game sdk", "tre em"],
    "tuvichanco": ["tuvichanco", "tu vi", "chan co", "zalo mini", "laravel"],
    "note-everything": ["note everything", "ghi chu", "gozic"],
    "fpt-chat": ["fpt chat", "chat", "nhan tin", "messaging", "sso"],
    "fpt-place": ["fpt place", "place", "lbs", "geofencing", "indoor", "dinh vi", "ban do"],
    "myfpt-next": ["myfpt", "my fpt", "workspace", "phe duyet", "oauth2"],
    "linkfiin": ["linkfiin", "recruiter", "tuyen dung", "mang xa hoi", "rabbitmq"],
    "pvionline": ["pvionline", "pvi", "bao hiem", "insurance", "sql server"],
    "security-camera": ["camera", "rtsp", "rtp", "an ninh", "sd202", "live view", "playback"],
    "bravia-smart-tv": ["bravia", "sony", "smart tv", "photoshare", "dlna", "miracast", "wifi direct", "nfc"],
    "japan-mobile-suite": ["docomo", "ntt", "iconcier", "karadanokimochi", "nack5", "dgrandpass", "nhat ban", "japan"],
    "malaysia-transport": ["malaysia", "kl central", "onsite", "transportation", "giao thong", "monkeyrunner"],
    "vng-game-portal": ["vng", "zingplay", "bida", "cam gioi", "tlmn", "co tuong", "co up", "libgdx", "andengine", "game portal"],
  };

  const TECH_GROUP_KEYWORDS = [
    {
      index: 0,
      id: "tech-0",
      keywords: ["ai", "agent", "agentic", "langgraph", "langchain", "openclaw", "picoclaw", "n8n", "antigravity", "claude", "gemini", "copilot", "llm", "pytorch", "opencv", "tri tue nhan tao"],
    },
    {
      index: 1,
      id: "tech-1",
      keywords: ["backend", "spring", "spring boot", "java", "jpa", "hibernate", "kafka", "rabbitmq", "websocket", "node", "nodejs", "express", "fastapi", "python", "laravel", "php", "ruby", "microservices", "api"],
    },
    {
      index: 2,
      id: "tech-2",
      keywords: ["frontend", "front-end", "web", "react", "reactjs", "next", "nextjs", "vue", "vuejs", "angular", "typescript", "three.js", "tailwind", "vite", "zalo", "ui"],
    },
    {
      index: 3,
      id: "tech-3",
      keywords: ["mobile", "android", "kotlin", "ios", "swift", "objective-c", "flutter", "dart", "react native", "expo", "smart tv", "dlna", "rtsp", "di dong"],
    },
    {
      index: 4,
      id: "tech-4",
      keywords: ["cloud", "devops", "docker", "kubernetes", "k8s", "firebase", "database", "db", "mysql", "mongodb", "oracle", "sql server", "db2", "sqlite", "ha tang", "csdl"],
    },
  ];

  function resolveQuery(rawQuery, lang) {
    const DATA = window.PORTFOLIO_DATA;
    const q = normalize(rawQuery);
    const isVi = lang === "vi";

    if (!q) {
      return {
        type: "about",
        targetId: "center",
        speech: isVi
          ? "Xin chào! Tôi là Jack Tran. Hãy hỏi tôi về dự án AI, Fullstack hoặc click vào bất kỳ gian hàng nào nhé!"
          : "Hi! I'm Jack Tran. Ask me about any AI or Fullstack project, or click any booth in the hall!",
        reply: isVi
          ? "Bạn có thể hỏi về **Master Orchestrator**, **FPT Chat**, **Gate Defence**, **công nghệ AI**, hoặc **kinh nghiệm & liên hệ**."
          : "Try asking about **Master Orchestrator**, **FPT Chat**, **Gate Defence**, my **AI tech stack**, or **experience & contact**.",
        suggestions: [],
      };
    }

    // 1. Contact / Hire / CV / Cost Optimization (strict word boundaries so "android" never matches "roi")
    if (/\b(contact|hire|email|cv|resume|zalo|phone|sdt|lien he|thue|hop tac|tai cv|chi phi|cost|roi|upwork|github)\b/.test(q)) {
      return {
        type: "contact",
        targetId: "center",
        speech: isVi
          ? "Nhắn trực tiếp Zalo 0967 025 996 để nhận CV & trao đổi dự án AI / Fullstack nhé!"
          : "Message me directly on Zalo (0967 025 996) to request my CV or discuss your project!",
        reply: isVi
          ? "Tôi đã mở bảng **Liên hệ & Nhận CV qua Zalo** bên phải. Bạn có thể chat trực tiếp Zalo **0967 025 996** hoặc gửi email tới **tranvandiep.it@gmail.com**."
          : "I've opened my **Contact & Zalo** panel on the right. Chat directly on Zalo **0967 025 996** or email **tranvandiep.it@gmail.com**.",
        suggestions: [],
      };
    }

    // 2. About / Experience / Education
    if (/(about|who are you|gioi thieu|ban than|kinh nghiem|experience|career|education|hoc van|hust|bach khoa|tom tat|summary)/.test(q)) {
      return {
        type: "about",
        targetId: "center",
        speech: isVi
          ? "Tôi là Jack Tran — 15+ năm phát triển Fullstack, Mobile và chuyên sâu Agentic AI!"
          : "I'm Jack Tran — 15+ years in Fullstack & Mobile engineering, now focused on production Agentic AI!",
        reply: isVi
          ? "Tôi đã mở hồ sơ **Kinh nghiệm 15+ năm** (VNG → FPT Software → Freelancer & AI) cùng học vấn ĐH Bách Khoa Hà Nội bên phải."
          : "I've opened my **15+ Year Career Timeline** (VNG → FPT Software → Independent AI & Fullstack) and HUST credentials on the right.",
        suggestions: [
          { type: "project", id: "master-orchestrator", label: "Master Orchestrator" },
          { type: "tech", id: "tech-0", label: isVi ? "Công nghệ AI" : "AI Tech Stack" },
        ],
      };
    }

    // 3. Direct Project Match (highest priority for specific project names)
    let bestProj = null;
    let bestScore = 0;
    for (const p of DATA.projects) {
      let score = 0;
      const tEn = normalize(p.title.en);
      const tVi = normalize(p.title.vi);
      if (q.includes(p.id.replace(/-/g, " ")) || q.includes(p.id)) score += 10;
      if (q.length >= 4 && (tEn.includes(q) || tVi.includes(q))) score += 8;

      const aliases = PROJECT_ALIASES[p.id] || [];
      for (const a of aliases) {
        if (q.includes(a)) {
          score += a.length >= 6 ? 7 : 4;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestProj = p;
      }
    }

    // Distinguish "AI tech stack" from "agentic-ai-suite" when user explicitly asks about tech/stack/công nghệ
    const askingTechExplicitly = /(tech|stack|cong nghe|ngon ngu|framework|dung gi|su dung|skill|ky nang|tool)/.test(q);

    if (bestProj && bestScore >= 4 && !(askingTechExplicitly && bestProj.id === "agentic-ai-suite")) {
      return {
        type: "project",
        targetId: bestProj.id,
        speech: isVi
          ? `Cùng tôi tới gian hàng "${bestProj.title.vi}" để xem chi tiết nhé!`
          : `Follow me to the "${bestProj.title.en}" booth — let me walk you through it!`,
        reply: isVi
          ? `Tôi đang di chuyển tới gian hàng **${bestProj.title.vi}** (${bestProj.period}). ${bestProj.summary.vi}`
          : `Walking over to **${bestProj.title.en}** (${bestProj.period}). ${bestProj.summary.en}`,
        suggestions: [],
      };
    }

    // 4. Tech Stack Match (skip if user explicitly asks for projects/san pham without asking for tech/stack)
    const askingProjectsExplicitly = /\b(du an|project|projects|san pham|showcase)\b/.test(q);
    let bestTech = null;
    let bestTechScore = 0;
    for (const tg of TECH_GROUP_KEYWORDS) {
      let sc = 0;
      for (const kw of tg.keywords) {
        if (q.includes(kw)) sc += kw.length >= 5 ? 5 : 3;
      }
      if (sc > bestTechScore) {
        bestTechScore = sc;
        bestTech = tg;
      }
    }

    if (bestTech && !(askingProjectsExplicitly && !askingTechExplicitly) && (askingTechExplicitly || bestTechScore >= 3)) {
      const groupObj = DATA.techStack[bestTech.index];
      const groupTitle = groupObj.group[lang];
      return {
        type: "tech",
        targetId: bestTech.id,
        techIndex: bestTech.index,
        speech: isVi
          ? `Đây là trụ công nghệ "${groupTitle}" — tôi sẽ giới thiệu các công cụ chính!`
          : `Here is my "${groupTitle}" pillar — let me highlight the core stack!`,
        reply: isVi
          ? `Tôi đang đứng tại khu **${groupTitle}**: ${groupObj.items.join(", ")}.`
          : `Presenting **${groupTitle}**: ${groupObj.items.join(", ")}.`,
        suggestions: [],
      };
    }

    // 5. Category / Zone Queries ("dự án AI", "dự án doanh nghiệp", "mobile", "tất cả dự án")
    if (/(du an ai|ai project|project ai|trien lam ai|khu ai)/.test(q)) {
      const aiProjs = DATA.projects.filter((p) => p.category === "ai");
      return {
        type: "zone",
        targetId: "ai",
        speech: isVi
          ? "Chào mừng tới Khu AI & Agentic Lab! Đây là 3 dự án AI chủ lực của tôi."
          : "Welcome to the AI & Agentic Lab! Here are my 3 flagship AI projects.",
        reply: isVi
          ? "Tại **Khu AI & Agentic Lab**, bạn có thể chọn nhanh một trong các dự án sau để tôi dẫn tới giới thiệu:"
          : "In the **AI & Agentic Lab**, pick any flagship project below and I'll walk you right to it:",
        suggestions: aiProjs.map((p) => ({ type: "project", id: p.id, label: p.title[lang].split("—")[0].trim() })),
      };
    }

    if (/(enterprise|doanh nghiep|fullstack|fpt)/.test(q)) {
      const entProjs = DATA.projects.filter((p) => p.category === "enterprise");
      return {
        type: "zone",
        targetId: "enterprise",
        speech: isVi
          ? "Đây là Khu Enterprise Fullstack với các hệ thống tải cao cho FPT & doanh nghiệp!"
          : "Welcome to the Enterprise Fullstack Wing — high-scale platforms for FPT and enterprise clients!",
        reply: isVi
          ? "Chọn dự án doanh nghiệp bạn muốn xem chi tiết:"
          : "Select an enterprise project below for a guided walkthrough:",
        suggestions: entProjs.slice(0, 5).map((p) => ({ type: "project", id: p.id, label: p.title[lang].split("—")[0].trim() })),
      };
    }

    if (/(mobile|tv|game|di dong|app)/.test(q)) {
      const mobProjs = DATA.projects.filter((p) => p.category === "mobile" || p.category === "games");
      return {
        type: "zone",
        targetId: "mobile",
        speech: isVi
          ? "Chào mừng tới Khu Mobile, Smart TV & Games — từ Sony Bravia, Docomo đến MyKiddy & ZingPlay!"
          : "Welcome to the Mobile, Smart TV & Games Wing — from Sony Bravia & Docomo to MyKiddy & ZingPlay!",
        reply: isVi
          ? "Chọn sản phẩm Mobile / Smart TV / Game bạn muốn tôi giới thiệu:"
          : "Pick a Mobile, Smart TV, or Game project below to inspect:",
        suggestions: mobProjs.slice(0, 5).map((p) => ({ type: "project", id: p.id, label: p.title[lang].split("—")[0].trim() })),
      };
    }

    if (/(project|du an|tat ca|all|portfolio|showcase)/.test(q)) {
      return {
        type: "zone",
        targetId: "ai",
        speech: isVi
          ? "Phòng triển lãm trưng bày 17 dự án across AI, Enterprise, Mobile & Games. Bạn muốn xem dự án nào trước?"
          : "This hall showcases 17 projects across AI, Enterprise, Mobile & Games. Which one should we visit first?",
        reply: isVi
          ? "Bạn có thể click trực tiếp bất kỳ gian hàng nào trong phòng 3D hoặc chọn nhanh các dự án nổi bật:"
          : "Click any 3D booth directly or pick a featured showcase below:",
        suggestions: [
          { type: "project", id: "master-orchestrator", label: "Master Orchestrator" },
          { type: "project", id: "fpt-chat", label: "FPT Chat" },
          { type: "project", id: "gate-defence", label: "Gate Defence AI" },
          { type: "project", id: "pos-thietkeweb", label: "POS ThietKeWeb" },
        ],
      };
    }

    // 6. Friendly Fallback
    return {
      type: "about",
      targetId: "center",
      speech: isVi
        ? "Hãy thử hỏi tên một dự án (vd: Master Orchestrator, FPT Chat) hoặc công nghệ (AI, Spring Boot, Flutter) nhé!"
        : "Try asking about a specific project (e.g. Master Orchestrator, FPT Chat) or tech stack (AI, Spring Boot, Flutter)!",
      reply: isVi
        ? "Tôi có thể dẫn bạn đi tham quan **17 dự án** và **5 trụ công nghệ**. Hãy chọn nhanh một chủ đề bên dưới:"
        : "I can walk you through **17 projects** and **5 tech stack pillars**. Pick a quick topic below:",
      suggestions: [
        { type: "project", id: "master-orchestrator", label: "Master Orchestrator" },
        { type: "tech", id: "tech-0", label: isVi ? "Công nghệ AI" : "AI Stack" },
        { type: "project", id: "fpt-chat", label: "FPT Chat" },
        { type: "contact", id: "center", label: isVi ? "Liên hệ & CV" : "Contact & CV" },
      ],
    };
  }

  window.EXHIBITION_CONCIERGE = { resolveQuery };
})();

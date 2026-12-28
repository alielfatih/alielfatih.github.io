/**
 * Bilingual i18n & RTL Support Module (English / Arabic)
 * Persists preference in localStorage ("ae_lang_pref") and supports ?lang=ar|en.
 */

const LANG_KEY = "ae_lang_pref";

export const TRANSLATIONS = {
  en: {
    "brand.name": "Ali Elfatih",
    "brand.sub": "Med × Software",
    "brand.subCv": "ATS CV Studio",
    "skip.content": "Skip to content",
    "skip.cv": "Skip to CV",
    "skip.editor": "Skip to editor",
    "skip.parser": "Skip to parser",

    "nav.myCv": "My CV",
    "nav.allProjects": "All Projects",
    "nav.portfolio": "Portfolio",
    "nav.projects": "Projects",
    "nav.skills": "Skills & Tools",
    "nav.cvViewer": "CV Viewer",
    "nav.cvBuilder": "CV Builder",
    "nav.cvParser": "CV Parser",
    "nav.contact": "Contact",
    "nav.viewAtsCv": "View ATS CV",
    "nav.editCv": "Edit CV",
    "nav.viewCv": "View CV",
    "nav.openBuilder": "Open Builder",

    "subnav.viewCv": "View CV",
    "subnav.pureCv": "Pure ATS CV ↗",
    "subnav.buildEdit": "Build / Edit CV",
    "subnav.importParse": "Import / Parse PDF",

    "hero.availability": "Open to HealthTech & open-source collaborations",
    "hero.titleHtml": 'Bridging <span class="accent-grad">Medicine</span> &amp; Software Engineering',
    "hero.summary": "A third-year medical student with technical expertise in web development and adaptive learning tools. Experienced in leadership, volunteering, and building open-source projects bridging medicine and technology.",
    "hero.ctaViewCv": "View ATS CV",
    "hero.ctaBuildCv": "Build Your Own CV",
    "hero.ctaProjects": "Explore Projects ↓",
    "hero.profileCardHead": "CLINICAL & ENGINEERING PROFILE",
    "hero.importPdf": "Import PDF →",

    "projects.viewAll": "View All Projects →",
    "projects.eyebrow": "Selected Work",
    "projects.title": "Selected Projects",
    "projects.lead": "Highlighted open-source web applications and developer tools shaped by clinical problem-solving and clean modular code.",
    "projects.allEyebrow": "Complete Archive",
    "projects.allTitle": "All Projects",
    "projects.allLead": "Every software project, clinical tool, CLI utility, and open-source experiment.",
    "projects.searchPlaceholder": "Search projects or tech stack…",
    "projects.addProject": "+ Add Project",
    "projects.resetLocal": "Reset Local Additions",
    "projects.frontendEyebrow": "UI & Design Showcase",
    "projects.frontendTitle": "Front-End Design Work",
    "projects.frontendLead": "Interactive front-end designs hosted on GitHub with live embedded previews and source repositories.",
    "projects.previewLive": "Live Preview",
    "projects.desktop": "Desktop",
    "projects.mobile": "Mobile",
    "projects.openNewTab": "Open in New Tab ↗",
    "projects.addModalTitle": "Add a New Project or Design",
    "projects.addModalDesc": "Preview your addition immediately in the browser, then download the updated data.json or copy the snippet to commit to GitHub Pages.",
    "projects.localAddedBadge": "{n} local preview item(s) — export data.json to persist",
    "projects.loading": "Loading projects…",
    "projects.caseStudy": "Case Study",
    "projects.liveDemo": "Live Demo ↗",
    "projects.code": "Code",
    "projects.openLive": "Open Live Project ↗",
    "projects.viewSource": "View Source on GitHub",
    "projects.problem": "Problem",
    "projects.approach": "Architecture & Approach",
    "projects.outcomes": "Key Outcomes",
    "projects.stack": "Stack & Focus",
    "projects.empty": "No projects in this category yet.",
    "projects.cat.all": "All",
    "projects.cat.healthtech": "HealthTech",
    "projects.cat.webapps": "Web Apps",
    "projects.cat.tools": "Tools",

    "skills.eyebrow": "Technical Profile",
    "skills.title": "Skills & Interactive Utility",
    "skills.lead": "Python and Django lead the web framework stack alongside core web languages. Use the live search filter or test keyword alignment against any role description.",
    "skills.searchPlaceholder": "Filter skills (e.g. django, sql, api, clinical)…",
    "skills.clear": "Clear",
    "skills.indexed": "{n} skills indexed",
    "skills.matches": "{m} / {t} matches",
    "skills.matchSingle": "{m} / {t} match",

    "ats.eyebrow": "Live Utility",
    "ats.title": "Role Keyword Quick-Match",
    "ats.desc": "Compare a target job or clinical posting against the live profile & CV data.",
    "ats.match": "Match",
    "ats.presetHealthtech": "HealthTech Django",
    "ats.presetClinical": "Clinical / Medical",
    "ats.presetFrontend": "Web & Frontend",
    "ats.jdLabel": "Paste role keywords or description",
    "ats.jdPlaceholder": "e.g. Looking for a Python, Django, SQL, REST API developer interested in healthcare workflows and Git…",
    "ats.emptyHint": "Pick a preset above or type requirements to see instant keyword coverage.",
    "ats.matched": "Matched",
    "ats.missing": "Not Listed Yet",

    "studio.eyebrow": "Dynamic ATS CV Studio",
    "studio.title": "One JSON store. Every profession. True ATS PDFs.",
    "studio.desc": "Built for both medical and software careers. View Ali's CV, start a fresh ATS CV of your own with Medical/Engineering/Academic presets, export clean selectable PDFs, and re-import them anytime with zero backend.",
    "studio.openViewer": "Open CV Viewer",
    "studio.createOwn": "Create Your Own CV",
    "studio.routeMyCv": "Pure standalone ATS CV — zero extra page content",
    "studio.routeCv": "Clean ATS CV viewer, print view & PDF export",
    "studio.routeEditor": "Start a fresh CV with presets, drag-reorder & live score",
    "studio.routeParser": "Lossless PDF round-trip import & raw text parser",

    "footer.contactHeading": "Contact & Profiles",
    "footer.navHeading": "Navigation",
    "footer.copy": "Copy",
    "footer.availabilityDetails": "Available for Python/Django engineering, clinical tool prototyping, and medical education software.",
    "footer.navProjects": "Selected Projects",
    "footer.navAllProjects": "All Projects (/projects/)",
    "footer.navSkills": "Skills & Interactive Utility",
    "footer.navMyCv": "My CV (/mycv/)",
    "footer.navCv": "ATS CV Viewer (/cv/)",
    "footer.navEditor": "CV Builder (/cv-editor/)",
    "footer.navParser": "PDF / Text Parser (/cv-parser/)",
    "footer.builtFor": "Built cleanly for GitHub Pages.",

    "cv.title": "ATS Curriculum Vitae Viewer",
    "cv.draftTitle": "Your CV Draft — ATS Viewer",
    "cv.loading": "Loading CV…",
    "cv.downloadPdf": "Download ATS PDF",
    "cv.print": "Print",
    "cv.pureCv": "Pure CV ↗",
    "cv.exportJson": "Export JSON",
    "cv.copyPureLink": "Copy Pure Link",
    "cv.atsReadiness": "ATS Readiness",
    "cv.checking": "Checking",
    "cv.atsReady": "ATS Ready",
    "cv.good": "Good",
    "cv.needsWork": "Needs Work",
    "cv.displayExport": "Display & Export",
    "cv.paperSize": "Paper Size",
    "cv.typography": "Typography",
    "cv.paperA4": "A4 (210 × 297 mm)",
    "cv.paperLetter": "US Letter (8.5 × 11 in)",
    "cv.fontSans": "Clean Sans (Helvetica / Inter)",
    "cv.fontSerif": "Academic Serif (Times / Georgia)",
    "cv.switchPreset": "Switch CV Preset",
    "cv.backToOwner": "View Ali's CV",
    "cv.openMyDraft": "View Your Draft CV",
    "cv.resetDefault": "Reset to Default CV",
    "cv.sourceOwner": "Published CV · Updated {date}",
    "cv.sourceDraft": "Your CV Builder draft · Saved locally",
    "cv.sourceImported": "Your imported CV · Saved locally",
    "cv.emptyDraft": "You haven't created a CV draft yet. Open the CV Builder to start fresh, or switch to Ali's published CV.",
    "cv.summaryHeading": "SUMMARY",

    "editor.title": "Dynamic ATS CV Builder",
    "editor.statusFresh": "Fresh blank workspace — auto-saves your own CV locally in your browser.",
    "editor.undo": "Undo",
    "editor.redo": "Redo",
    "editor.loadPreset": "Load Preset",
    "editor.pureCv": "Pure CV ↗",
    "editor.exportJson": "Export JSON",
    "editor.downloadPdf": "Download ATS PDF",
    "editor.tabEdit": "Editor",
    "editor.tabPreview": "Live Preview",
    "editor.headerContact": "Header & Contact Info",
    "editor.atsStandard": "ATS Standard",
    "editor.fullName": "Full Name",
    "editor.headline": "Headline / Title",
    "editor.email": "Email",
    "editor.phone": "Phone (optional)",
    "editor.location": "Location",
    "editor.website": "Website URL",
    "editor.github": "GitHub URL",
    "editor.linkedin": "LinkedIn URL",
    "editor.telegram": "Telegram Handle",
    "editor.availability": "Availability Status",
    "editor.summary": "Professional Summary",
    "editor.pdfPaperSize": "PDF Paper Size",
    "editor.cvTypography": "CV Typography",
    "editor.modularSections": "Modular Sections",
    "editor.addPresetOrCustom": "Add a preset or custom section",
    "editor.addSectionBtn": "+ Add Section",
    "editor.dragHint": "Drag sections by the grip handle (or use ↑ / ↓) to reorder. Toggle visibility to keep medical or tech sections stored without printing them.",
    "editor.importExisting": "Import Existing PDF / Text",
    "editor.loadSampleOwner": "Load Sample (Ali's CV)",
    "editor.clearFresh": "Start Fresh (Clear All)",
    "editor.liveAtsScore": "Live ATS Score",
    "editor.fullView": "View Your Full CV →",
    "editor.choosePreset": "Choose a CV Preset",
    "editor.presetEyebrow": "Profession Templates",
    "editor.presetNote": "Your contact info is preserved; sections are replaced with the selected profession template (you can Undo anytime).",
    "editor.availabilityPlaceholder": "e.g. Open to collaborations",
    "editor.saving": "Saving changes locally…",
    "editor.savedAt": "Saved locally ({time})",
    "editor.sectionCount": "{vis} visible / {total} total",
    "editor.hide": "Hide",
    "editor.show": "Show",
    "editor.copy": "Copy",
    "editor.delete": "Delete",
    "editor.duplicate": "Duplicate",
    "editor.moveUp": "Move up",
    "editor.moveDown": "Move down",
    "editor.dragTitle": "Drag to reorder",
    "editor.skillRow": "Skill Row {n}",
    "editor.entryLabel": "Entry {n}",
    "editor.addSkillRow": "+ Add Skill Row",
    "editor.addEntry": "+ Add Entry",
    "editor.category": "Category",
    "editor.itemsComma": "Items (comma-separated)",
    "editor.catPlaceholder": "e.g. Web Frameworks",
    "editor.entryTitle": "Title / Role / Credential",
    "editor.entrySubtitle": "Subtitle (optional)",
    "editor.entryOrg": "Organization / Hospital / University",
    "editor.entryLocation": "Location",
    "editor.entryStart": "Start Date",
    "editor.entryEnd": "End Date",
    "editor.entryUrl": "Link URL (optional)",
    "editor.entryTags": "Tags / Focus (comma-separated)",
    "editor.entryBullets": "Bullets (one per line)",
    "editor.startPlaceholder": "e.g. Jan 2026",
    "editor.endPlaceholder": "Present",
    "editor.bulletsPlaceholder": "Lead with an action verb…",
    "editor.sectionText": "Section Text",
    "editor.listItems": "Bullet Items (one per line)",
    "editor.type.entries": "entries",
    "editor.type.skills": "skills",
    "editor.type.list": "list",
    "editor.type.text": "text",
    "editor.confirmClear": "Clear all fields and start a fresh blank CV? You can undo this with Undo.",

    "tpl.group.Medical": "Medical",
    "tpl.group.General": "General",
    "tpl.group.Custom": "Custom",
    "tpl.clinical-rotations": "Clinical Rotations",
    "tpl.medical-licenses": "Medical Licenses",
    "tpl.board-certifications": "Board Certifications",
    "tpl.publications": "Research & Publications",
    "tpl.experience": "Experience",
    "tpl.education": "Education",
    "tpl.projects": "Projects",
    "tpl.skills": "Skills Group",
    "tpl.volunteering": "Volunteering & Leadership",
    "tpl.awards": "Honors & Awards",
    "tpl.references": "References",
    "tpl.custom-list": "Custom Bullet List",
    "tpl.custom-text": "Custom Text Block",

    "preset.medical-cv.name": "Medical / Clinical CV",
    "preset.medical-cv.tag": "Healthcare",
    "preset.medical-cv.desc": "Structured for medical students, interns, and physicians: Education, Clinical Rotations, Licenses, Board Certifications, Research & Publications, Skills.",
    "preset.software-cv.name": "Software / HealthTech CV",
    "preset.software-cv.tag": "Engineering",
    "preset.software-cv.desc": "Tailored for Python/Django developers and HealthTech engineers: Experience, Selected Projects, Technical Skills, Education.",
    "preset.academic-cv.name": "Academic / Research CV",
    "preset.academic-cv.tag": "Academia",
    "preset.academic-cv.desc": "Built for fellowships, research labs, and graduate applications: Education, Research & Publications, Teaching/Projects, Awards, Skills.",
    "preset.blank-cv.name": "Blank / Custom CV",
    "preset.blank-cv.tag": "Flexible",
    "preset.blank-cv.desc": "Start from a minimal ATS-friendly skeleton and add only the sections your profession requires.",

    "check.contactPass": "Complete contact header (name, email, links)",
    "check.contactWarn": "Add GitHub, LinkedIn, or website URL",
    "check.contactFail": "Missing full name or valid email address",
    "check.summaryPass": "Concise, ATS-friendly summary length",
    "check.summaryShort": "Summary is brief — aim for 2–4 lines",
    "check.summaryLong": "Summary is long — keep it under 650 chars",
    "check.summaryFail": "Add a professional summary",
    "check.headersPass": "All {n} section headers are ATS-standard",
    "check.headersWarn": "{m}/{n} headers match standard ATS labels",
    "check.headersLow": "Use standard section titles (e.g. EXPERIENCE, EDUCATION, SKILLS)",
    "check.entriesPass": "{e} entries with {b} descriptive bullets",
    "check.entriesWarn": "Add more bullet points describing outcomes & methods",
    "check.entriesFail": "Add at least one experience, rotation, or project entry",
    "check.placeholdersPass": "No unfilled [placeholder] brackets detected",
    "check.placeholdersWarn": "{p} entry contains [placeholder] text to customize",
    "check.pdfPass": "Single-column PDF 1.4 export with standard selectable fonts",

    "parser.title": "Client-Side PDF & CV Parser",
    "parser.sub": "100% browser-based — your PDF never leaves your device. Supports lossless round-trip re-import.",
    "parser.demoBtn": "Run Live Round-Trip Demo",
    "parser.dropTitle": "Drop a PDF or data.json file here",
    "parser.dropDesc": "PDFs generated by this site restore <strong>100% losslessly</strong>. Other text-based PDFs use automatic heading &amp; text extraction.",
    "parser.chooseFile": "Choose File",
    "parser.pasteTitle": "Or Paste Raw CV Text / JSON",
    "parser.parseBtn": "Parse Content",
    "parser.pastePlaceholder": "Paste plain text from a Word doc / LinkedIn profile, or paste a data.json export…",
    "parser.waitingTitle": "Waiting for input",
    "parser.waitingDesc": "Upload a PDF exported from CV Studio, drop a <code>data.json</code> file, paste raw CV text, or click <strong>Run Live Round-Trip Demo</strong> to verify PDF export → re-import end to end.",
    "parser.previewTitle": "Reconstructed ATS CV Preview",
    "parser.previewBadge": "Ready to edit or re-export",
    "parser.openEditor": "Save & Open in CV Editor",
    "parser.openViewer": "Save & View Your CV",
    "parser.reexportPdf": "Re-export PDF",
    "parser.downloadJson": "Download JSON",
    "parser.detectedSections": "Detected Sections",
    "parser.extractedText": "Extracted Text Preview",
    "parser.lossless": "✓ Lossless Round-Trip JSON",
    "parser.heuristic": "Heuristic Text Extraction",

    "lang.toggle": "عربي",
    "lang.toggleAria": "Switch language to Arabic"
  },

  ar: {
    "brand.name": "علي الفاتح",
    "brand.sub": "طب × برمجيات",
    "brand.subCv": "استوديو السيرة الذاتية",
    "skip.content": "انتقل إلى المحتوى",
    "skip.cv": "انتقل إلى السيرة الذاتية",
    "skip.editor": "انتقل إلى المحرر",
    "skip.parser": "انتقل إلى المحلل",

    "nav.myCv": "سيرتي الذاتية",
    "nav.allProjects": "كل المشاريع",
    "nav.portfolio": "المعرض",
    "nav.projects": "المشاريع",
    "nav.skills": "المهارات والأدوات",
    "nav.cvViewer": "عرض السيرة",
    "nav.cvBuilder": "منشئ السيرة",
    "nav.cvParser": "تحليل السيرة",
    "nav.contact": "التواصل",
    "nav.viewAtsCv": "عرض السيرة",
    "nav.editCv": "إنشاء سيرة",
    "nav.viewCv": "عرض السيرة",
    "nav.openBuilder": "افتح المنشئ",

    "subnav.viewCv": "عرض السيرة",
    "subnav.pureCv": "سيرة ATS صافية ↗",
    "subnav.buildEdit": "إنشاء / تعديل السيرة",
    "subnav.importParse": "استيراد / تحليل PDF",

    "hero.availability": "متاح للتعاون في التقنية الصحية والمشاريع مفتوحة المصدر",
    "hero.titleHtml": 'الجسر بين <span class="accent-grad">الطب</span> وهندسة البرمجيات',
    "hero.summary": "طالب طب في السنة الثالثة بخبرة تقنية في تطوير الويب وأدوات التعلم التكيّفي. لدي خبرة في القيادة والعمل التطوعي وبناء مشاريع مفتوحة المصدر تربط بين الطب والتقنية.",
    "hero.ctaViewCv": "عرض السيرة (ATS)",
    "hero.ctaBuildCv": "أنشئ سيرتك الذاتية",
    "hero.ctaProjects": "استكشف المشاريع ↓",
    "hero.profileCardHead": "الملف الطبي والهندسي",
    "hero.importPdf": "استيراد PDF ←",

    "projects.viewAll": "عرض جميع المشاريع ←",
    "projects.eyebrow": "أعمال مختارة",
    "projects.title": "مشاريع مختارة",
    "projects.lead": "أبرز تطبيقات الويب مفتوحة المصدر وأدوات المطورين المستلهمة من التفكير السريري وهندسة البرمجيات النظيفة.",
    "projects.allEyebrow": "الأرشيف الكامل",
    "projects.allTitle": "جميع المشاريع",
    "projects.allLead": "كافة المشاريع البرمجية والأدوات السريرية وتطبيقات سطر الأوامر مفتوحة المصدر.",
    "projects.searchPlaceholder": "ابحث في المشاريع أو التقنيات…",
    "projects.addProject": "+ إضافة مشروع",
    "projects.resetLocal": "مسح الإضافات المحلية",
    "projects.frontendEyebrow": "معرض الواجهات والتصميم",
    "projects.frontendTitle": "أعمال تصميم الواجهات الأمامية",
    "projects.frontendLead": "تصاميم واجهات تفاعلية مستضافة على GitHub مع معاينة حية مدمجة وروابط الشيفرة المصدرية.",
    "projects.previewLive": "معاينة حية",
    "projects.desktop": "سطح المكتب",
    "projects.mobile": "الهاتف",
    "projects.openNewTab": "فتح في تبويب جديد ↗",
    "projects.addModalTitle": "إضافة مشروع أو تصميم جديد",
    "projects.addModalDesc": "عاين الإضافة فوراً داخل المتصفح، ثم حمّل ملف data.json المحدّث أو انسخ المقطع لحفظه في GitHub Pages.",
    "projects.localAddedBadge": "{n} عنصر مضاف محلياً — صدّر data.json للحفظ الدائم",
    "projects.loading": "جارٍ تحميل المشاريع…",
    "projects.caseStudy": "دراسة حالة",
    "projects.liveDemo": "معاينة حية ↗",
    "projects.code": "الشيفرة",
    "projects.openLive": "فتح المشروع الحي ↗",
    "projects.viewSource": "عرض الشيفرة على GitHub",
    "projects.problem": "المشكلة",
    "projects.approach": "البنية والمنهجية",
    "projects.outcomes": "أبرز النتائج",
    "projects.stack": "التقنيات والتركيز",
    "projects.empty": "لا توجد مشاريع في هذا التصنيف حالياً.",
    "projects.cat.all": "الكل",
    "projects.cat.healthtech": "تقنية صحية",
    "projects.cat.webapps": "تطبيقات ويب",
    "projects.cat.tools": "أدوات",

    "skills.eyebrow": "الملف التقني",
    "skills.title": "المهارات والأدوات التفاعلية",
    "skills.lead": "تتصدر Python وDjango أطر عمل الويب إلى جانب لغات الويب الأساسية. استخدم البحث الفوري أو اختبر تطابق المهارات مع أي وصف وظيفي.",
    "skills.searchPlaceholder": "ابحث في المهارات (مثل django, sql, api, سريري)…",
    "skills.clear": "مسح",
    "skills.indexed": "{n} مهارة مفهرسة",
    "skills.matches": "{m} / {t} مطابقة",
    "skills.matchSingle": "{m} / {t} مطابقة",

    "ats.eyebrow": "أداة مباشرة",
    "ats.title": "مطابقة كلمات الوظيفة",
    "ats.desc": "قارن متطلبات أي وظيفة أو فرصة سريرية مع بيانات الملف والسيرة الذاتية مباشرة.",
    "ats.match": "تطابق",
    "ats.presetHealthtech": "Django للتقنية الصحية",
    "ats.presetClinical": "سريري / طبي",
    "ats.presetFrontend": "ويب وواجهات أمامية",
    "ats.jdLabel": "الصق الكلمات المفتاحية أو الوصف الوظيفي",
    "ats.jdPlaceholder": "مثال: مطلوب مطور Python, Django, SQL, REST API مهتم بالتقنية الصحية وGit…",
    "ats.emptyHint": "اختر نموذجاً أعلاه أو اكتب المتطلبات لمشاهدة نسبة التطابق فوراً.",
    "ats.matched": "مطابق",
    "ats.missing": "غير مدرج بعد",

    "studio.eyebrow": "استوديو السيرة الذاتية (ATS)",
    "studio.title": "ملف JSON واحد. لكل التخصصات. PDF متوافق مع ATS.",
    "studio.desc": "مصمم للمسارين الطبي والبرمجي. استعرض سيرتي، أو أنشئ سيرتك الذاتية الخاصة من الصفر بقوالب طبية وهندسية وأكاديمية، وصدّر ملف PDF قابلاً للنسخ والتحليل وأعد استيراده في أي وقت دون خادم.",
    "studio.openViewer": "افتح عارض السيرة",
    "studio.createOwn": "أنشئ سيرتك الذاتية",
    "studio.routeMyCv": "سيرة ATS صافية مستقلة تماماً — دون أي محتوى إضافي",
    "studio.routeCv": "عارض سيرة نظيف مع طباعة وتصدير PDF",
    "studio.routeEditor": "ابدأ سيرة جديدة فارغة مع قوالب وإعادة ترتيب وتقييم فوري",
    "studio.routeParser": "استيراد PDF بلا فقدان بيانات وتحليل النصوص الخام",

    "footer.contactHeading": "التواصل والحسابات",
    "footer.navHeading": "التنقل",
    "footer.copy": "نسخ",
    "footer.availabilityDetails": "متاح لمشاريع Python/Django، ونمذجة الأدوات السريرية، وبرمجيات التعليم الطبي.",
    "footer.navProjects": "مشاريع مختارة",
    "footer.navAllProjects": "جميع المشاريع (/projects/)",
    "footer.navSkills": "المهارات والأدوات التفاعلية",
    "footer.navMyCv": "سيرتي الذاتية (/mycv/)",
    "footer.navCv": "عارض السيرة (/cv/)",
    "footer.navEditor": "منشئ السيرة (/cv-editor/)",
    "footer.navParser": "محلل السيرة (/cv-parser/)",
    "footer.builtFor": "مبني بعناية للنشر على GitHub Pages.",

    "cv.title": "عارض السيرة الذاتية (ATS)",
    "cv.draftTitle": "مسودتك — عارض السيرة (ATS)",
    "cv.loading": "جارٍ تحميل السيرة…",
    "cv.downloadPdf": "تحميل PDF (ATS)",
    "cv.print": "طباعة",
    "cv.pureCv": "سيرة صافية ↗",
    "cv.exportJson": "تصدير JSON",
    "cv.copyPureLink": "نسخ الرابط الصافي",
    "cv.atsReadiness": "جاهزية ATS",
    "cv.checking": "جارٍ الفحص",
    "cv.atsReady": "جاهزة لـ ATS",
    "cv.good": "جيدة",
    "cv.needsWork": "تحتاج تحسيناً",
    "cv.displayExport": "العرض والتصدير",
    "cv.paperSize": "مقاس الورق",
    "cv.typography": "الخط",
    "cv.paperA4": "A4 (210 × 297 مم)",
    "cv.paperLetter": "US Letter (8.5 × 11 إنش)",
    "cv.fontSans": "خط حديث (Sans / Arabic)",
    "cv.fontSerif": "خط أكاديمي (Serif)",
    "cv.switchPreset": "تبديل القالب",
    "cv.backToOwner": "عرض سيرة علي",
    "cv.openMyDraft": "عرض مسودتك الخاصة",
    "cv.resetDefault": "استعادة السيرة الافتراضية",
    "cv.sourceOwner": "السيرة المنشورة · آخر تحديث {date}",
    "cv.sourceDraft": "مسودة منشئ السيرة الخاصة بك · محفوظة محلياً",
    "cv.sourceImported": "سيرتك المستوردة · محفوظة محلياً",
    "cv.emptyDraft": "لم تنشئ مسودة سيرة ذاتية بعد. افتح منشئ السيرة للبدء من الصفر، أو اعرض سيرة علي المنشورة.",
    "cv.summaryHeading": "نبذة مهنية",

    "editor.title": "منشئ السيرة الذاتية التفاعلي",
    "editor.statusFresh": "مساحة عمل فارغة جديدة — تُحفظ سيرتك محلياً في متصفحك تلقائياً.",
    "editor.undo": "تراجع",
    "editor.redo": "إعادة",
    "editor.loadPreset": "تحميل قالب",
    "editor.pureCv": "سيرتك الصافية ↗",
    "editor.exportJson": "تصدير JSON",
    "editor.downloadPdf": "تحميل PDF (ATS)",
    "editor.tabEdit": "المحرر",
    "editor.tabPreview": "معاينة حية",
    "editor.headerContact": "البيانات الأساسية والتواصل",
    "editor.atsStandard": "معيار ATS",
    "editor.fullName": "الاسم الكامل",
    "editor.headline": "المسمى / التخصص",
    "editor.email": "البريد الإلكتروني",
    "editor.phone": "الهاتف (اختياري)",
    "editor.location": "الموقع",
    "editor.website": "الموقع الشخصي",
    "editor.github": "رابط GitHub",
    "editor.linkedin": "رابط LinkedIn",
    "editor.telegram": "معرّف Telegram",
    "editor.availability": "حالة التوفر",
    "editor.summary": "الملخص المهني",
    "editor.pdfPaperSize": "مقاس ورق PDF",
    "editor.cvTypography": "نوع الخط",
    "editor.modularSections": "الأقسام المرنة",
    "editor.addPresetOrCustom": "أضف قسماً جاهزاً أو مخصصاً",
    "editor.addSectionBtn": "+ إضافة قسم",
    "editor.dragHint": "اسحب الأقسام من المقبض (أو استخدم ↑ / ↓) لإعادة الترتيب. يمكنك إخفاء أي قسم دون حذفه.",
    "editor.importExisting": "استيراد ملف PDF / نص",
    "editor.loadSampleOwner": "تحميل نموذج (سيرة علي)",
    "editor.clearFresh": "بدء صفحة فارغة (مسح الكل)",
    "editor.liveAtsScore": "تقييم ATS المباشر",
    "editor.fullView": "عرض سيرتك الكاملة ←",
    "editor.choosePreset": "اختر قالباً للسيرة الذاتية",
    "editor.presetEyebrow": "قوالب التخصصات",
    "editor.presetNote": "سيتم الاحتفاظ ببيانات تواصلك واستبدال الأقسام بالقالب المختار (يمكنك التراجع في أي وقت).",
    "editor.availabilityPlaceholder": "مثال: متاح للتعاون والمشاريع",
    "editor.saving": "جارٍ الحفظ محلياً…",
    "editor.savedAt": "تم الحفظ محلياً ({time})",
    "editor.sectionCount": "{vis} مرئي / {total} إجمالي",
    "editor.hide": "إخفاء",
    "editor.show": "إظهار",
    "editor.copy": "نسخ",
    "editor.delete": "حذف",
    "editor.duplicate": "تكرار",
    "editor.moveUp": "تحريك لأعلى",
    "editor.moveDown": "تحريك لأسفل",
    "editor.dragTitle": "اسحب لإعادة الترتيب",
    "editor.skillRow": "مجموعة مهارات {n}",
    "editor.entryLabel": "بند {n}",
    "editor.addSkillRow": "+ إضافة مجموعة مهارات",
    "editor.addEntry": "+ إضافة بند",
    "editor.category": "الفئة",
    "editor.itemsComma": "العناصر (مفصولة بفاصلة)",
    "editor.catPlaceholder": "مثال: أطر عمل الويب",
    "editor.entryTitle": "العنوان / المسمى / الشهادة",
    "editor.entrySubtitle": "عنوان فرعي (اختياري)",
    "editor.entryOrg": "الجهة / المستشفى / الجامعة",
    "editor.entryLocation": "الموقع",
    "editor.entryStart": "تاريخ البدء",
    "editor.entryEnd": "تاريخ الانتهاء",
    "editor.entryUrl": "الرابط (اختياري)",
    "editor.entryTags": "الوسوم / التركيز (مفصولة بفاصلة)",
    "editor.entryBullets": "النقاط (سطر لكل نقطة)",
    "editor.startPlaceholder": "مثال: يناير 2026",
    "editor.endPlaceholder": "الآن",
    "editor.bulletsPlaceholder": "ابدأ بفعل واضح يصف الأثر…",
    "editor.sectionText": "نص القسم",
    "editor.listItems": "عناصر القائمة (سطر لكل عنصر)",
    "editor.type.entries": "بنود",
    "editor.type.skills": "مهارات",
    "editor.type.list": "قائمة",
    "editor.type.text": "نص",
    "editor.confirmClear": "هل تريد مسح جميع الحقول وبدء سيرة ذاتية فارغة جديدة؟ يمكنك التراجع لاحقاً.",

    "tpl.group.Medical": "طبي وسريري",
    "tpl.group.General": "عام",
    "tpl.group.Custom": "مخصص",
    "tpl.clinical-rotations": "التدريب السريري (Clinical Rotations)",
    "tpl.medical-licenses": "التراخيص الطبية",
    "tpl.board-certifications": "شهادات البورد والاختبارات",
    "tpl.publications": "الأبحاث والمنشورات",
    "tpl.experience": "الخبرات العملية",
    "tpl.education": "التعليم",
    "tpl.projects": "المشاريع",
    "tpl.skills": "مجموعة مهارات",
    "tpl.volunteering": "التطوع والقيادة",
    "tpl.awards": "الجوائز والتكريم",
    "tpl.references": "المراجع",
    "tpl.custom-list": "قائمة نقطية مخصصة",
    "tpl.custom-text": "فقرة نصية مخصصة",

    "preset.medical-cv.name": "سيرة ذاتية طبية / سريرية",
    "preset.medical-cv.tag": "رعاية صحية",
    "preset.medical-cv.desc": "مصممة لطلاب الطب والأطباء: التعليم، التدريب السريري، التراخيص، شهادات البورد، الأبحاث والمنشورات، والمهارات.",
    "preset.software-cv.name": "سيرة برمجيات / تقنية صحية",
    "preset.software-cv.tag": "هندسة",
    "preset.software-cv.desc": "مناسبة لمطوري Python/Django ومهندسي التقنية الصحية: الخبرات، المشاريع المختارة، المهارات التقنية، التعليم.",
    "preset.academic-cv.name": "سيرة أكاديمية / بحثية",
    "preset.academic-cv.tag": "أكاديمي",
    "preset.academic-cv.desc": "مناسبة للزمالات والمختبرات البحثية والدراسات العليا: التعليم، المنشورات، المشاريع، الجوائز، المهارات.",
    "preset.blank-cv.name": "سيرة فارغة / مخصصة",
    "preset.blank-cv.tag": "مرن",
    "preset.blank-cv.desc": "ابدأ بهيكل بسيط متوافق مع ATS وأضف فقط الأقسام التي يحتاجها تخصصك.",

    "check.contactPass": "بيانات التواصل مكتملة (الاسم، البريد، الروابط)",
    "check.contactWarn": "أضف رابط GitHub أو LinkedIn أو موقعاً شخصياً",
    "check.contactFail": "الاسم الكامل أو البريد الإلكتروني الصحيح مفقود",
    "check.summaryPass": "طول الملخص المهني مثالي ومتوافق مع ATS",
    "check.summaryShort": "الملخص قصير — يُفضّل 2 إلى 4 أسطر",
    "check.summaryLong": "الملخص طويل — يُفضّل أن يكون أقل من 650 حرفاً",
    "check.summaryFail": "أضف ملخصاً مهنياً",
    "check.headersPass": "جميع عناوين الأقسام ({n}) قياسية ومتوافقة مع ATS",
    "check.headersWarn": "{m}/{n} من العناوين تطابق التسميات القياسية لـ ATS",
    "check.headersLow": "استخدم عناوين أقسام قياسية (مثل الخبرات، التعليم، المهارات)",
    "check.entriesPass": "{e} بنود مع {b} نقاط وصفية واضحة",
    "check.entriesWarn": "أضف المزيد من النقاط التي توضح النتائج والمنهجية",
    "check.entriesFail": "أضف بنداً واحداً على الأقل (خبرة، تدريب، أو مشروع)",
    "check.placeholdersPass": "لا توجد أقواس [عناصر نائبة] غير مكتملة",
    "check.placeholdersWarn": "{p} بند يحتوي على نص [عنصر نائب] بحاجة للتخصيص",
    "check.pdfPass": "تصدير PDF 1.4 بعمود واحد وخطوط قياسية قابلة للتحديد",

    "parser.title": "محلل ملفات PDF والسيرة الذاتية",
    "parser.sub": "يعمل بالكامل داخل متصفحك — ملفك لا يغادر جهازك أبداً مع دعم الاستيراد بلا فقدان بيانات.",
    "parser.demoBtn": "تجربة دورة التصدير والاستيراد",
    "parser.dropTitle": "اسحب ملف PDF أو data.json هنا",
    "parser.dropDesc": "تُستعاد الملفات المُصدَّرة من هذا الموقع <strong>بدقة 100%</strong>. بقية ملفات PDF النصية تُحلَّل تلقائياً.",
    "parser.chooseFile": "اختر ملفاً",
    "parser.pasteTitle": "أو الصق نص السيرة أو JSON مباشرة",
    "parser.parseBtn": "تحليل المحتوى",
    "parser.pastePlaceholder": "الصق نصاً من Word أو LinkedIn أو محتوى ملف data.json…",
    "parser.waitingTitle": "بانتظار الإدخال",
    "parser.waitingDesc": "ارفع ملف PDF مُصدَّراً من الاستوديو، أو ملف <code>data.json</code>، أو الصق نصاً خاماً، أو جرّب <strong>دورة التصدير والاستيراد</strong>.",
    "parser.previewTitle": "معاينة السيرة المستعادة",
    "parser.previewBadge": "جاهزة للتعديل وإعادة التصدير",
    "parser.openEditor": "حفظ وفتح في المحرر",
    "parser.openViewer": "حفظ وعرض سيرتك",
    "parser.reexportPdf": "إعادة تصدير PDF",
    "parser.downloadJson": "تحميل JSON",
    "parser.detectedSections": "الأقسام المكتشفة",
    "parser.extractedText": "معاينة النص المستخرج",
    "parser.lossless": "✓ استيراد دقيق بلا فقدان بيانات",
    "parser.heuristic": "استخراج نصي تلقائي",

    "lang.toggle": "EN",
    "lang.toggleAria": "تبديل اللغة إلى الإنجليزية"
  }
};

/**
 * Localized Arabic equivalents for Ali's canonical portfolio content.
 * Keeps technical identifiers (Python, Django, SQL, McQuiz, ATS) untouched.
 */
export const AR_PROFILE_CONTENT = {
  projects: {
    "proj-mcquiz": {
      title: "McQuiz",
      summary: "منصة تفاعلية لأسئلة الاختيار من متعدد مستضافة على GitHub Pages لدعم الاستذكار النشط والتحضير المركّز للامتحانات.",
      problem: "يحتاج طلاب الطب والتخصصات التقنية إلى طريقة سريعة وخالية من التشتيت للتدرب على أسئلة MCQ من أي جهاز.",
      approach: "تصميم واجهة ويب خفيفة تعمل من جهة العميل على المسار /McQuiz/ مع تصحيح وملاحظات فورية وتجربة سلسة على الجوال.",
      outcomes: [
        "نشر مباشر على GitHub Pages للوصول الفوري دون إعدادات",
        "جلسات دراسة سريعة ومتجاوبة على الهاتف والحاسوب",
        "بنية مفتوحة المصدر جاهزة لتوسيع بنوك الأسئلة"
      ]
    },
    "proj-ats-cv": {
      title: "منشئ واستوديو السيرة الذاتية (ATS)",
      summary: "منشئ سيرة ذاتية مستقل ومرن لكل التخصصات مع عارض متوافق مع ATS ومنشئ ومحلل PDF داخل المتصفح.",
      problem: "غالباً ما يضطر المطورون والأطباء لإدارة سير ذاتية منفصلة، كما أن ملفات PDF المصورة تفشل في أنظمة تتبع المتقدمين (ATS).",
      approach: "فصل الاستوديو في مجلد مستقل (/cv-builder/) يضم العارض والمنشئ والمحلل مع منشئ PDF 1.4 نقي واستيراد بلا فقدان بيانات.",
      outcomes: [
        "لا يحتاج إلى خادم خلفي — يعمل بالكامل في المتصفح",
        "ينتج ملفات PDF نصية قابلة للتحديد والتحليل بخطوط قياسية",
        "يدعم قوالب طبية وهندسية وأكاديمية ومخصصة"
      ]
    },
    "proj-quizzer-pro": {
      title: "Quizzer Pro",
      summary: "تطبيق للتعلم التكيّفي وإدارة الاختبارات لتنظيم المحتوى الدراسي وتعزيز الاستيعاب.",
      problem: "تعامل أوراق الاختبارات التقليدية جميع المواضيع بالتساوي مما يبطئ التحضير للامتحانات الكثيفة.",
      approach: "تنظيم مجموعات الأسئلة ومسارات التعلم التكيّفي لمساعدة المتعلم على التركيز على نقاط الضعف وتتبع الإتقان.",
      outcomes: [
        "سير عمل للتعلم التكيّفي مخصص للتحضير للامتحانات",
        "إنشاء وإدارة مبسطة للاختبارات",
        "مصمم لجلسات مراجعة سريعة ومركّزة"
      ]
    },
    "proj-rateil-cli": {
      title: "تطبيق Rateil CLI",
      summary: "تطبيق سطر أوامر لبث تلاوات القرآن الكريم مباشرة إلى YouTube وFacebook.",
      problem: "يتطلب إعداد بث متواصل لتلاوات القرآن على عدة منصات خطوات يدوية متكررة في برامج البث التقليدية.",
      approach: "تطوير أداة أتمتة بلغة Python تعمل من سطر الأوامر لتبسيط إدارة البث ونشره إلى YouTube وFacebook.",
      outcomes: [
        "أتمتة البث متعدد المنصات إلى YouTube وFacebook",
        "سير عمل خفيف ومناسب للأجهزة محدودة الموارد",
        "بنية سطر أوامر نظيفة وقابلة للبرمجة"
      ]
    },
    "proj-django-core": {
      title: "تطبيقات ويب مرنة بـ Python وDjango",
      summary: "معماريات ويب خلفية ومتكاملة مفتوحة المصدر تركز على فصل المسؤوليات ونمذجة البيانات النظيفة وسهولة الصيانة.",
      problem: "تصبح الأدوات الصحية والمجتمعية صعبة الصيانة عندما تتداخل طبقة البيانات مع القوالب والتحقق من المدخلات.",
      approach: "بناء أنماط قابلة لإعادة الاستخدام باستخدام تطبيقات Django ونماذج علائقية منظمة وواجهات REST وقواعد SQL.",
      outcomes: [
        "هيكلة برمجية متناسقة ومرنة للتطوير السريع",
        "فصل واضح بين البيانات وطبقات العرض والتحقق",
        "مستودعات موثقة ومفتوحة المصدر على GitHub"
      ]
    }
  },
  skillGroups: {
    "sg-frameworks": { title: "أطر عمل الويب", badge: "أساسي", description: "التقنيات الأساسية لتطوير تطبيقات الويب والأنظمة الخلفية." },
    "sg-languages": { title: "اللغات الأساسية", badge: "لغات", description: "اللغات المستخدمة في تطوير الويب وقواعد البيانات والواجهات." },
    "sg-tooling": { title: "الهندسة والأدوات", badge: "سير العمل", description: "ممارسات تسليم البرمجيات الموثوقة والتعاون مفتوح المصدر." },
    "sg-clinical": { title: "الطب والقيادة", badge: "سريري", description: "التدريب الصحي والتطوع المجتمعي والتنسيق الأكاديمي." }
  },
  highlights: [
    { code: "DISC-01", label: "تركيز مزدوج", value: "MBBS + برمجة", detail: "طالب طب في السنة الثالثة ومطور برمجيات" },
    { code: "CORE-02", label: "التقنية الأساسية", value: "Python / Django", detail: "تطبيقات ويب مرنة وFlask وSQL وAPIs" },
    { code: "DIST-03", label: "المنهج", value: "مفتوح المصدر", detail: "شيفرة مقروءة وسهلة الصيانة" },
    { code: "DOC-04", label: "القيادة", value: "مجتمعي وطبي", detail: "أمين أكاديمي ومتطوع في الصحة العامة" }
  ],
  fullName: "علي الفاتح علي أحمد",
  headline: "طالب طب (السنة الثالثة) ومطور برمجيات",
  location: "أم روابة",
  availability: {
    label: "متاح للتعاون في التقنية الصحية والمشاريع مفتوحة المصدر",
    details: "متاح لمشاريع Python/Django، ونمذجة الأدوات السريرية، وبرمجيات التعليم الطبي."
  },
  summary:
    "طالب طب في السنة الثالثة بخبرة تقنية في تطوير الويب وأدوات التعلم التكيّفي. لدي خبرة في القيادة والعمل التطوعي وبناء مشاريع مفتوحة المصدر تربط بين الطب والتقنية.",
  skillLevels: {
    Core: "أساسي",
    Proficient: "متقن",
    Working: "عملي",
    Training: "قيد التدريب"
  }
};

export function getLang() {
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ar" || param === "en") return param;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    // ignore
  }
  return "en";
}

export function t(key, vars = null) {
  const lang = getLang();
  let str = TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars && typeof vars === "object") {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function applyStaticI18n(lang = getLang()) {
  const l = lang === "ar" ? "ar" : "en";
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (TRANSLATIONS[l]?.[key] !== undefined) el.textContent = TRANSLATIONS[l][key];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    if (TRANSLATIONS[l]?.[key] !== undefined) el.innerHTML = TRANSLATIONS[l][key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (TRANSLATIONS[l]?.[key] !== undefined) el.setAttribute("placeholder", TRANSLATIONS[l][key]);
  });
  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    btn.textContent = TRANSLATIONS[l]["lang.toggle"];
    btn.setAttribute("aria-label", TRANSLATIONS[l]["lang.toggleAria"]);
    btn.setAttribute("title", TRANSLATIONS[l]["lang.toggleAria"]);
  });
}

const langListeners = new Set();
export function onLanguageChange(fn) {
  langListeners.add(fn);
  return () => langListeners.delete(fn);
}

export function setLang(lang) {
  const next = lang === "ar" ? "ar" : "en";
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // ignore
  }
  applyStaticI18n(next);
  langListeners.forEach((fn) => fn(next));
}

export function initLanguage() {
  const current = getLang();
  applyStaticI18n(current);
  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    if (btn.dataset && btn.dataset.langBound === "1") return;
    if (btn.dataset) btn.dataset.langBound = "1";
    btn.addEventListener("click", () => {
      setLang(getLang() === "ar" ? "en" : "ar");
    });
  });
}

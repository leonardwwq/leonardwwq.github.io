import { libraryAssetUrls } from './libraryAssetUrls';

export const libraryCategories = [
  { id: 'literature', title: '文献笔记', en: 'Research notes' },
  { id: 'ai', title: '人工智能', en: 'Artificial intelligence' },
  { id: 'user-research', title: '用户研究', en: 'User research' },
  { id: 'decision', title: '决策研究', en: 'Decision research' },
  { id: 'essays', title: '产品随笔', en: 'Product essays' },
] as const;

export type LibraryCategoryId = typeof libraryCategories[number]['id'];
type NoteText = {
  title: string;
  source: string;
  thoughts: string;
  description: string;
};
export type LibraryEntry = NoteText & {
  id: string;
  categoryId: LibraryCategoryId;
  updatedAt: string;
  featured?: boolean;
  link?: { href: string; label: string };
  related?: { path: string; label: string };
  en: NoteText & { linkLabel?: string; relatedLabel?: string };
};

export const LIBRARY_DEFAULT_VISIBLE = 3;

// Display order follows the entries below. Dates refer to the source notes.
export const libraryEntries: LibraryEntry[] = [
  {
    id: 'lit-human-ai-collaborative-decision', categoryId: 'literature',
    title: "两次「未采纳」",
    source: "人机协同决策的心理学视角",
    updatedAt: '2026-06-03',
    thoughts: "假设 Agent 建议下调出价。优化师查了最近几笔消耗，决定维持原价。另一个优化师没点开建议，也维持原价。两条记录都写着「未采纳」。\n\n我想研究的是第一种情况。读完建议，优化师多查了什么？这些信息有没有改变他维持原价的理由？",
    description: "建议没有被采纳，也可能改变一个人决策前查过的信息。",
    link: { href: "https://www.zhixi.com/view/6f31e59c", label: "知犀思维导图" },
    related: { path: "/work/ai-copilot-assistant/", label: "ASA 全流程投放 Agent" },
    en: {
      title: "Two ways to decline a recommendation",
      source: "A psychological perspective on human–AI decision-making",
      thoughts: "Suppose an agent suggests lowering a bid. One manager reviews recent spending and keeps the bid. Another leaves the message unopened and also keeps the bid. Both decisions count as “advice declined.”\n\nI’m interested in the first case. What did the manager check after reading the advice? Did that information change the reasons for keeping the bid?",
      description: "An unused recommendation may still change what a person checks before deciding.",
      linkLabel: "Zhixi mind map (Chinese)",
      relatedLabel: "ASA Campaign Agent"
    },
  },
  {
    id: 'lit-ai-empathy-computation', categoryId: 'literature',
    title: "谁在给共情打分？",
    source: "当 AI 学习共情：心理学视角下共情计算的主题、场景与优化",
    updatedAt: '2026-06-03',
    thoughts: "旁观者读一段对话，觉得 AI 回得很体贴。收到回复的人却可能只想安静一会儿。读到「共情得分」时，我最想知道的是谁打的分。",
    description: "旁观者和当事人对同一句 AI 回复的感受可能不同。",
    link: { href: "https://www.zhixi.com/view/1fc14dc0", label: "知犀思维导图" },
    en: {
      title: "Who rates empathy?",
      source: "A psychological perspective on computational empathy",
      thoughts: "An observer might find an AI reply considerate. The person receiving it may have wanted a moment of quiet. When a study reports an empathy score, my first question is who supplied the rating.",
      description: "Observers and recipients can rate the same AI response differently.",
      linkLabel: "Zhixi mind map (Chinese)"
    },
  },
  {
    id: 'ai-deep-learning', categoryId: 'ai', featured: true,
    title: "训练到哪一步停？",
    source: "Deep Learning · Ian Goodfellow, Yoshua Bengio, Aaron Courville · 2016",
    updatedAt: '2025-12-08',
    thoughts: "训练误差还在下降，验证误差已经开始上升。要挑一个模型给新数据用，往前翻几轮，可能找到表现更好的版本。",
    description: "训练误差还在下降时，验证误差已经可能开始上升。",
    link: { href: libraryAssetUrls.deepLearningPdf, label: "下载 PDF" },
    en: {
      title: "When should training stop?",
      source: "Deep Learning · Ian Goodfellow, Yoshua Bengio & Aaron Courville · 2016",
      thoughts: "Training error keeps falling while validation error starts to rise. When choosing a model for new data, an earlier checkpoint may be the better choice.",
      description: "What a rising validation error can tell us while training error is still falling.",
      linkLabel: "Download PDF"
    },
  },
  {
    id: 'ai-modern-approach', categoryId: 'ai', featured: true,
    title: "智能体能观察到什么",
    source: "人工智能：现代方法 · Stuart Russell, Peter Norvig（罗素、诺维格） · 2022",
    updatedAt: '2025-09-22',
    thoughts: "Agent 刚改完出价，就能查到新价格。转化数据还在路上。此时可以确认调价成功，至于这次调价划不划算，还得等。",
    description: "出价立即更新，转化稍后才到。什么时候能评价一次调价？",
    en: {
      title: "What an agent can observe",
      source: "Artificial Intelligence: A Modern Approach · Stuart Russell & Peter Norvig · 2022",
      thoughts: "An agent can verify a new bid immediately. Conversions arrive later. At that moment we know the change went through, but we still have to wait to judge its value.",
      description: "A bid change is visible before its effect on conversions can be assessed."
    },
  },
  {
    id: 'ai-boundaries-zhou', categoryId: 'ai',
    title: "读 AI 史时的后见之明",
    source: "智慧的疆界 · 周志明 · 2025",
    updatedAt: '2026-02-18',
    thoughts: "知道后来哪条路走通了，很容易低估当初做选择的难度。读到一个分岔口，可以先把书合上，想想当时手里有多少数据、算力和可用的方法。",
    description: "回到一项技术选择发生的年代，看看当时手里有哪些条件。",
    en: {
      title: "Hindsight in the history of AI",
      source: "The Boundaries of Intelligence · Zhou Zhiming · 2025",
      thoughts: "Knowing which approach went on to succeed makes earlier choices look easy. Pause at a turning point and consider the data, computing power and methods available then.",
      description: "What information and resources were available to researchers at the time?"
    },
  },
  {
    id: 'ai-agi-liujia', categoryId: 'ai',
    title: "先写下自己的答案",
    source: "通用人工智能 · 刘嘉 · 2025",
    updatedAt: '2025-06-14',
    thoughts: "问 AI 之前，先记下自己的答案和理由。看完回复再改一遍，给改动的地方画线。只改了措辞，和改了判断，在纸上看得很清楚。",
    description: "对照提问前后的答案，看看 AI 改变了措辞还是判断。",
    en: {
      title: "Writing down my own answer first",
      source: "Artificial General Intelligence · Liu Jia · 2025",
      thoughts: "Write down an answer and a reason before asking AI. After reading the reply, revise the answer and underline the edits. It’s easier to see where the wording changed and where the reasoning did.",
      description: "A before-and-after exercise for examining the effect of AI advice."
    },
  },
  {
    id: 'ai-cs-overview', categoryId: 'ai',
    title: "删除一个文件",
    source: "计算机科学概论 · J. Glenn Brookshear（布鲁克希尔） · 2022",
    updatedAt: '2026-03-12',
    thoughts: "删掉一个同步文件，电脑上的列表马上少了一行。那台离线的平板呢？对着同一个文件，两台设备暂时会给出两个答案。",
    description: "一台设备离线时，两台设备上的文件列表可能暂时不同。",
    en: {
      title: "Deleting a file",
      source: "Computer Science: An Overview · J. Glenn Brookshear · 2022",
      thoughts: "Delete a synced file and it disappears from the list on the computer. What about the tablet that’s offline? For a while, the two devices can disagree about the same file.",
      description: "What happens to a synced file when one device is offline?"
    },
  },
  {
    id: 'ai-calculus-lifesaver', categoryId: 'ai',
    title: "跑过一棵树的瞬间",
    source: "The Calculus Lifesaver · Adrian Banner · 2007",
    updatedAt: '2026-03-26',
    thoughts: "跑完一公里，距离除以用时，就是平均速度。要估算经过路边那棵树时的速度，可以只算树前后各十米，再缩到各一米。时间间隔趋近于零时，平均速度的极限就是那一刻的速度。",
    description: "把跑步计时的区间逐渐缩短，从平均速度理解瞬时速度。",
    link: { href: libraryAssetUrls.calculusLifesaverMobi, label: "下载 MOBI" },
    en: {
      title: "Speed at a single instant",
      source: "The Calculus Lifesaver · Adrian Banner · 2007",
      thoughts: "Divide a kilometre by the time it took to run it. To estimate speed at a particular tree, use the ten metres on either side, then one metre on either side. As the time interval shrinks to zero, the limit of those averages gives the instantaneous speed.",
      description: "Shorter intervals around a tree illustrate how average speed approaches instantaneous speed.",
      linkLabel: "Download MOBI"
    },
  },
  {
    id: 'ur-design-psychology', categoryId: 'user-research',
    title: "一扇需要贴字的门",
    source: "设计心理学 · 唐纳德·A·诺曼 · 2015",
    updatedAt: '2024-08-15',
    thoughts: "门的两侧装着一模一样的把手，一侧贴「推」，一侧贴「拉」。把「推」那一侧的把手换成平板，两张纸条大概都可以撕掉了。",
    description: "推门还是拉门，把手的形状给了什么提示？",
    link: { href: libraryAssetUrls.urDesignPsychology, label: "下载 PDF" },
    en: {
      title: "A door that needs a sign",
      source: "The Design of Everyday Things · Don Norman · 2015",
      thoughts: "Both sides of the door have identical handles. One sign says PUSH, the other PULL. Put a flat plate on the push side and both signs could probably come down.",
      description: "How handles and push plates signal which way a door opens.",
      linkLabel: "Download PDF"
    },
  },
  {
    id: 'ur-psychological-statistics', categoryId: 'user-research',
    title: "平均分都是 80",
    source: "统计心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "甲班两个学生都考了 80 分，乙班一个 60 分，一个 100 分。两班平均分一样。接下来的一节补习课，该给谁上，讲什么？",
    description: "两组成绩的平均数相同，学生需要的帮助可能完全不同。",
    en: {
      title: "Two ways to average 80",
      source: "Psychological statistics · Course notes",
      thoughts: "One pair of students scored 80 each. Another pair scored 60 and 100. Both pairs averaged 80. Who needs the next tutoring session, and what should it cover?",
      description: "Two pairs of scores show how much variation a mean can hide."
    },
  },
  {
    id: 'ur-experimental-psychology', categoryId: 'user-research',
    title: "第二次做同一道题",
    source: "实验心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "同一个人用两种方法解同一道题，第二次快了。新方法省了时间，还是题做熟了？让一半人先用方法甲，另一半先用方法乙，再看两种方法相差多久。",
    description: "调换解题方法的顺序，检查第二次做题时的练习效应。",
    en: {
      title: "The second attempt",
      source: "Experimental psychology · Course notes",
      thoughts: "Someone solves a problem twice using two methods. The second attempt is faster. Have half the participants try the methods in reverse order to help separate the effect of practice from that of the method.",
      description: "Reversing the order of two methods can help account for practice effects."
    },
  },
  {
    id: 'ur-psychometrics', categoryId: 'user-research',
    title: "相信一条建议，就会照做吗？",
    source: "测量心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "「我相信它的判断」和「我愿意照它说的做」，我会分开问。比如我相信一条路线能省十分钟，但要换三次车，我还是坐直达车。",
    description: "用一次换乘选择，区分对建议的信任和采纳意愿。",
    en: {
      title: "Does trust mean taking the advice?",
      source: "Psychological measurement · Course notes",
      thoughts: "I’d ask about trusting advice and following it separately. I believe the suggested route saves ten minutes. With three transfers along the way, I’d still take the direct bus.",
      description: "A faster route with three transfers illustrates a gap between trusting advice and acting on it."
    },
  },
  {
    id: 'ur-about-face-4', categoryId: 'user-research',
    title: "同一个人，两次打开报告",
    source: "交互设计精髓 · Alan Cooper 等（库伯） · 第 4 版",
    updatedAt: '2024-08-15',
    thoughts: "同一位品牌经理，投放前打开报告挑博主，投放后回来核对交付。前一次关心谁的读者合适，后一次要找约好的那条微博。只写「品牌经理」四个字，设计师很难知道第一屏该放什么。",
    description: "同一份报告在选人和验收时各该展示什么？",
    en: {
      title: "Opening the same report twice",
      source: "About Face, 4th edition · Alan Cooper et al.",
      thoughts: "A brand manager opens a report to find a creator who reaches the right audience. After the campaign, the same person returns to find a promised post. A job title alone tells a designer very little about what belongs on the first screen.",
      description: "What a brand manager needs from a report before and after a campaign."
    },
  },
  {
    id: 'ur-microinteractions', categoryId: 'user-research',
    title: "取消之后",
    source: "微交互 · Dan Saffer（塞弗） · 2013",
    updatedAt: '2024-08-15',
    thoughts: "改了三个字段，点「取消」，页面关闭了。到这里，「取消」和「保存」看起来完全一样。重新打开表单，区别才看得见。",
    description: "重新打开表单，才能看清「取消」保留了哪些改动。",
    link: { href: libraryAssetUrls.urMicrointeractions, label: "下载 PDF" },
    en: {
      title: "After Cancel",
      source: "Microinteractions · Dan Saffer · 2013",
      thoughts: "Edit three fields and press Cancel. The form closes, just as it would after pressing Save. The difference shows up when you open the form again.",
      description: "Reopening a form reveals which edits survived Cancel.",
      linkLabel: "Download PDF"
    },
  },
  {
    id: 'ur-designing-design', categoryId: 'user-research',
    title: "纸杯的温度",
    source: "设计中的设计 · 原研哉 · 2010",
    updatedAt: '2024-08-15',
    thoughts: "一杯热水装进隔热纸杯，手指感觉不到烫。可端起来喝第一口之前，手指原本也替嘴唇试了一次温度。",
    description: "纸杯隔热后，喝第一口之前少了一个判断水温的线索。",
    link: { href: libraryAssetUrls.urDesigningDesign, label: "下载 PDF" },
    en: {
      title: "The warmth of a paper cup",
      source: "Designing Design · Kenya Hara · 2010",
      thoughts: "An insulated cup keeps hot water from burning your fingers. It also takes away the temperature check your fingers used to make for your lips before the first sip.",
      description: "Insulation changes how we judge the temperature of a drink.",
      linkLabel: "Download PDF"
    },
  },
  {
    id: 'ur-social-psychology', categoryId: 'user-research',
    title: "第一个发言的人",
    source: "社会心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "开会时，第一个人说「我觉得挺好」，后面的人要表示反对，往往还得多解释一句。我想试试让每个人先写下自己的判断，讨论结束再翻回去看，哪些意见变了，为什么变。",
    description: "先各自写下意见，再讨论，观察发言顺序和意见变化。",
    en: {
      title: "The first person to speak",
      source: "Social psychology · Course notes",
      thoughts: "Once the first speaker says “Looks good to me,” a dissenter may feel obliged to explain a little more. I’d like to have everyone write down a view before discussion and revisit it afterward to see what changed and why.",
      description: "Recording initial opinions makes it possible to compare them with views after discussion."
    },
  },
  {
    id: 'ur-developmental-psychology', categoryId: 'user-research',
    title: "年龄和经验",
    source: "发展心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "两个人第一次用同一台自助机付款，年长的那位慢了几秒。一个平常扫二维码，另一个平常付现金。对两个人来说，这台机器是一样新的，付款动作却有生有熟。",
    description: "比较自助付款的速度时，怎样区分年龄和使用经验的影响？",
    en: {
      title: "Age and experience",
      source: "Developmental psychology · Course notes",
      thoughts: "Two people try a new checkout machine. The older one takes a few seconds longer. One pays by QR code every day and the other usually pays cash. The machine is new to both, but the steps may be familiar to only one.",
      description: "How payment habits complicate a comparison of checkout speeds across ages."
    },
  },
  {
    id: 'ur-educational-psychology', categoryId: 'user-research',
    title: "例题看懂了以后",
    source: "教育心理学 · 课程笔记",
    updatedAt: '2024-08-15',
    thoughts: "照着例题做对一遍，很难知道自己懂到了哪一步。把条件稍微换一下，甚至只换一种问法，我才知道自己记住了步骤，还是能判断什么时候该用它。",
    description: "换一个条件，看看能否独立判断例题的方法还适不适用。",
    en: {
      title: "After the worked example",
      source: "Educational psychology · Course notes",
      thoughts: "Following a worked example gives me little sense of what I’ve learned. Changing a condition or simply rephrasing the question shows whether I can tell when the method applies.",
      description: "A small change to a problem can reveal whether a student knows when to use a method."
    },
  },
  {
    id: 'decision-cognitive-psychology', categoryId: 'decision',
    title: "记住了结论，忘记了条件",
    source: "认知心理学 · 课程笔记",
    updatedAt: '2026-04-08',
    thoughts: "「这个方案效果更好」很容易记住。隔了几个月再讲给别人听，可能已经说不清当时和谁比、在哪些人身上试过、观察了多久。结论一字没变，听起来却像适用于所有人了。",
    description: "比较对象、样本和观察时间被忘掉之后，结论还剩下什么？",
    en: {
      title: "Remembering a conclusion without its conditions",
      source: "Cognitive psychology · Course notes",
      thoughts: "“This worked better” is easy to remember. Months later the comparison, participants and study period may have slipped away. The same three words now sound as if they apply to everyone.",
      description: "How forgetting the conditions of a study can change the apparent scope of a finding."
    },
  },
  {
    id: 'decision-general-psychology', categoryId: 'decision',
    title: "一句「没看见」",
    source: "普通心理学 · 课程笔记",
    updatedAt: '2026-04-18',
    thoughts: "「没看见」可能是当时注意力在别处，也可能是读到过那行字，却没意识到说的是自己。追问一句「还记得上面写了什么吗？」，两种情况就有可能分开。",
    description: "一句日常回答里，可能混着注意和理解两个问题。",
    en: {
      title: "“I didn’t see it”",
      source: "General psychology · Course notes",
      thoughts: "“I didn’t see it” can mean my attention was elsewhere. I might also have read the words and missed that they applied to me. Asking what I remember of the wording can help tell the two apart.",
      description: "A familiar phrase can describe a lapse in attention or a missed meaning."
    },
  },
  {
    id: 'decision-crowd', categoryId: 'decision',
    title: "转发算赞同吗？",
    source: "乌合之众 · 古斯塔夫·勒庞 · 1895",
    updatedAt: '2026-04-28',
    thoughts: "读勒庞谈群体中的传染，我想到微博上的转发。有人转发是赞同，有人转发只为附一句「这也有人信？」两个人都帮消息传得更远。要看他们的立场，还得读转发时写下的那句话。",
    description: "赞同和质疑都会扩大传播，转发次数很难说明群体意见。",
    en: {
      title: "Does a repost mean agreement?",
      source: "The Crowd · Gustave Le Bon · 1895",
      thoughts: "Le Bon’s account of contagion in crowds brings Weibo reposts to mind. One person agrees. Another adds “Who would believe this?” Both spread the message. Only the accompanying words reveal where they stand.",
      description: "Why repost counts alone tell us little about agreement in a crowd."
    },
  },
  {
    id: 'essay-defaults', categoryId: 'essays',
    title: "默认值改了，昨天保存的选择呢？",
    source: "",
    updatedAt: '',
    thoughts: "给 PRD Builder 做流程精简测试时，有一道题很小，只改一个默认值。\n\n精简版漏问了一句。一个用户昨天手动选了 A，今天默认值改成 B，他再打开页面，看到哪个？新用户第一次打开的页面就算完全正确，老用户的选择也可能被覆盖。\n\n这次精简版少用了 89% 的输入 token，盲评分从 8.5 降到 8。每种规模的任务只测了一次，节省比例还得复测。我把「检查已保存的用户设置」加回了轻量流程。",
    description: "一次精简 PRD Builder 流程的测试，漏掉了老用户的回归检查。",
    related: { path: "/work/prd-builder/", label: "PRD Builder" },
    en: {
      title: "What happens to yesterday’s saved preference?",
      source: "",
      thoughts: "One small task in a PRD Builder test was to change a default.\n\nThe shorter workflow missed a case. Someone chose A yesterday. Today the default changes to B. What will that person see next time? The first visit could look exactly right for a new user while a returning user loses a saved preference.\n\nIn that run, the shorter workflow used 89% fewer input tokens and scored 8 instead of 8.5 in a blind review. Each task size had just one run, so the savings need more testing. I put the check for saved preferences back into the lightweight workflow.",
      description: "A test of a shorter PRD Builder workflow missed a regression check for returning users.",
      relatedLabel: "PRD Builder"
    },
  },
  {
    id: 'essay-export-pricing', categoryId: 'essays',
    title: "数据导出按条收费，热搜查询为什么做会员？",
    source: "",
    updatedAt: '',
    thoughts: "有些客户用波波，只为拿到一张表。给一批账号，取回各平台的作品数据，导出，事情就办完了。\n\n我们把这部分做成了投放助手，按条计费。客户要查多少条，下单前大致就知道。微博用掉一部分，剩下的额度还能接着查抖音。\n\n热搜引擎也从波波拆了出来。一个关键词今天上榜，明天掉下去，下周可能又回来。客户想盯它一个月，很难提前说出会有几条记录。我们给热搜引擎做了会员，按查询次数、可见范围和导出权限分档。",
    description: "投放助手和热搜引擎都从波波拆出，客户付费的方式却不同。",
    related: { path: "/work/bobo-weibo/", label: "波波微博数据分析平台" },
    en: {
      title: "Why we priced exports and trend searches differently",
      source: "",
      thoughts: "Some customers came to Bobo for a single spreadsheet. They had a list of accounts and needed the posts from several platforms in one file.\n\nWe offered exports as a separate product and charged per record. Buyers could estimate the volume before placing an order. After using some of the allowance on Weibo, they could spend the rest on Douyin.\n\nOur trend search also came out of Bobo. A topic might appear today, disappear tomorrow and return next week. A customer who wanted to track it for a month could hardly predict the number of records. We offered memberships with different search limits, access to results and export rights.",
      description: "Two products spun out of Bobo with different pricing for data exports and trend monitoring.",
      relatedLabel: "Bobo Weibo Analytics"
    },
  },
];

export function getEntriesForCategory(categoryId: LibraryCategoryId): LibraryEntry[] {
  return libraryEntries.filter(entry => entry.categoryId === categoryId);
}

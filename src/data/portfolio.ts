import { workProjects, type WorkProject } from './workProjects';


export type CaseSection = {
  title: string;
  paragraphs: string[];
  points?: { title: string; text: string }[];
  closing?: string;
};
export type ProjectPresentation = {
  title: string;
  summary: string;
  status: string;
  role?: string;
  intro: string;
  linkLabels: string[];
  cardNote?: string;
  related?: { label: string; path: string }[];
  note?: string;
  sections: CaseSection[];
};


// Keep historical links to the same agent working.
export const projectAliases: Record<string, string> = {
  'asa-delivery-agent': 'ai-copilot-assistant',
};
export const featuredSlugs = ['ai-copilot-assistant', 'agent-lab'];
export const homeOtherSlugs = ['dsh-cultivation', 'dsh-tavern', 'asa-smart-delivery', 'prd-builder'];
const readingOrder = [
  ...featuredSlugs, ...homeOtherSlugs,
  'bobo-weibo', 'codex-subscription-lite', 'topsocial-shubo', 'aso-self-service',
  'demo-ai-chat', 'demo-ad-assistant', 'demo-hotsearch-engine',
  'finance-system', 'demo-miniprogram-mall', 'saas-community',
];
export const orderedProjects = workProjects
  .filter(project => !projectAliases[project.slug])
  .sort((a, b) => readingOrder.indexOf(a.slug) - readingOrder.indexOf(b.slug));

const presentation: Record<string, Record<'zh' | 'en', ProjectPresentation>> = {
  "ai-copilot-assistant": {
    zh: {
      title: "ASA 全流程投放 Agent",
      summary: "自动分析关键词数据、搭建账户结构，持续监测投放效果，并在授权范围内调优账户。",
      status: "内部上线",
      role: "产品负责人",
      intro: "我为公司内部的 Apple 搜索广告投放团队设计了这款 Agent，负责产品架构、交互设计和上线推进。",
      linkLabels: [
        "交互原型",
        "架构图",
        "ASA 平台"
      ],
      note: "进入平台原型的「导航栏」页，点击顶部「召唤小伙」。原架构图保留了项目旧名 AI Copilot。",
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "优化师同时管理多个账户，既要给新账户选词、分组，也要持续跟踪在投账户的花费和转化。日常监测可以交给 Agent。遇到需要同时调价和改受众的情况，优化师可能只同意其中一项。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [],
          points: [
            {
              title: "账户搭建与监测",
              text: "优化师设定投放目标后，Agent 分析关键词数据，搭建广告系列和广告组。投放期间，Agent 定时检查各账户的花费和转化，发现异常后给出调整方案。"
            },
            {
              title: "账户分析",
              text: "优化师在广告组页面问「最近为什么花得这么快？」时，Agent 会根据当前页面识别广告组，调用相应的查询和分析工具。"
            },
            {
              title: "调优权限",
              text: "我把每条调整建议做成单独的操作，优化师可以改参数、选中其中几项执行。Agent 在授权范围内调优，平台记录每次改动和后续表现。"
            }
          ],
          closing: "<a href=\"/prototypes/ASA投放Agent/session.html\" target=\"_blank\" rel=\"noopener noreferrer\">原型中的模拟案例</a>里，单次转化成本上涨了 32%。Agent 建议下调两个广告组的出价，同时缩小其中一组的受众范围。优化师可以只勾选两项调价，保留原来的受众，观察成本怎么变。"
        }
      ],
      related: [
        {
          label: "两次「未采纳」",
          path: "/library/?entry=lit-human-ai-collaborative-decision"
        }
      ]
    },
    en: {
      title: "ASA Campaign Agent",
      summary: "The agent automates Apple Search Ads campaigns end to end, from keyword analysis and account setup to ongoing monitoring and optimization within approved limits.",
      status: "In use internally",
      role: "Product lead",
      intro: "I led product architecture, interaction design and rollout for our in-house Apple Search Ads team.",
      linkLabels: [
        "Prototype",
        "Architecture",
        "ASA platform"
      ],
      note: "In the platform prototype, choose 召唤小伙 on the navigation page (导航栏). The diagram uses the early project name AI Copilot.",
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Managers set up new accounts while tracking spend and conversions on existing ones. Monitoring can run continuously. A manager may want to approve a bid change and hold off on a new audience for the very same campaign."
          ]
        },
        {
          title: "Solution",
          paragraphs: [],
          points: [
            {
              title: "Setup and monitoring",
              text: "The agent uses campaign goals and keyword data to set up campaigns and ad groups. It monitors spend and conversions on a schedule. It flags anomalies and proposes adjustments."
            },
            {
              title: "Account analysis",
              text: "A manager looking at an ad group can ask “Why are we spending so quickly?” The agent uses the page context to identify the ad group and choose which reports to query."
            },
            {
              title: "Approval",
              text: "I split each proposal into individual actions. Managers can change parameters or approve a subset. The agent executes authorized changes and the platform links them to subsequent results."
            }
          ],
          closing: "In this <a href=\"/prototypes/ASA投放Agent/session.html\" target=\"_blank\" rel=\"noopener noreferrer\">simulated account</a>, cost per acquisition rises 32%. The agent suggests lowering two ad group bids and narrowing the audience for one group. A manager can approve just the bid changes and watch what happens to cost while keeping the audience unchanged."
        }
      ],
      related: [
        {
          label: "Two ways to decline a recommendation",
          path: "/library/?entry=lit-human-ai-collaborative-decision"
        }
      ]
    }
  },
  "agent-lab": {
    zh: {
      title: "Agent Lab",
      summary: "配置 AI 工具的表单和结果页。上一项任务生成的脚本，可以直接用作下一项任务的输入。",
      status: "交互原型 · 浏览器模拟",
      intro: "可以分别试用配置端和工作台。演示数据由浏览器生成，未接入真实模型或工具。",
      linkLabels: [
        "试用工作台",
        "打开配置端",
        "GitHub"
      ],
      cardNote: "浏览器本地模拟，未接入真实模型或工具。",
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "不同工具的输入格式和结果样式各不相同，开发却要反复写表单和结果页。用户接着用另一个工具时，还得来回复制内容。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我沿用了 DSH 插件的配置方式。开发者指定处理任务的 Agent、输入项和结果格式，工作台据此生成工具入口、表单和结果页。",
            "任务记录里可以查到请求、执行过程、结果和额度变化。生成过的脚本可以从记录里直接选取，交给下一个工具。"
          ]
        }
      ]
    },
    en: {
      title: "Agent Lab",
      summary: "Define a tool’s form and results in one configuration, then reuse its output in another task.",
      status: "Interactive prototype · Browser simulation",
      intro: "Try both the configuration panel and the workspace. The demo uses simulated data with no live model or tool connections.",
      linkLabels: [
        "Try the workspace",
        "Configure a tool",
        "GitHub"
      ],
      cardNote: "Runs locally in the browser with simulated models and tools.",
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Each new tool needed a similar set of screens. The work repeated on the user side too. A script generated in one tool had to be copied into the next."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "DSH’s plugin model inspired the design. An administrator selects an agent, defines its inputs and chooses a result template. The workspace builds the entry point, form and result view from those settings.",
            "I made past results a type of input. A user can select the earlier script when starting another task. The run history shows the request, steps, result and change in quota."
          ]
        }
      ]
    }
  },
  "dsh-cultivation": {
    zh: {
      title: "DSH Cultivation",
      summary: "AI 角色会记住和玩家一起经历的事，也会随着关系变化重新理解这些往事。",
      status: "开源插件",
      intro: "我把角色记忆和关系变化做成了独立插件，平时可以用来对话，也可以接入 DSH Tavern。",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "假设你失约了。角色记得你没来，也觉得你不守信用。后来你解释了原因，它或许愿意重新相信你。这时，记忆里该改哪一部分？"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我把「那天没来」存为共同经历，把「不守信用」留在角色对你的判断里。新的经历可以修正判断，最初那件事仍然留在记忆里。",
            "关系、心情和成长状态会影响角色接下来的回应。插件用代码校验状态更新，用户可以自己管理角色和记忆。"
          ]
        }
      ]
    },
    en: {
      title: "DSH Cultivation",
      summary: "An AI character can remember an event and change how it interprets that memory over time.",
      status: "Open-source plugin",
      intro: "I built character memory and relationship development as a standalone plugin for conversations and for DSH Tavern.",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Suppose you miss a meeting. A character remembers you didn’t show up and decides you’re unreliable. You explain the circumstances and they come to trust you again. Which part of the memory should change?"
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I store the missed meeting as a shared event. “Unreliable” belongs to the character’s judgment of you. Later experiences can revise that judgment while the meeting stays in memory.",
            "Relationships, mood and character development inform later replies. The plugin validates state changes in code, and users can manage the characters and their memories."
          ]
        }
      ]
    }
  },
  "dsh-tavern": {
    zh: {
      title: "DSH Tavern",
      summary: "以剧本为主线的文字冒险，AI 角色会按各自的经历和立场回应玩家。",
      status: "可运行原型",
      intro: "玩家沿着剧本推进故事，和不同的 AI 角色交谈。每个角色都有自己的记忆。",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "给玩家多一种选择，剧本就要多写一套回应。把情节全交给模型即兴发挥，几轮以后，前面发生的事又容易失去下文。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "剧本规定关键事件，角色根据各自的经历和立场回应。比如玩家在会谈中透露了秘密，同伴可能担心玩家的安全，对手却看到了要挟的机会。",
            "这次选择会改变人物对玩家的判断和关系。下一场戏里，每个角色都带着自己的记忆出场。长篇故事能保持多久的连贯性，还需要完整游玩来验证。"
          ]
        }
      ],
      related: [
        {
          label: "DSH Cultivation",
          path: "/work/dsh-cultivation/"
        }
      ]
    },
    en: {
      title: "DSH Tavern",
      summary: "A scripted text adventure in which AI characters respond to the player based on their own histories and motives.",
      status: "Working prototype",
      intro: "Players follow a script and talk to AI characters, each with a memory of their own experiences.",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Every extra player choice can mean another branch to write. With free improvisation, an event introduced early in the story can lose its consequences a few scenes later."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "The script sets the key events. Each character reacts from a different perspective. If the player reveals a secret, an ally might fear for the player’s safety while a rival sees a chance for blackmail.",
            "Each character carries their own memory of the choice and their changed relationship with the player into later scenes. How well the story holds together over a full playthrough remains an open question."
          ]
        }
      ],
      related: [
        {
          label: "DSH Cultivation",
          path: "/work/dsh-cultivation/"
        }
      ]
    }
  },
  "asa-smart-delivery": {
    zh: {
      title: "ASA 智能投放平台",
      summary: "代理商用它管理 Apple 搜索广告投放与垫款额度。平台覆盖 1,000 多个广告账户。",
      status: "商业项目",
      role: "产品负责人",
      intro: "我负责需求、原型和上线推进。平台覆盖 <strong>1,000 多个广告账户</strong>，年均管理广告预算超过 <strong>3,000 万美元</strong>。",
      linkLabels: [
        "平台原型",
        "Agent 原型",
        "财务需求",
        "投放 Agent"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "代理商先垫付广告费，按月向客户结算。一个客户名下可能有多个账户，分别看都没问题，合计花费却可能已经超过授信额度。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [],
          points: [
            {
              title: "投放管理",
              text: "优化师可以在账户下搭建广告系列和广告组，批量选词、调价和分配预算。"
            },
            {
              title: "关键词分析",
              text: "我和研发核对了广告平台、第三方归因和业务转化的统计口径。优化师能按关键词查看花费和最终转化，结合相关度和竞争程度调整出价。"
            },
            {
              title: "垫款额度",
              text: "平台按客户汇总名下所有账户的消耗。接近授信上限时预警，超限时自动停投。财务按客户对账、跟进回款。"
            }
          ]
        }
      ]
    },
    en: {
      title: "ASA Ad Platform",
      summary: "Agencies managed Apple Search Ads and client credit limits across more than 1,000 ad accounts.",
      status: "Commercial platform",
      role: "Product lead",
      intro: "I led requirements, prototyping and rollout. The platform covered <strong>over 1,000 ad accounts</strong> and managed <strong>more than US$30 million in annual ad budgets on average</strong>.",
      linkLabels: [
        "Platform prototype",
        "Agent prototype",
        "Finance requirements",
        "Campaign agent"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "The agency paid for ads as they ran and billed each client monthly. A client with several accounts could exceed a shared credit limit even if each account stayed within its own budget."
          ]
        },
        {
          title: "Solution",
          paragraphs: [],
          points: [
            {
              title: "Campaign management",
              text: "Managers work through accounts, campaigns, ad groups and keywords. They use the same hierarchy to select keywords, update bids in bulk and allocate budgets."
            },
            {
              title: "Keyword analysis",
              text: "Engineering and I aligned definitions across ad reports, third-party attribution and business conversions. Managers can trace spend and conversions to individual keywords and vary bids by relevance and competition."
            },
            {
              title: "Credit exposure",
              text: "Spend accrues on individual accounts while the credit limit belongs to the client. The platform checks spend against that limit, warns the team near the threshold and pauses campaigns when the limit is exceeded. Finance reconciles invoices and tracks payment."
            }
          ]
        }
      ]
    }
  },
  "prd-builder": {
    zh: {
      title: "PRD Builder",
      summary: "把跨模块的业务规则写进需求文档和验收用例，自动检查各处引用。",
      status: "开源工具 · Agent Skill",
      intro: "我用 PRD Builder 把 ASA 财务系统一个版本的 <strong>28 项需求</strong> 整理成 <strong>13 个模块</strong>。每个模块都有需求文档、机器可读的规格文件和评审版。",
      linkLabels: [
        "ASA 财务需求",
        "GitHub",
        "虚构示例导览",
        "提交反馈示例",
        "处理反馈示例"
      ],
      note: "财务材料来自真实项目。版本总纲标注「需求梳理中，未交付」。",
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "一笔充值还没到账，服务费率就变了。财务按哪个时点的费率结算？这个答案要在表单、审批和账单中保持一致。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [],
          points: [
            {
              title: "选择流程",
              text: "我按任务范围和风险设计了轻量、标准和项目三种流程。改文案只读相关材料。涉及金额、审批或多个模块时，还要检查权限、状态变化、撤回和异常处理。"
            },
            {
              title: "共用规则",
              text: "跨模块的规则只定义一次，各模块通过编号引用。脚本检查编号和跨页引用，再从源文件生成评审版。"
            },
            {
              title: "验收用例",
              text: "以费用管理中的两笔模拟充值为例。G-05-015 提交时费率为 8%，四天后到账仍按 8% 计算。G-05-016 在午夜前填单，零点后才提交，服务费由 400 变为 320。系统保留原来的输入，标出差额，等经办人核对后再次提交。"
            }
          ]
        }
      ],
      related: [
        {
          label: "默认值改了，昨天保存的选择呢？",
          path: "/library/?entry=essay-defaults"
        }
      ]
    },
    en: {
      title: "PRD Builder",
      summary: "Document business rules across modules and check references in requirements and acceptance tests.",
      status: "Open-source tool · Agent skill",
      intro: "I used PRD Builder to organize <strong>28 requirements</strong> for one ASA finance release into <strong>13 modules</strong>, each with a requirements document, a machine-readable specification and a review copy.",
      linkLabels: [
        "ASA finance requirements",
        "GitHub",
        "Fictional example",
        "Submitting feedback",
        "Handling feedback"
      ],
      note: "The finance materials document real requirements. The release was still in specification when these files were prepared.",
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "A rate can change between the time someone starts a top-up and the time the funds arrive. The form, approval process and invoice all need to agree on when the rate becomes final."
          ]
        },
        {
          title: "Solution",
          paragraphs: [],
          points: [
            {
              title: "Scope",
              text: "I defined lightweight, standard and project workflows. A copy change needs little context. A calculation, approval or dependency across modules calls for deeper checks covering states, permissions, reversals and exceptions."
            },
            {
              title: "Shared decisions",
              text: "A coordinator maintains decisions that apply across modules. Individual tasks document local rules. Requirements, specifications and acceptance cases reference the same identifiers. Scripts check references and generate the review copies."
            },
            {
              title: "Two acceptance cases",
              text: "In Fee Management, G-05-015 keeps the 8% rate at submission even though the funds arrive four days later. In G-05-016 the form was opened before midnight and submitted just after it. The fee changed from 400 to 320. The form keeps the inputs and flags the change so the operator can review and resubmit."
            }
          ]
        }
      ],
      related: [
        {
          label: "What happens to yesterday’s saved preference?",
          path: "/library/?entry=essay-defaults"
        }
      ]
    }
  },
  "bobo-weibo": {
    zh: {
      title: "波波微博数据分析平台",
      summary: "为品牌提供微博博主筛选、投放监测和传播分析，运营期年均收入超过 100 万元。",
      status: "曾付费运营",
      role: "产品负责人",
      intro: "我负责波波从用户调研到付费上线的产品工作。平台采用会员订阅模式，运营期年均收入超过 <strong>100 万元</strong>。",
      linkLabels: [
        "前台原型",
        "移动端原型",
        "后台原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "品牌需要先从大量博主里选出一小批人，再判断谁适合这次合作。把账号按粉丝数排序，容易错过粉丝不多、内容传播却很好的博主。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [],
          points: [
            {
              title: "博主筛选",
              text: "我和研发用主成分分析（PCA）把多项数据归纳成影响力指标，方便初筛。同时保留了<a href=\"/prototypes/波波/前台/博文排行-低粉爆文榜.html\" target=\"_blank\" rel=\"noopener noreferrer\">低粉爆文榜</a>，品牌也可以从一篇表现突出的帖子找到作者。"
            },
            {
              title: "合作判断",
              text: "品牌可以对比粉丝画像、日常博文和<a href=\"/prototypes/波波/前台/博主详情-历史广告.html\" target=\"_blank\" rel=\"noopener noreferrer\">历史广告</a>，看同一个博主发广告时，读者的转发和评论有什么变化。"
            },
            {
              title: "投后复盘",
              text: "平台持续监测博文和话题，报告还原传播路径，供品牌追查哪些转发带来了后续扩散。"
            }
          ]
        }
      ],
      related: [
        {
          label: "AI 投放文案生成助手",
          path: "/work/demo-ai-chat/"
        },
        {
          label: "投放助手",
          path: "/work/demo-ad-assistant/"
        },
        {
          label: "热搜引擎",
          path: "/work/demo-hotsearch-engine/"
        }
      ]
    },
    en: {
      title: "Bobo Weibo Analytics",
      summary: "Brands used Bobo to select Weibo creators and analyze campaigns. Annual revenue averaged over RMB 1 million.",
      status: "Former commercial product",
      role: "Product lead",
      intro: "I led Bobo from customer research through commercial launch. The platform sold memberships and averaged <strong>over RMB 1 million in annual revenue</strong> during operation.",
      linkLabels: [
        "Web prototype",
        "Mobile prototype",
        "Admin prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Brands needed to narrow a long list of creators to a shortlist and then judge fit. Ranking by follower count alone could bury a smaller account whose posts traveled widely."
          ]
        },
        {
          title: "Solution",
          paragraphs: [],
          points: [
            {
              title: "Discovery",
              text: "Engineering and I used principal component analysis to combine several measures into an influence score for screening. A <a href=\"/prototypes/波波/前台/博文排行-低粉爆文榜.html\" target=\"_blank\" rel=\"noopener noreferrer\">separate chart</a> surfaces popular posts from small accounts, giving brands another way to find a creator."
            },
            {
              title: "Shortlisting",
              text: "Brands can compare audiences and post performance, then look through <a href=\"/prototypes/波波/前台/博主详情-历史广告.html\" target=\"_blank\" rel=\"noopener noreferrer\">past sponsored work</a>. They can see how readers responded when a creator wrote for a client."
            },
            {
              title: "Campaign review",
              text: "Bobo monitored posts and topics. Reports traced how reposts carried a campaign to other audiences."
            }
          ]
        }
      ],
      related: [
        {
          label: "AI Ad Copy Assistant",
          path: "/work/demo-ai-chat/"
        },
        {
          label: "Campaign Data Export",
          path: "/work/demo-ad-assistant/"
        },
        {
          label: "Trending Topic Search",
          path: "/work/demo-hotsearch-engine/"
        }
      ]
    }
  },
  "codex-subscription-lite": {
    zh: {
      title: "Codex Subscription 轻量版",
      summary: "保留 Codex 订阅登录和账号管理，搜索与图片生成沿用 DSH 自带的功能。",
      status: "非官方分支 · 基于 WSL043 项目",
      intro: "我保留了订阅接入、账号管理和手机远控相关设置。",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "DSH 已经可以搜索和生成图片。插件再维护一份，用户要决定用哪套设置，宿主更新时也多了一处需要排查的兼容问题。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我移除了插件里的搜索和生图功能，直接使用 DSH 的设置。测试范围限于特定 macOS 和 DSH 版本的安装、激活及状态查询。尚未验证真实登录、对话和手机配对。"
          ]
        }
      ]
    },
    en: {
      title: "Codex Subscription Lite",
      summary: "The plugin handles Codex sign-in and account management. DSH provides search and image generation.",
      status: "Unofficial fork of WSL043’s project",
      intro: "I kept the controls for subscription access, account management and remote access by phone.",
      linkLabels: [
        "GitHub"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "DSH already supports search and image generation. Keeping a second implementation in the plugin gave users duplicate settings and introduced another place for compatibility problems."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "DSH now handles search and images. The fork keeps sign-in, account management and the settings required for phone control. I checked installation, activation and status queries on one macOS and DSH configuration. Live sign-in, conversations and phone pairing remain unverified."
          ]
        }
      ]
    }
  },
  "topsocial-shubo": {
    zh: {
      title: "TopSocial 数据分析平台（数播）",
      summary: "品牌可跨平台筛选达人，在线下单、排期并验收投放成果。",
      status: "商业平台",
      role: "产品与交互设计",
      intro: "我负责界面改版和自助下单流程设计，参与效果报告联调，制定了跨平台数据采集规范。",
      linkLabels: [
        "前台原型",
        "后台原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "一笔订单可能同时投放微博、抖音和小红书。选人时可以分平台查，到了交付日，品牌要按订单验收。之前运营人员得从各平台找回发布记录，重新编一份报告。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我让下单、排期、交付和验收围绕订单展开。运营能按排期跟进，客户可以从订单查到交付结果。",
            "我和研发统一了各平台的数据采集规则，按项目汇总发布记录并生成报告。自助下单流程里还记录了 12 个关键行为，用来查找客户在哪一步退出。"
          ]
        }
      ]
    },
    en: {
      title: "TopSocial Analytics",
      summary: "Brands can select creators across platforms, place orders, schedule posts and review delivery.",
      status: "Commercial platform",
      role: "Product and interaction design",
      intro: "I led the interface redesign and self-service ordering work. I also defined collection standards across platforms and worked with engineering to integrate performance reports.",
      linkLabels: [
        "Customer prototype",
        "Admin prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "One order could span Weibo, Douyin and Xiaohongshu. Brands browsed creators by platform but reviewed delivery by order. Operations staff had to retrieve publication records from each platform and compile a report by hand."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I organized scheduling, delivery and acceptance around the order. Operations staff could track scheduled posts and clients could review the results from the same order.",
            "We standardized data collection across platforms and generated a report for each campaign. I specified 12 events to identify where customers left the self-service ordering process."
          ]
        }
      ]
    }
  },
  "aso-self-service": {
    zh: {
      title: "ASO 一站式下单平台",
      summary: "小微客户可以自行选购应用商店优化服务并跟踪交付进度。",
      status: "商业平台",
      role: "产品负责人",
      intro: "我负责应用商店优化服务的线上选购、下单和后台履约。",
      linkLabels: [
        "前台原型",
        "后台原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "购买关键词排名服务和购买评论反馈，需要的资料和验收方式都不同。小额订单也得让销售逐项解释，运营接单后再问一遍。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我把各项服务的购买条件和交付要求写进选购页，按服务类型设计订单详情。不同服务共用下单、支付和订单管理，运营从后台接单、跟踪履约。",
            "上线后，我对照访问路径和订单记录，找到用户中途离开的步骤，调整了页面布局和操作顺序。"
          ]
        }
      ]
    },
    en: {
      title: "ASO Self-Service Platform",
      summary: "Small businesses can order app store optimization services and track delivery online.",
      status: "Commercial platform",
      role: "Product lead",
      intro: "I led product design for purchasing and fulfilling app store optimization services.",
      linkLabels: [
        "Storefront prototype",
        "Admin prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Keyword ranking and review feedback services require different inputs and acceptance criteria. Even a small order meant walking a client through the details and checking them again at handoff."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I put requirements and delivery terms on each service page and tailored order details to the service. Checkout, payment and order management are shared. Staff handle fulfillment in the admin console.",
            "After launch I used navigation and order data to locate drop-offs and revise the purchase flow."
          ]
        }
      ]
    }
  },
  "demo-ai-chat": {
    zh: {
      title: "AI 投放文案生成助手",
      summary: "结合微博博主的写作风格和品牌要求，生成多版投放文案供编辑选用。",
      status: "曾付费运营",
      intro: "这个写作工具既可以从波波的博主详情进入，也曾单独售卖。",
      linkLabels: [
        "交互原型",
        "快捷场景",
        "多版初稿",
        "操作指南"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "选定博主时，品牌已经看过他的常写话题和近期作品。到了写稿环节，编辑又得把这些内容整理成一份给 AI 的说明。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "从波波进入写作页时，我让系统带上博主画像、内容标签和近期热门话题。编辑补充品牌要求后，可以同时读到几版初稿，在对话里继续改，最后复制选中的版本。"
          ]
        }
      ],
      related: [
        {
          label: "波波微博数据分析平台",
          path: "/work/bobo-weibo/"
        }
      ]
    },
    en: {
      title: "AI Ad Copy Assistant",
      summary: "Draft several versions of a sponsored Weibo post in the creator’s voice, guided by the brand brief.",
      status: "Former commercial product",
      intro: "This writing tool opened from Bobo’s creator profiles and was also sold separately.",
      linkLabels: [
        "Prototype",
        "Quick starts",
        "Draft comparison",
        "Guide"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "By the time a brand settled on a creator, the editor had already reviewed their recent posts and recurring topics. Writing the brief meant describing that work all over again."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I designed the handoff so Bobo passed the creator profile, content tags and recent popular topics into the writing tool. Editors added the brand brief, compared drafts, revised them in conversation and copied the version they chose."
          ]
        }
      ],
      related: [
        {
          label: "Bobo Weibo Analytics",
          path: "/work/bobo-weibo/"
        }
      ]
    }
  },
  "demo-ad-assistant": {
    zh: {
      title: "投放助手",
      summary: "批量获取和导出微博、抖音、小红书和今日头条的账号与作品数据。",
      status: "曾付费运营 · 按条计费",
      intro: "从波波独立出来的数据导出工具，支持微博、抖音、小红书和今日头条。",
      linkLabels: [
        "交互原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "有些客户只要一份跨平台的作品清单。逐个平台查很费时间，为此订阅整套分析服务又不划算。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我把数据条数作为计费单位。用户一次购买，跨平台共用，页面显示已用和剩余条数。批量获取结束后，可以导出全部记录，也能单独导出出错项，方便回查。",
            "工具保留每次获取记录和截图，交付时可作为发布凭证。"
          ]
        }
      ],
      related: [
        {
          label: "数据导出按条收费，热搜查询为什么做会员？",
          path: "/library/?entry=essay-export-pricing"
        }
      ]
    },
    en: {
      title: "Campaign Data Export",
      summary: "Collect and export account and post data from Weibo, Douyin, Xiaohongshu and Toutiao.",
      status: "Former commercial product · Per-record pricing",
      intro: "This export tool grew out of Bobo and supported Weibo, Douyin, Xiaohongshu and Toutiao.",
      linkLabels: [
        "Prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "A customer might need one spreadsheet covering several platforms. A full analytics subscription was a poor fit for that job."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I chose a shared allowance measured in records. A purchase worked across all platforms. Users could see their remaining balance and export either the full batch or just the failed entries for follow-up.",
            "Clients also needed evidence that a post had appeared. The tool retained collection history, screenshots and proof of publication."
          ]
        }
      ],
      related: [
        {
          label: "Why we priced exports and trend searches differently",
          path: "/library/?entry=essay-export-pricing"
        }
      ]
    }
  },
  "demo-hotsearch-engine": {
    zh: {
      title: "热搜引擎",
      summary: "按关键词回查各平台的热搜记录，持续追踪上榜情况。",
      status: "曾付费运营 · 会员服务",
      intro: "我们把波波的历史热搜记录做成了独立的查询和监测服务。",
      linkLabels: [
        "交互原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "热榜随时更新。做复盘的人需要查一条消息何时上榜、出现在哪个平台、后来有没有再上榜。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "用户可以按关键词查历史，按平台和榜单缩小范围。想继续追踪这个词，可以设置监控。",
            "当时有些会员功能对普通用户显示为灰色，用户看不出点不了的原因。我把部分按钮改成点击后展示会员权益，说明次数、可见范围和导出限制。"
          ]
        }
      ],
      related: [
        {
          label: "波波微博数据分析平台",
          path: "/work/bobo-weibo/"
        }
      ]
    },
    en: {
      title: "Trending Topic Search",
      summary: "Look up a topic’s chart history across platforms and track when it trends again.",
      status: "Former commercial product · Memberships",
      intro: "We turned Bobo’s trend archive into a separate search and monitoring service.",
      linkLabels: [
        "Prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Charts change constantly. For a retrospective, users need the date and platform of a topic’s first appearance and a record of any return visits."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "Users could search past appearances by keyword, narrow the results by platform and chart, and monitor the same term going forward.",
            "Some membership features appeared as disabled buttons with no explanation. I made selected buttons open a membership panel showing search limits, visible results and export access."
          ]
        }
      ],
      related: [
        {
          label: "Bobo Weibo Analytics",
          path: "/work/bobo-weibo/"
        }
      ]
    }
  },
  "finance-system": {
    zh: {
      title: "分期信贷平台",
      summary: "申请人能查看审批进度、按要求补交材料，审核员可以接着处理退回的申请。",
      status: "业务系统",
      role: "产品专员",
      intro: "我负责借款申请、授信与额度管理、运营审核三个模块的需求和原型，跟进开发和验收，直至上线。",
      linkLabels: [
        "查看原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "一笔申请退回补件，申请人得知道缺什么，审核员得知道补齐以后从哪一步继续。两端只要有一处状态没变，双方都可能在等对方。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我在原型里逐项标明提交、补件、通过和拒绝时，前台显示什么、后台谁能处理。涉及额度变动的操作，另列调整权限、确认步骤和异常情况，供风控和研发共同验收。"
          ]
        }
      ]
    },
    en: {
      title: "Installment Credit Platform",
      summary: "Applicants can track requests for documents and review progress through the credit application process.",
      status: "Business system",
      role: "Product specialist",
      intro: "I designed the application, credit limit and back-office review modules and followed all three through testing and release.",
      linkLabels: [
        "View prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "When a file is returned for more documents, applicants need to know what is missing and reviewers need to know when to resume. A stale status can leave both sides waiting."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "For submission, requests for documents, approval and rejection, I documented the applicant’s view and the reviewer’s available actions. For limit changes I specified permissions, confirmation steps and exceptions for the risk and engineering teams to check."
          ]
        }
      ]
    }
  },
  "demo-miniprogram-mall": {
    zh: {
      title: "小程序商城系统",
      summary: "为企业采购设计的微信小程序，覆盖账号审核、选购下单和后台履约。",
      status: "原型交付 · 客户负责研发",
      intro: "我设计了企业采购小程序和管理后台，交付物包括交互原型和操作说明。",
      linkLabels: [
        "采购端原型",
        "后台原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "企业采购需要先审账号。即使账号通过了，商品放进购物车以后，也可能缺货、换规格，或超过活动限购数量。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我把企业审核、商品可售条件和订单确认分别画进采购流程。购物车里，下架、缺货和规格变更各有对应状态。订单提交后，后台原型接着展示接单、配送到完成的操作。"
          ]
        }
      ]
    },
    en: {
      title: "WeChat Procurement Store",
      summary: "A WeChat mini program for business buyers, from account approval and ordering to fulfillment.",
      status: "Prototype delivered · Client-led development",
      intro: "I designed the purchasing and admin interfaces and delivered interactive prototypes with instructions for both.",
      linkLabels: [
        "Buyer prototype",
        "Admin prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "Business buyers needed account approval. Between adding an item and checking out, stock or variants could change and promotional limits could apply."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I mapped account review, item eligibility and order confirmation. The cart distinguishes delisting, stock shortages and changed variants. The admin prototype follows the order through processing, shipment and completion."
          ]
        }
      ]
    }
  },
  "saas-community": {
    zh: {
      title: "社群运营 SaaS",
      summary: "社群运营人员可以按活动查看成员名单、通知记录和跟进进度。",
      status: "实习项目 · 原型交付",
      intro: "我为 <strong>10 个模块</strong> 制作了 Axure 原型并撰写交互说明，供产品评审和研发估时使用。",
      linkLabels: [
        "查看原型"
      ],
      sections: [
        {
          title: "核心问题",
          paragraphs: [
            "运营接手一场活动时，成员名单在表格里，通知进度在群聊里。哪些人已经联系过，要翻两处记录才能确认。"
          ]
        },
        {
          title: "产品方案",
          paragraphs: [
            "我在工作台里把成员、触达任务和活动进度关联起来。评审稿还标了没有成员、没有权限、提交后等待反馈等情况。"
          ]
        }
      ]
    },
    en: {
      title: "Community Operations SaaS",
      summary: "One workspace for community members, outreach and event follow-up.",
      status: "Internship · Prototype delivery",
      intro: "As an intern I delivered Axure prototypes and interaction notes for <strong>10 assigned modules</strong>. The team used them for design reviews and engineering estimates.",
      linkLabels: [
        "View prototype"
      ],
      sections: [
        {
          title: "Problem",
          paragraphs: [
            "When staff took over an event, the member list was in a spreadsheet and outreach updates were in chat. Checking who had already been contacted took two sets of records."
          ]
        },
        {
          title: "Solution",
          paragraphs: [
            "I linked members, outreach tasks and event progress in the workspace. The prototype also covered empty lists, restricted access and feedback after submission."
          ]
        }
      ]
    }
  }
};

export function describeProject(project: WorkProject, locale: "zh" | "en" = "zh"): ProjectPresentation {
  const slug = projectAliases[project.slug] ?? project.slug;
  const info = presentation[slug];
  if (!info) throw new Error(`缺少已确认项目文案：${slug}`);
  return info[locale];
}

export const featuredProjects = featuredSlugs
  .map(slug => orderedProjects.find(project => project.slug === slug))
  .filter((project): project is WorkProject => Boolean(project));

export function projectLinks(project: WorkProject, locale: "zh" | "en" = "zh") {
  const info = describeProject(project, locale);
  const links: { label: string; path: string }[] = [];
  if (project.demoPath) links.push({ label: '打开交互原型', path: project.demoPath });
  if (project.demoExternalUrl) links.push({
    label: /github\.com\//i.test(project.demoExternalUrl) ? 'GitHub 源码' : '打开外部原型',
    path: project.demoExternalUrl,
  });
  links.push(...(project.demoLinks ?? []));
  const seen = new Set<string>();
  return links.filter(link => {
    if (seen.has(link.path)) return false;
    seen.add(link.path);
    return true;
  }).map((link, i) => ({ ...link, label: info.linkLabels[i] ?? link.label }));
}

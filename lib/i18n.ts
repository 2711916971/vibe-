export type Language = "zh" | "en";

export const defaultLanguage: Language = "zh";

export const messages = {
  zh: {
    brand: "PageProfit",
    nav: {
      mySites: "我的站点",
      caseStudies: "案例",
      upgrade: "升级",
      signIn: "登录"
    },
    hero: {
      title: "一句话生成一个可盈利网站。",
      subtitle: "输入你的想法，我们自动生成网页并部署，直接给你链接。",
      placeholder: "例如：帮我做一个面向留学生的租房信息聚合页",
      generate: "生成我的网站",
      examplesLabel: "示例",
      examples: [
        "做一个个人理财电子书销售页",
        "做一个 AI 面试题订阅落地页",
        "做一个本地烘焙工作室预约页"
      ]
    },
    progress: {
      title: "正在生成中",
      cancel: "取消",
      steps: [
        "分析你的需求",
        "规划页面结构",
        "植入变现能力",
        "生成与校验代码",
        "自动部署上线"
      ]
    },
    featured: {
      title: "精选变现案例",
      cards: [
        {
          title: "电子书销售页",
          owner: "@Alex",
          profit: "$1,200 月利润"
        },
        {
          title: "产品发布页",
          owner: "@Sarah",
          profit: "$850 月利润"
        },
        {
          title: "课程引流页",
          owner: "@Leo",
          profit: "$670 月利润"
        }
      ]
    },
    footerFlow: ["输入需求", "生成页面", "分享链接", "开始赚钱"],
    result: {
      title: "预览（桌面 / 移动）",
      siteLink: "站点链接",
      copy: "复制",
      share: "分享",
      startEarning: "开始变现",
      earningSteps: ["连接支付方式", "配置商品和价格", "上线并分享"],
      configure: "配置变现",
      editDesign: "编辑设计",
      deleteSite: "删除站点",
      paymentMethod: "步骤 1：支付方式",
      connectStripe: "连接 Stripe",
      connectPaypal: "连接 PayPal",
      productDetails: "步骤 2：商品信息",
      productName: "商品名称",
      price: "价格",
      description: "描述",
      marketing: "步骤 3：营销",
      enableAffiliates: "开启分销",
      generatePosts: "生成社媒文案",
      savePublish: "保存并发布",
      statusReady: "已上线",
      statusProcessing: "生成中",
      statusFailed: "失败",
      pipelineTitle: "生成流水线",
      currentStepLabel: "当前阶段",
      attemptLabel: "尝试次数",
      issuesLabel: "校验问题",
      errorLabel: "错误信息",
      viewArtifact: "打开生成页",
      pipelineSteps: {
        queued: "排队中",
        normalizing: "需求规范化",
        generating: "代码生成",
        validating: "代码校验",
        repairing: "自动修复",
        deploying: "部署中",
        completed: "已完成",
        failed: "失败"
      }
    },
    common: {
      language: "语言",
      backHome: "返回首页",
      loading: "加载中...",
      emptyPrompt: "请输入需求后再生成",
      createFailed: "创建项目失败，请重试",
      projectNotFound: "项目不存在",
      copySuccess: "链接已复制",
      copyFailed: "复制失败"
    }
  },
  en: {
    brand: "PageProfit",
    nav: {
      mySites: "My Sites",
      caseStudies: "Case Studies",
      upgrade: "Upgrade",
      signIn: "Sign In"
    },
    hero: {
      title: "Generate a money-making website in one sentence.",
      subtitle: "Type your idea and get a deployed site with a ready-to-share URL.",
      placeholder: "Example: Build a rental listing page for international students",
      generate: "Generate My Site",
      examplesLabel: "Examples",
      examples: [
        "Create a personal finance e-book sales page",
        "Create an AI interview prep subscription landing page",
        "Create a booking page for a local bakery studio"
      ]
    },
    progress: {
      title: "Generating your site",
      cancel: "Cancel",
      steps: [
        "Analyzing your prompt",
        "Structuring page layout",
        "Integrating monetization blocks",
        "Generating and validating code",
        "Deploying your site"
      ]
    },
    featured: {
      title: "Featured Earning Successes",
      cards: [
        {
          title: "e-Book Sales Page",
          owner: "@Alex",
          profit: "$1,200 Monthly Profit"
        },
        {
          title: "Product Launch Page",
          owner: "@Sarah",
          profit: "$850 Monthly Profit"
        },
        {
          title: "Course Lead Gen Page",
          owner: "@Leo",
          profit: "$670 Monthly Profit"
        }
      ]
    },
    footerFlow: ["Input", "Generate", "Share", "Earn"],
    result: {
      title: "Preview (Desktop / Mobile)",
      siteLink: "Site Link",
      copy: "Copy",
      share: "Share",
      startEarning: "Start Earning",
      earningSteps: ["Connect payment", "Define product and price", "Go live"],
      configure: "Configure Monetization",
      editDesign: "Edit Design",
      deleteSite: "Delete Site",
      paymentMethod: "Step 1: Payment Method",
      connectStripe: "Connect Stripe",
      connectPaypal: "Connect PayPal",
      productDetails: "Step 2: Product Details",
      productName: "Product Name",
      price: "Price",
      description: "Description",
      marketing: "Step 3: Marketing",
      enableAffiliates: "Enable Affiliates",
      generatePosts: "Generate Social Posts",
      savePublish: "Save & Publish",
      statusReady: "Live",
      statusProcessing: "Processing",
      statusFailed: "Failed",
      pipelineTitle: "Pipeline",
      currentStepLabel: "Current Step",
      attemptLabel: "Attempts",
      issuesLabel: "Validation Issues",
      errorLabel: "Error",
      viewArtifact: "Open Generated Page",
      pipelineSteps: {
        queued: "Queued",
        normalizing: "Normalizing",
        generating: "Generating",
        validating: "Validating",
        repairing: "Repairing",
        deploying: "Deploying",
        completed: "Completed",
        failed: "Failed"
      }
    },
    common: {
      language: "Language",
      backHome: "Back Home",
      loading: "Loading...",
      emptyPrompt: "Please enter your prompt first",
      createFailed: "Project creation failed. Please retry.",
      projectNotFound: "Project not found",
      copySuccess: "Link copied",
      copyFailed: "Copy failed"
    }
  }
} as const;

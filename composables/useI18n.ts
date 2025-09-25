import { ref, computed } from 'vue';

const locale = ref('zh');

const messages = {
  en: {
    header: {
      title: "Fluxor Governance",
      organizations: "Organizations",
      proposals: "Proposals",
      logout: "Disconnect",
      login: "Login",
      profile: "My Profile"
    },
    indexPage: {
      title: "Governance Dashboard",
      hotOrgs: "Hot Organizations",
      hotProposals: "Hot Proposals (Last 7 Days)",
      loadingOrgs: "Loading organizations...",
      loadingProposals: "Loading proposals..."
    },
    orgsIndexPage: {
      title: "Organizations",
      create: "Create Organization",
      searchPlaceholder: "Search organizations...",
      sortBy: "Sort by:",
      popularity: "Popularity",
      newest: "Newest",
      proposals: "Proposals",
      loading: "Loading...",
      error: "Failed to load organizations.",
      noOrgs: "No organizations found.",
      prev: "Previous",
      pageInfo: "Page {page} of {totalPages}",
      next: "Next"
    },
    proposalsIndexPage: {
      title: "Proposals",
      searchPlaceholder: "Search proposals...",
      status: "Status:",
      all: "All",
      active: "Active",
      upcoming: "Upcoming",
      finished: "Finished",
      sortBy: "Sort by:",
      newest: "Newest",
      popularity: "Popularity",
      endDate: "End Date",
      loading: "Loading...",
      error: "Failed to load proposals.",
      noProposals: "No proposals found matching your criteria.",
      prev: "Previous",
      pageInfo: "Page {page} of {totalPages}",
      next: "Next"
    },
    userProfilePage: {
      title: "My Voting History",
      loading: "Loading voting history...",
      error: "Failed to load history.",
      votedOn: "You voted {optionName} on the proposal:",
      inOrg: "In organization: {orgName}",
      noVotes: "You have not voted on any proposals yet.",
      myOrgs: "My Created Organizations",
      myProposals: "My Created Proposals",
      noOrgsCreated: "You have not created any organizations yet.",
      noProposalsCreated: "You have not created any proposals yet."
    },
    orgIdPage: {
      loadingDetails: "Loading organization details...",
      error: "Failed to load organization or organization not found.",
      totalProposals: "Total Proposals",
      activeProposals: "Active Proposals",
      totalVotes: "Total Votes",
      finishedProposals: "Finished Proposals",
      creator: "Creator",
      proposals: "Proposals",
      createProposal: "Create Proposal",
      loadingProposals: "Loading proposals...",
      errorProposals: "Failed to load proposals.",
      noProposals: "This organization has no proposals yet."
    },
    proposalIdPage: {
      loading: "Loading proposal...",
      error: "Failed to load proposal.",
      inOrg: "In {orgName}",
      proposedBy: "Proposed by {creatorName}",
      readMore: "Read more...",
      castVote: "Cast your vote",
      loginToVote: "Please log in to vote.",
      votingClosed: "Voting is closed for this proposal.",
      youVotedFor: "You have voted: ",
      selectOption: "Select an option to cast your vote.",
      processing: "Processing...",
      submitVote: "Submit Vote",
      results: "Current Results",
      votes: "{count} votes",
      voteSuccess: "Vote successful!",
      voteFail: "Failed to initiate vote: {message}",
      voteError: "An error occurred while voting: {message}",
      voteListTitle: "Votes",
      noVotesYet: "No votes have been cast yet.",
      anonymousUser: "Anonymous User",
      unknownUser: "Unknown User",
      quorum: "Vote Amount"
    },
    footerNav: {
      home: "Home",
      orgs: "Orgs",
      proposals: "Proposals",
      profile: "Profile"
    },
    notifications: {
      sessionExpired: "Session expired. Please log in again.",
      orgCreateSuccess: "Organization created successfully!",
      orgCreateFail: "Failed to create organization: {message}",
      proposalCreateSuccess: "Proposal created successfully!",
      proposalCreateFail: "Failed to create proposal: {message}",
      genericError: "An error occurred: {message}",
      actionSubmitted: "Action submitted, waiting for confirmation...",
      transactionFailed: "Transaction failed. Please try again."
    },
    polling: {
      title: "Processing Transaction",
      message: "Your action is being processed on the blockchain. This page will update automatically once confirmed."
    },
    orgCreatePage: {
      title: "Create a New Organization",
      orgName: "Organization Name",
      description: "Description",
      avatarUrl: "Avatar URL",
      socialLinks: "Social Links (Optional)",
      githubUrl: "GitHub URL",
      twitterUrl: "Twitter URL",
      telegramUrl: "Telegram URL",
      submitting: "Submitting...",
      createOrg: "Create Organization",
      proposalLimitTitle: "Proposal Creation Limit",
      proposalLimitNone: "No Limit",
      proposalLimitCreator: "Only Creator Can Propose",
      proposalLimitAsset: "Asset Holding Limit",
      assetId: "Asset ID",
      minQuantity: "Minimum Quantity",
      loadingAssets: "Loading assets...",
      errorLoadingAssets: "Failed to load assets."
    },
    proposalCreatePage: {
      title: "Create a New Proposal",
      proposalTitle: "Proposal Title",
      description: "Description (Markdown supported)",
      votingAsset: "Voting Asset",
      loadingAssets: "Loading assets...",
      errorLoadingAssets: "Failed to load assets.",
      yourBalance: "Your Balance",
      loadingBalance: "Loading balance...",
      errorLoadingBalance: "Failed to load balance.",
      minQuorum: "Minimum Quorum",
      minQuorumHint: "Your current balance for {symbol} is {balance}.",
      votingOptions: "Voting Options",
      option: "Option",
      remove: "Remove",
      optionName: "Option Name",
      optionDesc: "Option Description (Optional)",
      addOption: "+ Add another option",
      votingDetails: "Voting Details",
      startTime: "Vote Start Time",
      endTime: "Vote End Date",
      submitting: "Submitting...",
      createProposal: "Create Proposal",
      loadingOrgDetails: "Loading organization details...",
      errorLoadingOrgDetails: "Failed to load organization details.",
      loginToPropose: "Please log in to propose.",
      onlyCreatorCanPropose: "Only the organization creator can propose.",
      insufficientAsset: "Insufficient {assetSymbol} balance. Required: {minQuantity}, Your balance: {yourBalance}.",
      proposalLimitWarning: "Proposal Limit Warning"
    },
    globalStats: {
      totalOrganizations: "Total Organizations",
      totalProposals: "Total Proposals",
      activeProposals: "Active Proposals",
      totalVotes: "Total Votes",
      totalParticipants: "Total Participants",
      votes24h: "24h Votes"
    }
  },
  zh: {
    header: {
      title: "Fluxor 治理",
      organizations: "组织",
      proposals: "提案",
      logout: "断开连接",
      login: "登录",
      profile: "个人中心"
    },
    indexPage: {
      title: "治理仪表盘",
      hotOrgs: "热门组织",
      hotProposals: "热门提案 (最近7天)",
      loadingOrgs: "正在加载组织...",
      loadingProposals: "正在加载提案..."
    },
    orgsIndexPage: {
      title: "组织",
      create: "创建组织",
      searchPlaceholder: "搜索组织...",
      sortBy: "排序方式:",
      popularity: "热门",
      newest: "最新",
      proposals: "提案数",
      loading: "正在加载...",
      error: "加载组织失败。",
      noOrgs: "未找到组织。",
      prev: "上一页",
      pageInfo: "第 {page} 页 / 共 {totalPages} 页",
      next: "下一页"
    },
    proposalsIndexPage: {
      title: "提案",
      searchPlaceholder: "搜索提案...",
      status: "状态:",
      all: "全部",
      active: "进行中",
      upcoming: "即将开始",
      finished: "已结束",
      sortBy: "排序方式:",
      newest: "最新",
      popularity: "热门",
      endDate: "结束日期",
      loading: "正在加载...",
      error: "加载提案失败。",
      noProposals: "未找到符合条件的提案。",
      prev: "上一页",
      pageInfo: "第 {page} 页 / 共 {totalPages} 页",
      next: "下一页"
    },
    userProfilePage: {
      title: "我的投票历史",
      loading: "正在加载投票历史...",
      error: "加载历史失败。",
      votedOn: "您在提案中投票给了 {optionName}:",
      inOrg: "所属组织: {orgName}",
      noVotes: "您还没有对任何提案进行投票。",
      myOrgs: "我创建的组织",
      myProposals: "我创建的提案",
      noOrgsCreated: "您还没有创建任何组织。",
      noProposalsCreated: "您还没有创建任何提案。"
    },
    orgIdPage: {
      loadingDetails: "正在加载组织详情...",
      error: "加载组织失败或未找到组织。",
      totalProposals: "总提案数",
      activeProposals: "进行中提案",
      totalVotes: "总投票数",
      finishedProposals: "已结束提案",
      creator: "创建者",
      proposals: "提案",
      createProposal: "创建提案",
      loadingProposals: "正在加载提案...",
      errorProposals: "加载提案失败。",
      noProposals: "该组织还没有任何提案。"
    },
    proposalIdPage: {
      loading: "正在加载提案...",
      error: "加载提案失败。",
      inOrg: "在 {orgName} 中",
      proposedBy: "由 {creatorName} 提出",
      readMore: "阅读更多...",
      castVote: "投出你的一票",
      loginToVote: "请登录后投票。",
      votingClosed: "此提案的投票已关闭。",
      youVotedFor: "您已经投票: ",
      selectOption: "请选择一个选项进行投票。",
      processing: "处理中...",
      submitVote: "提交投票",
      results: "当前结果",
      votes: "{count} 票",
      voteSuccess: "投票成功！",
      voteFail: "发起投票失败: {message}",
      voteError: "投票时发生错误: {message}",
      voteListTitle: "投票记录",
      noVotesYet: "暂无投票记录",
      anonymousUser: "匿名用户",
      unknownUser: "未知用户",
      quorum: "投票数额"
    },
    footerNav: {
      home: "首页",
      orgs: "组织",
      proposals: "提案",
      profile: "我的"
    },
    notifications: {
      sessionExpired: "会话已过期，请重新登录。",
      orgCreateSuccess: "组织创建成功！",
      orgCreateFail: "创建组织失败: {message}",
      proposalCreateSuccess: "提案创建成功！",
      proposalCreateFail: "创建提案失败: {message}",
      genericError: "发生错误: {message}",
      actionSubmitted: "操作已提交，等待确认...",
      transactionFailed: "交易失败，请重试。"
    },
    polling: {
      title: "正在处理交易",
      message: "您的操作正在区块链上处理。确认后此页面将自动更新。"
    },
    orgCreatePage: {
      title: "创建新组织",
      orgName: "组织名称",
      description: "描述",
      avatarUrl: "头像 URL",
      socialLinks: "社交链接 (可选)",
      githubUrl: "GitHub链接",
      twitterUrl: "Twitter链接",
      telegramUrl: "Telegram链接",
      submitting: "提交中...",
      createOrg: "创建组织",
      proposalLimitTitle: "提案创建限制",
      proposalLimitNone: "无限制",
      proposalLimitCreator: "仅创建者可提案",
      proposalLimitAsset: "资产持有量限制",
      assetId: "资产ID",
      minQuantity: "最小数量",
      loadingAssets: "正在加载资产...",
      errorLoadingAssets: "加载资产失败。"
    },
    proposalCreatePage: {
      title: "创建新提案",
      proposalTitle: "提案标题",
      description: "描述 (支持 Markdown)",
      votingAsset: "投票资产",
      loadingAssets: "正在加载资产...",
      errorLoadingAssets: "加载资产失败。",
      yourBalance: "您的余额",
      loadingBalance: "正在加载余额...",
      errorLoadingBalance: "加载余额失败。",
      minQuorum: "最少投票通过数额",
      minQuorumHint: "您当前 {symbol} 的余额为 {balance}。",
      votingOptions: "投票选项",
      option: "选项",
      remove: "移除",
      optionName: "选项名称",
      optionDesc: "选项描述 (可选)",
      addOption: "+ 添加另一个选项",
      votingDetails: "投票详情",
      startTime: "投票开始时间",
      endTime: "投票结束时间",
      submitting: "提交中...",
      createProposal: "创建提案",
      loadingOrgDetails: "正在加载组织详情...",
      errorLoadingOrgDetails: "加载组织详情失败。",
      loginToPropose: "请登录后创建提案。",
      onlyCreatorCanPropose: "仅组织创建者可以创建提案。",
      insufficientAsset: "资产 {assetSymbol} 余额不足。需要: {minQuantity}, 您的余额: {yourBalance}。",
      proposalLimitWarning: "提案限制警告"
    },
    globalStats: {
      totalOrganizations: "总组织数",
      totalProposals: "总提案数",
      activeProposals: "进行中提案",
      totalVotes: "总投票数",
      totalParticipants: "总参与人数",
      votes24h: "24小时投票数"
    }
  }
};

function t(key: string, params: Record<string, any> = {}) {
  const keys = key.split('.');
  let result: any = messages[locale.value];

  for (const k of keys) {
    if (result && typeof result === 'object') {
      result = result[k];
    } else {
      return key; // Key not found
    }
  }

  if (typeof result === 'string') {
    Object.keys(params).forEach(paramKey => {
      result = result.replace(`{${paramKey}}`, params[paramKey]);
    });
    return result;
  }

  return key; // Key not found or not a string
}

function setLocale(newLocale: 'en' | 'zh') {
  locale.value = newLocale;
}

export function useI18n() {
  return { t, setLocale, locale: computed(() => locale.value) };
}

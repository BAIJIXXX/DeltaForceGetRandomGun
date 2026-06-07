/**
 * 默认奖池数据
 * 首次访问时加载此数据到 localStorage
 */
var DEFAULT_POOLS = {
  weapon: {
    name: "抽取你的武器",
    items: [
      { name: "待补充武器1", weight: 1 },
      { name: "待补充武器2", weight: 1 },
      { name: "待补充武器3", weight: 1 }
    ]
  },
  budget: {
    name: "你的改装预算",
    items: [
      { name: "待补充预算1", weight: 1 },
      { name: "待补充预算2", weight: 1 },
      { name: "待补充预算3", weight: 1 }
    ]
  },
  requirement: {
    name: "你的改装要求",
    items: [
      { name: "待补充要求1", weight: 1 },
      { name: "待补充要求2", weight: 1 },
      { name: "待补充要求3", weight: 1 }
    ]
  },
  special: {
    name: "本局特殊要求",
    items: [
      { name: "待补充特殊1", weight: 1 },
      { name: "待补充特殊2", weight: 1 },
      { name: "待补充特殊3", weight: 1 }
    ]
  }
};

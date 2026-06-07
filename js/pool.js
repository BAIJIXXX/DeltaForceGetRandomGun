/**
 * 奖池管理模块
 * 负责奖池数据的加载、保存、更新和抽奖逻辑
 */
var PoolManager = (function() {
  var STORAGE_KEY = 'deltaforce_pools';
  var pools = null;

  /**
   * 从 localStorage 加载奖池数据
   * 若无则从 DEFAULT_POOLS 初始化
   */
  function loadPools() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        pools = JSON.parse(saved);
      } else {
        // 首次访问，使用默认数据
        pools = JSON.parse(JSON.stringify(DEFAULT_POOLS));
        savePools();
      }
    } catch (e) {
      // 解析失败，使用默认数据
      pools = JSON.parse(JSON.stringify(DEFAULT_POOLS));
      savePools();
    }
    return pools;
  }

  /**
   * 保存奖池数据到 localStorage
   */
  function savePools() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pools));
    } catch (e) {
      console.warn('保存数据失败:', e);
    }
  }

  /**
   * 获取指定奖池
   * @param {string} poolId - 奖池ID (weapon/budget/requirement/special)
   * @returns {object} 奖池对象
   */
  function getPool(poolId) {
    if (!pools) loadPools();
    return pools[poolId] || null;
  }

  /**
   * 更新奖池项目
   * @param {string} poolId - 奖池ID
   * @param {Array} items - 新的项目列表
   */
  function updatePool(poolId, items) {
    if (!pools) loadPools();
    if (pools[poolId]) {
      pools[poolId].items = items;
      savePools();
    }
  }

  /**
   * 恢复指定奖池为默认值
   * @param {string} poolId - 奖池ID
   */
  function resetPool(poolId) {
    if (!pools) loadPools();
    if (DEFAULT_POOLS[poolId]) {
      pools[poolId] = JSON.parse(JSON.stringify(DEFAULT_POOLS[poolId]));
      savePools();
    }
  }

  /**
   * 加权随机抽取
   * 算法：计算所有项权重之和，生成随机数，累加权重直到超过随机数
   * @param {string} poolId - 奖池ID
   * @returns {string} 选中项名称
   */
  function drawFromPool(poolId) {
    if (!pools) loadPools();
    var pool = pools[poolId];
    if (!pool || !pool.items || pool.items.length === 0) {
      return '奖池为空';
    }

    var items = pool.items;
    // 计算权重总和
    var totalWeight = 0;
    for (var i = 0; i < items.length; i++) {
      totalWeight += (items[i].weight || 1);
    }

    // 生成 [0, totalWeight) 的随机数
    var random = Math.random() * totalWeight;

    // 累加权重，找到命中项
    var cumulative = 0;
    for (var i = 0; i < items.length; i++) {
      cumulative += (items[i].weight || 1);
      if (random < cumulative) {
        return items[i].name;
      }
    }

    // 兜底返回最后一项
    return items[items.length - 1].name;
  }

  // 公开接口
  return {
    loadPools: loadPools,
    savePools: savePools,
    getPool: getPool,
    updatePool: updatePool,
    resetPool: resetPool,
    drawFromPool: drawFromPool
  };
})();

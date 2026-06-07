/**
 * 主交互逻辑
 * 处理 DOM 初始化、抽奖、Modal 弹窗等交互
 */
(function() {
  'use strict';

  // 栏位配置
  var POOL_IDS = ['weapon', 'budget', 'requirement', 'special'];

  // 当前编辑中的奖池ID
  var currentEditPool = null;

  /**
   * 页面初始化
   */
  function init() {
    // 加载奖池数据
    PoolManager.loadPools();

    // 绑定抽奖按钮事件
    POOL_IDS.forEach(function(poolId) {
      var drawBtn = document.getElementById('draw-' + poolId);
      var settingsBtn = document.getElementById('settings-' + poolId);

      if (drawBtn) {
        drawBtn.addEventListener('click', function() {
          handleDraw(poolId);
        });
      }
      if (settingsBtn) {
        settingsBtn.addEventListener('click', function() {
          openSettingsModal(poolId);
        });
      }
    });

    // Modal 关闭按钮
    var closeBtn = document.getElementById('modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    // 点击遮罩关闭
    var overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
          closeModal();
        }
      });
    }

    // 添加新项目按钮
    var addBtn = document.getElementById('modal-add-item');
    if (addBtn) {
      addBtn.addEventListener('click', addNewItem);
    }

    // 恢复默认按钮
    var resetBtn = document.getElementById('modal-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', handleReset);
    }
  }

  /**
   * 处理抽奖
   * 带有文字闪烁动画效果
   */
  function handleDraw(poolId) {
    var resultEl = document.getElementById('result-' + poolId);
    if (!resultEl) return;

    var pool = PoolManager.getPool(poolId);
    if (!pool || !pool.items || pool.items.length === 0) {
      resultEl.textContent = '奖池为空，请先设置';
      return;
    }

    // 禁用按钮防止重复点击
    var drawBtn = document.getElementById('draw-' + poolId);
    if (drawBtn) drawBtn.disabled = true;

    // 闪烁动画
    var items = pool.items;
    var flickerCount = 0;
    var maxFlicker = 12;
    var flickerInterval = setInterval(function() {
      // 随机显示一个项目名
      var randomIndex = Math.floor(Math.random() * items.length);
      resultEl.textContent = items[randomIndex].name;
      resultEl.className = 'result-text flickering';
      flickerCount++;

      if (flickerCount >= maxFlicker) {
        clearInterval(flickerInterval);
        // 最终结果
        var finalResult = PoolManager.drawFromPool(poolId);
        resultEl.textContent = finalResult;
        resultEl.className = 'result-text result-final';

        // 恢复按钮
        if (drawBtn) drawBtn.disabled = false;
      }
    }, 80);
  }

  /**
   * 打开设置 Modal
   */
  function openSettingsModal(poolId) {
    currentEditPool = poolId;
    var pool = PoolManager.getPool(poolId);
    if (!pool) return;

    // 设置 Modal 标题
    var titleEl = document.getElementById('modal-title');
    if (titleEl) {
      titleEl.textContent = '编辑奖池 - ' + pool.name;
    }

    // 渲染项目列表
    renderPoolItems(pool.items);

    // 显示 Modal
    var overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      // 阻止背景滚动
      document.body.style.overflow = 'hidden';
    }
  }

  /**
   * 关闭 Modal 并保存
   */
  function closeModal() {
    // 保存当前编辑的数据
    if (currentEditPool) {
      saveCurrentEdit();
    }

    var overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
    currentEditPool = null;
  }

  /**
   * 渲染奖池项目列表到 Modal
   */
  function renderPoolItems(items) {
    var listEl = document.getElementById('modal-items-list');
    if (!listEl) return;

    listEl.innerHTML = '';

    items.forEach(function(item, index) {
      var row = document.createElement('div');
      row.className = 'modal-item-row';
      row.setAttribute('data-index', index);

      var nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.className = 'item-name-input';
      nameInput.value = item.name;
      nameInput.placeholder = '项目名称';

      var weightInput = document.createElement('input');
      weightInput.type = 'number';
      weightInput.className = 'item-weight-input';
      weightInput.value = item.weight;
      weightInput.min = '1';
      weightInput.placeholder = '权重';

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'item-delete-btn';
      deleteBtn.textContent = '删除';
      deleteBtn.addEventListener('click', function() {
        row.parentNode.removeChild(row);
        // 即时保存
        saveCurrentEdit();
      });

      row.appendChild(nameInput);
      row.appendChild(weightInput);
      row.appendChild(deleteBtn);
      listEl.appendChild(row);
    });
  }

  /**
   * 添加新项目
   */
  function addNewItem() {
    var listEl = document.getElementById('modal-items-list');
    if (!listEl) return;

    var index = listEl.children.length;
    var row = document.createElement('div');
    row.className = 'modal-item-row';
    row.setAttribute('data-index', index);

    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'item-name-input';
    nameInput.value = '';
    nameInput.placeholder = '输入名称';

    var weightInput = document.createElement('input');
    weightInput.type = 'number';
    weightInput.className = 'item-weight-input';
    weightInput.value = '1';
    weightInput.min = '1';
    weightInput.placeholder = '权重';

    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'item-delete-btn';
    deleteBtn.textContent = '删除';
    deleteBtn.addEventListener('click', function() {
      row.parentNode.removeChild(row);
      saveCurrentEdit();
    });

    row.appendChild(nameInput);
    row.appendChild(weightInput);
    row.appendChild(deleteBtn);
    listEl.appendChild(row);

    // 聚焦到新输入框
    nameInput.focus();
  }

  /**
   * 保存当前编辑中的数据
   */
  function saveCurrentEdit() {
    if (!currentEditPool) return;

    var listEl = document.getElementById('modal-items-list');
    if (!listEl) return;

    var rows = listEl.querySelectorAll('.modal-item-row');
    var items = [];

    for (var i = 0; i < rows.length; i++) {
      var nameInput = rows[i].querySelector('.item-name-input');
      var weightInput = rows[i].querySelector('.item-weight-input');

      var name = nameInput ? nameInput.value.trim() : '';
      var weight = weightInput ? parseInt(weightInput.value, 10) : 1;

      // 跳过空名称的项目
      if (name) {
        items.push({
          name: name,
          weight: weight > 0 ? weight : 1
        });
      }
    }

    PoolManager.updatePool(currentEditPool, items);
  }

  /**
   * 恢复默认
   */
  function handleReset() {
    if (!currentEditPool) return;

    if (confirm('确定要恢复此奖池为默认值吗？')) {
      PoolManager.resetPool(currentEditPool);
      var pool = PoolManager.getPool(currentEditPool);
      if (pool) {
        renderPoolItems(pool.items);
      }
    }
  }

  // DOM 加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

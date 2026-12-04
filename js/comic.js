
// 1. 漫画查看器全局变量（统一定义，无重复）
let currentComicPages = [];       // 存储当前漫画的所有页面路径（数组）
let currentComicIndex = 0;        // 当前查看的页码索引（从0开始）
let preloadedComicImages = {};    // 预加载缓存：key=页面路径，value=Image对象
const PRELOAD_PAGE_COUNT = 2;     // 每次预加载“当前页后2页”（可调整）

// 2. 预加载单个漫画页面（内部函数，不直接调用）
function preloadComicPage(pagePath) {
    // 跳过已预加载的页面，避免重复请求
    if (preloadedComicImages[pagePath]) return;

    // 创建Image对象，后台加载图片（不影响当前页面）
    const img = new Image();
    img.src = pagePath;

    // 加载成功：存入缓存
    img.onload = function () {
        preloadedComicImages[pagePath] = img;
        console.log(`已预加载：${pagePath}`); // 调试用，可删除
    };

    // 加载失败：容错提示（不卡住翻页）
    img.onerror = function () {
        console.error(`加载失败：${pagePath}（可能路径错误）`);
    };
}

// 3. 批量预加载“当前页后的N页”（核心预加载逻辑）
function preloadNextComicPages() {
    const totalPages = currentComicPages.length;
    if (totalPages === 0) return; // 无页面时跳过

    // 计算预加载范围：当前页+1 到 当前页+PRELOAD_PAGE_COUNT（不超出总页数）
    const startIndex = currentComicIndex + 1;
    const endIndex = Math.min(startIndex + PRELOAD_PAGE_COUNT - 1, totalPages - 1);

    // 循环预加载范围内的页面
    for (let i = startIndex; i <= endIndex; i++) {
        preloadComicPage(currentComicPages[i]);
    }
}

// 4. 打开漫画查看器（点击漫画封面时调用）
function openComicViewer(title, pages) {
    const comicViewer = document.getElementById('comicViewer');
    const comicTitle = document.getElementById('comicTitle');
    const comicImage = document.getElementById('comicImage');
    const comicPageInfo = document.getElementById('comicPageInfo');

    // 初始化数据（清空上一次漫画的缓存和索引）
    currentComicPages = pages;    // 传入当前漫画的所有页面路径
    currentComicIndex = 0;        // 默认从第1页（索引0）开始
    preloadedComicImages = {};    // 清空上一次漫画的预加载缓存

    // 更新UI显示
    comicTitle.textContent = title; // 显示漫画标题
    comicImage.src = currentComicPages[currentComicIndex]; // 显示当前页
    comicPageInfo.textContent = `第 ${currentComicIndex + 1} 页 / 共 ${currentComicPages.length} 页`; // 页码信息

    // 关键：初始化时预加载后面2页
    preloadNextComicPages();

    // 显示弹窗+禁止页面滚动
    comicViewer.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// 5. 关闭漫画查看器
function closeComicViewer() {
    const comicViewer = document.getElementById('comicViewer');
    comicViewer.style.display = 'none';
    document.body.style.overflow = ''; // 恢复页面滚动

    // 重置数据（避免下次打开时残留）
    currentComicPages = [];
    currentComicIndex = 0;
    preloadedComicImages = {};
}

// 6. 上一页（点击←按钮或左箭头键）
function prevComicPage() {
    if (currentComicIndex <= 0) return; // 已到第一页，无法再上翻

    // 切换到上一页，并预加载新当前页的后面2页
    currentComicIndex--;
    updateComicPage();
    preloadNextComicPages();
}

// 7. 下一页（点击→按钮或右箭头键）
function nextComicPage() {
    const totalPages = currentComicPages.length;
    if (currentComicIndex >= totalPages - 1) return; // 已到最后一页，无法再下翻

    // 切换到下一页，并预加载新当前页的后面2页
    currentComicIndex++;
    updateComicPage();
    preloadNextComicPages();
}

// 8. 更新当前漫画页面显示（上/下翻页时调用）
function updateComicPage() {
    const comicImage = document.getElementById('comicImage');
    const comicPageInfo = document.getElementById('comicPageInfo');

    // 优先使用预加载的图片（无延迟），没有则直接加载（兼容极端情况）
    const targetPagePath = currentComicPages[currentComicIndex];
    if (preloadedComicImages[targetPagePath]) {
        comicImage.src = preloadedComicImages[targetPagePath].src;
    } else {
        comicImage.src = targetPagePath;
    }

    // 更新页码信息
    comicPageInfo.textContent = `第 ${currentComicIndex + 1} 页 / 共 ${currentComicPages.length} 页`;
}

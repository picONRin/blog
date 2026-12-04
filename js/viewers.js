
        // 全局变量：存储所有画作信息、当前预览索引
        let allPaintings = [];
        let currentPreviewIndex = 0;

        // 页面加载完成后，收集所有画作信息
        

        // 语模块展开/收起功能
       function toggleYuContent() {
           const yuContent = document.getElementById('yuContent');
           yuContent.style.display = yuContent.style.display === 'none' || yuContent.style.display === '' 
               ? 'block' : 'none';
       }
       
       // 音模块展开/收起功能
       function toggleYinContent() {
              const yinContent = document.getElementById('yinContent');
              yinContent.style.display = yinContent.style.display === 'none' || yinContent.style.display === '' ? 'flex' : 'none';
         }

       // 汉模块展开/收起功能
       function toggleShiContent() {
           const shiContent = document.getElementById('shiContent');
           shiContent.style.display = shiContent.style.display === 'none' || shiContent.style.display === '' 
               ? 'grid' : 'none';
       }

       // 下载功能
       function downloadCheckSystem() {
           document.getElementById('downloadModal').style.display = 'flex';
           document.body.style.overflow = 'hidden';
       }

       function confirmDownload() {
           // 请将ZIP文件放在网站目录下的"语/"文件夹中
           const downloadUrl = '语/查重系统终版.zip';
    
           const link = document.createElement('a');
           link.href = downloadUrl;
           link.download = '查重系统终版.zip';
           document.body.appendChild(link);
           link.click();
           document.body.removeChild(link);
    
           closeDownloadModal();
    
           setTimeout(() => {
               alert('已发起下载！请检查您的下载文件夹。\n文件保存为: 查重系统终版.zip');
           }, 1000);
       }

       function closeDownloadModal() {
           document.getElementById('downloadModal').style.display = 'none';
           document.body.style.overflow = '';
       }
       
       // 阅读奖励系统下载功能
       function downloadReadingRewardSystem() {
           // 弹出下载提示弹窗
           const modal = document.createElement('div');
           modal.id = 'readingRewardModal';
           modal.style.cssText = `
               display: flex;
               position: fixed;
               top: 0;
               left: 0;
               width: 100%;
               height: 100%;
               background: rgba(0,0,0,0.7);
               z-index: 1000;
               justify-content: center;
               align-items: center;
           `;
           modal.innerHTML = `
               <div style="background: white; padding: 30px; border-radius: 10px; text-align: center; max-width: 400px;">
                   <h3 style="color: #333; margin-bottom: 15px;">下载提示</h3>
                   <p style="color: #666; margin-bottom: 20px; line-height: 1.5;">
                       您即将下载【阅读奖励系统】1.1.0<br>
                       文件大小: 约3.04 MB<br>
                       详细功能请查看压缩包内的 readme.txt
                   </p>
                   <div style="display: flex; gap: 15px; justify-content: center;">
                       <button onclick="confirmReadingRewardDownload()" 
                               style="background: #4CAF50; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                           确认下载
                       </button>
                       <button onclick="closeReadingRewardModal()" 
                               style="background: #f44336; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                           取消
                       </button>
                   </div>
               </div>
           `;
           document.body.appendChild(modal);
           document.body.style.overflow = 'hidden';
       }

       // 确认下载阅读奖励系统
       function confirmReadingRewardDownload() {
           // 请将ZIP文件放在网站目录下的"语/"文件夹中
           const downloadUrl = '语/reading_reward_system_1.1.0.zip';
    
           const link = document.createElement('a');
           link.href = downloadUrl;
           link.download = 'reading_reward_system_1.1.0.zip';
           document.body.appendChild(link);
           link.click();
           document.body.removeChild(link);
    
           closeReadingRewardModal();
    
           setTimeout(() => {
               alert('已发起下载！请检查您的下载文件夹。\n文件保存为: reading_reward_system_1.1.0.zip\n详细功能请查看压缩包内的 readme.txt');
           }, 1000);
       }

       // 关闭阅读奖励系统下载弹窗
       function closeReadingRewardModal() {
           const modal = document.getElementById('readingRewardModal');
           if (modal) {
               modal.remove();
               document.body.style.overflow = '';
           }
       }
 
        // 画模块展开/收起功能（原逻辑保留）
        function toggleGallery() {
            const gallery = document.getElementById('gallery');
            gallery.style.display = gallery.style.display === 'none' || gallery.style.display === '' 
                ? 'grid'  // 切换为grid显示
                : 'none';
        }

        // 显示预览（修改后：接收当前画作项，定位索引）
        function showPreview(src, currentItem) {
            const overlay = document.getElementById('previewOverlay');
            const fullImg = document.getElementById('fullImage');
            const imageInfo = document.getElementById('imageInfo');
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');

            // 找到当前画作在allPaintings中的索引
            const imgSrc = src;
            currentPreviewIndex = allPaintings.findIndex(p => p.src === imgSrc);

            // 更新预览内容
            fullImg.src = imgSrc;
            imageInfo.replaceChildren(document.createTextNode(allPaintings[currentPreviewIndex].caption), document.createElement("br"), document.createTextNode(allPaintings[currentPreviewIndex].desc));

            // 控制翻页按钮显示（只有1张图时隐藏按钮）
            prevBtn.style.display = allPaintings.length > 1 ? 'block' : 'none';
            nextBtn.style.display = allPaintings.length > 1 ? 'block' : 'none';

            // 显示预览层，禁止页面滚动
            overlay.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        // 显示上一张图片
        function showPrevImage() {
            if (currentPreviewIndex > 0) {
                currentPreviewIndex--;
                updatePreviewContent();
            }
        }

        // 显示下一张图片
        function showNextImage() {
            if (currentPreviewIndex < allPaintings.length - 1) {
                currentPreviewIndex++;
                updatePreviewContent();
            }
        }

        // 更新预览层内容（图片、信息）
        function updatePreviewContent() {
            const fullImg = document.getElementById('fullImage');
            const imageInfo = document.getElementById('imageInfo');
            fullImg.src = allPaintings[currentPreviewIndex].src;
            imageInfo.replaceChildren(document.createTextNode(allPaintings[currentPreviewIndex].caption), document.createElement("br"), document.createTextNode(allPaintings[currentPreviewIndex].desc));
        }

        // 关闭预览（原逻辑保留，恢复页面滚动）
        function closePreview() {
            const overlay = document.getElementById('previewOverlay');
            overlay.style.display = 'none';
            document.body.style.overflow = '';
        }

        // PDF查看器功能（原逻辑保留）
        function openPdfReader(pdfPath, title) {
            const pdfViewer = document.getElementById('pdfViewer');
            const pdfFrame = document.getElementById('pdfFrame');
            const pdfTitle = document.getElementById('pdfTitle');
            
            pdfFrame.src = pdfPath;
            pdfTitle.textContent = title;
            pdfViewer.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        function closePdfViewer() {
            const pdfViewer = document.getElementById('pdfViewer');
            pdfViewer.style.display = 'none';
            document.getElementById('pdfFrame').removeAttribute('src');
            document.body.style.overflow = '';
        }
        // ========== 统一的键盘控制（所有功能共用） ==========
        document.addEventListener('keydown', function(e) {
            // 1. 优先处理漫画查看器的键盘操作
            const comicViewer = document.getElementById('comicViewer');
            if (comicViewer.style.display === 'flex') {
                switch (e.key) {
                    case 'ArrowLeft': prevComicPage(); e.preventDefault(); break;
                    case 'ArrowRight': nextComicPage(); e.preventDefault(); break;
                    case 'Escape': closeComicViewer(); break;
                }
                return; // 漫画打开时，只处理漫画的键盘操作
            }

            // 2. 处理图片预览的键盘操作
            const previewOverlay = document.getElementById('previewOverlay');
            if (previewOverlay.style.display === 'flex') {
                switch(e.key) {
                    case 'ArrowLeft': showPrevImage(); e.preventDefault(); break;
                    case 'ArrowRight': showNextImage(); e.preventDefault(); break;
                    case 'Escape': closePreview(); break;
                }
                return; // 预览打开时，只处理预览的键盘操作
            }

            // 3. 处理PDF查看器的ESC关闭
            const pdfViewer = document.getElementById('pdfViewer');
            if (pdfViewer.style.display === 'flex' && e.key === 'Escape') {
                closePdfViewer();
                return;
            }

            // 4. 处理下载弹窗的ESC关闭
            const downloadModal = document.getElementById('downloadModal');
            if (downloadModal.style.display === 'flex' && e.key === 'Escape') {
                closeDownloadModal();
                return;
            }

            // 5. 处理阅读奖励下载弹窗的ESC关闭
            const readingRewardModal = document.getElementById('readingRewardModal');
            if (readingRewardModal && e.key === 'Escape') {
                closeReadingRewardModal();
            }
        });
    
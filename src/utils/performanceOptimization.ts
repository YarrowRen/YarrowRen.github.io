// 页面性能优化工具

// 图片懒加载优化
export function initLazyLoading() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
          }
        }
      });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }
}

// 预加载关键资源
export function preloadCriticalResources() {
  // 预加载关键字体
  const fontLink = document.createElement('link');
  fontLink.rel = 'preload';
  fontLink.href = '/fonts/critical-font.woff2';
  fontLink.as = 'font';
  fontLink.type = 'font/woff2';
  fontLink.crossOrigin = 'anonymous';
  document.head.appendChild(fontLink);

  // 预加载关键图片
  const heroImage = new Image();
  heroImage.src = '/assets/hero-image.webp';
}

// 代码分割和动态导入
export async function loadComponent(componentName: string) {
  if (componentName === "reactflow") return import("reactflow");
  throw new Error(`Component ${componentName} not found`);
}

// 服务工作者缓存策略
export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    return navigator.serviceWorker.register("/sw.js");
  }
}

// Core Web Vitals 监控
export async function initWebVitals(report: (metric: import("web-vitals").Metric) => void) {
  if (typeof window === "undefined") return;

  const { onCLS, onINP, onFCP, onLCP, onTTFB } = await import("web-vitals");
  onCLS(report);
  onINP(report);
  onFCP(report);
  onLCP(report);
  onTTFB(report);
}

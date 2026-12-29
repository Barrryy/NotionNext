/* eslint-disable react/no-unknown-property */
import CONFIG from './config'
import { siteConfig } from '@/lib/config'
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'
import { useEffect } from 'react'
/**
 * 此处样式只对当前主题生效
 * 此处不支持tailwindCSS的 @apply 语法
 * @returns
 */
const Style = () => {
  const bgColor = siteConfig('HEO_COLOR_BG', CONFIG.HEO_COLOR_BG, CONFIG)
  const bgDarkColor = siteConfig(
    'HEO_COLOR_BG_DARK',
    CONFIG.HEO_COLOR_BG_DARK,
    CONFIG
  )

  useEffect(() => {
    const rootStyle = document.documentElement.style
    const previous = ['--heo-color-bg', '--heo-color-bg-dark'].map(name => ({
      name,
      value: rootStyle.getPropertyValue(name),
      priority: rootStyle.getPropertyPriority(name)
    }))
    // Keep previews after closing the palette, but reset them on theme changes.
    return () => {
      previous.forEach(({ name, value, priority }) => {
        if (value) rootStyle.setProperty(name, value, priority)
        else rootStyle.removeProperty(name)
      })
    }
  }, [])

  return (
    <style jsx global>{`
      #theme-heo {
        --heo-color-primary: #4f65f0;
        --heo-color-primary-hover: #4f46e5;
        --heo-color-primary-text: #ffffff;
        --heo-color-accent: #ca8a04;
        --heo-color-bg: ${bgColor};
        --heo-color-bg-dark: ${bgDarkColor};
        --heo-color-card: #ffffff;
        --heo-color-card-dark: #1e1e1e;
        --heo-color-card-muted: #f1f3f8;
        --heo-color-border: #4f46e5;
        --heo-color-border-dark: #ca8a04;
        --heo-color-text-light: #000000;
        --heo-color-text-secondary-light: #4b5563;
        --heo-color-text-dark: #f3f4f6;
        --heo-color-text-secondary-dark: #d1d5db;
        --heo-color-text: var(--heo-color-text-light);
        --heo-color-text-secondary: var(--heo-color-text-secondary-light);
        background-color: var(--heo-color-bg);
        color: var(--heo-color-text);
      }

      .dark #theme-heo {
        --heo-color-text: var(--heo-color-text-dark);
        --heo-color-text-secondary: var(--heo-color-text-secondary-dark);
        background-color: var(--heo-color-bg-dark);
      }

      html:not(.dark) #theme-heo .bg-white {
        background-color: var(--heo-color-card);
      }

      .dark #theme-heo .dark\:bg-\[\#18171d\] {
        background-color: var(--heo-color-bg-dark);
      }

      .dark #theme-heo .dark\:bg-\[\#1e1e1e\] {
        background-color: var(--heo-color-card-dark);
      }

      #theme-heo .bg-\[\#4f65f0\] {
        background-color: var(--heo-color-primary);
      }

      #theme-heo .bg-\[\#f1f3f8\] {
        background-color: var(--heo-color-card-muted);
      }

      #theme-heo .bg-indigo-600,
      #theme-heo .hover\:bg-indigo-600:hover {
        background-color: var(--heo-color-primary-hover);
      }

      .dark #theme-heo .dark\:bg-yellow-600,
      .dark #theme-heo .dark\:hover\:bg-yellow-600:hover {
        background-color: var(--heo-color-accent);
      }

      #theme-heo .text-white {
        color: var(--heo-color-primary-text);
      }

      html:not(.dark) #theme-heo .text-black {
        color: var(--heo-color-text);
      }

      html:not(.dark) #theme-heo .text-gray-600 {
        color: var(--heo-color-text-secondary);
      }

      #theme-heo .hover\:text-indigo-600:hover,
      #theme-heo .group:hover .group-hover\:text-indigo-600 {
        color: var(--heo-color-primary-hover);
      }

      #theme-heo .hover\:border-indigo-600:hover {
        border-color: var(--heo-color-border);
      }

      .dark #theme-heo .dark\:hover\:border-yellow-600:hover {
        border-color: var(--heo-color-border-dark);
      }

      .dark #theme-heo #notion-article .notion-external-block,
      #theme-heo.dark #notion-article .notion-external-block {
        background: var(--heo-color-card-dark) !important;
        border-color: var(--heo-color-border-dark) !important;
      }

      .dark #theme-heo #notion-article .notion-external-title,
      #theme-heo.dark #notion-article .notion-external-title {
        color: var(--heo-color-text-dark) !important;
      }

      .dark #theme-heo #notion-article .notion-external-subtitle,
      .dark #theme-heo #notion-article .notion-external-block-desc,
      #theme-heo.dark #notion-article .notion-external-subtitle,
      #theme-heo.dark #notion-article .notion-external-block-desc {
        color: var(--heo-color-text-secondary-dark) !important;
      }

      body {
        background-color: var(--heo-color-bg, ${bgColor});
      }

      html.dark body {
        background-color: var(--heo-color-bg-dark, ${bgDarkColor});
      }

      // 公告栏中的字体固定白色
      #theme-heo #announcement-content .notion {
        color: white;
      }

      ::-webkit-scrollbar-thumb {
        background: rgba(60, 60, 67, 0.4);
        border-radius: 8px;
        cursor: pointer;
      }

      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }

      #more {
        white-space: nowrap;
      }

      .recent-top-post-group::-webkit-scrollbar {
        display: none;
      }

      .scroll-hidden::-webkit-scrollbar {
        display: none;
      }

      * {
        box-sizing: border-box;
      }

      // 标签滚动动画
      .tags-group-wrapper {
        animation: rowup 60s linear infinite;
      }

      @keyframes rowup {
        0% {
          transform: translateX(0%);
        }
        100% {
          transform: translateX(-50%);
        }
      }

      // 今日卡牌按钮：移植 Libraries.dev Get access（“换一个”与“推荐文章”共用）
      #theme-heo .funfact-access-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        padding: 0 14px;
        border: 0;
        cursor: pointer;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 50px;
        overflow: hidden;
        font-weight: 500;
        font-size: 13px;
        line-height: 14px;
        color: #fbfbfb;
        white-space: nowrap;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        box-shadow:
          0 1px 1px 0 rgba(0, 0, 0, 0.24),
          inset 0 0 0 1px rgba(255, 255, 255, 0.04),
          inset 0 1px 0 0 rgba(255, 255, 255, 0.06);
        transition: background 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      #theme-heo .funfact-access-btn > * {
        position: relative;
        z-index: 1;
      }

      #theme-heo .funfact-access-btn svg {
        display: block;
        width: 16px;
        height: 16px;
        flex: none;
      }

      #theme-heo .funfact-access-btn::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        background-image:
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.88'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(0.34726 -1.3118e-7 8.6482e-7 0.89585 33.5 21)'><stop stop-color='rgba(0,110,245,1)' offset='0'/><stop stop-color='rgba(0,110,245,0)' offset='1'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.5'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-1.3 0.25 -1.2633 -2.7471 33.5 21)'><stop stop-color='rgba(0,110,245,1)' offset='0'/><stop stop-color='rgba(0,110,245,0)' offset='1'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='0.4'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(1.05 -0.8 0.46018 3.6184 33.5 21)'><stop stop-color='rgba(204,0,167,1)' offset='0'/><stop stop-color='rgba(170,0,204,0)' offset='0.71709'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-0.51067 -3.3275e-16 -4.3352e-14 -1.1396 33.5 21)'><stop stop-color='rgba(204,0,167,1)' offset='0'/><stop stop-color='rgba(170,0,204,0)' offset='1'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-0.45 -0.75 1.9052 -0.7091 33.5 21)'><stop stop-color='rgba(255,173,85,1)' offset='0'/><stop stop-color='rgba(255,173,85,0)' offset='1'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(1.25 -0.35 -0.4013 3.5959 33.5 21)'><stop stop-color='rgba(0,204,68,1)' offset='0'/><stop stop-color='rgba(0,196,102,0.75)' offset='0.25'/><stop stop-color='rgba(0,187,136,0.5)' offset='0.5'/><stop stop-color='rgba(0,170,204,0)' offset='1'/></radialGradient></defs></svg>"),
          url("data:image/svg+xml;utf8,<svg viewBox='0 0 67 42' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-0.87391 0.73043 -4.1482 -1.9503 33.5 21)'><stop stop-color='rgba(0,170,204,1)' offset='0'/><stop stop-color='rgba(0,170,204,0)' offset='1'/></radialGradient></defs></svg>");
        background-size:
          180% 180%, 180% 180%, 180% 180%, 180% 180%,
          180% 180%, 180% 180%, 180% 180%;
        background-repeat: no-repeat;
        -webkit-mask-image: radial-gradient(
          ellipse 46% 46% at 50% 50%,
          transparent 50%,
          black 200%
        );
        mask-image: radial-gradient(
          ellipse 46% 46% at 50% 50%,
          transparent 40%,
          black 100%
        );
        opacity: 0.8;
        animation:
          funfact-access-hue 6000ms linear infinite,
          funfact-access-drift 8000ms ease-in-out infinite;
      }

      #theme-heo .funfact-access-btn:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.1);
      }

      #theme-heo .funfact-access-btn:active:not(:disabled) {
        background: rgba(255, 255, 255, 0.12);
      }

      #theme-heo .funfact-access-btn:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.55);
        outline-offset: 2px;
      }

      #theme-heo .funfact-access-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      @keyframes funfact-access-hue {
        from {
          filter: hue-rotate(0deg) saturate(1.3) blur(6px);
        }
        to {
          filter: hue-rotate(-360deg) saturate(1.3) blur(6px);
        }
      }

      @keyframes funfact-access-drift {
        0%, 100% {
          background-position:
            100% 0%, 0% 50%, 100% 50%, 0% 100%,
            0% 0%, 50% 0%, 50% 100%;
        }
        25% {
          background-position:
            100% 100%, 50% 0%, 50% 100%, 0% 0%,
            100% 0%, 100% 50%, 0% 50%;
        }
        50% {
          background-position:
            0% 100%, 100% 0%, 0% 100%, 100% 0%,
            100% 100%, 100% 100%, 0% 0%;
        }
        75% {
          background-position:
            0% 0%, 100% 100%, 0% 0%, 100% 100%,
            50% 100%, 0% 100%, 100% 50%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #theme-heo .funfact-access-btn::before {
          animation: none;
        }
      }

      // 个人资料卡底部按钮：底色与金属描边交叉淡入，避免 hover 硬切
      #theme-heo .heo-infocard-metal-btn {
        background-color: transparent;
        color: var(--heo-color-primary-text);
        border-radius: 9999px;
        transition:
          background-color 280ms cubic-bezier(0.22, 1, 0.36, 1),
          color 280ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1) !important;
      }

      #theme-heo .heo-infocard-metal-btn[data-hovered='true'][data-theme='light'] {
        background-color: #ffffff;
        color: #1d1d1d;
      }

      #theme-heo .heo-infocard-metal-btn[data-hovered='true'][data-theme='dark'] {
        background-color: #272727;
        color: #f8f8f8;
      }

      #theme-heo .heo-infocard-metal-btn > .metal-fx-canvas,
      #theme-heo .heo-infocard-metal-btn > .metal-fx-inner,
      #theme-heo .heo-infocard-metal-btn > [aria-hidden='true'],
      #theme-heo .heo-infocard-metal-btn::before,
      #theme-heo .heo-infocard-metal-btn::after {
        opacity: 0;
        transition:
          opacity 260ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      #theme-heo .heo-infocard-metal-btn > .metal-fx-canvas,
      #theme-heo .heo-infocard-metal-btn > [aria-hidden='true'] {
        transform: scale(0.96);
      }

      #theme-heo .heo-infocard-metal-btn[data-hovered='true'] > .metal-fx-canvas,
      #theme-heo .heo-infocard-metal-btn[data-hovered='true'] > .metal-fx-inner,
      #theme-heo .heo-infocard-metal-btn[data-hovered='true'] > [aria-hidden='true'],
      #theme-heo .heo-infocard-metal-btn[data-hovered='true']::before,
      #theme-heo .heo-infocard-metal-btn[data-hovered='true']::after {
        opacity: 1;
      }

      #theme-heo .heo-infocard-metal-btn[data-hovered='true'] > .metal-fx-canvas,
      #theme-heo .heo-infocard-metal-btn[data-hovered='true'] > [aria-hidden='true'] {
        transform: scale(1);
      }

      @media (prefers-reduced-motion: reduce) {
        #theme-heo .heo-infocard-metal-btn,
        #theme-heo .heo-infocard-metal-btn > .metal-fx-canvas,
        #theme-heo .heo-infocard-metal-btn > .metal-fx-inner,
        #theme-heo .heo-infocard-metal-btn > [aria-hidden='true'],
        #theme-heo .heo-infocard-metal-btn::before,
        #theme-heo .heo-infocard-metal-btn::after {
          transition: none;
        }
      }

      ${themeConsoleStyle('heo', CONFIG)}
  `}</style>
  )
}

export { Style }

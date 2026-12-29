// import Image from 'next/image'
import { ArrowSmallRight, PlusSmall } from '@/components/HeroIcons'
import BlurText from '@/components/BlurText'
import FallingText from '@/components/FallingText'
import LazyImage from '@/components/LazyImage'
import FoldText from '@/components/FoldText'
import ParticleText from '@/components/ParticleText'
import SplitText from '@/components/SplitText'
import StrokeText from '@/components/StrokeText'
import TextType from '@/components/TextType'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import CONFIG from '../config'
import FunFactBeamButton from './FunFactBeamButton'

/**
 * 顶部英雄区
 * 左右布局，
 * 左侧：banner组
 * 右侧：今日卡牌遮罩
 * @returns
 */
const Hero = props => {
  const HEO_HERO_REVERSE = siteConfig('HEO_HERO_REVERSE', false, CONFIG)
  return (
    <div
      id='hero-wrapper'
      className='recent-top-post-group w-full overflow-hidden select-none px-5 mb-4'>
      <div
        id='hero'
        style={{ zIndex: 1 }}
        className={`${HEO_HERO_REVERSE ? 'xl:flex-row-reverse' : ''}
           recent-post-top rounded-[12px] 2xl:px-5 recent-top-post-group max-w-[86rem] overflow-x-scroll w-full mx-auto flex-row flex-nowrap flex relative`}>
        {/* 左侧banner组 */}
        <BannerGroup {...props} />

        {/* 中间留白 */}
        <div className='px-1.5 h-full'></div>

        {/* 右侧置顶文章组 */}
        <TopGroup {...props} />
      </div>
    </div>
  )
}

/**
 * 英雄区左侧banner组
 * @returns
 */
function BannerGroup(props) {
  return (
    // 左侧英雄区
    <div
      id='bannerGroup'
      className='hidden xl:flex flex-col justify-between flex-1 mr-2 max-w-[42rem]'>
      {/* 动图 */}
      <Banner {...props} />
      {/* 导航分类 */}
      <GroupMenu />
    </div>
  )
}

/**
 * 英雄区左上角banner动图
 * @returns
 */
function Banner(props) {
  const router = useRouter()
  const { allNavPages } = props
  /**
   * 随机跳转文章
   */
  function handleClickBanner() {
    const randomIndex = Math.floor(Math.random() * allNavPages.length)
    const randomPost = allNavPages[randomIndex]
    router.push(`${siteConfig('SUB_PATH', '')}/${randomPost?.slug}`)
  }

  // 遮罩文字
  const coverTitle = siteConfig('HEO_HERO_COVER_TITLE')

  return (
    <div
      id='banners'
      onClick={handleClickBanner}
        className='hidden xl:flex xl:flex-col group h-full bg-[var(--heo-color-card)] dark:bg-[var(--heo-color-card-dark)] rounded-xl hover:border hover:border-[var(--heo-color-border)] dark:hover:border-[var(--heo-color-border-dark)] mb-3 relative overflow-hidden'>
      <div
        id='banner-title'
        className='z-10 flex flex-col absolute top-10 left-10'>
        <div className="text-4xl font-bold mb-3 text-orange-500 dark:text-orange-300"
     style={{
        textShadow: '2px 2px 4px rgba(0,0,0,0.6)',  
     }}>
          {siteConfig('HEO_HERO_TITLE_1', null, CONFIG)}
          <br />
          {siteConfig('HEO_HERO_TITLE_2', null, CONFIG)}
        </div>
        <div className='text-xs font-bold text-gray-600  dark:text-gray-200'>
          {siteConfig('HEO_HERO_TITLE_3', null, CONFIG)}
        </div>
      </div>

      {/* 斜向滚动的图标 */}
      <TagsGroupBar />

      {/* 遮罩 */}
      <div
        id='banner-cover'
        style={{ backdropFilter: 'blur(15px)' }}
        className={
          'z-20 rounded-xl overflow-hidden opacity-0 group-hover:opacity-100 duration-300 transition-all bg-[var(--heo-color-primary)] dark:bg-[var(--heo-color-accent)] dark:text-white cursor-pointer absolute w-full h-full top-0 flex justify-start items-center'
        }>
        <div className='ml-12 -translate-x-32 group-hover:translate-x-0 duration-300 transition-all ease-in'>
          <div className='text-7xl text-white font-extrabold'>{coverTitle}</div>
          <div className='-ml-3 text-gray-300'>
            <ArrowSmallRight className={'w-24 h-24 stroke-2'} />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * 图标滚动标签组
 * 英雄区左上角banner条中斜向滚动的图标
 */
function TagsGroupBar() {
  let groupIcons = siteConfig('HEO_GROUP_ICONS', null, CONFIG)
  if (groupIcons) {
    groupIcons = groupIcons.concat(groupIcons)
  }
  return (
    <div className='tags-group-all flex -rotate-[30deg] h-full'>
      <div className='tags-group-wrapper flex flex-nowrap absolute top-16'>
        {groupIcons?.map((g, index) => {
          return (
            <div key={index} className='tags-group-icon-pair ml-6 select-none'>
              <div
                style={{ background: g.color_1 }}
                className={
                  'tags-group-icon w-28 h-28 rounded-3xl flex items-center justify-center text-white text-lg font-bold shadow-md'
                }>
                <LazyImage
                  priority={true}
                  src={g.img_1}
                  title={g.title_1}
                  className='w-2/3 hidden xl:block'
                />
              </div>
              <div
                style={{ background: g.color_2 }}
                className={
                  'tags-group-icon  mt-5 w-28 h-28 rounded-3xl flex items-center justify-center text-white text-lg font-bold shadow-md'
                }>
                <LazyImage
                  priority={true}
                  src={g.img_2}
                  title={g.title_2}
                  className='w-2/3 hidden xl:block'
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * 英雄区左下角3个指定分类按钮
 * @returns
 */
function GroupMenu() {
  const url_1 = siteConfig('HEO_HERO_CATEGORY_1', {}, CONFIG)?.url || ''
  const title_1 = siteConfig('HEO_HERO_CATEGORY_1', {}, CONFIG)?.title || ''
  const url_2 = siteConfig('HEO_HERO_CATEGORY_2', {}, CONFIG)?.url || ''
  const title_2 = siteConfig('HEO_HERO_CATEGORY_2', {}, CONFIG)?.title || ''
  const url_3 = siteConfig('HEO_HERO_CATEGORY_3', {}, CONFIG)?.url || ''
  const title_3 = siteConfig('HEO_HERO_CATEGORY_3', {}, CONFIG)?.title || ''

  return (
    <div className='h-[165px] select-none xl:h-20 flex flex-col justify-between xl:space-y-0 xl:flex-row w-28 lg:w-48 xl:w-full xl:flex-nowrap xl:space-x-3'>
      <SmartLink
        href={url_1}
        className='group relative overflow-hidden bg-[var(--heo-color-primary)] flex h-20 justify-start items-center text-[var(--heo-color-primary-text)] rounded-xl xl:hover:w-1/2 xl:w-1/3 transition-all duration-500 ease-in'>
        <div className='font-bold lg:text-lg  pl-5 relative -mt-2'>
          {title_1}
          <span className='absolute -bottom-0.5 left-5 w-5 h-0.5 bg-white rounded-full'></span>
        </div>
        <div className='hidden lg:block absolute right-6  duration-700 ease-in-out transition-all scale-[2] translate-y-6 rotate-12 opacity-20 group-hover:opacity-80 group-hover:scale-100 group-hover:translate-y-0 group-hover:rotate-0'>
          <i className='fa-solid fa-star text-4xl'></i>
        </div>
      </SmartLink>
      <SmartLink
        href={url_2}
        className='group relative overflow-hidden bg-gradient-to-r from-red-500 to-yellow-500 flex h-20 justify-start items-center text-white rounded-xl xl:hover:w-1/2 xl:w-1/3 transition-all duration-500 ease-in'>
        <div className='font-bold lg:text-lg pl-5 relative -mt-2'>
          {title_2}
          <span className='absolute -bottom-0.5 left-5 w-5 h-0.5 bg-white rounded-full'></span>
        </div>
        <div className='hidden lg:block absolute right-6  duration-700 ease-in-out transition-all scale-[2] translate-y-6 rotate-12 opacity-20 group-hover:opacity-80 group-hover:scale-100 group-hover:translate-y-0 group-hover:rotate-0'>
          <i className='fa-solid fa-fire-flame-curved text-4xl'></i>
        </div>
      </SmartLink>
      {/* 第三个标签在小屏上不显示 */}
      <SmartLink
        href={url_3}
        className='group relative overflow-hidden bg-gradient-to-r from-teal-300 to-cyan-300 hidden h-20 xl:flex justify-start items-center text-white rounded-xl xl:hover:w-1/2 xl:w-1/3 transition-all duration-500 ease-in'>
        <div className='font-bold text-lg pl-5 relative -mt-2'>
          {title_3}
          <span className='absolute -bottom-0.5 left-5 w-5 h-0.5 bg-white rounded-full'></span>
        </div>
        <div className='absolute right-6 duration-700 ease-in-out transition-all scale-[2] translate-y-6 rotate-12 opacity-20 group-hover:opacity-80 group-hover:scale-100 group-hover:translate-y-0 group-hover:rotate-0'>
          <i className='fa-solid fa-book-bookmark text-4xl '></i>
        </div>
      </SmartLink>
    </div>
  )
}

/**
 * 置顶文章区域
 */
function TopGroup(props) {
  const { latestPosts, allNavPages, siteInfo } = props
  const { locale } = useGlobal()
  const todayCardRef = useRef()
  function handleMouseLeave() {
    todayCardRef.current.coverUp()
  }

  // 获取置顶推荐文章
  const topPosts = getTopPosts({ latestPosts, allNavPages })

  return (
    <div
      id='hero-right-wrapper'
      onMouseLeave={handleMouseLeave}
      className='flex-1 relative w-full h-64 xl:h-[342px]'>
      {/* 置顶推荐文章 */}
      <div
        id='top-group'
        className='w-full flex space-x-3 xl:space-x-0 xl:grid xl:grid-cols-3 xl:gap-3 xl:h-[342px]'>
        {topPosts?.map((p, index) => {
          return (
            <SmartLink href={`${siteConfig('SUB_PATH', '')}/${p?.slug}`} key={index}>
              <div className='cursor-pointer h-[164px] group relative flex flex-col w-52 xl:w-full overflow-hidden shadow bg-white dark:bg-black dark:text-white rounded-xl'>
                <LazyImage
                  priority={index === 0}
                  className='h-24 object-cover'
                  alt={p?.title}
                  src={p?.pageCoverThumbnail || siteInfo?.pageCover}
                />
                <div className='group-hover:text-[var(--heo-color-primary)] dark:group-hover:text-[var(--heo-color-accent)] line-clamp-2 overflow-hidden m-2 font-semibold'>
                  {p?.title}
                </div>
                {/* hover 悬浮的 ‘荐’ 字 */}
                <div className='opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 duration-200 transition-all absolute -top-2 -left-2 bg-[var(--heo-color-primary)] dark:bg-[var(--heo-color-accent)] text-[var(--heo-color-primary-text)] rounded-xl overflow-hidden pr-2 pb-2 pl-4 pt-4 text-xs'>
                  {locale.COMMON.RECOMMEND_BADGES}
                </div>
              </div>
            </SmartLink>
          )
        })}
      </div>
      {/* 一个大的跳转文章卡片 */}
      <TodayCard cRef={todayCardRef} />
    </div>
  )
}

/**
 * 获取推荐置顶文章
 */
function getTopPosts({ latestPosts, allNavPages }) {
  // 默认展示最近更新
  if (
    !siteConfig('HEO_HERO_RECOMMEND_POST_TAG', null, CONFIG) ||
    siteConfig('HEO_HERO_RECOMMEND_POST_TAG', null, CONFIG) === ''
  ) {
    return latestPosts.sort((a, b) => new Date(b.date) - new Date(a.date)) 
  }

  // 显示包含‘推荐’标签的文章
  let sortPosts = []

  // 排序方式
  if (
    JSON.parse(
      siteConfig('HEO_HERO_RECOMMEND_POST_SORT_BY_UPDATE_TIME', null, CONFIG)
    )
  ) {
    sortPosts = Object.create(allNavPages).sort((a, b) => {
      const dateA = new Date(a?.lastEditedDate || 0)
      const dateB = new Date(b?.lastEditedDate || 0)
      return dateB - dateA
    })
  } else {
    sortPosts = Object.create(allNavPages)
  }

  const topPosts = []
  for (const post of sortPosts) {
    if (topPosts.length === 6) {
      break
    }
    // 查找标签
    if (
      post?.tags?.indexOf(
        siteConfig('HEO_HERO_RECOMMEND_POST_TAG', null, CONFIG)
      ) >= 0
    ) {
      topPosts.push(post)
    }
  }
  return topPosts
}

/**
 * 英雄区右侧，今日卡牌
 * @returns
 */
function normalizeHeroQuotes(value) {
  if (Array.isArray(value)) {
    return value.map(item => String(item).trim()).filter(Boolean)
  }

  if (typeof value !== 'string') {
    return []
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return []
  }

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed.replace(/'/g, '"'))
      return normalizeHeroQuotes(parsed)
    } catch {
      return trimmed
        .slice(1, -1)
        .split(',')
        .map(item => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    }
  }

  return [trimmed]
}

/**
 * 英雄区右侧，今日卡牌
 * 每日一句 + Steam 状态，保留推荐文章遮罩入口
 * @returns
 */
const PARTICLE_QUOTE_MAX_CHARS = 10

function countQuoteChars(value) {
  return Array.from(String(value)).length
}

function pickRandomQuoteIndex(
  sentences,
  previousIndex = -1,
  maxChars = null
) {
  if (!sentences.length) {
    return -1
  }

  const limited = Number.isFinite(maxChars)
  const eligible = sentences
    .map((text, index) => ({
      index,
      count: countQuoteChars(text)
    }))
    .filter(item => !limited || item.count <= maxChars)
    .map(item => item.index)
  const pool = eligible.length
    ? eligible
    : sentences.map((_, index) => index)
  const candidates =
    pool.length > 1
      ? pool.filter(index => index !== previousIndex)
      : pool
  return candidates[Math.floor(Math.random() * candidates.length)]
}

const FUN_FACT_PARTICLE_PRESETS = {
  Ember1: {
    intro: 'gather',
    highlightColor: '#ff5a36',
    trigger: 'mount',
    clickBurst: true,
    burstStrength: 0.8,
    pointerRepel: 30,
    idleDrift: 0.3,
    repelRadius: 50,
    shape: 'circle'
  },
  Rain1: {
    intro: 'rain',
    exitMode: 'fall',
    exitDuration: 900,
    exitStagger: 140,
    highlightColor: '#ff5a36',
    trigger: 'mount',
    clickBurst: true,
    burstStrength: 0.8,
    pointerRepel: 30,
    idleDrift: 0.3,
    repelRadius: 50,
    shape: 'square'
  },
  Scan1: {
    intro: 'scan',
    exitMode: 'reverse-scan',
    exitDuration: 720,
    highlightColor: '#ff5a36',
    trigger: 'mount',
    clickBurst: true,
    burstStrength: 0.8,
    pointerRepel: 30,
    idleDrift: 0.3,
    repelRadius: 50,
    shape: 'circle'
  }
}

const FUN_FACT_STROKE_TEXT_PRESETS = {
  draw1: {
    strokeColor: '#ef8013',
    fillColor: '#FFEEDD',
    fillDelay: 0,
    trigger: 'mount',
    strokeWidth: 1.4
  },
  dotted1: {
    strokeColor: '#ef8013',
    strokeStyle: 'dotted',
    dashLength: 2.5,
    wipeFrom: 'bottom',
    fillColor: '#FFEEDD',
    trigger: 'mount',
    strokeWidth: 1.4,
    fillDelay: 0
  }
}

const FUN_FACT_FOLD_TEXT_PRESETS = {
  Paper1: {
    foldStyle: 'paper',
    trigger: 'mount',
    hoverRefold: true
  },
  Flip1: {
    foldStyle: 'flip',
    trigger: 'mount',
    hoverRefold: true
  }
}

const FUN_FACT_SPLIT_TEXT_PRESETS = {
  rise: {
    effect: 'rise',
    hoverEffect: 'lift'
  },
  flip: {
    effect: 'flip',
    hoverEffect: 'lift'
  },
  blur: {
    effect: 'blur',
    hoverEffect: 'lift'
  },
  wave: {
    effect: 'wave',
    hoverEffect: 'lift'
  }
}

const FUN_FACT_BLUR_TEXT_PRESETS = {
  Focus: {
    effect: 'focus',
    animateBy: 'chars',
    delay: 35,
    focusOnHover: true
  }
}

const TEXT_TYPE_BASE = {
  cursorColor: 'currentColor',
  prefixColor: 'currentColor',
  typingSpeed: 75,
  deletingSpeed: 50,
  pauseDuration: 1500,
  mistakes: 0,
  typeEffect: 'none',
  cursorBlinkDuration: 0.5,
  cursorGlide: true,
  cursorStyle: 'underscore',
  cursorCharacter: '_',
  deleteMode: 'backspace',
  showCursor: true,
  prefix: ''
}

const FUN_FACT_TEXT_TYPE_PRESETS = {
  Classic: {
    ...TEXT_TYPE_BASE
  },
  Human: {
    ...TEXT_TYPE_BASE,
    cursorStyle: 'bar',
    typeEffect: 'fade',
    mistakes: 0.55,
    deletingSpeed: 35,
    pauseDuration: 2200,
    cursorBlinkDuration: 0.55,
    variableSpeed: { min: 40, max: 170 }
  },
  Editor: {
    ...TEXT_TYPE_BASE,
    cursorStyle: 'block',
    typeEffect: 'blur',
    deleteMode: 'select',
    typingSpeed: 55,
    deletingSpeed: 22,
    pauseDuration: 2000,
    cursorBlinkDuration: 0.6
  },
  ClassicSelect: {
    ...TEXT_TYPE_BASE,
    deleteMode: 'select'
  },
  HumanSelect: {
    ...TEXT_TYPE_BASE,
    cursorStyle: 'bar',
    typeEffect: 'fade',
    mistakes: 0.55,
    deletingSpeed: 35,
    pauseDuration: 2200,
    cursorBlinkDuration: 0.55,
    variableSpeed: { min: 40, max: 170 },
    deleteMode: 'select'
  }
}

const FALLING_TEXT_BASE = {
  trigger: 'hover',
  variant: 'text',
  split: 'words',
  order: 'random',
  gravity: 1,
  bounciness: 0.2,
  scatter: 0.5,
  stagger: 0.03,
  cursorPush: 0.5,
  mouseConstraintStiffness: 0.2,
  restoreDelay: 2,
  draggable: true,
  wireframes: false,
  accentColor: '#5b8cff'
}

const FUN_FACT_FALLING_TEXT_PRESETS = {
  Classic: {
    ...FALLING_TEXT_BASE
  },
  Domino: {
    ...FALLING_TEXT_BASE,
    order: 'sequence',
    stagger: 0.12,
    scatter: 0.2,
    bounciness: 0.1
  },
  Bouncy: {
    ...FALLING_TEXT_BASE,
    bounciness: 0.7,
    scatter: 1,
    gravity: 1.3,
    cursorPush: 1
  }
}

const FUN_FACT_EFFECT_OPTIONS = [
  { type: 'particle-text', presets: FUN_FACT_PARTICLE_PRESETS },
  { type: 'stroke-text', presets: FUN_FACT_STROKE_TEXT_PRESETS },
  { type: 'fold-text', presets: FUN_FACT_FOLD_TEXT_PRESETS },
  { type: 'split-text', presets: FUN_FACT_SPLIT_TEXT_PRESETS },
  { type: 'blur-text', presets: FUN_FACT_BLUR_TEXT_PRESETS },
  { type: 'text-type', presets: FUN_FACT_TEXT_TYPE_PRESETS },
  { type: 'falling-text', presets: FUN_FACT_FALLING_TEXT_PRESETS }
].flatMap(group =>
  Object.keys(group.presets).map(preset => ({
    type: group.type,
    preset
  }))
)

const getFunFactQuoteMaxChars = effect =>
  effect.type === 'particle-text' ? PARTICLE_QUOTE_MAX_CHARS : null

function pickRandomFunFactEffect() {
  return FUN_FACT_EFFECT_OPTIONS[
    Math.floor(Math.random() * FUN_FACT_EFFECT_OPTIONS.length)
  ]
}

function TodayCard({ cRef }) {
  const cardBodyRef = useRef(null)
  const steamProfileUrl = siteConfig('HEO_STEAM_PROFILE_URL', null, CONFIG)
  const { locale } = useGlobal()
  // 获取遮罩控制配置
  const coverEnable = siteConfig('HEO_HERO_RECOMMEND_COVER_ENABLE', true, CONFIG)
  // 卡牌是否盖住下层，如果配置为false则默认不盖住
  const [isCoverUp, setIsCoverUp] = useState(coverEnable)
  const [activeEffect, setActiveEffect] = useState(() =>
    pickRandomFunFactEffect()
  )

  // 每日一句
  const quoteList = normalizeHeroQuotes(
    siteConfig('HEO_HERO_QUOTES', null, CONFIG)
  )
  const fallbackQuote = siteConfig('HEO_HERO_TITLE_5', '', CONFIG)
  const sentences =
    quoteList.length > 0 ? quoteList : fallbackQuote ? [fallbackQuote] : []
  const [quoteIndex, setQuoteIndex] = useState(() =>
    pickRandomQuoteIndex(
      sentences,
      -1,
      getFunFactQuoteMaxChars(activeEffect)
    )
  )
  const [effectPhase, setEffectPhase] = useState('enter')
  // 每日一句切换：8 秒冷却
  const [cooldown, setCooldown] = useState(0)

  /**
   * 冷却倒计时：每秒减 1
   */
  useEffect(() => {
    if (cooldown <= 0) {
      return
    }
    const timer = setTimeout(() => setCooldown(c => Math.max(0, c - 1)), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  // Steam 状态：是否显示加载占位，用公开的 SteamID 判断；API Key 只在服务端环境变量里
  const steamConfigured = Boolean(siteConfig('HEO_STEAM_ID', null, CONFIG))
  const [steam, setSteam] = useState(null)
  const [steamError, setSteamError] = useState(false)

  /**
   * 外部可以调用此方法
   */
  useImperativeHandle(cRef, () => {
    return {
      coverUp: () => {
        if (coverEnable) {
          setIsCoverUp(true)
        }
      }
    }
  })

  /**
   * 查看更多
   * @param {*} e
   */
  function handleClickShowMore(e) {
    e.stopPropagation()
    setIsCoverUp(false)
  }

  /**
   * 随机切换下一句：带 8 秒冷却
   * @param {*} e
   */
  function handleNextQuote(e) {
    e.stopPropagation()
    if (
      sentences.length < 2 ||
      cooldown > 0 ||
      effectPhase === 'exit'
    ) {
      return
    }
    setCooldown(8)
    setEffectPhase('exit')
  }

  function handleEffectPhaseComplete(phase) {
    if (phase === 'enter') {
      setEffectPhase('hold')
      return
    }
    if (phase === 'exit') {
      const nextEffect = pickRandomFunFactEffect()
      const next = pickRandomQuoteIndex(
        sentences,
        quoteIndex,
        getFunFactQuoteMaxChars(nextEffect)
      )
      setActiveEffect(nextEffect)
      setQuoteIndex(next)
      setEffectPhase('enter')
    }
  }

  /**
   * 拉取 Steam 状态
   */
  useEffect(() => {
    if (!steamConfigured) {
      return
    }
    const controller = new AbortController()
    fetch('/api/steam-status', { signal: controller.signal })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then(data => {
        if (!controller.signal.aborted) {
          setSteam(data)
        }
      })
      .catch(err => {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setSteamError(true)
        }
      })
    return () => controller.abort()
  }, [steamConfigured])

  // 如果配置为不显示遮罩，则不渲染TodayCard
  if (!coverEnable) {
    return null
  }

  const currentQuote = sentences[quoteIndex] || ''
  const player = steam?.player
  const showSteamLoading = steamConfigured && !steam && !steamError

  // Steam 状态文案
  let steamStatusText = ''
  if (player?.inGame) {
    const gameName = player.gameNameCn || player.gameextrainfo
    steamStatusText =
      player.numFriendsInGame > 0
      ? `在和${player.numFriendsInGame}个朋友遨游「${gameName}」的世界`
      : `在「${gameName}」的世界中`
  } else if (player && player.personastate === 0) {
    const lastGame =
      player.lastPlayedGameNameCn ||
      player.lastPlayedGameName ||
      '某款游戏'
    steamStatusText = player.lastlogoff
      ? `${formatRelativeTime(player.lastlogoff)}玩了「${lastGame}」`
      : '离线'
  } else if (player) {
    steamStatusText = '正沉浸在自己的世界中'
  }

  return (
    <div
      id='today-card'
      className={`${
        isCoverUp ? ' ' : 'pointer-events-none'
      } overflow-hidden absolute flex flex-1 flex-col h-full top-0 w-full`}>
      <div
        ref={cardBodyRef}
        id='card-body'
        className={`${
          isCoverUp
            ? 'opacity-100 cursor-pointer'
            : 'opacity-0 transform scale-110 pointer-events-none'
        } shadow transition-all duration-200 today-card h-full w-full rounded-xl relative overflow-hidden flex flex-col`}>
          {/* 背景图 + 暗色遮罩，保证文字可读 */}
          <div className='absolute inset-0'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src='/bg_image.jpg'
              alt=''
              className='w-full h-full object-cover'
            />
            <div className='absolute inset-0 bg-black/35 dark:bg-black/75' />
          </div>

          {/* 上半部分：按钮 + 每日一句 */}
          <div className='relative z-10 flex flex-col flex-1 p-5 pb-2 gap-3 min-h-0 text-white'>
            <div className='flex items-center justify-between gap-2'>
              {sentences.length > 1 && (
                <FunFactBeamButton
                  cooldown={cooldown}
                  boundsRef={cardBodyRef}
                  onClick={handleNextQuote}
                />
              )}
              <button
                type='button'
                onClick={handleClickShowMore}
                className='funfact-access-btn group'>
                <PlusSmall className='group-hover:rotate-180 duration-500 transition-all w-4 h-4' />
                <span className='select-none'>{locale.COMMON.RECOMMEND_POSTS}</span>
              </button>
            </div>
            <div className='flex-1 flex flex-col min-h-0 w-full'>
              <div className='text-xs font-light mb-2 text-white/70'>
                {siteConfig('HEO_HERO_TITLE_4', null, CONFIG)}
              </div>
              <div
                key={`${activeEffect.type}:${activeEffect.preset}`}
                aria-live='polite'
                className='flex-1 min-h-0 w-full'>
                {activeEffect.type === 'particle-text' ? (
                  <ParticleText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    particleSize={2}
                    density={3}
                    highlightMode='motion'
                    scatter={180}
                    gatherDuration={1600}
                    stagger={420}
                    exitDuration={480}
                    exitStagger={80}
                    fontSize='clamp(2.5rem, 5.2vw, 4.75rem)'
                    maxLines={3}
                    lineHeight={1.12}
                    fontWeight={700}
                    glow={true}
                    style={{ minHeight: 0 }}
                    {...FUN_FACT_PARTICLE_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'stroke-text' ? (
                  <StrokeText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    maxLines={3}
                    lineHeight={1.35}
                    fontWeight={700}
                    letterSpacing={0}
                    drawDuration={1.6}
                    fillDelay={0.2}
                    stagger={0.05}
                    fillMode='wipe'
                    wipeFrom='left'
                    exitDuration={0.62}
                    align='left'
                    {...FUN_FACT_STROKE_TEXT_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'fold-text' ? (
                  <FoldText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    fontWeight={700}
                    color='currentColor'
                    exitDuration={0.55}
                    {...FUN_FACT_FOLD_TEXT_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'split-text' ? (
                  <SplitText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    fontWeight={700}
                    textAlign='left'
                    delay={50}
                    duration={1.25}
                    splitType='chars'
                    mask={false}
                    tag='span'
                    {...FUN_FACT_SPLIT_TEXT_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'blur-text' ? (
                  <BlurText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    fontWeight={700}
                    lineHeight={1.3}
                    {...FUN_FACT_BLUR_TEXT_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'text-type' ? (
                  <TextType
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    fontWeight={700}
                    lineHeight={1.3}
                    textAlign='left'
                    {...FUN_FACT_TEXT_TYPE_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : activeEffect.type === 'falling-text' ? (
                  <FallingText
                    text={currentQuote}
                    phase={effectPhase}
                    onPhaseComplete={handleEffectPhaseComplete}
                    fontSize='clamp(1.5rem, 2.5vw, 1.875rem)'
                    fontWeight={700}
                    color='currentColor'
                    {...FUN_FACT_FALLING_TEXT_PRESETS[
                      activeEffect.preset
                    ]}
                  />
                ) : null}
              </div>
            </div>
          </div>

          {/* 下半部分：Steam 状态 */}
          <div className='relative z-10 p-5 pt-3 border-t border-orange-700 dark:border-orange-400 flex justify-end'>
            {showSteamLoading && (
              <div className='flex items-center gap-2 text-sm text-white/70'>
                <span className='w-8 h-8 rounded-full bg-white/20 animate-pulse' />
                <span>🔁正在获取 Steam 状态…</span>
              </div>
            )}
            {player && (
              <a
                href={steamProfileUrl || player.profileurl}
                target='_blank'
                rel='noreferrer'
                className='group/steam flex items-center gap-3 hover:opacity-80 transition-opacity'>
                <div className='leading-snug min-w-0 text-right'>
                  <div className='text-sm font-medium text-white'>
                    {steamStatusText}
                  </div>
                  <div className='text-xs text-white/60 truncate'>
                    {player.personaname} · 点击查看 Steam 主页
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={player.avatarfull}
                  alt={player.personaname}
                  className='w-10 h-10 rounded-full object-cover shrink-0'
                />
              </a>
            )}
          </div>
      </div>
    </div>
  )
}

/**
 * 将时间戳格式化为相对时间（用于离线状态）
 */
function formatRelativeTime(timestamp) {
  if (!timestamp) {
    return '很久以'
  }
  const diff = Math.max(0, Math.floor(Date.now() / 1000 - timestamp))
  const minute = 60
  const hour = 60 * minute
  const day = 24 * hour
  if (diff < minute) {
    return '刚刚'
  }
  if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  }
  if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  }
  if (diff < 30 * day) {
    return `${Math.floor(diff / day)}天前`
  }
  return `${Math.floor(diff / (30 * day))}个月前`
}

export default Hero

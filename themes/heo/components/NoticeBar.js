import { useState } from 'react'
import { ArrowRightCircle } from '@/components/HeroIcons'
import DecryptedText from '@/components/DecryptedText'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import CONFIG from '../config'
import NoticeBarBeam from './NoticeBarBeam'

const DECRYPT_SPEED = 50
const HOVER_RADIUS = 20
const CHARACTER_SETS = {
  binary: '01',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  custom1: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  custom2: 'MoXiaJuBryZed'
}
const CHARACTER_SET_ORDER = Object.keys(CHARACTER_SETS)

/**
 * 通知横幅
 */
export function NoticeBar() {
  let notices = siteConfig('HEO_NOTICE_BAR', null, CONFIG)
  const noticeInterval = siteConfig('HEO_NOTICE_BAR_INTERVAL', 3000, CONFIG)
  const configuredInterval =
    typeof noticeInterval === 'number' || typeof noticeInterval === 'string'
      ? Number(noticeInterval)
      : NaN
  const interval =
    Number.isFinite(configuredInterval) &&
    configuredInterval > 0 &&
    configuredInterval <= 2147483647
      ? configuredInterval
      : 3000
  const { isDarkMode } = useGlobal()
  if (typeof notices === 'string') {
    notices = JSON.parse(notices)
  }
  const noticeTitles = Array.isArray(notices)
    ? notices
        .map(item => item?.title)
        .filter(title => typeof title === 'string' && title.trim())
    : []
  const [cycle, setCycle] = useState(0)
  const [isHovering, setIsHovering] = useState(false)
  const activeTitle = noticeTitles.length
    ? noticeTitles[cycle % noticeTitles.length]
    : ''
  const selectedCharacters =
    CHARACTER_SETS[CHARACTER_SET_ORDER[cycle % CHARACTER_SET_ORDER.length]]

  if (noticeTitles.length === 0) {
    return <></>
  }

  const decryptedText = (
    <DecryptedText
      key={cycle}
      text={activeTitle}
      scrambleColor="#f97316"
      animateOn='inViewHover'
      loop
      loopDelay={interval}
      onScrambleComplete={() => setCycle(value => value + 1)}
      pauseCycle={isHovering}
      hoverRadius={HOVER_RADIUS}
      sequential
      speed={DECRYPT_SPEED}
      revealDirection='random'
      parentClassName='text-center'
      encryptedClassName='text-[var(--heo-color-primary)] dark:text-[var(--heo-color-accent)]'
      characters={selectedCharacters}
      style={{
        maxWidth: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }}
    />
  )

  return (
    <div className='max-w-[86rem] w-full mx-auto flex h-12 mb-4 px-5 font-bold'>
      <NoticeBarBeam theme={isDarkMode ? 'dark' : 'light'}>
        <div
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className='animate__animated animate__fadeIn animate__fast bg-[var(--heo-color-card)] dark:bg-[var(--heo-color-card-dark)] dark:text-white hover:border-[var(--heo-color-border)] dark:hover:border-[var(--heo-color-border-dark)] border dark:border-gray-700  duration-200 hover:shadow-md transition-all rounded-xl min-w-0 w-full h-full flex items-center justify-between px-5'>
          <span className='shrink-0 whitespace-nowrap'>&#40;^_^&#41;</span>
          <div className='min-w-0 flex-1 mx-2 md:mx-0 h-full flex justify-center items-center'>
            {decryptedText}
          </div>
          <div className='shrink-0' aria-hidden='true'>
            <ArrowRightCircle className={'w-5 h-5'} />
          </div>
        </div>
      </NoticeBarBeam>
    </div>
  )
}

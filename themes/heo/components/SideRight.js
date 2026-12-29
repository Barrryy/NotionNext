import { useState } from 'react'
import { BorderBeam } from 'border-beam'
import Live2D from '@/components/Live2D'
import dynamic from 'next/dynamic'
import { useGlobal } from '@/lib/global'
import { AnalyticsCard } from './AnalyticsCard'
import Card from './Card'
import Catalog from './Catalog'
import { InfoCard } from './InfoCard'
import LatestPostsGroupMini from './LatestPostsGroupMini'
import TagGroups from './TagGroups'
import TouchMeCard from './TouchMeCard'

const FaceBookPage = dynamic(
  () => {
    let facebook = <></>
    try {
      facebook = import('@/components/FacebookPage')
    } catch (err) {
      console.error(err)
    }
    return facebook
  },
  { ssr: false }
)

/**
 * Hexo主题右侧栏
 * @param {*} props
 * @returns
 */
export default function SideRight(props) {
  const { post, lock, tagOptions, currentTag, rightAreaSlot } = props
  const { isDarkMode } = useGlobal()
  const [isLatestBeamActive, setIsLatestBeamActive] = useState(false)
  const [isStatsBeamActive, setIsStatsBeamActive] = useState(false)
  const beamProps = {
    size: 'pulse-outside',
    colorVariant: 'colorful',
    strength: 1,
    duration: 2,
    brightness: 1.5,
    glowSize: 1.6,
    theme: isDarkMode ? 'dark' : 'light'
  }

  // 只摘取标签的前10个，防止右侧过长
  const sortedTags = tagOptions?.slice(0, 10) || []

  return (
    <div id='sideRight' className='hidden xl:block w-72 space-y-4 h-full'>
      <InfoCard {...props} className='w-72 wow fadeInUp' />

      <div className='sticky top-20 space-y-4'>
        {/* 文章页显示目录（上锁文章不显示） */}
        {!lock && post && post.toc && post.toc.length > 0 && (
          <Card className='bg-[var(--heo-color-card)] dark:bg-[var(--heo-color-card-dark)] wow fadeInUp'>
            <Catalog toc={post.toc} />
          </Card>
        )}

        {/* 联系交流群 */}
        <div className='wow fadeInUp'>
          <TouchMeCard />
        </div>

        {/* 最新文章列表 */}
        <div
          onMouseEnter={() => setIsLatestBeamActive(true)}
          onMouseLeave={() => setIsLatestBeamActive(false)}>
          <BorderBeam {...beamProps} active={isLatestBeamActive}>
            <div
              className={
                'wow fadeInUp hover:border hover:border-[var(--heo-color-border)] dark:hover:border-[var(--heo-color-border-dark)] duration-200 dark:bg-[var(--heo-color-card-dark)] dark:text-white rounded-xl lg:p-6 p-4 hidden lg:block bg-[var(--heo-color-card)]'
              }>
              <LatestPostsGroupMini {...props} />
            </div>
          </BorderBeam>
        </div>

        {rightAreaSlot}

        <FaceBookPage />
        <Live2D />

        {/* 标签和成绩 */}
        <div
          onMouseEnter={() => setIsStatsBeamActive(true)}
          onMouseLeave={() => setIsStatsBeamActive(false)}>
          <BorderBeam {...beamProps} active={isStatsBeamActive}>
            <Card
              className={
                'bg-[var(--heo-color-card)] dark:bg-[var(--heo-color-card-dark)] dark:text-white duration-200'
              }>
              <TagGroups tags={sortedTags} currentTag={currentTag} />
              <hr className='mx-1 flex border-dashed relative my-4' />
              <AnalyticsCard {...props} />
            </Card>
          </BorderBeam>
        </div>
      </div>
    </div>
  )
}

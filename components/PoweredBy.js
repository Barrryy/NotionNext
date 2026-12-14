import { siteConfig } from '@/lib/config'

/**
 * 驱动版权
 * @returns
 */
export default function PoweredBy(props) {
  const buildCommit = process.env.NEXT_PUBLIC_BUILD_COMMIT || ''
  return (
    <div className={`inline text-sm font-serif ${props.className || ''}`}>
      <span className='mr-1'>Powered by</span>
      <a
        href='https://github.com/notionnext-org/NotionNext'
        className='underline justify-start'>
        NotionNext {siteConfig('VERSION')}
      </a>
      .
      {buildCommit && (
        <span
          className='ml-1 font-mono text-xs opacity-80'
          title={`部署提交：${buildCommit}`}>
          -{buildCommit}
        </span>
      )}
    </div>
  )
}

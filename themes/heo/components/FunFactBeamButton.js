import { ArrowPath } from '@/components/HeroIcons'
import DodgeField from '@/components/DodgeField'

/**
 * Fun fact switcher button styled after the Libraries.dev "Get access" pill.
 */
const FunFactBeamButton = ({ cooldown, onClick, boundsRef }) => (
  <DodgeField
    active={cooldown > 0}
    boundsRef={boundsRef}
    reach={120}
    radius={220}
    falloff={1.15}
    fleeDuration={100}
    returnDuration={520}
    returnBounce={0.12}>
    {({ fleeing }) => (
      <button
        type='button'
        onClick={event => {
          if (cooldown > 0) {
            event.stopPropagation()
            return
          }
          onClick(event)
        }}
        aria-disabled={cooldown > 0}
        className='funfact-access-btn'>
        <ArrowPath
          className={cooldown > 0 ? 'animate-spin' : undefined}
        />
        <span className='select-none'>
          {fleeing ? '再等一下' : '换一个'}
        </span>
        {cooldown > 0 && (
          <span className='flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px] leading-none tabular-nums'>
            {cooldown}
          </span>
        )}
      </button>
    )}
  </DodgeField>
)

export default FunFactBeamButton

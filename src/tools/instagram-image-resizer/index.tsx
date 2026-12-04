import type { ToolComponentProps } from '@/catalog/types'
import { INSTAGRAM_PRESETS } from '../_shared/social-presets'
import { SocialResizer } from '../_shared/SocialResizer'

export default function InstagramImageResizer({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <SocialResizer
      presets={INSTAGRAM_PRESETS}
      network="instagram"
      initialFiles={initialFiles}
      onRun={onRun}
    />
  )
}

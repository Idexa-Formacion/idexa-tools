import type { ToolComponentProps } from '@/catalog/types'
import { LINKEDIN_PRESETS } from '../_shared/social-presets'
import { SocialResizer } from '../_shared/SocialResizer'

export default function LinkedinImageResizer({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <SocialResizer
      presets={LINKEDIN_PRESETS}
      network="linkedin"
      initialFiles={initialFiles}
      onRun={onRun}
    />
  )
}

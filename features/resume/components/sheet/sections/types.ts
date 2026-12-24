import type { SectionId } from '../../../model/catalog'
import type { SectionTone } from '../../../model/theme'

/** What every section renderer receives. */
export type SectionBodyProps = { id: SectionId; tone: SectionTone }

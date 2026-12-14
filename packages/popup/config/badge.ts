import { Color } from '@packages/popup/constants'

// Same values as styles/variables/_colors.scss, so the badge matches the PAC's tag.
export const badgeColors = {
  [Color.blue]: '#006eff',
  [Color.purple]: '#9b46a0',
  [Color.pink]: '#f54696',
  [Color.red]: '#ff4650',
  [Color.orange]: '#fa781e',
  [Color.yellow]: '#ffbe00',
  [Color.green]: '#5ab43c',
  [Color.grey]: '#828282',
} satisfies Record<Color, string>

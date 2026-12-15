import type { ComponentType, SVGProps } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowPathRoundedSquareIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  ArrowUpTrayIcon,
  Bars3Icon,
  CalendarDaysIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CodeBracketIcon,
  CodeBracketSquareIcon,
  DocumentDuplicateIcon,
  DocumentIcon,
  DocumentTextIcon,
  EllipsisHorizontalIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon,
  FolderIcon,
  GlobeAltIcon,
  HandThumbDownIcon,
  HandThumbUpIcon,
  HeartIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  PaperClipIcon,
  PlusIcon,
  ShieldCheckIcon,
  StarIcon,
  StopIcon,
  TagIcon,
  TrashIcon,
  UserIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import {
  HandThumbDownIcon as HandThumbDownSolidIcon,
  HandThumbUpIcon as HandThumbUpSolidIcon,
} from '@heroicons/react/24/solid';

import { ICON_NAMES, type IconName } from './icons';

export { ICON_NAMES };
export type { IconName };

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const ICONS: Record<IconName, HeroIcon> = {
  search: MagnifyingGlassIcon,
  user: UserIcon,
  menu: Bars3Icon,
  close: XMarkIcon,
  trash: TrashIcon,
  chevronUp: ChevronUpIcon,
  chevronDown: ChevronDownIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  arrowRight: ArrowRightIcon,
  arrowUp: ArrowUpIcon,
  arrowUpRight: ArrowUpRightIcon,
  calendar: CalendarDaysIcon,
  copy: DocumentDuplicateIcon,
  refresh: ArrowPathIcon,
  thumbsUp: HandThumbUpIcon,
  thumbsUpFilled: HandThumbUpSolidIcon,
  thumbsDown: HandThumbDownIcon,
  thumbsDownFilled: HandThumbDownSolidIcon,
  paperclip: PaperClipIcon,
  square: StopIcon,
  globe: GlobeAltIcon,
  external: ArrowTopRightOnSquareIcon,
  checkCircle: CheckCircleIcon,
  alertCircle: ExclamationCircleIcon,
  plus: PlusIcon,
  code: CodeBracketIcon,
  wrap: ArrowPathRoundedSquareIcon,
  file: DocumentIcon,
  check: CheckIcon,
  star: StarIcon,
  heart: HeartIcon,
  info: InformationCircleIcon,
  shield: ShieldCheckIcon,
  mail: EnvelopeIcon,
  doc: DocumentTextIcon,
  more: EllipsisHorizontalIcon,
  download: ArrowDownTrayIcon,
  upload: ArrowUpTrayIcon,
  folder: FolderIcon,
  branch: CodeBracketSquareIcon,
  eye: EyeIcon,
  tag: TagIcon,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 24, ...rest }: IconProps) {
  const Component = ICONS[name];

  return <Component width={size} height={size} aria-hidden="true" focusable="false" {...rest} />;
}

import type { SocialPlatform } from "@/constants/contact";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
  QuoraIcon,
  RedditIcon,
  ThreadsIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from "@/components/ui/Icons";

/**
 * The mark for one social platform, picked by name.
 *
 * Keyed off the platform rather than passed in beside each link, so a
 * profile added to the contact constants shows the right icon without a
 * second list to keep in step.
 */
const icons: Record<
  SocialPlatform,
  (props: { className?: string }) => React.JSX.Element
> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YouTubeIcon,
  tiktok: TikTokIcon,
  linkedin: LinkedInIcon,
  x: XIcon,
  pinterest: PinterestIcon,
  threads: ThreadsIcon,
  quora: QuoraIcon,
  reddit: RedditIcon,
};

export default function SocialIcon({
  platform,
  className,
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  const Icon = icons[platform];

  return <Icon className={className} />;
}

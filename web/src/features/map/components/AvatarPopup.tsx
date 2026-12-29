import { displayName, ProfileAvatar, type Profile } from "@/features/profiles";
import { XIcon } from "@/shared/components/Icons";

export function AvatarPopup({ profile }: { profile: Profile }) {
  const name = displayName(profile);

  return (
    <div className='flex min-w-30 flex-col items-center gap-2 p-2'>
      <ProfileAvatar
        name={name}
        url={profile.avatar_url}
        className='h-12 w-12 border-2 border-brand'
      />
      <span className='text-center text-sm font-semibold'>{name}</span>

      {profile.username && (
        <a
          href={`https://x.com/intent/follow?screen_name=${encodeURIComponent(profile.username)}`}
          target='_blank'
          rel='noopener noreferrer'
          className='follow-btn'>
          <XIcon size={14} />
          Seguir
        </a>
      )}
    </div>
  );
}

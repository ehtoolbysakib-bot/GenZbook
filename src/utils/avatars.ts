// Premium, modern Facebook-style default silhouette avatars with clean proportions

export const FB_MALE_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="100%" height="100%">
  <defs>
    <linearGradient id="maleBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#D9E2EC"/>
      <stop offset="100%" stop-color="#BCCCDC"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#maleBg)"/>
  <!-- Head -->
  <circle cx="120" cy="86" r="42" fill="#FFFFFF"/>
  <!-- Shoulders & Torso -->
  <path fill="#FFFFFF" d="M 34 240 C 34 178, 68 152, 120 152 C 172 152, 206 178, 206 240 Z"/>
</svg>
`)}`;

export const FB_FEMALE_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="100%" height="100%">
  <defs>
    <linearGradient id="femaleBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E2E8F0"/>
      <stop offset="100%" stop-color="#CBD5E1"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#femaleBg)"/>
  <!-- Hair & Head silhouette -->
  <path fill="#FFFFFF" d="M 120 42 C 94 42, 75 62, 75 90 C 75 112, 85 130, 94 138 C 90 148, 80 154, 42 178 C 34 183, 30 192, 30 202 L 30 240 L 210 240 L 210 202 C 210 192, 206 183, 198 178 C 160 154, 150 148, 146 138 C 155 130, 165 112, 165 90 C 165 62, 146 42, 120 42 Z"/>
</svg>
`)}`;

export const FB_DEFAULT_AVATAR = FB_MALE_AVATAR;
export const DEFAULT_MALE_AVATAR = FB_MALE_AVATAR;
export const DEFAULT_FEMALE_AVATAR = FB_FEMALE_AVATAR;

export function getDefaultAvatar(gender?: string): string {
  if (gender === 'female') return FB_FEMALE_AVATAR;
  return FB_MALE_AVATAR;
}

export function getUserAvatar(
  userOrAvatar?: { avatar?: string; gender?: string } | string | null,
  gender?: string
): string {
  if (!userOrAvatar) {
    return getDefaultAvatar(gender);
  }

  if (typeof userOrAvatar === 'object') {
    const av = userOrAvatar.avatar;
    if (av && av.trim() !== '' && !av.includes('images.unsplash.com')) {
      return av;
    }
    return getDefaultAvatar(userOrAvatar.gender);
  }

  if (typeof userOrAvatar === 'string' && userOrAvatar.trim() !== '' && !userOrAvatar.includes('images.unsplash.com')) {
    return userOrAvatar;
  }

  return getDefaultAvatar(gender);
}

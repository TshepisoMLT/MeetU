import type { FeedPost, FeedPostRecord, ImagePostRecord, PostComment, PostLike, TextPostRecord, VideoPostRecord } from '@/features/feed/types';
import type { User } from '@/types/models';

/** Fictional South African demo accounts. Profiles remain separate from the feed records. */
export const demoUsers: User[] = [
  { id: 'user-thando', username: 'thando_m', displayName: 'Thando Mokoena', avatarUrl: 'https://i.pravatar.cc/160?img=47', bio: 'Finding beauty in everyday moments.' },
  { id: 'user-neo', username: 'neo_kay', displayName: 'Neo Kay', avatarUrl: 'https://i.pravatar.cc/160?img=32', bio: 'Creative mind. Curious soul.' },
  { id: 'user-lerato', username: 'lerato.d', displayName: 'Lerato Dlamini', avatarUrl: 'https://i.pravatar.cc/160?img=44', bio: 'Johannesburg | Books, coffee and good company.' },
  { id: 'user-thabo', username: 'thabo_97', displayName: 'Thabo Maseko', avatarUrl: 'https://i.pravatar.cc/160?img=12', bio: 'Building things and chasing sunsets.' },
  { id: 'user-amara', username: 'amara.jpg', displayName: 'Amara Nkosi', avatarUrl: 'https://i.pravatar.cc/160?img=49', bio: 'Photographer | Cape Town.' },
  { id: 'user-kamo', username: 'kamo.creates', displayName: 'Kamo Molefe', avatarUrl: 'https://i.pravatar.cc/160?img=25', bio: 'Design, motion and everything in between.' },
  { id: 'user-zanele', username: 'zanele_n', displayName: 'Zanele Ndlovu', avatarUrl: 'https://i.pravatar.cc/160?img=5', bio: 'Durban days and ocean air.' },
  { id: 'user-sipho', username: 'sipho.s', displayName: 'Sipho Sithole', avatarUrl: 'https://i.pravatar.cc/160?img=13', bio: 'Music is always playing somewhere.' },
  { id: 'user-ayanda', username: 'ayanda_m', displayName: 'Ayanda Mthembu', avatarUrl: 'https://i.pravatar.cc/160?img=21', bio: 'Learning, growing, creating.' },
  { id: 'user-lwazi', username: 'lwazi.frames', displayName: 'Lwazi Khumalo', avatarUrl: 'https://i.pravatar.cc/160?img=14', bio: 'Collecting moments, one frame at a time.' },
  { id: 'user-nandi', username: 'nandi_rose', displayName: 'Nandi Rose', avatarUrl: 'https://i.pravatar.cc/160?img=25', bio: 'Food, friends and weekend escapes.' },
  { id: 'user-musa', username: 'musa_m', displayName: 'Musa Mthethwa', avatarUrl: 'https://i.pravatar.cc/160?img=15', bio: 'Pretoria | Runner | Coffee enthusiast.' },
  { id: 'user-palesa', username: 'palesa.k', displayName: 'Palesa Khumalo', avatarUrl: 'https://i.pravatar.cc/160?img=23', bio: 'Making room for the good things.' },
  { id: 'user-jabu', username: 'jabu_d', displayName: 'Jabulani Dube', avatarUrl: 'https://i.pravatar.cc/160?img=17', bio: 'A little bit of everything.' },
  { id: 'user-refilwe', username: 'refilwe.m', displayName: 'Refilwe Mokoena', avatarUrl: 'https://i.pravatar.cc/160?img=31', bio: 'Designing a life I love.' },
  { id: 'user-khaya', username: 'khaya.wav', displayName: 'Khaya Nene', avatarUrl: 'https://i.pravatar.cc/160?img=18', bio: 'Sound, stories and street culture.' },
  { id: 'user-bongi', username: 'bongi_s', displayName: 'Bongiwe Sibiya', avatarUrl: 'https://i.pravatar.cc/160?img=41', bio: 'Small joys are still big joys.' },
  { id: 'user-tumi', username: 'tumi.codes', displayName: 'Tumelo Radebe', avatarUrl: 'https://i.pravatar.cc/160?img=11', bio: 'Software, side projects and sunshine.' },
  { id: 'user-nomsa', username: 'nomsa.n', displayName: 'Nomsa Nkosi', avatarUrl: 'https://i.pravatar.cc/160?img=45', bio: 'Living slowly, noticing more.' },
  { id: 'user-kabelo', username: 'kabelo_za', displayName: 'Kabelo Mokoena', avatarUrl: 'https://i.pravatar.cc/160?img=60', bio: 'Always up for a new adventure.' },
];

export const currentUser: User = {
  id: 'current-user',
  username: 'meetu_user',
  displayName: 'MeetU User',
  avatarUrl: null,
};

const imageAssetPool = [
  { uri: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000', width: 1000, height: 750, label: 'Mountain landscape' },
  { uri: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000', width: 1000, height: 1000, label: 'Lake and mountains' },
  { uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000', width: 1000, height: 1200, label: 'Forest path' },
  { uri: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1000', width: 1000, height: 1200, label: 'Sunrise over hills' },
  { uri: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1000', width: 1000, height: 900, label: 'Alpine lake' },
];

const textContent = [
  'A reminder that progress is still progress, even when it feels small. Keep showing up for yourself. 🌱',
  'Sunday lunch with the people who make every gathering feel like home. Nothing beats this. ❤️',
  'Took the long way home today and found a little more peace than I expected.',
  'One day at a time. One decision at a time. We are getting there.',
  'There is something special about a city just before it wakes up. Morning walks are becoming a favourite.',
  'Finished the first version of a side project today. It is not perfect, but it exists — and that matters. 💻',
  'A good conversation can turn an ordinary afternoon into a memory.',
  'Reminder to drink some water, stretch your legs and take that break. You deserve it.',
  'The best plans are sometimes the ones that leave a little room for spontaneity.',
  'Learning to enjoy the process instead of only celebrating the finish line.',
  'A little gratitude goes a long way. Today I am thankful for family, health and another chance.',
  'That feeling when a song comes on and suddenly the whole drive becomes a music video. 🎶',
  'Made time to read a few pages before bed. Trying to make this a daily habit.',
  'Some days are for big moves. Other days are for resting. Both count.',
  'The view from the office today is doing a lot for my motivation.',
  'If you have been waiting for a sign to start, this is it. Start messy and improve as you go.',
  'A proper catch-up, a warm cup of coffee and absolutely nowhere else to be.',
  'The little things are not little when they make you happy.',
  'Weekend reset: clean space, fresh playlist and a clear head.',
  'Proud of how far I have come, even if there is still a long way to go.',
];

const imageCaptions = [
  'A quiet moment away from the noise. 🌿',
  'Golden hour never disappoints.',
  'A few frames from the weekend. Which one is your favourite?',
  'Found a new favourite place to clear my head.',
  'Fresh air, open roads and no rush to get anywhere.',
  'A little colour from an otherwise ordinary day.',
  'Taking the scenic route whenever I can.',
  'The kind of view that makes you put your phone down for a second.',
  'Weekend memories, saved one picture at a time.',
  'A reminder to look up every now and then.',
  'A slow morning and a beautiful view.',
  'This place deserves another visit.',
  'A small collection of things that made me smile.',
  'Proof that the best moments do not need a big plan.',
  'Out here collecting reasons to be grateful.',
  'A little escape close to home.',
  'The light was doing all the work today.',
  'Somewhere between the city and the quiet.',
  'A view worth sharing with your favourite people.',
  'More days that feel like this, please. ☀️',
];

const videoCaptions = [
  'A little moment from today. Press play and enjoy.',
  'The details make the difference.',
  'A short clip from the weekend.',
  null,
  'Could watch this on repeat.',
  'A few seconds worth remembering.',
  'Sound on for this one.',
  null,
  'A little something I captured along the way.',
  'The best bits happen between the big moments.',
  'A quick look at what I have been working on.',
  null,
  'Sharing a moment that made my day.',
  'Sometimes a video says it better.',
  'A little motion from the weekend.',
  null,
  'One for the memories.',
  'This made me stop and smile.',
  'A short story in motion.',
  null,
];

const commentTexts = [
  'This is exactly what I needed to see today. 🙌',
  'That looks incredible!',
  'I love how you captured this. The little details are everything.',
  'Where is this? Adding it to my list.',
  'So good! We need to do this again soon.',
  'This made me smile. Thanks for sharing.',
  'The colours and the light are perfect.',
  'Could not agree more.',
  'What a beautiful reminder to slow down and enjoy the moment.',
  'You are doing amazing. Keep going!',
  'This is such a vibe 🔥',
  'I have been here before and it is even better in person.',
];

const likeCounts = [0, 1, 7, 18, 34, 52, 89, 126, 168, 245, 302, 412, 37, 74, 96, 186, 521, 63, 214, 148];
const repostCounts = [0, 0, 1, 2, 4, 5, 8, 12, 14, 21, 24, 32, 41, 3, 17, 28, 54, 6, 19, 11];
const commentCounts = [0, 1, 4, 0, 12, 1, 7, 23, 0, 2, 31, 1, 9, 0, 18, 3, 42, 1, 6, 0];

const demoLikes: PostLike[] = demoUsers.slice(1, 4).map((user) => ({
  id: `like-${user.id}`,
  username: user.username,
  avatarUrl: user.avatarUrl,
}));

function createdAt(index: number, typeOffset: number) {
  return new Date(Date.UTC(2026, 11, 13, 12) - (index * 3 + typeOffset) * 60 * 60 * 1000).toISOString();
}

function makeEngagement(id: string, authorIndex: number, index: number, typeOffset: number) {
  const author = demoUsers[authorIndex];
  const commentCount = commentCounts[(index + typeOffset) % commentCounts.length];
  const latestComment: PostComment | null = commentCount === 0
    ? null
    : {
        id: `comment-${id}`,
        author: demoUsers[(authorIndex + 3) % demoUsers.length],
        text: commentTexts[(index + typeOffset) % commentTexts.length],
        createdAt: index % 2 === 0 ? `${index + 1}h ago` : `${index + 2}m ago`,
        likeCount: (index * 3) % 17,
        likedByCurrentUser: false,
      };

  return {
    id,
    authorId: author.id,
    createdAt: createdAt(index, typeOffset),
    likeCount: likeCounts[(index * 3 + typeOffset) % likeCounts.length],
    repostCount: repostCounts[(index * 5 + typeOffset) % repostCounts.length],
    commentCount,
    likedByCurrentUser: index % 7 === 0,
    repostedByCurrentUser: index % 9 === 0,
    bookmarkedByCurrentUser: index % 6 === 0,
    likes: demoLikes,
    latestComment,
  };
}

export const mockTextPosts: TextPostRecord[] = Array.from({ length: 20 }, (_, index) => ({
  ...makeEngagement(`post-text-${index + 1}`, index % demoUsers.length, index, 0),
  text: textContent[index],
}));

const imageCounts = [1, 2, 3, 4, 5, 1, 2, 3, 4, 1, 2, 3, 5, 4, 1, 2, 3, 4, 5, 2];

export const mockImagePosts: ImagePostRecord[] = Array.from({ length: 20 }, (_, index) => ({
  ...makeEngagement(`post-image-${index + 1}`, (index + 4) % demoUsers.length, index, 1),
  caption: imageCaptions[index],
  images: Array.from({ length: imageCounts[index] }, (_, imageIndex) => {
    const asset = imageAssetPool[(index + imageIndex) % imageAssetPool.length];
    return {
      id: `image-${index + 1}-${imageIndex + 1}`,
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
      accessibilityLabel: asset.label,
    };
  }),
}));

// These are the two verified sample MP4 assets already used by the project.
const videoAssets = [
  { uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', accessibilityLabel: 'Big Buck Bunny animated short film', duration: 596 },
  { uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', accessibilityLabel: 'Elephants Dream animated short film', duration: 653 },
];

export const mockVideoPosts: VideoPostRecord[] = Array.from({ length: 20 }, (_, index) => {
  const video = videoAssets[index % videoAssets.length];
  return {
    ...makeEngagement(`post-video-${index + 1}`, (index + 8) % demoUsers.length, index, 2),
    caption: videoCaptions[index],
    video: { ...video },
  };
});

/** Discriminated feed records keep rendering independent from the list implementation. */
export const mockFeedPosts: FeedPostRecord[] = Array.from({ length: 20 }, (_, index) => [
  { type: 'text' as const, post: mockTextPosts[index] },
  { type: 'image' as const, post: mockImagePosts[index] },
  { type: 'video' as const, post: mockVideoPosts[index] },
]).flat().sort((a, b) => new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime());

const demoUsersById = new Map<string, User>(demoUsers.map((user): [string, User] => [user.id, user]));

/** Resolve author profiles at the data boundary; feed records themselves stay normalized. */
export function hydrateFeedPost(record: FeedPostRecord): FeedPost {
  const author = demoUsersById.get(record.post.authorId);
  if (!author) {
    throw new Error(`Missing demo author profile: ${record.post.authorId}`);
  }

  switch (record.type) {
    case 'text':
      return { type: 'text', post: { ...record.post, author } };
    case 'image':
      return { type: 'image', post: { ...record.post, author } };
    case 'video':
      return { type: 'video', post: { ...record.post, author } };
  }
}
